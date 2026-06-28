import { worldRepository, charactersRepository, messagesRepository, timelineRepository, relationshipsRepository, memoriesRepository, sceneRepository } from '../repositories'
import type { World } from '../../../shared/types'

export class WorldEngine {
  async createWorld(scenario: string): Promise<World> {
    const worldId = `world_${Date.now()}`
    const now = new Date().toISOString()
    const world: World = {
      id: worldId,
      title: scenario.slice(0, 60),
      location: '',
      weather: '',
      time: '',
      scene: '',
      objects: [],
      activeCharacters: [],
      currentImage: '',
      environment: '',
      music: '',
      cameraAngle: '',
      lighting: '',
      createdAt: now,
    }
    await worldRepository.create(world)
    await charactersRepository.save(worldId, [])
    await timelineRepository.save(worldId, [])
    await relationshipsRepository.save(worldId, {})
    await memoriesRepository.save(worldId, {})
    await sceneRepository.save(worldId, {
      sceneDescription: '',
      camera: '',
      lighting: '',
      image: '',
      lastGenerated: '',
    })
    return world
  }

  async listWorlds(): Promise<World[]> {
    return worldRepository.listAll()
  }

  async getWorld(worldId: string): Promise<World | null> {
    return worldRepository.load(worldId)
  }

  async updateWorld(worldId: string, updates: Partial<World>): Promise<World | null> {
    return worldRepository.update(worldId, updates)
  }

  async deleteWorld(worldId: string): Promise<void> {
    return worldRepository.delete(worldId)
  }

  async getFullWorldData(worldId: string) {
    const [world, characters, messages, timeline, relationships, scene, memories] = await Promise.all([
      worldRepository.load(worldId),
      charactersRepository.load(worldId),
      messagesRepository.load(worldId),
      timelineRepository.load(worldId),
      relationshipsRepository.load(worldId),
      sceneRepository.load(worldId),
      memoriesRepository.load(worldId),
    ])
    return { world, characters, messages, timeline, relationships, scene, memories }
  }

  invalidateCache(worldId: string): void {
    worldRepository.invalidateCache(worldId)
    charactersRepository.invalidateCache(worldId)
    timelineRepository.invalidateCache(worldId)
    relationshipsRepository.invalidateCache(worldId)
    memoriesRepository.invalidateCache(worldId)
    sceneRepository.invalidateCache(worldId)
  }
}

export const worldEngine = new WorldEngine()
