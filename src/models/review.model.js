import mongoose from "mongoose";

if (mongoose.models.Review) {
  delete mongoose.models.Review;
}

const reviewSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    designation: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    reviewText: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 500,
    },
    profileImage: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    showOnFrontend: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

reviewSchema.index({ createdAt: -1 });
reviewSchema.index({ showOnFrontend: 1 });

export default mongoose.model("Review", reviewSchema);