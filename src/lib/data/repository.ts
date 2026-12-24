import {
  INITIAL_BANNERS,
  INITIAL_COLLECTIONS,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_RETURNS,
} from "@/lib/data/mock-catalogue";
import type {
  Banner,
  Collection,
  Coupon,
  Order,
  OrderStatus,
  Product,
  ProductFilterParams,
  ReturnRequest,
  ReturnStatus,
} from "@/types/store";

/**
 * In-memory preview repository backed by realistic NITKI sample data.
 * Uses globalThis so dev server hot-reloads preserve orders/products created during testing.
 * When Supabase keys are configured in `.env.local`, server routes can switch seamlessly
 * to the Supabase client in `src/lib/supabase/server.ts`.
 */
interface MemoryStore {
  collections: Collection[];
  products: Product[];
  coupons: Coupon[];
  banners: Banner[];
  orders: Order[];
  returns: ReturnRequest[];
  newsletter: string[];
  contactMessages: { name: string; email: string; phone?: string; subject: string; message: string; createdAt: string }[];
  stockAlerts: { variantId: string; email: string; phone?: string; createdAt: string }[];
}

const g = globalThis as unknown as { __nitkiStore?: MemoryStore };

function getStore(): MemoryStore {
  if (!g.__nitkiStore) {
    g.__nitkiStore = {
      collections: structuredClone(INITIAL_COLLECTIONS),
      products: structuredClone(INITIAL_PRODUCTS),
      coupons: structuredClone(INITIAL_COUPONS),
      banners: structuredClone(INITIAL_BANNERS),
      orders: structuredClone(INITIAL_ORDERS),
      returns: structuredClone(INITIAL_RETURNS),
      newsletter: [],
      contactMessages: [],
      stockAlerts: [],
    };
  }
  return g.__nitkiStore;
}

