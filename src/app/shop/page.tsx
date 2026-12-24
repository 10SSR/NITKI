import React from "react";
import { getAllProducts, getFacetOptions } from "@/lib/data/repository";
import { CatalogueView } from "@/components/shop/CatalogueView";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Shop All Kurtis",
  description: "Explore NITKI luxury Indian women's kurtis from XS to 6XL.",
  path: "/shop",
});

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const products = getAllProducts();
  const facets = getFacetOptions();

  return (
    <CatalogueView
      products={products}
      facets={facets}
      initialQuery={q || ""}
      eyebrow="The Full Catalogue"
      title="All Kurtis"
      subtitle="Hand-finished Chanderi, unbleached cotton mulmul, pure linen, and heirloom silk silhouettes graded from XS to 6XL."
    />
  );
}
