import fs from 'fs/promises'
import path from 'path'
import type { World } from '../../../shared/types'
import { DATA_DIR } from './BaseRepository'

export class WorldRepository {
  private cache: Map<string, World> = new Map()

  private getFilePath(worldId: string): string {
    return path.join(DATA_DIR, 'worlds', worldId, 'world.json')
  }

  async listAll(): Promise<World[]> {
    const worldsDir = path.join(DATA_DIR, 'worlds')
    try {
      const entries = await fs.readdir(worldsDir, { withFileTypes: true })
      const dirs = entries.filter((e) => e.isDirectory())
      const worlds: World[] = []
      for (const dir of dirs) {
        try {
          const data = await fs.readFile(path.join(worldsDir, dir.name, 'world.json'), 'utf-8')
          const world: World = JSON.parse(data)
          this.cache.set(world.id, world)
          worlds.push(world)
        } catch {
          // skip invalid world dirs
        }
      }
      return worlds.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    } catch {
      return []
    }
  }

  async load(worldId: string): Promise<World | null> {
    const cached = this.cache.get(worldId)
    if (cached) return cached
    try {
      const data = await fs.readFile(this.getFilePath(worldId), 'utf-8')
      const world: World = JSON.parse(data)
      this.cache.set(worldId, world)
      return world
    } catch {
      return null
    }
  }

  async save(world: World): Promise<void> {
    this.cache.set(world.id, world)
    const dir = path.join(DATA_DIR, 'worlds', world.id)
    await fs.mkdir(dir, { recursive: true })
    await fs.writeFile(this.getFilePath(world.id), JSON.stringify(world, null, 2))
  }

  async create(world: World): Promise<World> {
    await this.save(world)
    return world
  }

  async update(worldId: string, updates: Partial<World>): Promise<World | null> {
    const world = await this.load(worldId)
    if (!world) return null
    const updated = { ...world, ...updates }
    await this.save(updated)
    return updated
  }

  async delete(worldId: string): Promise<void> {
    this.cache.delete(worldId)
    const dir = path.join(DATA_DIR, 'worlds', worldId)
    await fs.rm(dir, { recursive: true, force: true })
  }

  invalidateCache(worldId: string): void {
    this.cache.delete(worldId)
  }
}

export const worldRepository = new WorldRepository()
