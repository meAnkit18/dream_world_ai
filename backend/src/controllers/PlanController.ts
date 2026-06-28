import { Request, Response } from 'express'
import { planRepository } from '../repositories/PlanRepository'
import { worldEngine } from '../services/WorldEngine'
import { characterEngine } from '../services/CharacterEngine'
import { relationshipEngine } from '../services/RelationshipEngine'
import { llmService } from '../services/LlmService'
import { imageService } from '../services/ImageService'
import { promptBuilder } from '../services/PromptBuilder'
import { sceneRepository } from '../repositories'
import { io } from '../index'

export class PlanController {
  async generate(req: Request, res: Response) {
    try {
      const { scenario } = req.body
      if (!scenario) {
        res.status(400).json({ error: 'scenario is required' })
        return
      }

      const planId = `plan_${Date.now()}`
      const now = new Date().toISOString()

      const worldResult = await llmService.generateJson<{
        title?: string; location?: string; weather?: string; time?: string;
        scene?: string; objects?: string[]; environment?: string;
      }>(
        'You are a world generation engine. Extract structured world data as JSON with fields: title, location, weather, time, scene, objects (array of strings), environment.',
        scenario,
      )

      let title = scenario.slice(0, 60)
      let location = ''
      let weather = ''
      let time = ''
      let scene = ''
      let objects: string[] = []
      let environment = ''

      if (worldResult) {
        title = worldResult.title || title
        location = worldResult.location || ''
        weather = worldResult.weather || ''
        time = worldResult.time || ''
        scene = worldResult.scene || ''
        objects = worldResult.objects || []
        environment = worldResult.environment || ''
      }

      const characters = await llmService.generateJson<any[]>(
        'You are a character generation engine. Generate 3-5 characters as a JSON array. Each character has: name, age, gender, appearance, personality, speakingStyle, goal, secrets (string), likes (array of strings), dislikes (array of strings), emotion, energy (0-100).',
        scenario,
      )

      const plan = {
        id: planId,
        scenario,
        title,
        location,
        weather,
        time,
        scene,
        objects,
        environment,
        characters: (characters || []).map((c: any) => ({
          name: c.name || 'Unknown',
          age: c.age || 20,
          gender: c.gender || 'unknown',
          appearance: c.appearance || '',
          personality: c.personality || '',
          speakingStyle: c.speakingStyle || '',
          goal: c.goal || '',
          secrets: c.secrets || '',
          likes: c.likes || [],
          dislikes: c.dislikes || [],
          emotion: c.emotion || 'neutral',
          energy: c.energy ?? 100,
        })),
        createdAt: now,
      }

      await planRepository.save(plan)
      res.status(201).json(plan)
    } catch (error) {
      console.error('Plan generation error:', error)
      res.status(500).json({ error: 'Failed to generate plan' })
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { planId } = req.params
      const { scenario } = req.body
      if (!scenario) {
        res.status(400).json({ error: 'scenario is required' })
        return
      }

      const existing = await planRepository.load(planId as string)
      if (!existing) {
        res.status(404).json({ error: 'Plan not found' })
        return
      }

      const worldResult = await llmService.generateJson<{
        title?: string; location?: string; weather?: string; time?: string;
        scene?: string; objects?: string[]; environment?: string;
      }>(
        'You are a world generation engine. Extract structured world data as JSON with fields: title, location, weather, time, scene, objects (array of strings), environment.',
        scenario,
      )

      let title = existing.title
      let location = existing.location
      let weather = existing.weather
      let time = existing.time
      let scene = existing.scene
      let objects = existing.objects
      let environment = existing.environment

      if (worldResult) {
        if (worldResult.title) title = worldResult.title
        if (worldResult.location) location = worldResult.location
        if (worldResult.weather) weather = worldResult.weather
        if (worldResult.time) time = worldResult.time
        if (worldResult.scene) scene = worldResult.scene
        if (worldResult.objects) objects = worldResult.objects
        if (worldResult.environment) environment = worldResult.environment
      }

      const characters = await llmService.generateJson<any[]>(
        'You are a character generation engine. Generate 3-5 characters as a JSON array. Each character has: name, age, gender, appearance, personality, speakingStyle, goal, secrets (string), likes (array of strings), dislikes (array of strings), emotion, energy (0-100).',
        scenario,
      )

      const updatedPlan = {
        ...existing,
        scenario,
        title,
        location,
        weather,
        time,
        scene,
        objects,
        environment,
        characters: (characters || []).map((c: any) => ({
          name: c.name || 'Unknown',
          age: c.age || 20,
          gender: c.gender || 'unknown',
          appearance: c.appearance || '',
          personality: c.personality || '',
          speakingStyle: c.speakingStyle || '',
          goal: c.goal || '',
          secrets: c.secrets || '',
          likes: c.likes || [],
          dislikes: c.dislikes || [],
          emotion: c.emotion || 'neutral',
          energy: c.energy ?? 100,
        })),
      }

      await planRepository.save(updatedPlan)
      res.json(updatedPlan)
    } catch (error) {
      console.error('Plan update error:', error)
      res.status(500).json({ error: 'Failed to update plan' })
    }
  }

