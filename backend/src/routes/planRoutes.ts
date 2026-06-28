import { Router } from 'express'
import { PlanController } from '../controllers/PlanController'

const router = Router()
const controller = new PlanController()

router.post('/', controller.generate)
router.get('/:planId', controller.get)
router.put('/:planId', controller.update)
router.patch('/:planId', controller.patch)
router.post('/:planId/confirm', controller.confirm)

export { router as planRoutes }