export function getCollections(): Collection[] {
  return getStore()
    .collections.filter((c) => c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getCollectionBySlug(slug: string): Collection | undefined {
  return getStore().collections.find((c) => c.slug === slug);
}

export function getBanners(placement?: Banner["placement"]): Banner[] {
  return getStore()
    .banners.filter((b) => b.isActive && (!placement || b.placement === placement))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getAllProducts(includeInactive = false): Product[] {
  return getStore().products.filter((p) => includeInactive || p.isActive);
}

export function getProductBySlug(slug: string): Product | undefined {
  return getStore().products.find((p) => p.slug === slug && p.isActive);
}

export function getProductsByIds(ids: string[]): Product[] {
  const map = new Map(getStore().products.map((p) => [p.id, p]));
  return ids.map((id) => map.get(id)).filter((p): p is Product => Boolean(p && p.isActive));
}

export function filterProducts(params: ProductFilterParams): Product[] {
  let list = getAllProducts();

  if (params.collection) {
    list = list.filter((p) => p.collections.includes(params.collection!));
  }
  if (params.newArrivals) {
    list = list.filter((p) => p.isNewArrival);
  }
  if (params.q && params.q.trim()) {
    const q = params.q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.occasion.toLowerCase().includes(q) ||
        p.neckline.toLowerCase().includes(q) ||
        p.collections.some((c) => c.toLowerCase().includes(q))
    );
  }
  if (params.sizes && params.sizes.length > 0) {
    list = list.filter((p) =>
      p.variants.some((v) => v.stockQty > 0 && params.sizes!.includes(v.size))
    );
  }
  if (params.colors && params.colors.length > 0) {
    const set = new Set(params.colors.map((c) => c.toLowerCase()));
    list = list.filter((p) =>
      p.variants.some((v) => set.has(v.colorName.toLowerCase()))
    );
  }
  if (params.fabrics && params.fabrics.length > 0) {
    const set = new Set(params.fabrics.map((x) => x.toLowerCase()));
    list = list.filter((p) => set.has(p.fabric.toLowerCase()));
  }
  if (params.lengths && params.lengths.length > 0) {
    const set = new Set(params.lengths.map((x) => x.toLowerCase()));
    list = list.filter((p) => set.has(p.lengthType.toLowerCase()));
  }
  if (params.sleeves && params.sleeves.length > 0) {
    const set = new Set(params.sleeves.map((x) => x.toLowerCase()));
    list = list.filter((p) => set.has(p.sleeveType.toLowerCase()));
  }
  if (params.necklines && params.necklines.length > 0) {
    const set = new Set(params.necklines.map((x) => x.toLowerCase()));
    list = list.filter((p) => set.has(p.neckline.toLowerCase()));
  }
  if (params.fits && params.fits.length > 0) {
    const set = new Set(params.fits.map((x) => x.toLowerCase()));
    list = list.filter((p) => set.has(p.fit.toLowerCase()));
  }
  if (params.occasions && params.occasions.length > 0) {
    const set = new Set(params.occasions.map((x) => x.toLowerCase()));
    list = list.filter((p) => set.has(p.occasion.toLowerCase()));
  }
  if (params.minPrice != null) {
    list = list.filter((p) => p.basePricePaise >= params.minPrice! * 100);
  }
  if (params.maxPrice != null) {
    list = list.filter((p) => p.basePricePaise <= params.maxPrice! * 100);
  }

  switch (params.sort) {
    case "newest":
      list = [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
    case "price_asc":
      list = [...list].sort((a, b) => a.basePricePaise - b.basePricePaise);
      break;
    case "price_desc":
      list = [...list].sort((a, b) => b.basePricePaise - a.basePricePaise);
      break;
    default:
      list = [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }

  return list;
}

export function getFacetOptions() {
  const products = getAllProducts();
  const unique = <T,>(arr: T[]) => Array.from(new Set(arr)).sort();
  return {
    colors: Array.from(
      new Map(
        products.flatMap((p) =>
          p.variants.map((v) => [v.colorName, { name: v.colorName, hex: v.colorHex }])
        )
      ).values()
    ),
    fabrics: unique(products.map((p) => p.fabric)),
    lengths: unique(products.map((p) => p.lengthType)),
    sleeves: unique(products.map((p) => p.sleeveType)),
    necklines: unique(products.map((p) => p.neckline)),
    fits: unique(products.map((p) => p.fit)),
    occasions: unique(products.map((p) => p.occasion)),
  };
}

export function getCoupons(): Coupon[] {
  return getStore().coupons;
}

export function findCouponByCode(code: string): Coupon | undefined {
  return getStore().coupons.find(
    (c) => c.code.toUpperCase() === code.trim().toUpperCase()
  );
}

export function saveOrder(order: Order): Order {
  const store = getStore();
  // Decrement stock cleanly for matched variants
  for (const item of order.items) {
    const product = store.products.find((p) => p.id === item.productId);
    const variant = product?.variants.find((v) => v.id === item.variantId);
    if (variant) {
      variant.stockQty = Math.max(0, variant.stockQty - item.qty);
    }
  }
  if (order.couponCode) {
    const coup = store.coupons.find(
      (c) => c.code.toUpperCase() === order.couponCode?.toUpperCase()
    );
    if (coup) coup.usedCount += 1;
  }
  store.orders.unshift(order);
  return order;
}

export function getOrders(): Order[] {
  return getStore().orders;
}

export function getOrderByNumber(orderNumber: string): Order | undefined {
  return getStore().orders.find(
    (o) => o.orderNumber.toUpperCase() === orderNumber.trim().toUpperCase()
  );
}

export function updateOrderStatus(
  orderNumber: string,
  status: OrderStatus,
  note: string,
  trackingCarrier?: string,
  trackingAwb?: string
): Order | undefined {
  const order = getOrderByNumber(orderNumber);
  if (!order) return undefined;
  order.status = status;
  if (trackingCarrier !== undefined) order.trackingCarrier = trackingCarrier;
  if (trackingAwb !== undefined) order.trackingAwb = trackingAwb;
  order.updatedAt = new Date().toISOString();
  order.events.push({
    id: `evt-${Date.now()}`,
    status,
    note,
    createdAt: order.updatedAt,
  });
  return order;
}

export function createReturnRequest(req: Omit<ReturnRequest, "id" | "status" | "createdAt">): ReturnRequest {
  const record: ReturnRequest = {
    ...req,
    id: `ret-${Date.now()}`,
    status: "requested",
    createdAt: new Date().toISOString(),
  };
  getStore().returns.unshift(record);
  return record;
}

export function getReturnRequests(): ReturnRequest[] {
  return getStore().returns;
}

export function updateReturnStatus(id: string, status: ReturnStatus, adminNote?: string): ReturnRequest | undefined {
  const item = getStore().returns.find((r) => r.id === id);
  if (!item) return undefined;
  item.status = status;
  if (adminNote !== undefined) item.adminNote = adminNote;
  return item;
}

export function addProduct(product: Product): Product {
  getStore().products.unshift(product);
  return product;
}

export function addCoupon(coupon: Coupon): Coupon {
  getStore().coupons.unshift(coupon);
  return coupon;
}

export function addStockAlert(variantId: string, email: string, phone?: string) {
  getStore().stockAlerts.push({ variantId, email, phone, createdAt: new Date().toISOString() });
}

export function addNewsletterSubscriber(email: string) {
  const store = getStore();
  if (!store.newsletter.includes(email.toLowerCase())) {
    store.newsletter.push(email.toLowerCase());
  }
}

export function addContactMessage(msg: { name: string; email: string; phone?: string; subject: string; message: string }) {
  getStore().contactMessages.unshift({ ...msg, createdAt: new Date().toISOString() });
}

export function getLowStockVariants() {
  return getStore().products.flatMap((p) =>
    p.variants
      .filter((v) => v.stockQty <= v.lowStockThreshold)
      .map((v) => ({ productName: p.name, slug: p.slug, ...v }))
  );
}
