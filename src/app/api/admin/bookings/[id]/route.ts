import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { mutateStudioDb } from "@/lib/store";
import type { BookingStatus } from "@/types/studio";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as { status?: BookingStatus };

  if (body.status !== "CONFIRMED" && body.status !== "PENDING_CALL") {
    return NextResponse.json(
      { error: "Invalid booking status." },
      { status: 400 }
    );
  }

  const updated = await mutateStudioDb((db) => {
    const idx = db.bookings.findIndex((b) => b.id === id);
    if (idx === -1) return null;
    db.bookings[idx] = { ...db.bookings[idx], status: body.status! };
    return db;
  });

  if (!updated) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  return NextResponse.json(updated);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  const updated = await mutateStudioDb((db) => {
    const before = db.bookings.length;
    db.bookings = db.bookings.filter((b) => b.id !== id);
    return db.bookings.length === before ? null : db;
  });

  if (!updated) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  return NextResponse.json(updated);
}
