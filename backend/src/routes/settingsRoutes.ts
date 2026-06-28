import { Router } from 'express'
import { SettingsController } from '../controllers/SettingsController'

const router = Router()
const controller = new SettingsController()

router.get('/', controller.get)
router.put('/', controller.update)

export { router as settingsRoutes }
