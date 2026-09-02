import mongoose from 'mongoose'

const furnitureConfigurationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    template: { type: mongoose.Schema.Types.ObjectId, ref: 'FurnitureTemplate', required: true },
    name: { type: String, default: 'My Design' },

    // The live, editable selection — slot id -> part id, plus material ids.
    // Re-open and re-price this at any time; if an admin changed a price,
    // this reflects the new one.
    selection: { type: mongoose.Schema.Types.Mixed, required: true },

    // Frozen at the moment the design was priced / added to cart. Orders
    // must copy THIS object (not `selection`) so a past order's price and
    // components never change retroactively — see roadmap item 26/44.
    snapshot: {
      components: mongoose.Schema.Types.Mixed,
      materials: mongoose.Schema.Types.Mixed,
      dimensions: mongoose.Schema.Types.Mixed,
      breakdown: mongoose.Schema.Types.Mixed,
      total: Number,
      currency: String,
    },

    thumbnail: String,
  },
  { timestamps: true },
)

export default mongoose.model('FurnitureConfiguration', furnitureConfigurationSchema)
