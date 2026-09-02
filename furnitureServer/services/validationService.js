import FurnitureTemplate from '../models/FurnitureTemplate.js'
import FurniturePart from '../models/FurniturePart.js'

// Checks required slots, part availability, and template/slot compatibility
// before a configuration can be saved, priced, or added to a cart
// (roadmap item 47 / 36 "compatibility engine").
export async function validateConfiguration({ templateId, selection }) {
  const errors = []
  const template = await FurnitureTemplate.findById(templateId)
  if (!template) return { valid: false, errors: ['Unknown template'] }

  for (const slot of template.slots) {
    if (slot.required && !selection.parts?.[slot.id]) {
      errors.push(`Slot "${slot.label}" is required but nothing was selected.`)
    }
  }

  const partIds = Object.values(selection.parts || {}).filter(Boolean)
  const parts = await FurniturePart.find({ _id: { $in: partIds } })
  const partById = Object.fromEntries(parts.map((p) => [String(p._id), p]))

  for (const [slotId, partId] of Object.entries(selection.parts || {})) {
    const part = partById[String(partId)]
    if (!part) {
      errors.push(`Selected part for "${slotId}" no longer exists.`)
      continue
    }
    if (!part.active) errors.push(`"${part.name}" is no longer available.`)
    if (!part.compatibleFurniture.includes(template.slug)) {
      errors.push(`"${part.name}" isn't compatible with ${template.name}.`)
    }
    if (!part.compatibleSlots.includes(slotId)) {
      errors.push(`"${part.name}" can't be placed in slot "${slotId}".`)
    }
  }

  return { valid: errors.length === 0, errors }
}
