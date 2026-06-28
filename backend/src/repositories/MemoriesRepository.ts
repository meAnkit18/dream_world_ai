import fs from 'fs/promises'
import path from 'path'
import type { Memories } from '../../../shared/types'
import { DATA_DIR } from './BaseRepository'

export class MemoriesRepository {
  private cache: Map<string, Memories> = new Map()

  private getFilePath(worldId: string): string {
    return path.join(DATA_DIR, 'worlds', worldId, 'memories.json')
  }

  async load(worldId: string): Promise<Memories> {
    const cached = this.cache.get(worldId)
    if (cached) return cached
    try {
      const data = await fs.readFile(this.getFilePath(worldId), 'utf-8')
      const mem: Memories = JSON.parse(data)
      this.cache.set(worldId, mem)
      return mem
    } catch {
      return {}
    }
  }

  async save(worldId: string, data: Memories): Promise<void> {
    this.cache.set(worldId, data)
    const dir = path.join(DATA_DIR, 'worlds', worldId)
    await fs.mkdir(dir, { recursive: true })
    await fs.writeFile(this.getFilePath(worldId), JSON.stringify(data, null, 2))
  }

  invalidateCache(worldId: string): void {
    this.cache.delete(worldId)
  }
}

export const memoriesRepository = new MemoriesRepository()
