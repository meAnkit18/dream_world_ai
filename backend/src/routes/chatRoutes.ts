import { Router } from 'express'
import { ChatController } from '../controllers/ChatController'

const router = Router()
const controller = new ChatController()

router.post('/:worldId/message', controller.sendMessage)

export { router as chatRoutes }
