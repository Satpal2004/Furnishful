import { Router } from 'express'
import {
  listTemplates,
  getTemplate,
  listParts,
  listMaterials,
  validateConfigurationHandler,
  priceConfigurationHandler,
  createConfiguration,
  listMyConfigurations,
  getConfiguration,
  deleteConfiguration,
} from '../controllers/configuratorController.js'

const router = Router()

router.get('/templates', listTemplates)
router.get('/templates/:id', getTemplate)

router.get('/parts', listParts)
router.get('/materials', listMaterials)

router.post('/configurations/validate', validateConfigurationHandler)
router.post('/configurations/price', priceConfigurationHandler)

router.post('/configurations', createConfiguration)
router.get('/configurations', listMyConfigurations) // TODO: protect with your existing auth middleware
router.get('/configurations/:id', getConfiguration)
router.delete('/configurations/:id', deleteConfiguration)

export default router
