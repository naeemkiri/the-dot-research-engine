import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const siteUrl = "https://thedotsearch.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "THE DOT — Search, Research & Explore Ideas",
    template: "%s | THE DOT"
  },
  description: "THE DOT is an independent search and thinking space. Explore ideas, examine evidence, follow questions and compare perspectives to understand more deeply.",
  applicationName: "THE DOT",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  keywords: ["THE DOT", "philosophical search engine", "AI research", "deep research", "knowledge discovery", "explore perspectives", "evidence and ideas"],
  authors: [{ name: "Naeem Zulfiqar Ali" }],
  openGraph: {
    title: "THE DOT — Search, Research & Explore Ideas",
    description: "Question. Explore. Understand. Investigate ideas, examine evidence and discover new perspectives with THE DOT.",
    url: siteUrl,
    siteName: "THE DOT",
    type: "website",
    locale: "en_US",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "THE DOT — Search beyond the obvious" }]
  },
  twitter: {
    card: "summary_large_image",
    images: ["/opengraph-image"],
    title: "THE DOT — Search, Research & Explore Ideas",
    description: "Question. Explore. Understand. A space for deeper questions and discovery."
  }
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": siteUrl + "/#organization",
      name: "THE DOT",
      url: siteUrl,
      description: "An independent search and thinking space for exploring questions, evidence, ideas and competing perspectives.",
      founder: { "@type": "Person", name: "Naeem Zulfiqar Ali" }
    },
    {
      "@type": "WebSite",
      "@id": siteUrl + "/#website",
      name: "THE DOT",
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
