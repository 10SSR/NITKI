import type { MetadataRoute } from "next";
import { STORE_CONFIG } from "@/lib/config/store";
import { getAllProducts, getCollections } from "@/lib/data/repository";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = STORE_CONFIG.siteUrl;
  const staticRoutes = [
    "",
    "/new-arrivals",
    "/shop",
    "/about",
    "/contact",
    "/faq",
    "/size-guide",
    "/shipping",
    "/returns-exchange",
    "/privacy",
    "/terms",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
  }));

  const collectionRoutes = getCollections().map((c) => ({
    url: `${base}/collections/${c.slug}`,
    lastModified: new Date(),
  }));

  const productRoutes = getAllProducts().map((p) => ({
    url: `${base}/products/${p.slug}`,
    lastModified: new Date(p.createdAt),
  }));

  return [...staticRoutes, ...collectionRoutes, ...productRoutes];
}
