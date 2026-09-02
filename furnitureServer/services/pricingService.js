import FurnitureTemplate from '../models/FurnitureTemplate.js'
import FurniturePart from '../models/FurniturePart.js'
import FurnitureMaterial from '../models/FurnitureMaterial.js'

// Authoritative price calculation. NEVER trust a price sent by the client —
// always recompute it here from current DB records before saving a
// configuration, quoting a price, or creating an order (roadmap item 44).
//
// Expects:
//   selection = {
//     parts: { 'left-arm': partId, 'right-arm': partId, back: partId, legs: partId },
//     materials: { wood: materialId, upholstery: materialId },
//     sizeModifier: number, // e.g. from a fixed set of size price tiers
//   }
//
// Note: this is a generic, schema-driven calculator for whatever slots a
// template defines. The frontend demo (src/utils/calculatePrice.js) instead
// hard-codes the one "Arco Modular Sofa" shape for simplicity, and isn't
// wired to call this endpoint yet — see README.md "Wiring the frontend to
// the backend".
export async function calculatePrice({ templateId, selection }) {
  const template = await FurnitureTemplate.findById(templateId)
  if (!template || !template.active) throw new Error('Unknown or inactive template')

  const partIds = Object.values(selection.parts || {}).filter(Boolean)
  const materialIds = Object.values(selection.materials || {}).filter(Boolean)

  const [parts, materials] = await Promise.all([
    FurniturePart.find({ _id: { $in: partIds }, active: true }),
    FurnitureMaterial.find({ _id: { $in: materialIds }, active: true }),
  ])

  const partById = Object.fromEntries(parts.map((p) => [String(p._id), p]))
  const materialById = Object.fromEntries(materials.map((m) => [String(m._id), m]))

  const breakdown = { base: template.basePrice }

  for (const [slotId, partId] of Object.entries(selection.parts || {})) {
    const part = partById[String(partId)]
    if (!part) throw new Error(`Selected part for slot "${slotId}" is unavailable`)
    const quantity = selection.quantities?.[slotId] || 1
    breakdown[slotId] = part.price * quantity
  }

  for (const [slot, materialId] of Object.entries(selection.materials || {})) {
    const material = materialById[String(materialId)]
    if (!material) throw new Error(`Selected material for "${slot}" is unavailable`)
    breakdown[`material:${slot}`] = material.priceModifier
  }

  if (selection.sizeModifier) breakdown.size = selection.sizeModifier

  const total = Object.values(breakdown).reduce((sum, n) => sum + n, 0)
  return { breakdown, total, currency: '₹' }
}
