import { relationshipsRepository } from '../repositories'
import type { RelationshipScores, Relationships } from '../../../shared/types'

export class RelationshipEngine {
  async getRelationships(worldId: string): Promise<Relationships> {
    return relationshipsRepository.load(worldId)
  }

  async getCharacterRelationships(worldId: string, characterId: string): Promise<Record<string, RelationshipScores>> {
    const relationships = await relationshipsRepository.load(worldId)
    return relationships[characterId] || {}
  }

  async updateRelationship(
    worldId: string,
    fromId: string,
    toId: string,
    updates: Partial<RelationshipScores>,
  ): Promise<void> {
    const relationships = await relationshipsRepository.load(worldId)
    if (!relationships[fromId]) relationships[fromId] = {}
    if (!relationships[fromId][toId]) {
      relationships[fromId][toId] = this.defaultScores()
    }
    relationships[fromId][toId] = { ...relationships[fromId][toId], ...updates }
    await relationshipsRepository.save(worldId, relationships)
  }

  async initializeCharacter(worldId: string, characterId: string, otherIds: string[]): Promise<void> {
    const relationships = await relationshipsRepository.load(worldId)
    if (!relationships[characterId]) relationships[characterId] = {}
    for (const otherId of otherIds) {
      if (otherId !== characterId && !relationships[characterId][otherId]) {
        relationships[characterId][otherId] = this.defaultScores()
      }
    }
    await relationshipsRepository.save(worldId, relationships)
  }

  private defaultScores(): RelationshipScores {
    return { friendship: 50, trust: 50, respect: 50, fear: 0, love: 0, jealousy: 0, anger: 0 }
  }
}

export const relationshipEngine = new RelationshipEngine()
