import { Category, Product, SiteSettings, StoreState } from '../types/store';

export const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat-ladoo',
    name: 'Dry Fruits Ladoo',
    slug: 'dry-fruits-ladoo',
    description: 'Hand-rolled homemade dry fruits ladoos packed with whole nuts and rich taste.',
    active: true,
  },
  {
    id: 'cat-honey-nuts',
    name: 'Honey Mixed Nuts',
    slug: 'honey-mixed-nuts',
    description: 'Selected whole nuts and seeds gently steeped in golden natural honey.',
    active: true,
  },
  {
    id: 'cat-premium-nuts',
    name: 'Premium Nuts',
    slug: 'premium-nuts',
    description: 'Carefully handpicked whole almonds, cashews, pistachios, raisins, and seeds.',
    active: true,
  },
  {
    id: 'cat-gift-hampers',
    name: 'Gift Hampers',
    slug: 'gift-hampers',
    description: 'Thoughtful festive and celebration boxes crafted for family and corporate gifting.',
    active: true,
  },
  {
    id: 'cat-combos',
    name: 'Special Combos',
    slug: 'special-combos',
    description: 'Paired selections of Honey Mixed Nuts and Dry Fruits Ladoo for sharing.',
    active: true,
  },
];

/**
 * Initial catalog grounded strictly in RR CHERISH's authentic Instagram & product photos.
 * Prices and stock quantities are intentionally null so zero fake prices/stock are invented.
 * The Admin Dashboard allows entering real prices and stock counts per weight variant.
 */
export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-dry-fruits-ladoo',
    slug: 'dry-fruits-ladoo',
    name: 'Dry Fruits Ladoo',
    categoryId: 'cat-ladoo',
    shortDescription: 'Homemade rich dry fruits ladoos loaded with crunchy almonds, cashews, and pistachios.',
    description:
      'Our signature homemade Dry Fruits Ladoo, crafted in small batches in Kovilpatti with love. Each piece is generously packed with whole and chopped nuts for a deeply satisfying bite. Perfect for everyday nourishment, family sharing, and festive occasions.',
    images: [
      '/assets/brand/ladoo_brass_hd.png',
      '/assets/brand/ladoo_closeup_hd.png',
      '/assets/brand/ladoo_platter_editorial_hd.png',
    ],
    variants: [
      { id: 'var-ladoo-250', weight: '250g', price: null, stock: null },
      { id: 'var-ladoo-500', weight: '500g', price: null, stock: null },
      { id: 'var-ladoo-1kg', weight: '1kg', price: null, stock: null },
    ],
    ingredients: ['Almonds', 'Cashews', 'Pistachios', 'Dates'],
    benefits: [],
    featured: true,
    active: true,
    badge: 'Signature',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'prod-honey-mixed-nuts-jar',
    slug: 'honey-with-mixed-nuts',
    name: 'Honey with Mixed Nuts',
    categoryId: 'cat-honey-nuts',
    shortDescription: 'Pure golden honey jar layered with crunchy cashews, almonds, pistachios, and nuts.',
    description:
      'Our much-loved RR CHERISH Honey with Mixed Nuts jar brings together selected whole nuts steeped in smooth golden honey. Crafted for wholesome everyday snacking and thoughtful gifting — healthy delight in every bite.',
    images: [
      '/assets/brand/honey_jar_editorial_hd.png',
      '/assets/brand/honey_nuts_jar.png',
      '/assets/brand/honey_nuts_cups.png',
    ],
    variants: [
      { id: 'var-honey-50', weight: '50g', price: null, stock: null },
      { id: 'var-honey-250', weight: '250g', price: null, stock: null },
      { id: 'var-honey-500', weight: '500g', price: null, stock: null },
    ],
    ingredients: ['Honey', 'Almonds', 'Cashews', 'Pistachios', 'Pumpkin Seeds'],
    benefits: [],
    featured: true,
    active: true,
    badge: 'Bestseller',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'prod-honey-nuts-50g-box',
    slug: 'honey-mixed-nuts-50g-event-boxes',
    name: 'Honey Mixed Nuts — 50g Event Boxes',
    categoryId: 'cat-gift-hampers',
    shortDescription: 'Individual 50g sealed jars prepared for return gifts, weddings, and bulk orders.',
    description:
      'Convenient single-serve 50g Honey Mixed Nuts jars prepared fresh to order for return gifts, family gatherings, and celebrations. Shown from our real bulk order of 60 freshly packed boxes containing almonds, cashews, pumpkin seeds, and black raisins.',
    images: [
      '/assets/brand/honey_nuts_cups.png',
      '/assets/brand/honey_nuts_bulk.png',
      '/assets/brand/honey_nuts_jar.png',
    ],
    variants: [
      { id: 'var-event-10', weight: 'Pack of 10 (50g each)', price: null, stock: null },
      { id: 'var-event-30', weight: 'Pack of 30 (50g each)', price: null, stock: null },
      { id: 'var-event-60', weight: 'Pack of 60 (50g each)', price: null, stock: null },
    ],
    ingredients: ['Almonds', 'Cashews', 'Pumpkin Seeds', 'Black Raisins', 'Honey'],
    benefits: [],
    featured: true,
    active: true,
    badge: 'Bulk Orders',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'prod-festive-combo',
    slug: 'festive-special-combo',
    name: 'Festive Special Combo',
    categoryId: 'cat-combos',
    shortDescription: 'Our paired combo bringing together Honey with Mixed Nuts and homemade Dry Fruits Ladoo.',
    description:
      'Celebrate meaningful moments with our signature pairing: a jar of RR CHERISH Honey with Mixed Nuts alongside handcrafted Dry Fruits Ladoo. Ideal for gifting during festivals, housewarmings, and family visits.',
    images: [
      '/assets/brand/combo_jar_ladoo_hd.png',
      '/assets/brand/festive_combo.png',
      '/assets/brand/ladoo_brass_hd.png',
    ],
    variants: [
      { id: 'var-combo-classic', weight: 'Classic Combo', price: null, stock: null },
      { id: 'var-combo-family', weight: 'Family Combo', price: null, stock: null },
    ],
    ingredients: ['Honey with Mixed Nuts', 'Homemade Dry Fruits Ladoo'],
    benefits: [],
    featured: true,
    active: true,
    badge: 'Special Combo',
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'prod-assorted-nuts-pack',
    slug: 'handpicked-premium-nuts-blend',
    name: 'Handpicked Premium Nuts Blend',
    categoryId: 'cat-premium-nuts',
    shortDescription: 'A crisp dry blend of whole almonds, cashews, pumpkin seeds, and dark raisins.',
    description:
      'Prepared for those who enjoy clean, unblended crunch. Every pack brings together whole almonds, creamy cashews, green pumpkin seeds, and rich dark raisins packed neatly for freshness.',
    images: [
      '/assets/brand/honey_nuts_cups.png',
      '/assets/brand/honey_nuts_bulk.png',
    ],
    variants: [
      { id: 'var-nuts-250', weight: '250g', price: null, stock: null },
      { id: 'var-nuts-500', weight: '500g', price: null, stock: null },
    ],
    ingredients: ['Almonds', 'Cashews', 'Pumpkin Seeds', 'Black Raisins'],
    benefits: [],
    featured: false,
    active: true,
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'prod-foil-wrapped-ladoo-box',
    slug: 'foil-wrapped-dry-fruits-ladoo-box',
    name: 'Wrapped Dry Fruits Ladoo Gift Box',
    categoryId: 'cat-gift-hampers',
    shortDescription: 'Individually foil-wrapped Dry Fruits Ladoos arranged cleanly for effortless gifting.',
    description:
      'Each homemade Dry Fruits Ladoo is individually nestled in food-grade foil wrap to preserve texture and keep gifting neat and hygienic. Garnished generously with whole pistachios and almond slivers.',
    images: [
      '/assets/brand/ladoo_closeup_hd.png',
      '/assets/brand/ladoo_brass_hd.png',
    ],
    variants: [
      { id: 'var-wrap-6', weight: 'Box of 6 Pieces', price: null, stock: null },
      { id: 'var-wrap-12', weight: 'Box of 12 Pieces', price: null, stock: null },
    ],
    ingredients: ['Almonds', 'Cashews', 'Pistachios', 'Dates'],
    benefits: [],
    featured: false,
    active: true,
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
];

