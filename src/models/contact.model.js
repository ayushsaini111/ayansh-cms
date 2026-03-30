import mongoose from "mongoose";

if (mongoose.models.Contact) {
  delete mongoose.models.Contact;
}

const contactSchema = new mongoose.Schema(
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
    company: {
      type: String,
      required: true,
      enum: ["elevating", "builders", "civil", "infra"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "resolved"],
      default: "pending",
    },
  },
  { timestamps: true }
);

contactSchema.index({ createdAt: -1 });
contactSchema.index({ company: 1, status: 1 });

export default mongoose.model("Contact", contactSchema);