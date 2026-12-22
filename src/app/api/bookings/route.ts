import { NextResponse } from "next/server";
import { formatDateISO } from "@/lib/constants";
import {
  buildDateStatuses,
  mutateStudioDb,
  toPublicStudioPayload,
} from "@/lib/store";
import type { Booking } from "@/types/studio";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<Booking>;

    const date = (body.date || "").trim();
    const brokerName = (body.brokerName || "").trim();
    const phone = (body.phone || "").trim();
    const venue = (body.venue || "").trim();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { error: "Please select a valid available date." },
        { status: 400 }
      );
    }

    const todayISO = formatDateISO(new Date());
    if (date < todayISO) {
      return NextResponse.json(
        { error: "Cannot place a hold on a past date." },
        { status: 400 }
      );
    }

    if (!brokerName || !phone || !venue) {
      return NextResponse.json(
        {
          error:
            "Please fill in your Name, Phone Number, and Wedding Venue.",
        },
        { status: 400 }
      );
    }

    const outcome = await mutateStudioDb((db) => {
      const statuses = buildDateStatuses(db);
      const current = statuses[date];
      if (current === "CONFIRMED" || current === "BLOCKED") {
        return { conflict: true as const, db };
      }

      const booking: Booking = {
        id: `BK-${Math.floor(1050 + Math.random() * 8900)}`,
        date,
        endDate: date,
        brokerName,
        agency: (body.agency || "").trim(),
        phone,
        email: (body.email || "").trim(),
        eventType: body.eventType || "Grand Wedding (2 Days)",
        guestCount: body.guestCount || "200 - 400",
        budget: (body.budget || "").trim() || "To be discussed on call",
        venue,
        deliverables: body.deliverables || "Teaser + Full Feature + Drone",
        notes: (body.notes || "").trim(),
        status: "PENDING_CALL",
        createdAt: new Date().toISOString(),
      };

      db.bookings.unshift(booking);
      return { conflict: false as const, booking, db };
    });

    if (outcome.conflict) {
      return NextResponse.json(
        {
          error:
            "This date was just booked or blocked. Please choose another available date.",
        },
        { status: 409 }
      );
    }

    const webhookUrl = process.env.BOOKING_WEBHOOK_URL;
    if (webhookUrl) {
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "new_broker_hold",
          booking: outcome.booking,
        }),
      }).catch((err) => {
        console.warn("Booking webhook failed:", err);
      });
    }

    return NextResponse.json(
      {
        booking: {
          id: outcome.booking.id,
          date: outcome.booking.date,
          brokerName: outcome.booking.brokerName,
          phone: outcome.booking.phone,
          status: outcome.booking.status,
        },
        publicData: toPublicStudioPayload(outcome.db),
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid booking request payload." },
      { status: 400 }
    );
  }
}
