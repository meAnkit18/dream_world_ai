import { charactersRepository } from '../repositories'
import type { Character, RelationshipScores } from '../../../shared/types'

export class CharacterEngine {
  async addCharacter(worldId: string, character: Character): Promise<Character> {
    return charactersRepository.create(worldId, character)
  }

  async getCharacters(worldId: string): Promise<Character[]> {
    return charactersRepository.load(worldId)
  }

  async getCharacter(worldId: string, characterId: string): Promise<Character | undefined> {
    return charactersRepository.findById(worldId, characterId)
  }

  async updateCharacter(worldId: string, characterId: string, updates: Partial<Character>): Promise<Character | null> {
    return charactersRepository.update(worldId, characterId, updates)
  }

  async removeCharacter(worldId: string, characterId: string): Promise<boolean> {
    return charactersRepository.delete(worldId, characterId)
  }

  buildContext(worldSummary: string, character: Character, recentMessages: string[], relationships: Record<string, RelationshipScores>, currentScene: string): string {
    return [
      `World: ${worldSummary}`,
      `You are ${character.name}. ${character.personality}`,
      `Your goal: ${character.goal}`,
      `Current emotion: ${character.emotion}`,
      `Your memory: ${character.memorySummary}`,
      `Current scene: ${currentScene}`,
      `Recent: ${recentMessages.slice(-5).join('\n')}`,
      relationships ? `Relationships: ${JSON.stringify(relationships)}` : '',
    ].filter(Boolean).join('\n')
  }
}

export const characterEngine = new CharacterEngine()
