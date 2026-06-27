import LogoutButton from "@/components/LogoutButton";
import ReservationTable from "@/components/ReservationTable";
import { listReservations } from "@/lib/reservations";

// Always render fresh data; this page is gated by middleware.ts.
export const dynamic = "force-dynamic";

export default function AdminDashboardPage() {
  const reservations = listReservations();
  const pending = reservations.filter((r) => r.status === "pending").length;

  return (
    <main className="container container--wide">
      <div className="topbar">
        <div>
          <p className="brand">Bella Tavola</p>
          <h1 style={{ marginBottom: 0 }}>Reservations</h1>
        </div>
        <LogoutButton />
      </div>

      <p className="lead">
        {reservations.length} total · {pending} awaiting confirmation
      </p>

      <ReservationTable reservations={reservations} />
    </main>
  );
}
