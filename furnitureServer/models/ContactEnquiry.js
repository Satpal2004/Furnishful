import mongoose from "mongoose";

const contactEnquirySchema =
  new mongoose.Schema(
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      name: {
        type: String,
        required: true,
        trim: true,
      },

      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
      },

      phone: {
        type: String,
        trim: true,
        default: "",
      },

      enquiry: {
        type: String,
        required: true,
        enum: [
          "General Enquiry",
          "Furniture Order",
          "Custom Furniture",
          "Interior Project",
          "Showroom Visit",
          "Trade / Business",
        ],
      },

      message: {
        type: String,
        required: true,
        trim: true,
      },

      status: {
        type: String,
        enum: [
          "New",
          "Read",
          "Replied",
          "Closed",
        ],
        default: "New",
      },

      adminNote: {
        type: String,
        default: "",
      },
    },
    {
      timestamps: true,
    }
  );

export default mongoose.model(
  "ContactEnquiry",
  contactEnquirySchema
);