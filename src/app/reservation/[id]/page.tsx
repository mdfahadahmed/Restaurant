import Link from "next/link";
import { notFound } from "next/navigation";
import { getReservation } from "@/lib/reservations";

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const reservation = getReservation(id);

  if (!reservation) {
    notFound();
  }

  return (
    <main className="container">
      <p className="brand">Bella Tavola</p>
      <h1>Request received 🎉</h1>
      <p className="lead">
        Thanks, {reservation.name}. Your reservation request is{" "}
        <strong>pending</strong> — we&apos;ll email{" "}
        <strong>{reservation.email}</strong> once it&apos;s confirmed.
      </p>

      <div className="card">
        <p className="muted" style={{ marginTop: 0 }}>
          Reservation details
        </p>
        <p style={{ margin: "0.25rem 0" }}>
          <strong>Date:</strong> {reservation.date}
        </p>
        <p style={{ margin: "0.25rem 0" }}>
          <strong>Time:</strong> {reservation.time}
        </p>
        <p style={{ margin: "0.25rem 0" }}>
          <strong>Party size:</strong> {reservation.party_size}
        </p>
        {reservation.notes && (
          <p style={{ margin: "0.25rem 0" }}>
            <strong>Notes:</strong> {reservation.notes}
          </p>
        )}
        <p className="muted" style={{ fontSize: "0.8rem", marginBottom: 0 }}>
          Reference: {reservation.id}
        </p>
      </div>

      <p style={{ marginTop: "1.5rem" }}>
        <Link href="/">← Make another reservation</Link>
      </p>
    </main>
  );
}
