import { Request, Response } from 'express'
import { worldEngine } from '../services/WorldEngine'
import { characterEngine } from '../services/CharacterEngine'
import { relationshipEngine } from '../services/RelationshipEngine'
import { llmService } from '../services/LlmService'
import { io } from '../index'

export class WorldController {
  async create(req: Request, res: Response) {
    try {
      const { scenario } = req.body
      if (!scenario) {
        res.status(400).json({ error: 'scenario is required' })
        return
      }

      const world = await worldEngine.createWorld(scenario)

      const worldResult = await llmService.generateJson<{
        location?: string; weather?: string; time?: string;
        scene?: string; objects?: string[]; environment?: string;
      }>(
        'You are a world generation engine. Extract structured world data as JSON with fields: location, weather, time, scene, objects (array of strings), environment.',
        scenario,
      )

      if (worldResult) {
        await worldEngine.updateWorld(world.id, {
          location: worldResult.location || '',
          weather: worldResult.weather || '',
          time: worldResult.time || '',
          scene: worldResult.scene || '',
          environment: worldResult.environment || '',
          objects: worldResult.objects || [],
        })
      }

      const chars = await llmService.generateJson<any[]>(
        'You are a character generation engine. Generate 3-5 characters as a JSON array. Each character has: name, age, gender, appearance, personality, speakingStyle, goal, secrets (string), likes (array of strings), dislikes (array of strings), emotion, energy (0-100).',
        scenario,
      )

      if (chars && chars.length > 0) {
        try {
          const createdChars = await Promise.all(
            chars.map((c, i) =>
              characterEngine.addCharacter(world.id, {
                id: `char_${i + 1}`,
                name: c.name || `Character ${i + 1}`,
                age: c.age || 20,
                gender: c.gender || 'unknown',
                appearance: c.appearance || '',
                personality: c.personality || '',
                speakingStyle: c.speakingStyle || '',
                emotion: c.emotion || 'neutral',
                goal: c.goal || '',
                secrets: c.secrets || '',
                likes: c.likes || [],
                dislikes: c.dislikes || [],
                inventory: [],
                location: c.location || c.currentLocation || world.location,
                status: 'active',
                energy: c.energy ?? 100,
                memorySummary: '',
                relationships: {},
              }),
            ),
          )

          const charIds = createdChars.map((c) => c.id)
          await Promise.all(charIds.map((id) => relationshipEngine.initializeCharacter(world.id, id, charIds)))
        } catch (e: any) { console.error('Character creation error:', e?.message || e) }
      }

      const updatedWorld = await worldEngine.getWorld(world.id)
      io.to(world.id).emit('world_created', updatedWorld)

      res.status(201).json(updatedWorld)
    } catch (error) {
      res.status(500).json({ error: 'Failed to create world' })
    }
  }

  async list(_req: Request, res: Response) {
    try {
      const worlds = await worldEngine.listWorlds()
      res.json(worlds)
    } catch (error) {
      res.status(500).json({ error: 'Failed to list worlds' })
    }
  }

  async get(req: Request, res: Response) {
    try {
      const { worldId } = req.params
      const world = await worldEngine.getWorld(worldId as string)
      if (!world) {
        res.status(404).json({ error: 'World not found' })
        return
      }
      res.json(world)
    } catch (error) {
      res.status(500).json({ error: 'Failed to get world' })
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { worldId } = req.params
      await worldEngine.deleteWorld(worldId as string)
      res.json({ success: true })
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete world' })
    }
  }

  async getScene(req: Request, res: Response) {
    try {
      const { worldId } = req.params
      const data = await worldEngine.getFullWorldData(worldId as string)
      res.json(data)
    } catch (error) {
      res.status(500).json({ error: 'Failed to get scene' })
    }
  }
}
