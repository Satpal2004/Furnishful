import FurnitureTemplate from '../models/FurnitureTemplate.js'
import FurniturePart from '../models/FurniturePart.js'
import FurnitureMaterial from '../models/FurnitureMaterial.js'
import FurnitureConfiguration from '../models/FurnitureConfiguration.js'
import { calculatePrice } from '../services/pricingService.js'
import { validateConfiguration } from '../services/validationService.js'

export async function listTemplates(req, res) {
  const templates = await FurnitureTemplate.find({ active: true })
  res.json(templates)
}

export async function getTemplate(req, res) {
  const template = await FurnitureTemplate.findById(req.params.id)
  if (!template) return res.status(404).json({ message: 'Template not found' })
  res.json(template)
}

export async function listParts(req, res) {
  const filter = { active: true }
  if (req.query.category) filter.category = req.query.category
  if (req.query.template) filter.compatibleFurniture = req.query.template
  const parts = await FurniturePart.find(filter)
  res.json(parts)
}

export async function listMaterials(req, res) {
  const filter = { active: true }
  if (req.query.type) filter.type = req.query.type
  const materials = await FurnitureMaterial.find(filter)
  res.json(materials)
}

export async function validateConfigurationHandler(req, res) {
  const { templateId, selection } = req.body
  const result = await validateConfiguration({ templateId, selection })
  res.json(result)
}

export async function priceConfigurationHandler(req, res) {
  const { templateId, selection } = req.body
  try {
    const price = await calculatePrice({ templateId, selection })
    res.json(price)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

export async function createConfiguration(req, res) {
  const { templateId, selection, name } = req.body

  const { valid, errors } = await validateConfiguration({ templateId, selection })
  if (!valid) return res.status(400).json({ message: 'Invalid configuration', errors })

  let price
  try {
    price = await calculatePrice({ templateId, selection })
  } catch (err) {
    return res.status(400).json({ message: err.message })
  }

  const configuration = await FurnitureConfiguration.create({
    user: req.user?._id, // wire up to your existing auth middleware
    template: templateId,
    name: name || 'My Design',
    selection,
    snapshot: {
      components: selection.parts,
      materials: selection.materials,
      dimensions: selection.dimensions,
      breakdown: price.breakdown,
      total: price.total,
      currency: price.currency,
    },
  })

  res.status(201).json(configuration)
}

export async function listMyConfigurations(req, res) {
  const configurations = await FurnitureConfiguration.find({ user: req.user?._id }).sort('-createdAt')
  res.json(configurations)
}

export async function getConfiguration(req, res) {
  const configuration = await FurnitureConfiguration.findById(req.params.id)
  if (!configuration) return res.status(404).json({ message: 'Configuration not found' })
  res.json(configuration)
}

export async function deleteConfiguration(req, res) {
  await FurnitureConfiguration.findByIdAndDelete(req.params.id)
  res.status(204).end()
};