export const DEFAULT_SETTINGS: SiteSettings = {
  brandName: 'RR CHERISH',
  tagline: 'More Nuts, More Cherish',
  logoUrl: '/assets/brand/rr_logo_hd.png',
  heroBannerUrl: '/assets/brand/honey_jar_editorial_hd.png',
  heroHeadline: 'More Nuts, More Cherish',
  heroSubheadline: 'Premium Homemade Dry Fruits Delights, Crafted with Love.',
  locationText: 'Kovilpatti, Thoothukudi, India',
  instagramHandle: '@rrche_rish',
  instagramUrl: 'https://www.instagram.com/rrche_rish/',
  whatsappLink: 'https://wa.me/message/TLJYY37NHYNNA1',
  whatsappNumber: '',
  contactEmail: '',
  googleMapsEmbedUrl: '',
  deliveryCharge: null,
  freeDeliveryAbove: null,
  upiId: '',
  upiPayeeName: 'RR CHERISH',
  paymentMethods: {
    upiEnabled: true,
    onlineGatewayEnabled: false,
    onlineGatewayName: 'Razorpay / Online Gateway',
    codEnabled: true,
  },
  promoBanner: {
    id: 'promo-festive',
    title: 'Festive Combos & Bulk Return Gifts',
    subtitle:
      'Pair our Honey with Mixed Nuts jar and homemade Dry Fruits Ladoo, or enquire for custom 50g event gift boxes prepared fresh to order.',
    ctaLabel: 'Explore Combos',
    ctaCategory: 'cat-combos',
    active: true,
  },
  topAnnouncement: 'Homemade with love in Kovilpatti · Custom 50g return-gift & festive orders open',
  showTopAnnouncement: true,
};

export const INITIAL_STORE_STATE: StoreState = {
  categories: SEED_CATEGORIES,
  products: SEED_PRODUCTS,
  cart: [],
  orders: [],
  customers: [],
  reviews: [],
  messages: [],
  newsletter: [],
  settings: DEFAULT_SETTINGS,
  currentUserId: null,
  isAdminSession: false,
};
