import type { Metadata } from "next";
import { STORE_CONFIG } from "@/lib/config/store";
import type { Product } from "@/types/store";

export function buildMetadata(params: {
  title: string;
  description: string;
  path?: string;
}): Metadata {
  const url = `${STORE_CONFIG.siteUrl}${params.path ?? ""}`;
  return {
    title: `${params.title} | ${STORE_CONFIG.brandName}`,
    description: params.description,
    alternates: { canonical: url },
    openGraph: {
      title: `${params.title} | ${STORE_CONFIG.brandName}`,
      description: params.description,
      url,
      siteName: STORE_CONFIG.brandName,
      type: "website",
    },
  };
}

export function buildProductJsonLd(product: Product) {
  const primaryImage =
    product.media.find((m) => m.isPrimary)?.url || product.media[0]?.url || "";
  const inStock = product.variants.some((v) => v.stockQty > 0);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: primaryImage ? `${STORE_CONFIG.siteUrl}${primaryImage}` : undefined,
    sku: product.variants[0]?.sku,
    brand: {
      "@type": "Brand",
      name: STORE_CONFIG.brandName,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: (product.basePricePaise / 100).toFixed(2),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${STORE_CONFIG.siteUrl}/products/${product.slug}`,
    },
  };
}
