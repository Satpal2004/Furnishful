import 'dotenv/config'
import mongoose from 'mongoose'
import FurnitureTemplate from '../models/FurnitureTemplate.js'
import FurniturePart from '../models/FurniturePart.js'
import FurnitureMaterial from '../models/FurnitureMaterial.js'

// Seeds a real database with data matching the frontend's static demo
// catalogue (frontend/src/data/demoData.js), so the two stay conceptually
// in sync even though the frontend demo doesn't fetch from this API yet.
// Run with: npm run seed  (make sure MONGO_URI is set first)
async function run() {
  if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI (see .env.example) before seeding')
  await mongoose.connect(process.env.MONGO_URI)

  await Promise.all([
    FurnitureTemplate.deleteMany({ slug: 'arco-modular-sofa' }),
    FurniturePart.deleteMany({ compatibleFurniture: 'arco-modular-sofa' }),
    FurnitureMaterial.deleteMany({
      slug: { $in: ['oak', 'walnut', 'teak', 'ash', 'beige', 'grey', 'charcoal', 'rust'] },
    }),
  ])

  const template = await FurnitureTemplate.create({
    name: 'Arco Modular Sofa',
    slug: 'arco-modular-sofa',
    category: 'sofa',
    basePrice: 40000,
    slots: [
      { id: 'left-arm', label: 'Left Arm', category: 'arms', required: true },
      { id: 'right-arm', label: 'Right Arm', category: 'arms', required: true },
      { id: 'back', label: 'Back', category: 'back', required: true },
      { id: 'legs', label: 'Legs', category: 'legs', required: true },
    ],
  })

  const armDefs = [
    { name: 'Modern Arm', slug: 'arm-modern', price: 6500 },
    { name: 'Slim Arm', slug: 'arm-slim', price: 5000 },
    { name: 'Rounded Arm', slug: 'arm-rounded', price: 8000 },
  ]
  const backDefs = [
    { name: 'Low Back', slug: 'back-low', price: 7000 },
    { name: 'Medium Back', slug: 'back-medium', price: 9000 },
    { name: 'High Back', slug: 'back-high', price: 11500 },
  ]
  const legDefs = [
    { name: 'Wood Block Legs', slug: 'leg-block', price: 2200 },
    { name: 'Tapered Wood Legs', slug: 'leg-tapered', price: 2800 },
    { name: 'Metal Legs', slug: 'leg-metal', price: 3600 },
  ]

  await FurniturePart.insertMany([
    ...armDefs.map((a) => ({
      name: a.name,
      slug: a.slug,
      category: 'arms',
      price: a.price,
      compatibleFurniture: ['arco-modular-sofa'],
      compatibleSlots: ['left-arm', 'right-arm'],
      materialSlots: ['wood', 'upholstery'],
      connectorType: 'sofa-arm-v1',
    })),
    ...backDefs.map((b) => ({
      name: b.name,
      slug: b.slug,
      category: 'back',
      price: b.price,
      compatibleFurniture: ['arco-modular-sofa'],
      compatibleSlots: ['back'],
      materialSlots: ['wood', 'upholstery'],
      connectorType: 'sofa-back-v1',
    })),
    ...legDefs.map((l) => ({
      name: l.name,
      slug: l.slug,
      category: 'legs',
      price: l.price,
      compatibleFurniture: ['arco-modular-sofa'],
      compatibleSlots: ['legs'],
      materialSlots: [l.slug === 'leg-metal' ? 'metal' : 'wood'],
      connectorType: 'sofa-leg-v1',
    })),
  ])

  await FurnitureMaterial.insertMany([
    { name: 'Natural Oak', slug: 'oak', type: 'wood', color: '#c9a876', roughness: 0.55, priceModifier: 0 },
    { name: 'American Walnut', slug: 'walnut', type: 'wood', color: '#5a3a24', roughness: 0.48, priceModifier: 4500 },
    { name: 'Golden Teak', slug: 'teak', type: 'wood', color: '#9c6b3e', roughness: 0.5, priceModifier: 5200 },
    { name: 'Whitewashed Ash', slug: 'ash', type: 'wood', color: '#d8cdb9', roughness: 0.6, priceModifier: 3000 },
    { name: 'Warm Beige', slug: 'beige', type: 'upholstery', color: '#d9c7a8', priceModifier: 0 },
    { name: 'Slate Grey', slug: 'grey', type: 'upholstery', color: '#8a8b86', priceModifier: 1500 },
    { name: 'Charcoal', slug: 'charcoal', type: 'upholstery', color: '#3a3a3a', priceModifier: 2200 },
    { name: 'Burnt Rust', slug: 'rust', type: 'upholstery', color: '#8a4326', priceModifier: 2600 },
  ])

  console.log(`Seeded template "${template.slug}" with parts and materials.`)
  await mongoose.disconnect()
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
