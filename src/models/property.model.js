import mongoose from "mongoose";

// ✅ Force delete cached model so schema changes take effect
if (mongoose.models.Property) {
  delete mongoose.models.Property;
}

const propertySchema = new mongoose.Schema(
  {
    title:         { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    location:      { type: String, required: true, trim: true },
    price:         { type: Number, required: true, min: 0 },
    description:   { type: String, required: true, minlength: 10, maxlength: 2000 },
    propertyType:  { type: String, default: "apartment" },   // ✅ no enum — save freely
    bedrooms:      { type: Number, default: 0 },
    bathrooms:     { type: Number, default: 0 },
    area:          { type: Number, default: 0 },
    furnishing:    { type: String, default: "unfurnished" }, // ✅ no enum
    facing:        { type: String, default: "" },            // ✅ no enum
    parking:       { type: Number, default: 0 },
    yearBuilt:     { type: Number, default: null },
    amenities:     { type: [String], default: [] },
    images:        { type: [String], validate: [(arr) => arr.length > 0, "At least one image required"] },
    featuredImage: { type: String, required: true },
    status:        { type: String, default: "available" },   // ✅ no enum
    showOnFrontend: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Property", propertySchema);