import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://thedotsearch.vercel.app"),
  title: {
    default: "THE DOT — Search Beyond the Obvious",
    template: "%s | THE DOT"
  },
  description: "An independent search and thinking space. Explore ideas, examine evidence, follow questions and compare perspectives with THE DOT.",
  applicationName: "THE DOT",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  keywords: ["philosophical search engine", "AI research", "deep research", "explore perspectives", "evidence and ideas", "THE DOT"],
  authors: [{ name: "Naeem Zulfiqar Ali" }],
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

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "THE DOT",
  url: "https://thedotsearch.vercel.app",
  description: "An independent search and thinking space for exploring questions, evidence, ideas and competing perspectives.",
  publisher: { "@type": "Person", name: "Naeem Zulfiqar Ali" }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <Analytics />
      </body>
    </html>
  );
}
