import { NextResponse } from "next/server";
import { bookingSchema } from "@/lib/validation";
import { createReservation } from "@/lib/reservations";
import { sendConfirmationEmail } from "@/lib/email";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const reservation = createReservation(parsed.data);

  // Email failures must not fail the booking — sendConfirmationEmail never throws.
  const emailed = await sendConfirmationEmail(reservation);

  return NextResponse.json(
    { id: reservation.id, emailed },
    { status: 201 }
  );
}
