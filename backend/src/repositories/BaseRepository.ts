import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
export const DATA_DIR = path.resolve(__dirname, '..', '..', '..', 'data')
export const SETTINGS_PATH = path.join(DATA_DIR, 'settings.json')

export abstract class BaseRepository<T extends { id: string }> {
  protected abstract fileName: string
  protected cache: Map<string, T[]> = new Map()

  private getFilePath(worldId: string): string {
    return path.join(DATA_DIR, 'worlds', worldId, this.fileName)
  }

  async load(worldId: string): Promise<T[]> {
    const cached = this.cache.get(worldId)
    if (cached) return cached
    try {
      const data = await fs.readFile(this.getFilePath(worldId), 'utf-8')
      const items: T[] = JSON.parse(data)
      this.cache.set(worldId, items)
      return items
    } catch {
      return []
    }
  }

  async save(worldId: string, data: T[]): Promise<void> {
    this.cache.set(worldId, data)
    const dir = path.join(DATA_DIR, 'worlds', worldId)
    await fs.mkdir(dir, { recursive: true })
    await fs.writeFile(this.getFilePath(worldId), JSON.stringify(data, null, 2))
  }

  async create(worldId: string, item: T): Promise<T> {
    const items = await this.load(worldId)
    items.push(item)
    await this.save(worldId, items)
    return item
  }

  async update(worldId: string, id: string, updates: Partial<T>): Promise<T | null> {
    const items = await this.load(worldId)
    const index = items.findIndex((i) => i.id === id)
    if (index === -1) return null
    items[index] = { ...items[index], ...updates }
    await this.save(worldId, items)
    return items[index]
  }

  async delete(worldId: string, id: string): Promise<boolean> {
    const items = await this.load(worldId)
    const filtered = items.filter((i) => i.id !== id)
    if (filtered.length === items.length) return false
    await this.save(worldId, filtered)
    return true
  }

  async find(worldId: string, predicate: (item: T) => boolean): Promise<T[]> {
    const items = await this.load(worldId)
    return items.filter(predicate)
  }

  async findById(worldId: string, id: string): Promise<T | undefined> {
    const items = await this.load(worldId)
    return items.find((i) => i.id === id)
  }

  invalidateCache(worldId: string): void {
    this.cache.delete(worldId)
  }
}
