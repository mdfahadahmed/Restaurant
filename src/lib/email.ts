import { Resend } from "resend";
import type { Reservation } from "./reservations";

const apiKey = process.env.RESEND_API_KEY;
const fromEmail = process.env.RESEND_FROM_EMAIL ?? "reservations@example.com";

const resend = apiKey ? new Resend(apiKey) : null;

function formatWhen(reservation: Reservation): string {
  // date is YYYY-MM-DD, time is HH:MM — keep it simple and locale-safe.
  return `${reservation.date} at ${reservation.time}`;
}

/**
 * Sends a booking confirmation email. Never throws — failures are logged so a
 * booking is not lost just because email delivery hiccuped. Returns whether the
 * email was actually dispatched.
 */
export async function sendConfirmationEmail(
  reservation: Reservation
): Promise<boolean> {
  const when = formatWhen(reservation);
  const subject = `We received your reservation request for ${when}`;
  const body =
    `Hi ${reservation.name},\n\n` +
    `Thanks for your reservation request. Here are the details:\n\n` +
    `  Date/Time: ${when}\n` +
    `  Party size: ${reservation.party_size}\n` +
    (reservation.phone ? `  Phone: ${reservation.phone}\n` : "") +
    (reservation.notes ? `  Notes: ${reservation.notes}\n` : "") +
    `\nYour request is currently PENDING. We'll email you again once it's confirmed.\n\n` +
    `Reference: ${reservation.id}\n`;

  if (!resend) {
    // No API key configured — log instead of sending so local dev still works.
    console.warn(
      `[email] RESEND_API_KEY not set; would have emailed ${reservation.email}:\n${body}`
    );
    return false;
  }

  try {
    await resend.emails.send({
      from: fromEmail,
      to: reservation.email,
      subject,
      text: body,
    });
    return true;
  } catch (err) {
    console.error("[email] Failed to send confirmation email:", err);
    return false;
  }
}
