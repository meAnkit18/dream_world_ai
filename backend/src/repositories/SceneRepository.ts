import fs from 'fs/promises'
import path from 'path'
import type { Scene } from '../../../shared/types'
import { DATA_DIR } from './BaseRepository'

export class SceneRepository {
  private cache: Map<string, Scene> = new Map()

  private getFilePath(worldId: string): string {
    return path.join(DATA_DIR, 'worlds', worldId, 'scene.json')
  }

  async load(worldId: string): Promise<Scene | null> {
    const cached = this.cache.get(worldId)
    if (cached) return cached
    try {
      const data = await fs.readFile(this.getFilePath(worldId), 'utf-8')
      const scene: Scene = JSON.parse(data)
      this.cache.set(worldId, scene)
      return scene
    } catch {
      return null
    }
  }

  async save(worldId: string, scene: Scene): Promise<void> {
    this.cache.set(worldId, scene)
    const dir = path.join(DATA_DIR, 'worlds', worldId)
    await fs.mkdir(dir, { recursive: true })
    await fs.writeFile(this.getFilePath(worldId), JSON.stringify(scene, null, 2))
  }

  invalidateCache(worldId: string): void {
    this.cache.delete(worldId)
  }
}

export const sceneRepository = new SceneRepository()
