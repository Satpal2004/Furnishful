import mongoose from 'mongoose'

const slotSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    category: { type: String, required: true },
    required: { type: Boolean, default: true },
  },
  { _id: false },
)

const furnitureTemplateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    category: { type: String, required: true }, // 'sofa' | 'bed' | 'table' | ...
    basePrice: { type: Number, required: true },
    thumbnail: String,
    defaultConfiguration: { type: mongoose.Schema.Types.Mixed, default: {} },
    slots: [slotSchema],
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)

export default mongoose.model('FurnitureTemplate', furnitureTemplateSchema)
