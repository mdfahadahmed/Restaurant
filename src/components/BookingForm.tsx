"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { bookingSchema } from "@/lib/validation";

type FieldErrors = Record<string, string[] | undefined>;

export default function BookingForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setErrors({});

    const formData = new FormData(event.currentTarget);
    const raw = {
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      partySize: formData.get("partySize"),
      date: formData.get("date"),
      time: formData.get("time"),
      notes: formData.get("notes"),
    };

    // Client-side validation mirrors the server using the shared schema.
    const parsed = bookingSchema.safeParse(raw);
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data?.issues?.fieldErrors) {
          setErrors(data.issues.fieldErrors);
        }
        setFormError(data?.error ?? "Something went wrong. Please try again.");
        return;
      }

      const { id } = await res.json();
      router.push(`/reservation/${id}`);
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="name">Name</label>
        <input id="name" name="name" type="text" autoComplete="name" required />
        {errors.name && <p className="error">{errors.name[0]}</p>}
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
          {errors.email && <p className="error">{errors.email[0]}</p>}
        </div>
        <div className="field">
          <label htmlFor="phone">Phone (optional)</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" />
          {errors.phone && <p className="error">{errors.phone[0]}</p>}
        </div>
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="date">Date</label>
          <input id="date" name="date" type="date" required />
          {errors.date && <p className="error">{errors.date[0]}</p>}
        </div>
        <div className="field">
          <label htmlFor="time">Time</label>
          <input id="time" name="time" type="time" required />
          {errors.time && <p className="error">{errors.time[0]}</p>}
        </div>
      </div>

      <div className="field">
        <label htmlFor="partySize">Party size</label>
        <input
          id="partySize"
          name="partySize"
          type="number"
          min={1}
          max={50}
          defaultValue={2}
          required
        />
        {errors.partySize && <p className="error">{errors.partySize[0]}</p>}
      </div>

      <div className="field">
        <label htmlFor="notes">Special requests (optional)</label>
        <textarea id="notes" name="notes" rows={3} />
        {errors.notes && <p className="error">{errors.notes[0]}</p>}
      </div>

      {formError && <p className="error">{formError}</p>}

      <button className="btn" type="submit" disabled={submitting}>
        {submitting ? "Submitting…" : "Request reservation"}
      </button>
    </form>
  );
}
