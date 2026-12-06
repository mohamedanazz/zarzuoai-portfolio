import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Doto, Instrument_Sans } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MotionProvider } from "@/components/ui/Reveal";
import { site } from "@/lib/site";
import { services } from "@/content/services";
import "./globals.css";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });
// Dot-matrix display face: headings read like the robot's LED visor.
const dots = Doto({ subsets: ["latin"], variable: "--font-doto", axes: ["ROND"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — AI Engineering & Automation Consultancy`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: [
    "AI automation services",
    "AI agent development",
    "business process automation",
    "custom AI development",
    "RAG application development",
    "Python backend development",
    "AI consulting",
    "n8n automation",
  ],
  authors: [{ name: site.founder.name }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: `${site.name} — AI Engineering & Automation Consultancy`,
    description: site.description,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — AI Engineering & Automation Consultancy`,
    description: site.description,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${site.url}/#organization`,
      name: site.name,
      description: site.description,
      url: site.url,
      email: site.contact.email,
      telephone: "+918122114041",
      areaServed: "Worldwide",
      address: { "@type": "PostalAddress", addressRegion: "Tamil Nadu", addressCountry: "IN" },
      founder: { "@type": "Person", name: site.founder.name, jobTitle: "Founder & AI Engineer" },
      sameAs: [site.contact.linkedin],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "AI engineering and automation services",
        itemListElement: services.map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.title, description: s.summary, url: `${site.url}/services/${s.slug}` },
        })),
      },
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      publisher: { "@id": `${site.url}/#organization` },
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${dots.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>
        <MotionProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </MotionProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
