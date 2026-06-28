import { Request, Response } from 'express'
import { characterEngine } from '../services/CharacterEngine'

export class CharacterController {
  async list(req: Request, res: Response) {
    try {
      const { worldId } = req.params
      const characters = await characterEngine.getCharacters(worldId as string)
      res.json(characters)
    } catch (error) {
      res.status(500).json({ error: 'Failed to list characters' })
    }
  }

  async get(req: Request, res: Response) {
    try {
      const { worldId, characterId } = req.params
      const character = await characterEngine.getCharacter(worldId as string, characterId as string)
      if (!character) {
        res.status(404).json({ error: 'Character not found' })
        return
      }
      res.json(character)
    } catch (error) {
      res.status(500).json({ error: 'Failed to get character' })
    }
  }
}
