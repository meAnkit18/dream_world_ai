import fs from 'fs/promises'
import path from 'path'
import type { Relationships } from '../../../shared/types'
import { DATA_DIR } from './BaseRepository'

export class RelationshipsRepository {
  private cache: Map<string, Relationships> = new Map()

  private getFilePath(worldId: string): string {
    return path.join(DATA_DIR, 'worlds', worldId, 'relationships.json')
  }

  async load(worldId: string): Promise<Relationships> {
    const cached = this.cache.get(worldId)
    if (cached) return cached
    try {
      const data = await fs.readFile(this.getFilePath(worldId), 'utf-8')
      const rel: Relationships = JSON.parse(data)
      this.cache.set(worldId, rel)
      return rel
    } catch {
      return {}
    }
  }

  async save(worldId: string, data: Relationships): Promise<void> {
    this.cache.set(worldId, data)
    const dir = path.join(DATA_DIR, 'worlds', worldId)
    await fs.mkdir(dir, { recursive: true })
    await fs.writeFile(this.getFilePath(worldId), JSON.stringify(data, null, 2))
  }

  invalidateCache(worldId: string): void {
    this.cache.delete(worldId)
  }
}

export const relationshipsRepository = new RelationshipsRepository()
