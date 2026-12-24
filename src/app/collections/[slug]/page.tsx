import React from "react";
import { notFound } from "next/navigation";
import {
  filterProducts,
  getCollectionBySlug,
  getCollections,
  getFacetOptions,
} from "@/lib/data/repository";
import { CatalogueView } from "@/components/shop/CatalogueView";
import { buildMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getCollections().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const col = getCollectionBySlug(slug);
  if (!col) return {};
  return buildMetadata({
    title: `${col.name} Collection`,
    description: col.description,
    path: `/collections/${col.slug}`,
  });
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const col = getCollectionBySlug(slug);
  if (!col) notFound();

  const products = filterProducts({ collection: col.slug });
  const facets = getFacetOptions();

  return (
    <CatalogueView
      products={products}
      facets={facets}
      eyebrow={`Collection · ${col.tagline}`}
      title={col.name}
      subtitle={col.description}
    />
  );
}
