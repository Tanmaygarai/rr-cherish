import { Order, Product, ProductVariant, SiteSettings, StoreState } from '../types/store';
import { INITIAL_STORE_STATE } from '../data/seed';

const STORAGE_KEY = 'rr_cherish_store_v1';

export function loadStoreState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(INITIAL_STORE_STATE);
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    return {
      ...structuredClone(INITIAL_STORE_STATE),
      ...parsed,
      settings: {
        ...INITIAL_STORE_STATE.settings,
        ...(parsed.settings ?? {}),
        paymentMethods: {
          ...INITIAL_STORE_STATE.settings.paymentMethods,
          ...(parsed.settings?.paymentMethods ?? {}),
        },
        promoBanner: {
          ...INITIAL_STORE_STATE.settings.promoBanner,
          ...(parsed.settings?.promoBanner ?? {}),
        },
      },
    };
  } catch {
    return structuredClone(INITIAL_STORE_STATE);
  }
}

export function saveStoreState(state: StoreState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Unable to persist RR CHERISH store state:', err);
  }
}

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Price on request';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getProductPriceSummary(product: Product): {
  label: string;
  hasPrice: boolean;
  minPrice: number | null;
} {
  const priced = product.variants
    .map((v) => v.price)
    .filter((p): p is number => typeof p === 'number' && !Number.isNaN(p) && p >= 0);

  if (priced.length === 0) {
    return { label: 'Price on request', hasPrice: false, minPrice: null };
  }
  const min = Math.min(...priced);
  const max = Math.max(...priced);
  if (min === max) {
    return { label: formatINR(min), hasPrice: true, minPrice: min };
  }
  return { label: `${formatINR(min)} – ${formatINR(max)}`, hasPrice: true, minPrice: min };
}

export function getVariantAvailability(variant?: ProductVariant): {
  label: string;
  inStock: boolean;
  isConfigured: boolean;
} {
  if (!variant || variant.stock === null || variant.stock === undefined) {
    return { label: 'Available to order', inStock: true, isConfigured: false };
  }
  if (variant.stock <= 0) {
    return { label: 'Out of stock', inStock: false, isConfigured: true };
  }
  if (variant.stock <= 5) {
    return { label: `Only ${variant.stock} left`, inStock: true, isConfigured: true };
  }
  return { label: 'In stock', inStock: true, isConfigured: true };
}

export function generateOrderId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  return `RRC-${datePart}-${suffix}`;
}

export function buildWhatsAppUrl(settings: SiteSettings, message?: string): string {
  const cleanNumber = settings.whatsappNumber.replace(/\D/g, '');
  if (cleanNumber.length >= 10) {
    const encoded = message ? `?text=${encodeURIComponent(message)}` : '';
    return `https://wa.me/${cleanNumber}${encoded}`;
  }
  return settings.whatsappLink || 'https://wa.me/message/TLJYY37NHYNNA1';
}

export function formatOrderWhatsAppMessage(order: Order): string {
  const lines = [
    `Hello RR CHERISH, I placed an order on your website.`,
    `Order ID: ${order.orderId}`,
    `Name: ${order.customerName}`,
    `Mobile: ${order.mobile}`,
    ``,
    `Items:`,
    ...order.items.map(
      (item) =>
        `• ${item.productName} (${item.weight}) × ${item.quantity} — ${
          item.unitPrice !== null ? formatINR(item.unitPrice * item.quantity) : 'Price to confirm'
        }`
    ),
    ``,
    `Payment: ${order.paymentMethod}`,
    `Total: ${order.totalAmount !== null ? formatINR(order.totalAmount) : 'To be confirmed'}`,
    `Delivery Address: ${order.address}, ${order.district}, ${order.state} - ${order.pinCode}`,
  ];
  return lines.join('\n');
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function safeDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function safeDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

/** Light client-side hash for local-mode demo accounts before Firebase Auth is connected. */
export function simpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `lh_${Math.abs(hash).toString(36)}`;
}
