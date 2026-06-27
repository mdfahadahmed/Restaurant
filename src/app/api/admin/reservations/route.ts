import { NextResponse } from "next/server";
import { statusUpdateSchema } from "@/lib/validation";
import {
  listReservations,
  updateReservationStatus,
} from "@/lib/reservations";

// Both handlers are protected by middleware.ts (requires a valid admin session).

export async function GET() {
  return NextResponse.json({ reservations: listReservations() });
}

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = statusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const updated = updateReservationStatus(parsed.data.id, parsed.data.status);
  if (!updated) {
    return NextResponse.json(
      { error: "Reservation not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
