import { property } from "@/data/property";
export const dynamic = "force-static";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: property.site + "/sitemap.xml",
  };
}
