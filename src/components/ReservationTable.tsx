"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Reservation, ReservationStatus } from "@/lib/reservations";

function StatusBadge({ status }: { status: ReservationStatus }) {
  return <span className={`badge badge--${status}`}>{status}</span>;
}

export default function ReservationTable({
  reservations,
}: {
  reservations: Reservation[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function updateStatus(id: string, status: ReservationStatus) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch("/api/admin/reservations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error ?? "Update failed");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  if (reservations.length === 0) {
    return <p className="muted">No reservations yet.</p>;
  }

  return (
    <>
      {error && <p className="error">{error}</p>}
      <table className="table">
        <thead>
          <tr>
            <th>Date / Time</th>
            <th>Guest</th>
            <th>Party</th>
            <th>Contact</th>
            <th>Notes</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {reservations.map((r) => {
            const busy = busyId === r.id;
            return (
              <tr key={r.id}>
                <td>
                  {r.date}
                  <br />
                  <span className="muted">{r.time}</span>
                </td>
                <td>{r.name}</td>
                <td>{r.party_size}</td>
                <td>
                  {r.email}
                  {r.phone && (
                    <>
                      <br />
                      <span className="muted">{r.phone}</span>
                    </>
                  )}
                </td>
                <td>{r.notes || <span className="muted">—</span>}</td>
                <td>
                  <StatusBadge status={r.status} />
                </td>
                <td>
                  <div className="actions">
                    {r.status !== "confirmed" && (
                      <button
                        className="btn btn--sm"
                        disabled={busy}
                        onClick={() => updateStatus(r.id, "confirmed")}
                      >
                        Confirm
                      </button>
                    )}
                    {r.status !== "cancelled" && (
                      <button
                        className="btn btn--sm btn--ghost"
                        disabled={busy}
                        onClick={() => updateStatus(r.id, "cancelled")}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
