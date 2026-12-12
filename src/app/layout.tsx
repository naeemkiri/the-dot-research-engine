import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const siteUrl = "https://thedotsearch.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "THE DOT Search Search — Search, Research & Explore Ideas",
    template: "%s | THE DOT Search Search"
  },
  description: "THE DOT Search Search is an independent search and thinking space. Explore ideas, examine evidence, follow questions and compare perspectives to understand more deeply.",
  applicationName: "THE DOT Search Search",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  keywords: ["THE DOT Search Search", "philosophical search engine", "AI research", "deep research", "knowledge discovery", "explore perspectives", "evidence and ideas"],
  authors: [{ name: "Naeem Zulfiqar Ali" }],
  openGraph: {
    title: "THE DOT Search Search — Search, Research & Explore Ideas",
    description: "Question. Explore. Understand. Investigate ideas, examine evidence and discover new perspectives with THE DOT Search Search.",
    url: siteUrl,
    siteName: "THE DOT Search Search",
    type: "website",
    locale: "en_US"
  },
  twitter: {
    card: "summary",
    title: "THE DOT Search Search — Search, Research & Explore Ideas",
    description: "Question. Explore. Understand. A space for deeper questions and discovery."
  }
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": siteUrl + "/#organization",
      name: "THE DOT Search Search",
      url: siteUrl,
      description: "An independent search and thinking space for exploring questions, evidence, ideas and competing perspectives.",
      founder: { "@type": "Person", name: "Naeem Zulfiqar Ali" }
    },
    {
      "@type": "WebSite",
      "@id": siteUrl + "/#website",
      name: "THE DOT Search Search",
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
