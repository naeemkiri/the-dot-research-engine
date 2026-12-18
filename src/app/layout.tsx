import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const siteUrl = "https://thedotsearch.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "THE DOT Search — Search, Research & Explore Ideas",
    template: "%s | THE DOT Search"
  },
  description: "THE DOT Search is an independent search and research space to explore questions, examine evidence, and compare perspectives.",
  applicationName: "THE DOT Search",
  icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/icon.svg" },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  keywords: ["THE DOT Search", "philosophical search", "AI research", "deep research", "knowledge discovery", "explore perspectives", "evidence and ideas"],
  authors: [{ name: "Naeem Zulfiqar Ali" }],
  openGraph: {
    title: "THE DOT Search — Search, Research & Explore Ideas",
    description: "Question. Explore. Understand. Investigate ideas, examine evidence and discover new perspectives with THE DOT Search.",
    url: siteUrl,
    siteName: "THE DOT Search",
    type: "website",
    locale: "en_US"
  },
  twitter: {
    card: "summary",
    title: "THE DOT Search — Search, Research & Explore Ideas",
    description: "Question. Explore. Understand. Investigate ideas, examine evidence, and discover new perspectives."
  }
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": siteUrl + "/#organization",
      name: "THE DOT Search",
      url: siteUrl,
      description: "An independent search and thinking space for exploring questions, evidence, ideas and competing perspectives.",
      founder: { "@type": "Person", name: "Naeem Zulfiqar Ali" }
    },
    {
      "@type": "WebSite",
      "@id": siteUrl + "/#website",
      name: "THE DOT Search",
      url: siteUrl,
      description: "An independent search and thinking space for exploring questions, evidence, ideas and competing perspectives.",
      publisher: { "@id": siteUrl + "/#organization" },
      inLanguage: "en"
    }
  ]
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
