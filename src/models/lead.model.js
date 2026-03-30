import mongoose from "mongoose";

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      trim: true,
    },
    price: {
      type: String,
      trim: true,
    },
    message: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      default: null,
    },
    status: {
      type: String,
      enum: ["new", "contacted"],
      default: "new",
      index: true,
    },
  },
  { timestamps: true }
);

leadSchema.index({ createdAt: -1 });

if (process.env.NODE_ENV === "development" && mongoose.models.Lead) {
  mongoose.deleteModel("Lead");
}

export default mongoose.models.Lead || mongoose.model("Lead", leadSchema);