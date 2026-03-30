import { NextResponse } from "next/server";
import connectDB from "@/lib/dbConnect";
import MapSection from "@/models/map.model";

export async function GET(req) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (id) {
    const data = await MapSection.findById(id);
    if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(data);
  }
  const data = await MapSection.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json(data);
}

export async function POST(req) {
  await connectDB();
  const body = await req.json();
  if (!body.title) return NextResponse.json({ error: "Title required" }, { status: 400 });
  if (!body.image) return NextResponse.json({ error: "Image required" }, { status: 400 });
  const data = await MapSection.create(body);
  return NextResponse.json(data);
}

export async function PUT(req) {
  await connectDB();

  const body = await req.json();
  console.log("📥 Incoming body:", body); // 👈 debug

  if (!body.id) {
    return NextResponse.json({ error: "ID required" }, { status: 400 });
  }

  const updateData = {
    title: body.title,
    image: body.image,
    price: body.price,
      location: body.location,
    points: body.points,
  };

  // ✅ only update video if exists
  if (body.video !== undefined) {
    updateData.video = body.video;
  }

const updated = await MapSection.findByIdAndUpdate(
  body.id,
  {
    $set: {
      title: body.title,
      image: body.image,
      price: body.price,
      location: body.location, // ✅ force set
      points: body.points,
      ...(body.video !== undefined && { video: body.video }),
    },
  },
  {
    new: true, // ✅ use this instead (cleaner)
    runValidators: true,
  }
);

  console.log("✅ Updated:", updated); // 👈 debug

  return NextResponse.json(updated);
}

export async function DELETE(req) {
  await connectDB();
  const { id } = await req.json();
  await MapSection.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}