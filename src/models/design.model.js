import mongoose from "mongoose";

if (mongoose.models.Design) {
  delete mongoose.models.Design;
}

const designSchema = new mongoose.Schema(
  {
    image: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: ["interior", "exterior"],
      index: true,
    },
  },
  { timestamps: true }
);

designSchema.index({ createdAt: -1 });

export default mongoose.model("Design", designSchema);