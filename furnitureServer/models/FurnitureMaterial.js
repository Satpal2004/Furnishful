import mongoose from 'mongoose'

const furnitureMaterialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    type: { type: String, required: true }, // 'wood' | 'upholstery' | 'metal'
    priceModifier: { type: Number, default: 0 },
    color: String, // placeholder swatch colour until real PBR textures exist
    roughness: Number,
    textures: {
      color: String,
      normal: String,
      roughness: String,
    },
    compatibleCategories: [String],
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)

export default mongoose.model('FurnitureMaterial', furnitureMaterialSchema)
