import { NextResponse } from "next/server";
import connectDB from "@/lib/dbConnect";
import Property from "@/models/property.model";

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const publicOnly = searchParams.get("public");

    if (id) {
      const property = await Property.findById(id).lean();
      if (!property) return NextResponse.json({ error: "Not found" }, { status: 404 });
      return NextResponse.json(property);
    }

    const filter = publicOnly === "true" ? { showOnFrontend: true } : {};
    const properties = await Property.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json(properties);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    console.log("📥 Full body received:", JSON.stringify(body, null, 2));

    if (!body.title?.trim())
      return NextResponse.json({ error: "Title required" }, { status: 400 });
    if (!body.images?.length)
      return NextResponse.json({ error: "Images required" }, { status: 400 });
    if (!body.description || body.description.length < 10)
      return NextResponse.json({ error: "Description too short" }, { status: 400 });

    // ✅ Explicit mapping — no spread, every field named
    const doc = {
      title:          body.title.trim(),
      location:       body.location?.trim() || "",
      price:          Number(body.price)     || 0,
      description:    body.description.trim(),
      propertyType:   body.propertyType      || "apartment",
      bedrooms:       Number(body.bedrooms)  || 0,
      bathrooms:      Number(body.bathrooms) || 0,
      area:           Number(body.area)      || 0,
      furnishing:     body.furnishing        || "unfurnished",
      facing:         body.facing            || "",
      parking:        Number(body.parking)   || 0,
      yearBuilt:      body.yearBuilt && Number(body.yearBuilt) > 1900
                        ? Number(body.yearBuilt) : null,
      amenities:      Array.isArray(body.amenities) ? body.amenities : [],
      images:         body.images,
      featuredImage:  body.images[0],
      status:         body.status            || "available",
      showOnFrontend: body.showOnFrontend === true,
    };

    console.log("💾 Saving doc:", JSON.stringify(doc, null, 2));

    const property = await Property.create(doc);
    console.log("✅ Saved with fields:", Object.keys(property.toObject()));

    return NextResponse.json(property);
  } catch (err) {
    console.error("❌ POST error:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await connectDB();
    const body = await req.json();
    if (!body.id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    const update = {
      title:          body.title?.trim(),
      location:       body.location?.trim() || "",
      price:          Number(body.price)     || 0,
      description:    body.description?.trim(),
      propertyType:   body.propertyType      || "apartment",
      bedrooms:       Number(body.bedrooms)  || 0,
      bathrooms:      Number(body.bathrooms) || 0,
      area:           Number(body.area)      || 0,
      furnishing:     body.furnishing        || "unfurnished",
      facing:         body.facing            || "",
      parking:        Number(body.parking)   || 0,
      yearBuilt:      body.yearBuilt && Number(body.yearBuilt) > 1900
                        ? Number(body.yearBuilt) : null,
      amenities:      Array.isArray(body.amenities) ? body.amenities : [],
      images:         body.images,
      featuredImage:  body.images?.[0] || body.featuredImage,
      status:         body.status,
      showOnFrontend: body.showOnFrontend === true,
    };

    const updated = await Property.findByIdAndUpdate(
      body.id,
      { $set: update },
      { new: true, runValidators: false }  // ✅ skip validators on update
    );

    return NextResponse.json(updated);
  } catch (err) {
    console.error("❌ PUT error:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    await connectDB();
    const { ids, showOnFrontend } = await req.json();
    if (!ids?.length) return NextResponse.json({ error: "IDs required" }, { status: 400 });
    await Property.updateMany({ _id: { $in: ids } }, { $set: { showOnFrontend } });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    await connectDB();
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    await Property.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}