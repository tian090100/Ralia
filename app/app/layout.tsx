import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ralia — Kelola Venue Olahraga",
  description: "Jadwal lapangan, booking, dan pembayaran venue olahraga.",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased">{children}</body>
    </html>
  );
}

