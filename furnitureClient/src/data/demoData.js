// Stand-in catalogue for the "Arco Modular Sofa" demo template.
//
// In production this exact shape is what GET /api/configurator/templates,
// /parts and /materials return from MongoDB — see backend/models/ and
// backend/seed/seedDemoSofa.js, which seed a real database with matching
// data. The frontend demo below is intentionally NOT wired to that API yet;
// see README.md "Wiring the frontend to the backend" for that step.
//
// Every part here is rendered procedurally (src/three/partBuilders.js)
// instead of loaded from a .glb, because no real Blender-exported furniture
// assets exist yet. Swapping a category over to a real model later only
// means adding a `modelUrl` field to its entry here — see
// src/three/GltfPart.jsx for the loader that's ready to use once you do.

export const TEMPLATE = {
  id: 'arco-modular-sofa',
  name: 'Arco Modular Sofa',
  category: 'sofa',
  basePrice: 40000,
  currency: '₹',
}

export const SIZE_OPTIONS = [
  { id: '2-seater', name: '2-Seater', seatModules: 2, priceModifier: 0 },
  { id: '3-seater', name: '3-Seater', seatModules: 3, priceModifier: 15000 },
  { id: '4-seater', name: '4-Seater', seatModules: 4, priceModifier: 30000 },
]

export const ARM_OPTIONS = [
  { id: 'arm-modern', name: 'Modern Arm', style: 'block', price: 6500 },
  { id: 'arm-slim', name: 'Slim Arm', style: 'slim', price: 5000 },
  { id: 'arm-rounded', name: 'Rounded Arm', style: 'rounded', price: 8000 },
]

export const BACK_OPTIONS = [
  { id: 'back-low', name: 'Low Back', heightCm: 55, price: 7000 },
  { id: 'back-medium', name: 'Medium Back', heightCm: 70, price: 9000 },
  { id: 'back-high', name: 'High Back', heightCm: 85, price: 11500 },
]

export const LEG_OPTIONS = [
  { id: 'leg-block', name: 'Wood Block Legs', style: 'block', price: 2200 },
  { id: 'leg-tapered', name: 'Tapered Wood Legs', style: 'tapered', price: 2800 },
  { id: 'leg-metal', name: 'Metal Legs', style: 'metal', price: 3600 },
]

export const WOOD_OPTIONS = [
  { id: 'oak', name: 'Natural Oak', color: '#c9a876', roughness: 0.55, priceModifier: 0 },
  { id: 'walnut', name: 'American Walnut', color: '#5a3a24', roughness: 0.48, priceModifier: 4500 },
  { id: 'teak', name: 'Golden Teak', color: '#9c6b3e', roughness: 0.5, priceModifier: 5200 },
  { id: 'ash', name: 'Whitewashed Ash', color: '#d8cdb9', roughness: 0.6, priceModifier: 3000 },
]

export const UPHOLSTERY_OPTIONS = [
  { id: 'beige', name: 'Warm Beige', color: '#d9c7a8', priceModifier: 0 },
  { id: 'grey', name: 'Slate Grey', color: '#8a8b86', priceModifier: 1500 },
  { id: 'charcoal', name: 'Charcoal', color: '#3a3a3a', priceModifier: 2200 },
  { id: 'rust', name: 'Burnt Rust', color: '#8a4326', priceModifier: 2600 },
]

// Demonstrates the "compatibility engine" described in the roadmap: rules
// live as data, not as scattered if-statements. Extend this array as more
// parts and templates are added.
export const COMPATIBILITY_RULES = [
  {
    description: 'A high back needs a modern or slim arm to look structurally right.',
    backId: 'back-high',
    allowedArmIds: ['arm-modern', 'arm-slim'],
  },
]
