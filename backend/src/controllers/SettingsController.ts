import { Request, Response } from 'express'
import { settingsRepository } from '../repositories'
import type { AppSettings } from '../../../shared/types'

export class SettingsController {
  async get(_req: Request, res: Response) {
    try {
      const settings = await settingsRepository.load()
      res.json(settings)
    } catch {
      res.status(500).json({ error: 'Failed to load settings' })
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { llmApiKey, imageApiUrl } = req.body
      const current = await settingsRepository.load()
      const updated: AppSettings = {
        llmApiKey: llmApiKey ?? current.llmApiKey,
        imageApiUrl: imageApiUrl ?? current.imageApiUrl,
      }
      const saved = await settingsRepository.save(updated)
      res.json(saved)
    } catch {
      res.status(500).json({ error: 'Failed to save settings' })
    }
  }
}
