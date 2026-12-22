import "@fontsource-variable/inter/index.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "./style.css";
import { property as p } from "@/data/property";
export const viewport = { viewportFit: "cover", themeColor: "#191e21" };
const description =
  "Explore the tower, furnished residences, penthouse and amenities in an interactive architectural demonstration.";
export const metadata = {
  metadataBase: new URL(p.site),
  title: p.brand + " | " + p.location,
  description,
  openGraph: { title: p.brand, description, images: ["/images/building.webp"] },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
