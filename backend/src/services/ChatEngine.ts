import { worldEngine } from './WorldEngine'
import { characterEngine } from './CharacterEngine'
import { memoryEngine } from './MemoryEngine'
import { llmService } from './LlmService'
import { imageService } from './ImageService'
import { promptBuilder } from './PromptBuilder'
import { messagesRepository, sceneRepository } from '../repositories'
import type { Message } from '../../../shared/types'
import { v4 as uuid } from 'uuid'

export interface ChatResult {
  messages: Message[]
  sceneChanged: boolean
  newImage: string | null
  timelineEvents: { title: string; description: string }[]
}

export class ChatEngine {
  async processUserMessage(worldId: string, userMessage: string): Promise<ChatResult> {
    const world = await worldEngine.getWorld(worldId)
    if (!world) throw new Error('World not found')

    const userMsg: Message = {
      id: uuid(),
      sender: 'User',
      message: userMessage,
      timestamp: new Date().toISOString(),
      type: 'user',
    }
    await messagesRepository.create(worldId, userMsg)

    const characters = await characterEngine.getCharacters(worldId)
    const scene = await sceneRepository.load(worldId)
    const prevScene = scene || { sceneDescription: '', camera: '', lighting: '', image: '', lastGenerated: '' }

    const recentMessages = (await messagesRepository.load(worldId)).slice(-6)
    const conversationHistory = recentMessages
      .map((m) => `${m.sender}: ${m.message}`)
      .join('\n')

    const timelineEvents: { title: string; description: string }[] = []

    const characterReplies = await Promise.all(
      characters.map(async (character) => {
        const mem = await memoryEngine.getCharacterMemory(worldId, character.id)
        const location = world.location || 'unknown location'
        const weather = world.weather || 'pleasant'
        const time = world.time || 'daytime'
        const context = `You are ${character.name} in a social simulation.
World: ${location}, ${weather}, ${time}
Scene: ${world.scene || prevScene.sceneDescription || 'a quiet scene'}
Your personality: ${character.personality}
Your goal: ${character.goal}
Current emotion: ${character.emotion}
${mem?.summary ? `Memory: ${mem.summary}` : ''}
${mem?.recent?.length ? `Recent events:\n${mem.recent.slice(-3).join('\n')}` : ''}

Recent conversation:
${conversationHistory || '(start of conversation)'}

${character.name}, respond to what was just said. Keep it under 100 words and stay in character.`

        const reply = await llmService.chat(
          `You are ${character.name} in a social simulation. Respond naturally as this character in 1-2 sentences. Never break character.`,
          [{ role: 'user', content: context }],
        )

        if (!reply) return null

        const charMsg: Message = {
          id: uuid(),
          sender: character.name,
          message: reply,
          timestamp: new Date().toISOString(),
          type: 'character',
        }
        await messagesRepository.create(worldId, charMsg)
        await memoryEngine.addRecentMemory(worldId, character.id, `${character.name}: ${reply}`)

        return charMsg
      }),
    )

    const validReplies = characterReplies.filter((r): r is Message => r !== null)
    let allMessages = [userMsg, ...validReplies]

    if (validReplies.length === 0) {
      const narratorReply = await llmService.chat(
        'You are the narrator of a story. Describe the world and setting in response to the user in 1-2 sentences. Be atmospheric and engaging.',
        [{
          role: 'user',
          content: `World: ${world.location || 'a mysterious place'}, ${world.weather || 'calm'}, ${world.time || 'now'}.
Scene: ${world.scene || ''}
Characters: ${characters.map((c) => c.name).join(', ') || 'none yet'}
User said: "${userMessage}"

Respond as the narrator, describing what happens or what is seen.`,
        }],
      )

      const fallbackMsg: Message = {
        id: uuid(),
        sender: 'Narrator',
        message: narratorReply || `The world of "${world.title}" awaits... ${world.location ? `You are at ${world.location}.` : ''} ${characters.length === 0 ? 'There are no characters in this world yet.' : ''}`,
        timestamp: new Date().toISOString(),
        type: 'system',
      }
      await messagesRepository.create(worldId, fallbackMsg)
      allMessages = [userMsg, fallbackMsg]
    }

    const latestAction = allMessages
      .map((m) => `${m.sender}: ${m.message}`)
      .join(' | ')

    const sceneSummary = promptBuilder.updateSummary(prevScene.sceneSummary, latestAction)

    const newImage = await imageService.generateImage(world, characters, prevScene, sceneSummary)
    const sceneChanged = true

    await memoryEngine.compressMemory(worldId, characters[0]?.id || '')

    return { messages: allMessages, sceneChanged, newImage, timelineEvents }
  }
}

export const chatEngine = new ChatEngine()
