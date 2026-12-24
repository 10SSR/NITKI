import type { MetadataRoute } from "next";
import { STORE_CONFIG } from "@/lib/config/store";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: `${STORE_CONFIG.siteUrl}/sitemap.xml`,
  };
}
