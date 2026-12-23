export type BlenderFinishId = 'sage' | 'basalt' | 'glacier';
export type SizeLabel = '15 oz' | '20 oz';

export interface ProductSizeOption {
  label: SizeLabel;
  price: number;
  weight: string;
  scale: number;
}

export interface ProductFinish {
  id: BlenderFinishId;
  name: string;
  swatchHex: string;
  image: string;
  imageAlt: string;
  tagline: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface SingleProductData {
  name: string;
  rating: number;
  reviewCount: number;
  description: string;
  metaHighlights: string[];
  sizes: ProductSizeOption[];
  specs: ProductSpec[];
  features: {
    metric: string;
    title: string;
    description: string;
  }[];
}

export interface CartItem {
  key: string;
  finishId: BlenderFinishId;
  finishName: string;
  name: string;
  size: SizeLabel;
  price: number;
  qty: number;
  image: string;
}

export const FREE_SHIPPING_THRESHOLD = 75;

export function makeCartKey(finishId: BlenderFinishId, size: SizeLabel): string {
  return `${finishId}::${size}`;
}

export function formatUSD(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

export function clampQuantity(qty: number): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.max(1, Math.min(20, Math.round(qty)));
}

export function clampSplitPercent(pct: number): number {
  if (!Number.isFinite(pct)) return 50;
  return Math.max(0, Math.min(100, pct));
}

export function calculateCartTotals(items: CartItem[]): {
  totalQty: number;
  subtotal: number;
  remainingForFreeShipping: number;
  qualifiesForFreeShipping: boolean;
} {
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  return {
    totalQty,
    subtotal,
    remainingForFreeShipping,
    qualifiesForFreeShipping: subtotal >= FREE_SHIPPING_THRESHOLD,
  };
}

export function addItemToCart(
  items: CartItem[],
  payload: Omit<CartItem, 'key' | 'qty'>,
  qtyToAdd: number
): CartItem[] {
  const safeQty = clampQuantity(qtyToAdd);
  const key = makeCartKey(payload.finishId, payload.size);
  const existingIndex = items.findIndex((item) => item.key === key);

  if (existingIndex >= 0) {
    const next = [...items];
    const current = next[existingIndex];
    next[existingIndex] = {
      ...current,
      qty: Math.min(99, current.qty + safeQty),
    };
    return next;
  }

  return [...items, { ...payload, key, qty: safeQty }];
}

export function updateCartItemQty(
  items: CartItem[],
  key: string,
  delta: number
): CartItem[] {
  return items
    .map((item) =>
      item.key === key ? { ...item, qty: item.qty + delta } : item
    )
    .filter((item) => item.qty > 0);
}

export function removeCartItem(items: CartItem[], key: string): CartItem[] {
  return items.filter((item) => item.key !== key);
}

export function toggleWishlistFinish(
  wishlistIds: BlenderFinishId[],
  finishId: BlenderFinishId
): BlenderFinishId[] {
  if (wishlistIds.includes(finishId)) {
    return wishlistIds.filter((id) => id !== finishId);
  }
  return [...wishlistIds, finishId];
}

export function getNextFinish<T extends { id: BlenderFinishId }>(
  finishes: T[],
  activeId: BlenderFinishId
): T {
  const idx = finishes.findIndex((f) => f.id === activeId);
  if (idx < 0) return finishes[0];
  return finishes[(idx + 1) % finishes.length];
}
