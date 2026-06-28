import { memoriesRepository } from '../repositories'
import type { Memories, CharacterMemory } from '../../../shared/types'

export class MemoryEngine {
  async getMemories(worldId: string): Promise<Memories> {
    return memoriesRepository.load(worldId)
  }

  async getCharacterMemory(worldId: string, characterId: string): Promise<CharacterMemory | undefined> {
    const memories = await memoriesRepository.load(worldId)
    return memories[characterId]
  }

  async addRecentMemory(worldId: string, characterId: string, memory: string): Promise<void> {
    const memories = await memoriesRepository.load(worldId)
    if (!memories[characterId]) {
      memories[characterId] = { summary: '', recent: [] }
    }
    memories[characterId].recent.push(memory)
    if (memories[characterId].recent.length > 20) {
      memories[characterId].recent = memories[characterId].recent.slice(-20)
    }
    await memoriesRepository.save(worldId, memories)
  }

  async updateSummary(worldId: string, characterId: string, summary: string): Promise<void> {
    const memories = await memoriesRepository.load(worldId)
    if (!memories[characterId]) {
      memories[characterId] = { summary: '', recent: [] }
    }
    memories[characterId].summary = summary
    await memoriesRepository.save(worldId, memories)
  }

  async compressMemory(worldId: string, characterId: string): Promise<void> {
    const memories = await memoriesRepository.load(worldId)
    const mem = memories[characterId]
    if (!mem || mem.recent.length < 10) return
    const compressed = mem.recent.slice(0, 5).join('. ')
    mem.summary = mem.summary ? `${mem.summary}. ${compressed}` : compressed
    mem.recent = mem.recent.slice(-10)
    await memoriesRepository.save(worldId, memories)
  }
}

export const memoryEngine = new MemoryEngine()
