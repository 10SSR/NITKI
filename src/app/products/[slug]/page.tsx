import React from "react";
import { notFound } from "next/navigation";
import {
  getAllProducts,
  getProductBySlug,
  getProductsByIds,
} from "@/lib/data/repository";
import { ProductDetailClient } from "@/components/pdp/ProductDetailClient";
import { buildMetadata, buildProductJsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return getAllProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return {};
  return buildMetadata({
    title: product.name,
    description: product.subtitle,
    path: `/products/${product.slug}`,
  });
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const completeTheLook = getProductsByIds(product.completeTheLookIds || []);
  const similarProducts = getProductsByIds(product.similarIds || []);
  const jsonLd = buildProductJsonLd(product);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        product={product}
        completeTheLook={completeTheLook}
        similarProducts={similarProducts}
      />
    </>
  );
}
