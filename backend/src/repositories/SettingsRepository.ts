import fs from 'fs/promises'
import path from 'path'
import type { AppSettings } from '../../../shared/types'
import { DATA_DIR } from './BaseRepository'

const SETTINGS_PATH = path.join(DATA_DIR, 'settings.json')

const defaults: AppSettings = {
  llmApiKey: process.env.LLM_API_KEY || '',
  imageApiUrl: process.env.IMAGE_API_URL || '',
}

export class SettingsRepository {
  private cache: AppSettings | null = null

  async load(): Promise<AppSettings> {
    if (this.cache) return this.cache
    try {
      const data = await fs.readFile(SETTINGS_PATH, 'utf-8')
      const parsed: AppSettings = { ...defaults, ...JSON.parse(data) }
      this.cache = parsed
      return parsed
    } catch {
      return defaults
    }
  }

  async save(settings: AppSettings): Promise<AppSettings> {
    this.cache = settings
    await fs.mkdir(path.dirname(SETTINGS_PATH), { recursive: true })
    await fs.writeFile(SETTINGS_PATH, JSON.stringify(settings, null, 2))
    return settings
  }
}

export const settingsRepository = new SettingsRepository()
