export type RouteName =
  | 'home'
  | 'shop'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'order-confirmation'
  | 'track'
  | 'about'
  | 'contact'
  | 'account'
  | 'admin'
  | 'not-found';

export type OrderStatus =
  | 'Order Placed'
  | 'Order Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'UPI' | 'Online' | 'COD';
export type PaymentStatus = 'Pending' | 'Awaiting Verification' | 'Paid' | 'Failed' | 'Refunded';

export const ORDER_STATUS_STEPS: OrderStatus[] = [
  'Order Placed',
  'Order Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  active: boolean;
}

export interface ProductVariant {
  id: string;
  weight: string;
  /** Null means admin has not configured the price yet (never invented). */
  price: number | null;
  /** Null means admin has not configured stock quantity yet (never invented). */
  stock: number | null;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  images: string[];
  variants: ProductVariant[];
  ingredients: string[];
  /** Verified product notes/benefits entered or approved by the brand admin. */
  benefits: string[];
  featured: boolean;
  active: boolean;
  badge?: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  mobile: string;
  whatsapp: string;
  email?: string;
  address: string;
  state: string;
  district: string;
  pinCode: string;
  isDefault?: boolean;
}

export interface CustomerAccount {
  id: string;
  name: string;
  email: string;
  mobile: string;
  whatsapp: string;
  role: 'customer' | 'admin';
  passwordHash?: string;
  addresses: SavedAddress[];
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  variantId: string;
  weight: string;
  unitPrice: number | null;
  quantity: number;
}

export interface Order {
  orderId: string;
  customerId?: string;
  customerName: string;
  mobile: string;
  whatsapp: string;
  email?: string;
  address: string;
  state: string;
  district: string;
  pinCode: string;
  items: OrderItem[];
  subtotal: number | null;
  hasUnpricedItems: boolean;
  deliveryCharge: number | null;
  totalAmount: number | null;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  statusHistory: { status: OrderStatus; timestamp: string; note?: string }[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId?: string;
  customerName: string;
  location: string;
  rating: number;
  comment: string;
  approved: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaCategory?: string;
  active: boolean;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  logoUrl: string;
  heroBannerUrl: string;
  heroHeadline: string;
  heroSubheadline: string;
  locationText: string;
  instagramHandle: string;
  instagramUrl: string;
  /** Full WhatsApp message link (from the real Instagram profile). */
  whatsappLink: string;
  /** Numeric WhatsApp phone (e.g. 919XXXXXXXXX) entered by admin for prefilled orders. */
  whatsappNumber: string;
  contactEmail: string;
  googleMapsEmbedUrl: string;
  /** Null means admin has not yet configured a flat delivery charge. */
  deliveryCharge: number | null;
  freeDeliveryAbove: number | null;
  upiId: string;
  upiPayeeName: string;
  paymentMethods: {
    upiEnabled: boolean;
    onlineGatewayEnabled: boolean;
    onlineGatewayName: string;
    codEnabled: boolean;
  };
  promoBanner: PromoBanner;
  topAnnouncement: string;
  showTopAnnouncement: boolean;
}

export interface StoreState {
  categories: Category[];
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  customers: CustomerAccount[];
  reviews: Review[];
  messages: ContactMessage[];
  newsletter: NewsletterSubscriber[];
  settings: SiteSettings;
  currentUserId: string | null;
  isAdminSession: boolean;
}
