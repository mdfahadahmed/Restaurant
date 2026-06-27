import { randomUUID } from "node:crypto";
import { db } from "./db";
import type { BookingInput } from "./validation";

export type ReservationStatus = "pending" | "confirmed" | "cancelled";

export interface Reservation {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  party_size: number;
  date: string;
  time: string;
  notes: string | null;
  status: ReservationStatus;
  created_at: string;
}

const insertStmt = db.prepare(`
  INSERT INTO reservations
    (id, name, email, phone, party_size, date, time, notes, status, created_at)
  VALUES
    (@id, @name, @email, @phone, @party_size, @date, @time, @notes, @status, @created_at)
`);

const listStmt = db.prepare(
  `SELECT * FROM reservations ORDER BY date ASC, time ASC, created_at ASC`
);

const getByIdStmt = db.prepare(`SELECT * FROM reservations WHERE id = @id`);

const updateStatusStmt = db.prepare(
  `UPDATE reservations SET status = @status WHERE id = @id`
);

// node:sqlite returns rows as null-prototype objects. Normalize to plain typed
// objects so they serialize cleanly across the server/client component boundary.
function mapRow(row: Record<string, unknown>): Reservation {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: row.phone == null ? null : String(row.phone),
    party_size: Number(row.party_size),
    date: String(row.date),
    time: String(row.time),
    notes: row.notes == null ? null : String(row.notes),
    status: row.status as ReservationStatus,
    created_at: String(row.created_at),
  };
}

export function createReservation(input: BookingInput): Reservation {
  // Future hook: enforce availability / table capacity here before inserting.
  const reservation: Reservation = {
    id: randomUUID(),
    name: input.name,
    email: input.email,
    phone: input.phone ?? null,
    party_size: input.partySize,
    date: input.date,
    time: input.time,
    notes: input.notes ?? null,
    status: "pending",
    created_at: new Date().toISOString(),
  };

  insertStmt.run({ ...reservation });
  return reservation;
}

export function listReservations(): Reservation[] {
  return (listStmt.all() as Record<string, unknown>[]).map(mapRow);
}

export function getReservation(id: string): Reservation | undefined {
  const row = getByIdStmt.get({ id }) as Record<string, unknown> | undefined;
  return row ? mapRow(row) : undefined;
}

export function updateReservationStatus(
  id: string,
  status: ReservationStatus
): boolean {
  const result = updateStatusStmt.run({ id, status });
  return result.changes > 0;
}