  async confirm(req: Request, res: Response) {
    try {
      const { planId } = req.params

      const plan = await planRepository.load(planId as string)
      if (!plan) {
        res.status(404).json({ error: 'Plan not found' })
        return
      }

      const world = await worldEngine.createWorld(plan.scenario)

      await worldEngine.updateWorld(world.id, {
        title: plan.title,
        location: plan.location,
        weather: plan.weather,
        time: plan.time,
        scene: plan.scene,
        objects: plan.objects,
        environment: plan.environment,
      })

      const createdChars = await Promise.all(
        plan.characters.map((c, i) =>
          characterEngine.addCharacter(world.id, {
            id: `char_${i + 1}`,
            name: c.name,
            age: c.age,
            gender: c.gender,
            appearance: c.appearance,
            personality: c.personality,
            speakingStyle: c.speakingStyle,
            emotion: c.emotion,
            goal: c.goal,
            secrets: c.secrets,
            likes: c.likes,
            dislikes: c.dislikes,
            inventory: [],
            location: plan.location,
            status: 'active',
            energy: c.energy,
            memorySummary: '',
            relationships: {},
          }),
        ),
      )

      const charIds = createdChars.map((c) => c.id)
      await Promise.all(charIds.map((id) => relationshipEngine.initializeCharacter(world.id, id, charIds)))

      const updatedWorld = await worldEngine.getWorld(world.id)

      const scene = (await sceneRepository.load(world.id)) || { sceneDescription: '', camera: '', lighting: '', image: '', lastGenerated: '' }
      const sceneSummary = promptBuilder.updateSummary(undefined, `The world of "${plan.title}" begins at ${plan.location}. ${plan.scene}`)
      const imageUrl = await imageService.generateImage(updatedWorld!, createdChars, scene, sceneSummary)

      io.to(world.id).emit('world_created', updatedWorld)
      if (imageUrl) io.to(world.id).emit('image_updated', { image: imageUrl })

      await planRepository.delete(planId as string)

      res.status(201).json(updatedWorld)
    } catch (error) {
      console.error('Plan confirm error:', error)
      res.status(500).json({ error: 'Failed to confirm plan' })
    }
  }

  async patch(req: Request, res: Response) {
    try {
      const { planId } = req.params
      const patches = req.body
      const existing = await planRepository.load(planId as string)
      if (!existing) {
        res.status(404).json({ error: 'Plan not found' })
        return
      }
      const updated = { ...existing, ...patches }
      await planRepository.save(updated)
      res.json(updated)
    } catch (error) {
      console.error('Plan patch error:', error)
      res.status(500).json({ error: 'Failed to patch plan' })
    }
  }

  async get(req: Request, res: Response) {
    try {
      const { planId } = req.params
      const plan = await planRepository.load(planId as string)
      if (!plan) {
        res.status(404).json({ error: 'Plan not found' })
        return
      }
      res.json(plan)
    } catch (error) {
      res.status(500).json({ error: 'Failed to get plan' })
    }
  }
}
