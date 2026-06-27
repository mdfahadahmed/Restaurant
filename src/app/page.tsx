import BookingForm from "@/components/BookingForm";

export default function HomePage() {
  return (
    <main className="container">
      <p className="brand">Bella Tavola</p>
      <h1>Reserve a table</h1>
      <p className="lead">
        Tell us when you&apos;d like to dine and how many are joining. We&apos;ll
        email you a confirmation once our team reviews your request.
      </p>
      <BookingForm />
    </main>
  );
}
