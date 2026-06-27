import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bella Tavola — Reservations",
  description: "Book a table at Bella Tavola.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
