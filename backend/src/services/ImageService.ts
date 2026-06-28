import fs from 'fs/promises'
import path from 'path'
import { sceneRepository } from '../repositories'
import { DATA_DIR, SETTINGS_PATH } from '../repositories/BaseRepository'
import { promptBuilder } from './PromptBuilder'
import type { World, Character, Scene, AppSettings } from '../../../shared/types'

export class ImageService {
  private pendingGeneration: Map<string, AbortController> = new Map()

  async getImageApiUrl(): Promise<string> {
    const envUrl = process.env.IMAGE_API_URL
    if (envUrl) return envUrl
    try {
      const data = await fs.readFile(SETTINGS_PATH, 'utf-8')
      const parsed: AppSettings = JSON.parse(data)
      if (parsed.imageApiUrl) return parsed.imageApiUrl
    } catch {}
    return ''
  }

  async generateImage(world: World, characters: Character[], scene: Scene, sceneSummary: string): Promise<string | null> {
    const worldId = world.id
    const imageApiUrl = await this.getImageApiUrl()
    if (!imageApiUrl) {
      console.error('[ImageService] No imageApiUrl configured')
      return null
    }

    const existing = this.pendingGeneration.get(worldId)
    if (existing) existing.abort()

    const controller = new AbortController()
    this.pendingGeneration.set(worldId, controller)

    const prompt = promptBuilder.build(world, characters, scene, sceneSummary)

    try {
      const response = await fetch(`${imageApiUrl.replace(/\/+$/, '')}/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          negative_prompt: '',
          steps: 2,
          width: 768,
          height: 432,
        }),
        signal: controller.signal,
      })
      if (!response.ok) return null

      const data = await response.json()
      if (!data.success || !data.image) return null

      const buffer = Buffer.from(data.image, 'base64')
      const fileName = `scene_${Date.now()}.png`
      const worldDir = path.join(DATA_DIR, 'worlds', worldId)
      await fs.mkdir(worldDir, { recursive: true })
      await fs.writeFile(path.join(worldDir, fileName), buffer)
      const imageUrl = `/api/images/${worldId}/${fileName}`

      await sceneRepository.save(worldId, {
        ...scene,
        image: imageUrl,
        lastGenerated: new Date().toISOString(),
        sceneSummary,
      })

      return imageUrl
    } catch (e: any) {
      console.error('Image gen error:', e?.message || e)
      return null
    } finally {
      this.pendingGeneration.delete(worldId)
    }
  }

  async shouldGenerate(world: World, previousScene: Scene, currentScene: Partial<Scene>, worldChanges: Partial<World>): Promise<boolean> {
    if (worldChanges.location && worldChanges.location !== world.location) return true
    if (worldChanges.weather && worldChanges.weather !== world.weather) return true
    if (previousScene.lighting && currentScene.lighting && currentScene.lighting !== previousScene.lighting) return true
    if (previousScene.camera && currentScene.camera && currentScene.camera !== previousScene.camera) return true
    return false
  }
}

export const imageService = new ImageService()
