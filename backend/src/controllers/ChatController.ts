import { Request, Response } from 'express'
import { chatEngine } from '../services/ChatEngine'
import { io } from '../index'

export class ChatController {
  async sendMessage(req: Request, res: Response) {
    try {
      const { worldId } = req.params
      const { message } = req.body
      if (!message) {
        res.status(400).json({ error: 'message is required' })
        return
      }

      const result = await chatEngine.processUserMessage(worldId as string, message)

      for (const msg of result.messages) {
        io.to(worldId).emit(
          msg.type === 'user' ? 'new_message' : 'character_reply',
          msg,
        )
      }

      if (result.sceneChanged) {
        io.to(worldId).emit('scene_updated', { sceneChanged: true })
      }

      if (result.newImage) {
        io.to(worldId).emit('image_updated', { image: result.newImage })
      }

      res.json(result)
    } catch (error) {
      res.status(500).json({ error: 'Failed to send message' })
    }
  }
}
