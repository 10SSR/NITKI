import React from "react";
import { filterProducts, getFacetOptions } from "@/lib/data/repository";
import { CatalogueView } from "@/components/shop/CatalogueView";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "New Arrivals",
  description: "Discover the latest kurtis fresh from the NITKI atelier.",
  path: "/new-arrivals",
});

export default function NewArrivalsPage() {
  const products = filterProducts({ newArrivals: true, sort: "newest" });
  const facets = getFacetOptions();

  return (
    <CatalogueView
      products={products}
      facets={facets}
      eyebrow="Fresh From the Loom"
      title="New Arrivals"
      subtitle="Our latest silhouettes in deep wine, antique gold, ivory mulmul, and emerald silk."
    />
  );
}
