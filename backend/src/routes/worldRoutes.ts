import { Router } from 'express'
import { WorldController } from '../controllers/WorldController'

const router = Router()
const controller = new WorldController()

router.post('/', controller.create)
router.get('/', controller.list)
router.get('/:worldId', controller.get)
router.delete('/:worldId', controller.delete)
router.get('/:worldId/scene', controller.getScene)

export { router as worldRoutes }
