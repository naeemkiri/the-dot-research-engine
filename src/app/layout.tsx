import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "THE DOT — Philosophical Research",
  description: "Question. Explore. Understand. An independent philosophical search and research engine.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
