import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://thedotsearch.vercel.app"),
  title: {
    default: "THE DOT — Search Beyond the Obvious",
    template: "%s | THE DOT"
  },
  description: "An independent search and thinking space. Explore ideas, examine evidence, and compare perspectives with THE DOT.",
  applicationName: "THE DOT",
  openGraph: {
    title: "THE DOT — Search Beyond the Obvious",
    description: "Question. Explore. Understand. A search and thinking space for deeper questions.",
    url: "https://thedotsearch.vercel.app",
    siteName: "THE DOT",
    type: "website"
  },
  twitter: {
    card: "summary",
    title: "THE DOT — Search Beyond the Obvious",
    description: "Question. Explore. Understand."
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
