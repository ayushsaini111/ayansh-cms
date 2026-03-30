import { NextResponse } from "next/server";
import connectDB from "@/lib/dbConnect";
import Review from "@/models/review.model";

/* ═══════ GET ═══════ */
export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const publicOnly = searchParams.get("public");

    if (id) {
      const review = await Review.findById(id).lean();
      if (!review)
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      return NextResponse.json(review);
    }

    const filter = {};
    if (publicOnly === "true") filter.showOnFrontend = true;

    const reviews = await Review.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(reviews);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/* ═══════ POST ═══════ */
export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.name || !body.designation || !body.reviewText || !body.profileImage) {
      return NextResponse.json(
        { error: "All fields required" },
        { status: 400 }
      );
    }

    const review = await Review.create(body);
    return NextResponse.json(review);
  } catch (err) {
    console.error("❌ Review POST:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/* ═══════ PUT ═══════ */
export async function PUT(req) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.id)
      return NextResponse.json({ error: "ID required" }, { status: 400 });

    const { id, ...data } = body;

    const updated = await Review.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/* ═══════ PATCH (toggle visibility) ═══════ */
export async function PATCH(req) {
  try {
    await connectDB();
    const { id, showOnFrontend } = await req.json();

    if (!id)
      return NextResponse.json({ error: "ID required" }, { status: 400 });

    const updated = await Review.findByIdAndUpdate(
      id,
      { showOnFrontend },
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

    if (!id)
      return NextResponse.json({ error: "ID required" }, { status: 400 });

    await Review.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}