import { NextResponse } from "next/server";
import connectDB from "@/lib/dbConnect";
import Contact from "@/models/contact.model";

/* ═══════ GET ═══════ */
export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const company = searchParams.get("company");

    const filter = {};
    if (company) filter.company = company;

    const contacts = await Contact.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(contacts);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/* ═══════ POST ═══════ */
export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.name || !body.phone || !body.company) {
      return NextResponse.json(
        { error: "Name, phone and company are required" },
        { status: 400 }
      );
    }

    const contact = await Contact.create({
      name: body.name,
      phone: body.phone,
      company: body.company,
      description: body.description || "",
    });

    return NextResponse.json(contact);
  } catch (err) {
    console.error("❌ Contact error:", err);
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

    const updated = await Contact.findByIdAndUpdate(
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

    await Contact.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}