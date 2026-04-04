import mongoose from "mongoose";

if (mongoose.models.Hero) {
  delete mongoose.models.Hero;
}

const heroSchema = new mongoose.Schema(
  {
    media: {
      type: String,
      required: true,
    },
    mediaType: {
      type: String,
      required: true,
      enum: ["image", "video"],
    },
  },
  { timestamps: true }
);

export default mongoose.model("Hero", heroSchema);