import mongoose from "mongoose";

const mapSchema = new mongoose.Schema(
  {
    title:  { type: String, required: true },
    image:  { type: String, required: true },
video: { type: String, default: null },    // ✅ new
    price:  { type: String, required: true },
    points: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.models.MapSection || mongoose.model("MapSection", mapSchema);