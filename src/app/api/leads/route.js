import { NextResponse } from "next/server";
import connectDB from "@/lib/dbConnect";
import Lead from "@/models/lead.model";

/* ═══════ GET ═══════ */
export async function GET() {
  try {
    await connectDB();
    const leads = await Lead.find()
      .sort({ createdAt: -1 })
      .populate("propertyId", "title featuredImage location price propertyType")
      .lean();
    return NextResponse.json(leads);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/* ═══════ POST ═══════ */
export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.name || !body.phone) {
      return NextResponse.json(
        { error: "Name and phone required" },
        { status: 400 }
      );
    }

    const lead = await Lead.create(body);
    return NextResponse.json(lead);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/* ═══════ PATCH ═══════ */
export async function PATCH(req) {
  try {
    await connectDB();
    const { id, status } = await req.json();

    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 });
    }

    const updated = await Lead.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/* ═══════ DELETE ═══════ */
export async function DELETE(req) {
  try {
    await connectDB();
    const { id } = await req.json();

    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 });
    }

    await Lead.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}