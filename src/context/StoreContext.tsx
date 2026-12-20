import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  CartItem,
  Category,
  ContactMessage,
  CustomerAccount,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  Review,
  RouteName,
  SavedAddress,
  SiteSettings,
  StoreState,
} from '../types/store';
import {
  generateOrderId,
  loadStoreState,
  saveStoreState,
  simpleHash,
  slugify,
} from '../lib/storage';
import { INITIAL_STORE_STATE } from '../data/seed';

export interface RouteState {
  name: RouteName;
  param?: string;
  query?: Record<string, string>;
}

interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface CheckoutPayload {
  customerName: string;
  mobile: string;
  whatsapp: string;
  email?: string;
  address: string;
  state: string;
  district: string;
  pinCode: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  saveAddress?: boolean;
}

interface StoreContextValue {
  state: StoreState;
  route: RouteState;
  navigate: (name: RouteName, param?: string, query?: Record<string, string>) => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  toast: ToastMessage | null;
  notify: (text: string, tone?: 'info' | 'success' | 'error') => void;
  // Cart helpers
  cartCount: number;
  cartSubtotal: number | null;
  hasUnpricedCartItems: boolean;
  deliveryFee: number | null;
  cartTotal: number | null;
  addToCart: (productId: string, variantId: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQuantity: (productId: string, variantId: string, quantity: number) => void;
  changeCartVariant: (productId: string, oldVariantId: string, newVariantId: string) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  // Orders
  placeOrder: (payload: CheckoutPayload) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  updatePaymentStatus: (orderId: string, status: PaymentStatus) => void;
  cancelOrder: (orderId: string, reason?: string) => void;
  // Customer Auth
  currentUser: CustomerAccount | null;
  registerCustomer: (input: {
    name: string;
    email: string;
    mobile: string;
    whatsapp?: string;
    password: string;
  }) => { ok: boolean; error?: string };
  loginCustomer: (email: string, password: string) => { ok: boolean; error?: string };
  logoutCustomer: () => void;
  updateCustomerProfile: (updates: Partial<Pick<CustomerAccount, 'name' | 'mobile' | 'whatsapp'>>) => void;
  saveCustomerAddress: (address: Omit<SavedAddress, 'id'> & { id?: string }) => void;
  deleteCustomerAddress: (addressId: string) => void;
  // Admin Session & Management
  loginAdminSession: (passcodeLabel?: string) => void;
  logoutAdminSession: () => void;
  saveProduct: (product: Omit<Product, 'id' | 'slug' | 'updatedAt'> & { id?: string; slug?: string }) => Product;
  deleteProduct: (productId: string) => void;
  toggleProductActive: (productId: string) => void;
  saveCategory: (cat: Omit<Category, 'id' | 'slug'> & { id?: string }) => void;
  deleteCategory: (categoryId: string) => void;
  updateSettings: (updates: Partial<SiteSettings>) => void;
  // Community
  submitReview: (input: Omit<Review, 'id' | 'approved' | 'createdAt'>) => void;
  approveReview: (reviewId: string, approved: boolean) => void;
  deleteReview: (reviewId: string) => void;
  submitContactMessage: (input: Omit<ContactMessage, 'id' | 'createdAt' | 'read'>) => void;
  markMessageRead: (messageId: string, read: boolean) => void;
  subscribeNewsletter: (email: string) => { ok: boolean; error?: string };
  resetDemoStore: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function parseHash(): RouteState {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const query: Record<string, string> = {};
  if (queryPart) {
    new URLSearchParams(queryPart).forEach((v, k) => {
      query[k] = v;
    });
  }

  if (segments.length === 0) return { name: 'home', query };
  const head = segments[0];
  switch (head) {
    case 'shop':
      return { name: 'shop', param: segments[1], query };
    case 'product':
      return { name: 'product', param: segments[1], query };
    case 'cart':
      return { name: 'cart', query };
    case 'checkout':
      return { name: 'checkout', query };
    case 'order':
      return { name: 'order-confirmation', param: segments[1], query };
    case 'track':
      return { name: 'track', param: segments[1], query };
    case 'about':
      return { name: 'about', query };
    case 'contact':
      return { name: 'contact', query };
    case 'account':
      return { name: 'account', query };
    case 'admin':
      return { name: 'admin', param: segments[1], query };
    default:
      return { name: 'not-found', param: pathPart };
  }
}

function buildHash(name: RouteName, param?: string, query?: Record<string, string>): string {
  let path = '/';
  switch (name) {
    case 'home':
      path = '/';
      break;
    case 'shop':
      path = param ? `/shop/${encodeURIComponent(param)}` : '/shop';
      break;
    case 'product':
      path = param ? `/product/${encodeURIComponent(param)}` : '/shop';
      break;
    case 'cart':
      path = '/cart';
      break;
    case 'checkout':
      path = '/checkout';
      break;
    case 'order-confirmation':
      path = param ? `/order/${encodeURIComponent(param)}` : '/track';
      break;
    case 'track':
      path = param ? `/track/${encodeURIComponent(param)}` : '/track';
      break;
    case 'about':
      path = '/about';
      break;
    case 'contact':
      path = '/contact';
      break;
    case 'account':
      path = '/account';
      break;
    case 'admin':
      path = param ? `/admin/${encodeURIComponent(param)}` : '/admin';
      break;
    default:
      path = '/404';
  }
  const qs = query ? new URLSearchParams(query).toString() : '';
  return `#${path}${qs ? `?${qs}` : ''}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(() => loadStoreState());
  const [route, setRoute] = useState<RouteState>(() => parseHash());
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    saveStoreState(state);
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const notify = useCallback((text: string, tone: 'info' | 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  const navigate = useCallback((name: RouteName, param?: string, query?: Record<string, string>) => {
    const nextHash = buildHash(name, param, query);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(parseHash());
    }
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentUser = useMemo(
    () => state.customers.find((c) => c.id === state.currentUserId) ?? null,
    [state.customers, state.currentUserId]
  );

  // Derived cart calculations
  const cartMetrics = useMemo(() => {
    let count = 0;
    let pricedSum = 0;
    let hasUnpriced = false;

    for (const item of state.cart) {
      const product = state.products.find((p) => p.id === item.productId && p.active);
      if (!product) continue;
      const variant = product.variants.find((v) => v.id === item.variantId);
      if (!variant) continue;
      count += item.quantity;
      if (variant.price === null || variant.price === undefined) {
        hasUnpriced = true;
      } else {
        pricedSum += variant.price * item.quantity;
      }
    }

    const subtotal: number | null = count === 0 ? 0 : hasUnpriced ? null : pricedSum;
    let deliveryFee: number | null = null;
    if (count > 0) {
      if (state.settings.deliveryCharge === null) {
        deliveryFee = null;
      } else if (
        state.settings.freeDeliveryAbove !== null &&
        subtotal !== null &&
        subtotal >= state.settings.freeDeliveryAbove
      ) {
        deliveryFee = 0;
      } else {
        deliveryFee = state.settings.deliveryCharge;
      }
    } else {
      deliveryFee = 0;
    }

    const total: number | null =
      count === 0
        ? 0
        : subtotal !== null && deliveryFee !== null
          ? subtotal + deliveryFee
          : null;

    return { count, subtotal, hasUnpriced, deliveryFee, total };
  }, [state.cart, state.products, state.settings.deliveryCharge, state.settings.freeDeliveryAbove]);

  const addToCart = useCallback(
    (productId: string, variantId: string, quantity = 1, openDrawer = true) => {
      const product = state.products.find((p) => p.id === productId);
      const variant = product?.variants.find((v) => v.id === variantId);
      if (!product || !variant) return;

      if (variant.stock !== null && variant.stock <= 0) {
        notify('This pack size is currently out of stock.', 'error');
        return;
      }

      setState((prev) => {
        const existingIdx = prev.cart.findIndex(
          (i) => i.productId === productId && i.variantId === variantId
        );
        const nextCart = [...prev.cart];
        if (existingIdx >= 0) {
          const desired = nextCart[existingIdx].quantity + quantity;
          const capped =
            variant.stock !== null ? Math.min(desired, Math.max(1, variant.stock)) : desired;
          nextCart[existingIdx] = { ...nextCart[existingIdx], quantity: capped };
        } else {
          const capped =
            variant.stock !== null ? Math.min(quantity, Math.max(1, variant.stock)) : quantity;
          nextCart.push({ productId, variantId, quantity: capped });
        }
        return { ...prev, cart: nextCart };
      });
      notify(`Added ${product.name} (${variant.weight}) to your bag`);
      if (openDrawer) setCartDrawerOpen(true);
    },
    [notify, state.products]
  );

  const updateCartQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      if (quantity <= 0) {
        setState((prev) => ({
          ...prev,
          cart: prev.cart.filter((i) => !(i.productId === productId && i.variantId === variantId)),
        }));
        return;
      }
      const product = state.products.find((p) => p.id === productId);
      const variant = product?.variants.find((v) => v.id === variantId);
      const capped =
        variant?.stock !== null && variant?.stock !== undefined
          ? Math.min(quantity, Math.max(1, variant.stock))
          : quantity;

      setState((prev) => ({
        ...prev,
        cart: prev.cart.map((i) =>
          i.productId === productId && i.variantId === variantId ? { ...i, quantity: capped } : i
        ),
      }));
    },
    [state.products]
  );

  const changeCartVariant = useCallback(
    (productId: string, oldVariantId: string, newVariantId: string) => {
      if (oldVariantId === newVariantId) return;
      setState((prev) => {
        const oldItem = prev.cart.find(
          (i) => i.productId === productId && i.variantId === oldVariantId
        );
        if (!oldItem) return prev;
        const withoutOld = prev.cart.filter(
          (i) => !(i.productId === productId && i.variantId === oldVariantId)
        );
        const existingNew = withoutOld.find(
          (i) => i.productId === productId && i.variantId === newVariantId
        );
        if (existingNew) {
          return {
            ...prev,
            cart: withoutOld.map((i) =>
              i.productId === productId && i.variantId === newVariantId
                ? { ...i, quantity: i.quantity + oldItem.quantity }
                : i
            ),
          };
        }
        return {
          ...prev,
          cart: [...withoutOld, { productId, variantId: newVariantId, quantity: oldItem.quantity }],
        };
      });
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: string, variantId: string) => {
      setState((prev) => ({
        ...prev,
        cart: prev.cart.filter((i) => !(i.productId === productId && i.variantId === variantId)),
      }));
      notify('Removed item from bag', 'info');
    },
    [notify]
  );

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const placeOrder = useCallback(
    (payload: CheckoutPayload): Order => {
      const now = new Date().toISOString();
      const orderId = generateOrderId();

      const items: OrderItem[] = state.cart
        .map((ci) => {
          const product = state.products.find((p) => p.id === ci.productId);
          const variant = product?.variants.find((v) => v.id === ci.variantId);
          if (!product || !variant) return null;
          return {
            productId: product.id,
            productName: product.name,
            productImage: product.images[0] || '',
            variantId: variant.id,
            weight: variant.weight,
            unitPrice: variant.price,
            quantity: ci.quantity,
          };
        })
        .filter((x): x is OrderItem => x !== null);

      const hasUnpricedItems = items.some((i) => i.unitPrice === null);
      const subtotal = hasUnpricedItems
        ? null
        : items.reduce((acc, i) => acc + (i.unitPrice ?? 0) * i.quantity, 0);

      let deliveryCharge: number | null = state.settings.deliveryCharge;
      if (
        deliveryCharge !== null &&
        state.settings.freeDeliveryAbove !== null &&
        subtotal !== null &&
        subtotal >= state.settings.freeDeliveryAbove
      ) {
        deliveryCharge = 0;
      }

      const totalAmount =
        subtotal !== null && deliveryCharge !== null ? subtotal + deliveryCharge : null;

      const order: Order = {
        orderId,
        customerId: state.currentUserId ?? undefined,
        customerName: payload.customerName.trim(),
        mobile: payload.mobile.trim(),
        whatsapp: payload.whatsapp.trim() || payload.mobile.trim(),
        email: payload.email?.trim() || undefined,
        address: payload.address.trim(),
        state: payload.state.trim(),
        district: payload.district.trim(),
        pinCode: payload.pinCode.trim(),
        items,
        subtotal,
        hasUnpricedItems,
        deliveryCharge,
        totalAmount,
        paymentMethod: payload.paymentMethod,
        paymentStatus: payload.paymentMethod === 'UPI' ? 'Awaiting Verification' : 'Pending',
        orderStatus: 'Order Placed',
        statusHistory: [
          {
            status: 'Order Placed',
            timestamp: now,
            note: hasUnpricedItems
              ? 'Order placed. Final pricing & delivery to be confirmed by RR CHERISH.'
              : 'Order received successfully.',
          },
        ],
        notes: payload.notes?.trim() || undefined,
        createdAt: now,
        updatedAt: now,
      };

      setState((prev) => {
        // Deduct stock only where admin explicitly configured stock counts
        const nextProducts = prev.products.map((p) => {
          const orderedForProduct = items.filter((i) => i.productId === p.id);
          if (orderedForProduct.length === 0) return p;
          return {
            ...p,
            variants: p.variants.map((v) => {
              const line = orderedForProduct.find((i) => i.variantId === v.id);
              if (!line || v.stock === null) return v;
              return { ...v, stock: Math.max(0, v.stock - line.quantity) };
            }),
          };
        });

        let nextCustomers = prev.customers;
        if (payload.saveAddress && prev.currentUserId) {
          const newAddr: SavedAddress = {
            id: `addr-${Date.now()}`,
            label: 'Delivery Address',
            fullName: payload.customerName.trim(),
            mobile: payload.mobile.trim(),
            whatsapp: payload.whatsapp.trim() || payload.mobile.trim(),
            email: payload.email?.trim() || undefined,
            address: payload.address.trim(),
            state: payload.state.trim(),
            district: payload.district.trim(),
            pinCode: payload.pinCode.trim(),
            isDefault: true,
          };
          nextCustomers = prev.customers.map((c) =>
            c.id === prev.currentUserId
              ? { ...c, addresses: [newAddr, ...c.addresses.map((a) => ({ ...a, isDefault: false }))] }
              : c
          );
        }

        return {
          ...prev,
          products: nextProducts,
          customers: nextCustomers,
          orders: [order, ...prev.orders],
          cart: [],
        };
      });

      notify(`Order ${orderId} placed successfully`);
      return order;
    },
    [notify, state.cart, state.currentUserId, state.products, state.settings]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, note?: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.orderId === orderId
            ? {
                ...o,
                orderStatus: status,
                updatedAt: now,
                statusHistory: [...o.statusHistory, { status, timestamp: now, note }],
              }
            : o
        ),
      }));
      notify(`Order ${orderId} updated to ${status}`);
    },
    [notify]
  );

  const updatePaymentStatus = useCallback(
    (orderId: string, paymentStatus: PaymentStatus) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.orderId === orderId ? { ...o, paymentStatus, updatedAt: now } : o
        ),
      }));
      notify(`Payment marked as ${paymentStatus}`);
    },
    [notify]
  );

  const cancelOrder = useCallback(
    (orderId: string, reason?: string) => {
      updateOrderStatus(orderId, 'Cancelled', reason || 'Order cancelled by admin.');
    },
    [updateOrderStatus]
  );

  const registerCustomer = useCallback(
    (input: { name: string; email: string; mobile: string; whatsapp?: string; password: string }) => {
      const cleanEmail = input.email.trim().toLowerCase();
      if (!cleanEmail || !input.name.trim() || !input.mobile.trim() || input.password.length < 6) {
        return { ok: false, error: 'Please complete all fields (password minimum 6 characters).' };
      }
      if (state.customers.some((c) => c.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const newCustomer: CustomerAccount = {
        id: `cust-${Date.now()}`,
        name: input.name.trim(),
        email: cleanEmail,
        mobile: input.mobile.trim(),
        whatsapp: (input.whatsapp || input.mobile).trim(),
        role: 'customer',
        passwordHash: simpleHash(input.password),
        addresses: [],
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        customers: [newCustomer, ...prev.customers],
        currentUserId: newCustomer.id,
      }));
      notify(`Welcome to RR CHERISH, ${newCustomer.name}`);
      return { ok: true };
    },
    [notify, state.customers]
  );

  const loginCustomer = useCallback(
    (email: string, password: string) => {
      const cleanEmail = email.trim().toLowerCase();
      const found = state.customers.find(
        (c) => c.email.toLowerCase() === cleanEmail && c.passwordHash === simpleHash(password)
      );
      if (!found) {
        return { ok: false, error: 'Incorrect email or password. Please try again.' };
      }
      setState((prev) => ({ ...prev, currentUserId: found.id }));
      notify(`Signed in as ${found.name}`);
      return { ok: true };
    },
    [notify, state.customers]
  );

  const logoutCustomer = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    notify('Signed out', 'info');
  }, [notify]);

  const updateCustomerProfile = useCallback(
    (updates: Partial<Pick<CustomerAccount, 'name' | 'mobile' | 'whatsapp'>>) => {
      setState((prev) => {
        if (!prev.currentUserId) return prev;
        return {
          ...prev,
          customers: prev.customers.map((c) =>
            c.id === prev.currentUserId ? { ...c, ...updates } : c
          ),
        };
      });
      notify('Profile updated');
    },
    [notify]
  );

  const saveCustomerAddress = useCallback(
    (address: Omit<SavedAddress, 'id'> & { id?: string }) => {
      setState((prev) => {
        if (!prev.currentUserId) return prev;
        return {
          ...prev,
          customers: prev.customers.map((c) => {
            if (c.id !== prev.currentUserId) return c;
            if (address.id) {
              return {
                ...c,
                addresses: c.addresses.map((a) =>
                  a.id === address.id ? { ...a, ...address, id: a.id } : a
                ),
              };
            }
            const next: SavedAddress = { ...address, id: `addr-${Date.now()}` };
            return { ...c, addresses: [next, ...c.addresses] };
          }),
        };
      });
      notify('Address saved');
    },
    [notify]
  );

  const deleteCustomerAddress = useCallback(
    (addressId: string) => {
      setState((prev) => {
        if (!prev.currentUserId) return prev;
        return {
          ...prev,
          customers: prev.customers.map((c) =>
            c.id === prev.currentUserId
              ? { ...c, addresses: c.addresses.filter((a) => a.id !== addressId) }
              : c
          ),
        };
      });
      notify('Address removed', 'info');
    },
    [notify]
  );

  const loginAdminSession = useCallback(() => {
    setState((prev) => ({ ...prev, isAdminSession: true }));
    notify('Entered RR CHERISH Admin Dashboard (Local Preview)');
  }, [notify]);

  const logoutAdminSession = useCallback(() => {
    setState((prev) => ({ ...prev, isAdminSession: false }));
    notify('Signed out of Admin Dashboard', 'info');
  }, [notify]);

  const saveProduct = useCallback(
    (input: Omit<Product, 'id' | 'slug' | 'updatedAt'> & { id?: string; slug?: string }): Product => {
      const now = new Date().toISOString();
      const id = input.id || `prod-${Date.now()}`;
      const slug = input.slug || slugify(input.name) || id;
      const fullProduct: Product = { ...input, id, slug, updatedAt: now };
      setState((prev) => {
        const exists = prev.products.some((p) => p.id === id);
        return {
          ...prev,
          products: exists
            ? prev.products.map((p) => (p.id === id ? fullProduct : p))
            : [fullProduct, ...prev.products],
        };
      });
      notify(input.id ? 'Product updated' : 'New product added');
      return fullProduct;
    },
    [notify]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== productId),
        cart: prev.cart.filter((i) => i.productId !== productId),
      }));
      notify('Product removed', 'info');
    },
    [notify]
  );

  const toggleProductActive = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? { ...p, active: !p.active } : p)),
    }));
  }, []);

  const saveCategory = useCallback(
    (cat: Omit<Category, 'id' | 'slug'> & { id?: string }) => {
      setState((prev) => {
        if (cat.id) {
          return {
            ...prev,
            categories: prev.categories.map((c) =>
              c.id === cat.id ? { ...c, ...cat, slug: slugify(cat.name) || c.slug } : c
            ),
          };
        }
        const next: Category = {
          id: `cat-${Date.now()}`,
          name: cat.name.trim(),
          slug: slugify(cat.name) || `cat-${Date.now()}`,
          description: cat.description.trim(),
          active: cat.active,
        };
        return { ...prev, categories: [...prev.categories, next] };
      });
      notify('Category saved');
    },
    [notify]
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      setState((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== categoryId),
      }));
      notify('Category removed', 'info');
    },
    [notify]
  );

  const updateSettings = useCallback(
    (updates: Partial<SiteSettings>) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...updates,
          paymentMethods: {
            ...prev.settings.paymentMethods,
            ...(updates.paymentMethods ?? {}),
          },
          promoBanner: {
            ...prev.settings.promoBanner,
            ...(updates.promoBanner ?? {}),
          },
        },
      }));
      notify('Website settings saved');
    },
    [notify]
  );

  const submitReview = useCallback(
    (input: Omit<Review, 'id' | 'approved' | 'createdAt'>) => {
      const review: Review = {
        ...input,
        id: `rev-${Date.now()}`,
        approved: false, // Only genuine admin-approved reviews are shown publicly
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, reviews: [review, ...prev.reviews] }));
      notify('Thank you! Your review has been submitted for approval.');
    },
    [notify]
  );

  const approveReview = useCallback((reviewId: string, approved: boolean) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === reviewId ? { ...r, approved } : r)),
    }));
  }, []);

  const deleteReview = useCallback((reviewId: string) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((r) => r.id !== reviewId),
    }));
  }, []);

  const submitContactMessage = useCallback(
    (input: Omit<ContactMessage, 'id' | 'createdAt' | 'read'>) => {
      const msg: ContactMessage = {
        ...input,
        id: `msg-${Date.now()}`,
        createdAt: new Date().toISOString(),
        read: false,
      };
      setState((prev) => ({ ...prev, messages: [msg, ...prev.messages] }));
      notify('Message received. RR CHERISH will reach out soon.');
    },
    [notify]
  );

  const markMessageRead = useCallback((messageId: string, read: boolean) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.id === messageId ? { ...m, read } : m)),
    }));
  }, []);

  const subscribeNewsletter = useCallback(
    (email: string) => {
      const clean = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (state.newsletter.some((s) => s.email === clean)) {
        return { ok: false, error: 'This email is already subscribed.' };
      }
      setState((prev) => ({
        ...prev,
        newsletter: [
          { id: `sub-${Date.now()}`, email: clean, createdAt: new Date().toISOString() },
          ...prev.newsletter,
        ],
      }));
      notify('Subscribed to RR CHERISH updates');
      return { ok: true };
    },
    [notify, state.newsletter]
  );

  const resetDemoStore = useCallback(() => {
    setState(structuredClone(INITIAL_STORE_STATE));
    notify('Store reset to initial brand catalog', 'info');
  }, [notify]);

  const value: StoreContextValue = {
    state,
    route,
    navigate,
    cartDrawerOpen,
    setCartDrawerOpen,
    searchOpen,
    setSearchOpen,
    toast,
    notify,
    cartCount: cartMetrics.count,
    cartSubtotal: cartMetrics.subtotal,
    hasUnpricedCartItems: cartMetrics.hasUnpriced,
    deliveryFee: cartMetrics.deliveryFee,
    cartTotal: cartMetrics.total,
    addToCart,
    updateCartQuantity,
    changeCartVariant,
    removeFromCart,
    clearCart,
    placeOrder,
    updateOrderStatus,
    updatePaymentStatus,
    cancelOrder,
    currentUser,
    registerCustomer,
    loginCustomer,
    logoutCustomer,
    updateCustomerProfile,
    saveCustomerAddress,
    deleteCustomerAddress,
    loginAdminSession,
    logoutAdminSession,
    saveProduct,
    deleteProduct,
    toggleProductActive,
    saveCategory,
    deleteCategory,
    updateSettings,
    submitReview,
    approveReview,
    deleteReview,
    submitContactMessage,
    markMessageRead,
    subscribeNewsletter,
    resetDemoStore,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
