import {
  TEMPLATE, SIZE_OPTIONS, ARM_OPTIONS, BACK_OPTIONS,
  LEG_OPTIONS, WOOD_OPTIONS, UPHOLSTERY_OPTIONS,
} from '../data/demoData.js'

function findOrThrow(list, id, label) {
  const item = list.find((x) => x.id === id)
  if (!item) throw new Error(`Unknown ${label}: ${id}`)
  return item
}

// Pure, side-effect-free — this is what makes it possible to mirror the same
// logic in backend/services/pricingService.js. The frontend copy is for
// instant UI feedback only; per the roadmap's "never trust the frontend
// price" rule, the backend recalculates from the database before anything
// is saved, priced, or added to a cart.
export function calculatePrice(selection) {
  const size = findOrThrow(SIZE_OPTIONS, selection.sizeId, 'size')
  const arm = findOrThrow(ARM_OPTIONS, selection.armId, 'arm')
  const back = findOrThrow(BACK_OPTIONS, selection.backId, 'back')
  const leg = findOrThrow(LEG_OPTIONS, selection.legId, 'leg')
  const wood = findOrThrow(WOOD_OPTIONS, selection.woodId, 'wood')
  const upholstery = findOrThrow(UPHOLSTERY_OPTIONS, selection.upholsteryId, 'upholstery')

  const breakdown = {
    base: TEMPLATE.basePrice,
    size: size.priceModifier,
    arms: arm.price * 2, // left + right
    back: back.price,
    legs: leg.price * 4, // four legs
    wood: wood.priceModifier,
    upholstery: upholstery.priceModifier,
  }

  const total = Object.values(breakdown).reduce((sum, n) => sum + n, 0)

  return { breakdown, total, currency: TEMPLATE.currency }
}
