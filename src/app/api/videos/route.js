import { NextResponse } from "next/server";
import connectDB from "@/lib/dbConnect";
import Video from "@/models/video.model";
import cloudinary from "@/lib/cloudinary";

export async function GET() {
  await connectDB();
  const data = await Video.find().sort({ createdAt: -1 });
  return NextResponse.json(data);
}

export async function POST(req) {
  await connectDB();
  const body = await req.json();
  if (!body.video) return NextResponse.json({ error: "Video required" }, { status: 400 });
  const data = await Video.create({ url: body.video, public_id: body.public_id || "" });
  return NextResponse.json(data);
}

export async function PUT(req) {
  await connectDB();
  const body = await req.json();

  // Delete old from Cloudinary first
  if (body.old_public_id) {
    await cloudinary.uploader
      .destroy(body.old_public_id, { resource_type: "video" })
      .catch(() => {});
  }

  const updated = await Video.findByIdAndUpdate(
    body.id,
    { url: body.url, public_id: body.public_id },
    { new: true }
  );
  return NextResponse.json(updated);
}

export async function DELETE(req) {
  await connectDB();
  const { id, public_id } = await req.json();

  if (public_id) {
    await cloudinary.uploader
      .destroy(public_id, { resource_type: "video" })
      .catch(() => {});
  }

  await Video.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}