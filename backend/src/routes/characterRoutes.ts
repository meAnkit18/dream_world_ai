import { Router } from 'express'
import { CharacterController } from '../controllers/CharacterController'

const router = Router()
const controller = new CharacterController()

router.get('/:worldId', controller.list)
router.get('/:worldId/:characterId', controller.get)

export { router as characterRoutes }
