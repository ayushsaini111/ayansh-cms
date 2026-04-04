import { NextResponse } from "next/server";
import connectDB from "@/lib/dbConnect";
import Design from "@/models/design.model";

/* ═══════ GET ═══════ */
export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const category = searchParams.get("category");

    if (id) {
      const design = await Design.findById(id).lean();
      if (!design)
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      return NextResponse.json(design);
    }

    const filter = {};
    if (category && category !== "all") filter.category = category;

    const designs = await Design.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json(designs);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/* ═══════ POST ═══════ */
export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.image || !body.category) {
      return NextResponse.json(
        { error: "Image and category required" },
        { status: 400 }
      );
    }

    const design = await Design.create({
      image: body.image,
      category: body.category,
    });
    return NextResponse.json(design);
  } catch (err) {
    console.error("❌ Design POST:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/* ═══════ PUT (edit category) ═══════ */
export async function PUT(req) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.id)
      return NextResponse.json({ error: "ID required" }, { status: 400 });

    const { id, category } = body;

    if (!category || !["interior", "exterior"].includes(category)) {
      return NextResponse.json(
        { error: "Valid category required" },
        { status: 400 }
      );
    }

    const updated = await Design.findByIdAndUpdate(
      id,
      { category },
      { new: true, runValidators: true }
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

    if (!id)
      return NextResponse.json({ error: "ID required" }, { status: 400 });

    await Design.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}