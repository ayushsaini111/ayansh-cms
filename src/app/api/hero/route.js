import { NextResponse } from "next/server";
import connectDB from "@/lib/dbConnect";
import Hero from "@/models/hero.model";

/* ═══════ GET ═══════ */
export async function GET() {
  try {
    await connectDB();
    const hero = await Hero.findOne().sort({ createdAt: -1 }).lean();
    return NextResponse.json(hero || null);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/* ═══════ POST (create first time) ═══════ */
export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.media || !body.mediaType) {
      return NextResponse.json(
        { error: "Media and mediaType required" },
        { status: 400 }
      );
    }

    // Only allow one hero — check if exists
    const existing = await Hero.findOne();
    if (existing) {
      // Update instead
      existing.media = body.media;
      existing.mediaType = body.mediaType;
      await existing.save();
      return NextResponse.json(existing);
    }

    const hero = await Hero.create({
      media: body.media,
      mediaType: body.mediaType,
    });

    return NextResponse.json(hero);
  } catch (err) {
    console.error("❌ Hero POST:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/* ═══════ PUT (edit / replace) ═══════ */
export async function PUT(req) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.media || !body.mediaType) {
      return NextResponse.json(
        { error: "Media and mediaType required" },
        { status: 400 }
      );
    }

    const hero = await Hero.findOne();
    if (!hero) {
      return NextResponse.json(
        { error: "No hero found. Create one first." },
        { status: 404 }
      );
    }

    hero.media = body.media;
    hero.mediaType = body.mediaType;
    await hero.save();

    return NextResponse.json(hero);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}