import "@fontsource-variable/inter/index.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "./style.css";
import type { Metadata } from "next";
import { property as p } from "@/data/property";
export const viewport = { viewportFit: "cover", themeColor: "#191e21" };
const description =
  "Step inside Aurelis Residences in Dubai Harbour. Explore the tower, furnished residences, signature penthouse and rooftop amenities in an immersive 3D experience.";
const title = p.brand + " | " + p.location;
const defaultSiteUrl = "https://aurelis-residences.pages.dev";
function resolveSiteUrl(): URL {
  const value = process.env.NEXT_PUBLIC_SITE_URL;
  if (value) {
    try {
      return new URL(value);
    } catch {
      // Fall back to default URL when env var is malformed
    }
  }
  return new URL(defaultSiteUrl);
}
export const metadata: Metadata = {
  metadataBase: resolveSiteUrl(),
  title: { default: title, template: "%s | " + p.brand },
  description,
  applicationName: p.brand,
  authors: [{ name: p.agency, url: p.url }],
  creator: p.agency,
  publisher: p.agency,
  keywords: [
    "Aurelis Residences",
    "Dubai Harbour",
    "luxury residences",
    "3D real estate",
    "penthouse",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_AE",
    url: "/",
    siteName: p.brand,
    title,
    description,
    images: [
      {
        url: "/images/og-aurelis.jpg",
        width: 1200,
        height: 630,
        alt: "Aurelis Residences tower at Dubai Harbour during golden hour",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/og-aurelis.jpg"],
  },
  robots: { index: true, follow: true },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
