import mongoose from 'mongoose'

const furniturePartSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    category: { type: String, required: true }, // 'arms' | 'back' | 'legs' | ...
    modelUrl: String, // .glb path — populate once a real Blender export exists
    previewImage: String,
    compatibleFurniture: [String], // FurnitureTemplate slugs
    compatibleSlots: [String], // slot ids from the template
    connectorType: String,
    price: { type: Number, required: true, default: 0 },
    dimensions: {
      width: Number,
      height: Number,
      depth: Number,
    },
    materialSlots: [String], // e.g. ['wood', 'upholstery']
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)

export default mongoose.model('FurniturePart', furniturePartSchema)
