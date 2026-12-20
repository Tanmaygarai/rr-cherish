import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Database,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Settings,
  ShoppingCart,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductVariant,
} from '../types/store';
import { formatINR, getProductPriceSummary, safeDate, safeDateTime } from '../lib/storage';
import { SafeImage } from '../components/SafeImage';

const ALL_ORDER_STATUSES: OrderStatus[] = [
  'Order Placed',
  'Order Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const ALL_PAYMENT_STATUSES: PaymentStatus[] = [
  'Pending',
  'Awaiting Verification',
  'Paid',
  'Failed',
  'Refunded',
];

const BRAND_ASSET_PRESETS = [
  { label: 'Ladoo Brass Plate', url: '/assets/brand/ladoo_brass_hd.png' },
  { label: 'Ladoo Close-up', url: '/assets/brand/ladoo_closeup_hd.png' },
  { label: 'Honey Jar Editorial', url: '/assets/brand/honey_jar_editorial_hd.png' },
  { label: 'Honey Jar Hand', url: '/assets/brand/honey_nuts_jar.png' },
  { label: '50g Cups Close-up', url: '/assets/brand/honey_nuts_cups.png' },
  { label: '60 Boxes Bulk', url: '/assets/brand/honey_nuts_bulk.png' },
  { label: 'Festive Combo', url: '/assets/brand/combo_jar_ladoo_hd.png' },
  { label: 'RR Crest Logo', url: '/assets/brand/rr_logo_hd.png' },
];

type AdminTab =
  | 'overview'
  | 'products'
  | 'orders'
  | 'customers'
  | 'community'
  | 'settings'
  | 'firebase';

function readImageAsDataUrl(file: File, onLoad: (dataUrl: string) => void) {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onLoad(reader.result);
    }
  };
  reader.readAsDataURL(file);
}

export function AdminPage() {
  const {
    state,
    navigate,
    loginAdminSession,
    logoutAdminSession,
    saveProduct,
    deleteProduct,
    toggleProductActive,
    updateOrderStatus,
    updatePaymentStatus,
    cancelOrder,
    updateSettings,
    approveReview,
    deleteReview,
    markMessageRead,
    resetDemoStore,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);

  const [settingsDraft, setSettingsDraft] = useState(state.settings);

  // Admin gate (local preview mode — clearly distinct from customer login)
  if (!state.isAdminSession) {
    return (
      <div className="bg-[#fff9f0] min-h-[75vh] py-16 px-5 flex items-center justify-center animate-fade-in">
        <div className="w-full max-w-md bg-white border border-[#eadcc8] rounded-[28px] p-8 space-y-6 text-center">
          <img
            src={state.settings.logoUrl}
            alt="RR CHERISH"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-full object-cover border border-[#eadcc8] mx-auto"
          />
          <div>
            <p className="text-[11px] tracking-[0.14em] uppercase text-[#c69a45] font-semibold">
              Store Management
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#4a2c20] mt-1">
              RR CHERISH Admin Portal
            </h1>
            <p className="text-xs text-[#6f5245] mt-2 leading-relaxed">
              Manage products, real prices, stock quantities, orders, customer reviews, and website
              settings. Firebase Authentication &amp; role-based Security Rules will enforce live
              admin access once you connect Firebase.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loginAdminSession()}
            className="w-full py-3.5 px-6 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-semibold hover:bg-[#331c13] transition-colors cursor-pointer"
          >
            Enter Admin Dashboard (Local Mode)
          </button>

          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-1.5 text-xs text-[#6f5245] hover:text-[#4a2c20] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Storefront</span>
          </button>
        </div>
      </div>
    );
  }

  // Real computed KPI metrics
  const stats = useMemo(() => {
    const totalOrders = state.orders.length;
    const pendingOrders = state.orders.filter(
      (o) => !['Delivered', 'Cancelled'].includes(o.orderStatus)
    ).length;
    const completedOrders = state.orders.filter((o) => o.orderStatus === 'Delivered').length;
    const salesTotal = state.orders
      .filter((o) => o.orderStatus !== 'Cancelled' && o.totalAmount !== null)
      .reduce((acc, o) => acc + (o.totalAmount ?? 0), 0);
    const unpricedProducts = state.products.filter(
      (p) => !getProductPriceSummary(p).hasPrice
    ).length;

    return { totalOrders, pendingOrders, completedOrders, salesTotal, unpricedProducts };
  }, [state.orders, state.products]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    if (!q) return state.orders;
    return state.orders.filter(
      (o) =>
        o.orderId.toLowerCase().includes(q) ||
        o.mobile.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q)
    );
  }, [orderSearch, state.orders]);

  const openNewProductForm = () => {
    setIsNewProduct(true);
    setEditingProduct({
      id: '',
      slug: '',
      name: '',
      categoryId: state.categories[0]?.id ?? 'cat-ladoo',
      shortDescription: '',
      description: '',
      images: ['/assets/brand/ladoo_brass_hd.png'],
      variants: [{ id: `var-${Date.now()}`, weight: '250g', price: null, stock: null }],
      ingredients: [],
      benefits: [],
      featured: false,
      active: true,
      updatedAt: new Date().toISOString(),
    });
  };

  const downloadInvoiceCsv = (order: Order) => {
    const rows = [
      ['RR CHERISH — Order Invoice'],
      ['Order ID', order.orderId],
      ['Date', safeDateTime(order.createdAt)],
      ['Customer', order.customerName],
      ['Mobile', order.mobile],
      ['Address', `${order.address}, ${order.district}, ${order.state} - ${order.pinCode}`],
      ['Payment', `${order.paymentMethod} (${order.paymentStatus})`],
      ['Status', order.orderStatus],
      [],
      ['Product', 'Weight', 'Quantity', 'Unit Price', 'Line Total'],
      ...order.items.map((i) => [
        i.productName,
        i.weight,
        String(i.quantity),
        i.unitPrice !== null ? String(i.unitPrice) : 'To confirm',
        i.unitPrice !== null ? String(i.unitPrice * i.quantity) : 'To confirm',
      ]),
      [],
      ['Total', order.totalAmount !== null ? String(order.totalAmount) : 'To confirm'],
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${order.orderId}-invoice.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'community', label: 'Reviews & Inbox', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'firebase', label: 'Firebase Guide', icon: Database },
  ];

  return (
    <div className="bg-[#f5ece0]/60 min-h-[82vh] animate-fade-in">
      {/* Admin Top Bar */}
      <div className="bg-[#4a2c20] text-[#fff9f0] no-print">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={state.settings.logoUrl}
              alt="RR CHERISH"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-[#c69a45]/60"
            />
            <div>
              <h1 className="font-serif text-xl font-semibold leading-none">
                RR CHERISH Admin Dashboard
              </h1>
              <p className="text-[11px] text-[#e6d1a4] mt-1">
                Local browser storage mode · Ready to connect Firebase later
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-4 py-1.5 rounded-full border border-[#fff9f0]/25 text-xs hover:bg-[#fff9f0]/10 cursor-pointer"
            >
              View Storefront
            </button>
            <button
              type="button"
              onClick={() => {
                logoutAdminSession();
                navigate('home');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#c69a45] text-white text-xs font-semibold hover:bg-[#b38836] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 xl:col-span-2 no-print">
          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    if (item.id === 'settings') setSettingsDraft(state.settings);
                  }}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#4a2c20] text-[#fff9f0]'
                      : 'text-[#4a2c20] hover:bg-[#eadcc8]/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9 xl:col-span-10 space-y-6">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: 'Total Orders', value: stats.totalOrders },
                  { label: 'Pending Orders', value: stats.pendingOrders },
                  { label: 'Completed Orders', value: stats.completedOrders },
                  { label: 'Total Products', value: state.products.length },
                  { label: 'Registered Customers', value: state.customers.length },
                  { label: 'Recorded Sales', value: formatINR(stats.salesTotal) },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white border border-[#eadcc8] rounded-2xl p-5 space-y-1"
                  >
                    <div className="text-xs text-[#6f5245]">{kpi.label}</div>
                    <div className="font-serif text-3xl font-semibold text-[#4a2c20] tabular-nums">
                      {kpi.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Configuration Checklist */}
              <div className="bg-white border border-[#eadcc8] rounded-2xl p-6 space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-[#4a2c20]">
                  Store Configuration Checklist
                </h2>
                <p className="text-sm text-[#6f5245]">
                  No fake prices, stock numbers, or credentials were invented. Complete these items
                  to go live:
                </p>
                <div className="divide-y divide-[#eadcc8] text-sm">
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-[#4a2c20]">
                      Product Prices &amp; Stock ({stats.unpricedProducts} product(s) awaiting
                      price setup)
                    </span>
                    <button
                      type="button"
                      onClick={() => setTab('products')}
                      className="text-xs font-semibold text-[#c69a45] hover:underline cursor-pointer shrink-0"
                    >
                      Configure →
                    </button>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-[#4a2c20]">
                      Delivery Charge ({state.settings.deliveryCharge === null ? 'Not set' : formatINR(state.settings.deliveryCharge)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSettingsDraft(state.settings);
                        setTab('settings');
                      }}
                      className="text-xs font-semibold text-[#c69a45] hover:underline cursor-pointer shrink-0"
                    >
                      Set Charge →
                    </button>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-[#4a2c20]">
                      WhatsApp Phone Number ({state.settings.whatsappNumber || 'Using Instagram link'})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSettingsDraft(state.settings);
                        setTab('settings');
                      }}
                      className="text-xs font-semibold text-[#c69a45] hover:underline cursor-pointer shrink-0"
                    >
                      Update →
                    </button>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-[#4a2c20]">
                      Firebase Backend (Auth, Cloud Firestore &amp; Storage)
                    </span>
                    <button
                      type="button"
                      onClick={() => setTab('firebase')}
                      className="text-xs font-semibold text-[#c69a45] hover:underline cursor-pointer shrink-0"
                    >
                      View Guide →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-serif text-3xl font-semibold text-[#4a2c20]">
                  Product Management
                </h2>
                <button
                  type="button"
                  onClick={openNewProductForm}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c69a45] text-white text-xs font-semibold hover:bg-[#b38836] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              </div>

              <div className="bg-white border border-[#eadcc8] rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#f5ece0] border-b border-[#eadcc8] text-xs text-[#6f5245]">
                      <tr>
                        <th className="py-3 px-4 font-medium">Product</th>
                        <th className="py-3 px-4 font-medium">Category</th>
                        <th className="py-3 px-4 font-medium">Price Range</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eadcc8]">
                      {state.products.map((product) => {
                        const cat = state.categories.find((c) => c.id === product.categoryId);
                        const price = getProductPriceSummary(product);
                        return (
                          <tr key={product.id} className="hover:bg-[#fff9f0]/60">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <SafeImage
                                  src={product.images[0]}
                                  alt={product.name}
                                  className="w-11 h-11 rounded-lg shrink-0"
                                />
                                <div>
                                  <div className="font-medium text-[#4a2c20]">{product.name}</div>
                                  <div className="text-[11px] text-[#6f5245]">
                                    {product.variants.map((v) => v.weight).join(', ')}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-xs text-[#6f5245]">
                              {cat?.name ?? '—'}
                            </td>
                            <td className="py-3 px-4 text-xs font-medium text-[#4a2c20] tabular-nums">
                              {price.label}
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => toggleProductActive(product.id)}
                                className={`text-xs font-medium cursor-pointer ${
                                  product.active ? 'text-[#4a2c20]' : 'text-[#6f5245] line-through'
                                }`}
                              >
                                {product.active ? 'Active' : 'Hidden'}
                              </button>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setIsNewProduct(false);
                                  setEditingProduct(structuredClone(product));
                                }}
                                className="text-xs font-semibold text-[#c69a45] hover:underline cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteProduct(product.id)}
                                className="text-xs text-red-700 hover:underline cursor-pointer"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {tab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-serif text-3xl font-semibold text-[#4a2c20]">
                  Order Management
                </h2>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#6f5245] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search Order ID or mobile..."
                    className="pl-9 pr-4 py-2 rounded-full bg-white border border-[#eadcc8] text-xs w-64 focus:outline-none focus:border-[#c69a45]"
                  />
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="bg-white border border-[#eadcc8] rounded-2xl p-12 text-center text-sm text-[#6f5245]">
                  No orders received yet. Orders placed through checkout will appear here.
                </div>
              ) : (
                <div className="bg-white border border-[#eadcc8] rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#f5ece0] border-b border-[#eadcc8] text-xs text-[#6f5245]">
                        <tr>
                          <th className="py-3 px-4 font-medium">Order ID</th>
                          <th className="py-3 px-4 font-medium">Customer</th>
                          <th className="py-3 px-4 font-medium">Total</th>
                          <th className="py-3 px-4 font-medium">Payment</th>
                          <th className="py-3 px-4 font-medium">Status</th>
                          <th className="py-3 px-4 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#eadcc8]">
                        {filteredOrders.map((order) => (
                          <tr key={order.orderId} className="hover:bg-[#fff9f0]/60">
                            <td className="py-3 px-4">
                              <div className="font-mono text-xs font-semibold text-[#4a2c20]">
                                {order.orderId}
                              </div>
                              <div className="text-[11px] text-[#6f5245]">
                                {safeDate(order.createdAt)}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-xs">
                              <div className="font-medium text-[#4a2c20]">{order.customerName}</div>
                              <div className="text-[#6f5245] tabular-nums">{order.mobile}</div>
                            </td>
                            <td className="py-3 px-4 text-xs font-medium text-[#4a2c20] tabular-nums">
                              {order.totalAmount !== null ? formatINR(order.totalAmount) : 'To confirm'}
                            </td>
                            <td className="py-3 px-4">
                              <select
                                value={order.paymentStatus}
                                onChange={(e) =>
                                  updatePaymentStatus(order.orderId, e.target.value as PaymentStatus)
                                }
                                className="text-[11px] bg-[#fff9f0] border border-[#eadcc8] rounded-md px-2 py-1"
                              >
                                {ALL_PAYMENT_STATUSES.map((ps) => (
                                  <option key={ps} value={ps}>
                                    {ps}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3 px-4">
                              <select
                                value={order.orderStatus}
                                onChange={(e) =>
                                  updateOrderStatus(order.orderId, e.target.value as OrderStatus)
                                }
                                className="text-[11px] bg-[#fff9f0] border border-[#eadcc8] rounded-md px-2 py-1"
                              >
                                {ALL_ORDER_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(order)}
                                className="text-xs font-semibold text-[#c69a45] hover:underline cursor-pointer"
                              >
                                Details
                              </button>
                              <button
                                type="button"
                                onClick={() => downloadInvoiceCsv(order)}
                                className="text-xs text-[#4a2c20] hover:underline cursor-pointer"
                              >
                                Invoice
                              </button>
                              {order.orderStatus !== 'Cancelled' && (
                                <button
                                  type="button"
                                  onClick={() => cancelOrder(order.orderId)}
                                  className="text-xs text-red-700 hover:underline cursor-pointer"
                                >
                                  Cancel
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CUSTOMERS */}
          {tab === 'customers' && (
            <div className="space-y-5">
              <h2 className="font-serif text-3xl font-semibold text-[#4a2c20]">
                Registered Customers
              </h2>
              {state.customers.length === 0 ? (
                <div className="bg-white border border-[#eadcc8] rounded-2xl p-12 text-center text-sm text-[#6f5245]">
                  No registered customers yet. Accounts created on the storefront will appear here.
                </div>
              ) : (
                <div className="bg-white border border-[#eadcc8] rounded-2xl divide-y divide-[#eadcc8]">
                  {state.customers.map((cust) => {
                    const orderCount = state.orders.filter(
                      (o) => o.customerId === cust.id
                    ).length;
                    return (
                      <div
                        key={cust.id}
                        className="p-5 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div>
                          <div className="font-medium text-[#4a2c20]">{cust.name}</div>
                          <div className="text-xs text-[#6f5245]">
                            {cust.email} · {cust.mobile}
                          </div>
                        </div>
                        <div className="text-xs text-[#6f5245] tabular-nums">
                          {orderCount} order(s) · Joined {safeDate(cust.createdAt)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* REVIEWS & INBOX */}
          {tab === 'community' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="font-serif text-3xl font-semibold text-[#4a2c20]">
                  Customer Reviews Moderation
                </h2>
                {state.reviews.length === 0 ? (
                  <p className="bg-white border border-[#eadcc8] rounded-2xl p-8 text-sm text-[#6f5245]">
                    No customer reviews submitted yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {state.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="bg-white border border-[#eadcc8] rounded-2xl p-5 flex flex-wrap items-start justify-between gap-4"
                      >
                        <div className="space-y-1 max-w-2xl">
                          <div className="text-sm font-semibold text-[#4a2c20]">
                            {rev.customerName} · {rev.location} · {rev.rating}/5
                          </div>
                          <p className="text-sm text-[#6f5245]">{rev.comment}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => approveReview(rev.id, !rev.approved)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                              rev.approved
                                ? 'bg-[#f5ece0] text-[#4a2c20]'
                                : 'bg-[#c69a45] text-white'
                            }`}
                          >
                            {rev.approved ? 'Unpublish' : 'Approve & Publish'}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteReview(rev.id)}
                            className="text-xs text-red-700 hover:underline px-2 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <h2 className="font-serif text-3xl font-semibold text-[#4a2c20]">
                  Contact Enquiries ({state.messages.length})
                </h2>
                {state.messages.length === 0 ? (
                  <p className="bg-white border border-[#eadcc8] rounded-2xl p-8 text-sm text-[#6f5245]">
                    No contact messages received yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {state.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className="bg-white border border-[#eadcc8] rounded-2xl p-5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="text-sm font-semibold text-[#4a2c20]">
                            {msg.name} · {msg.mobile}
                            {msg.email ? ` · ${msg.email}` : ''}
                          </div>
                          <button
                            type="button"
                            onClick={() => markMessageRead(msg.id, !msg.read)}
                            className="text-xs text-[#c69a45] font-medium cursor-pointer"
                          >
                            {msg.read ? 'Read' : 'Mark as read'}
                          </button>
                        </div>
                        <p className="text-sm text-[#6f5245]">{msg.message}</p>
                        <div className="text-[11px] text-[#6f5245]">{safeDateTime(msg.createdAt)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h2 className="font-serif text-2xl font-semibold text-[#4a2c20]">
                  Newsletter Subscribers ({state.newsletter.length})
                </h2>
                <div className="bg-white border border-[#eadcc8] rounded-2xl p-5 text-sm text-[#6f5245]">
                  {state.newsletter.length === 0
                    ? 'No subscribers yet.'
                    : state.newsletter.map((s) => s.email).join(', ')}
                </div>
              </div>
            </div>
          )}

          {/* WEBSITE SETTINGS */}
          {tab === 'settings' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateSettings(settingsDraft);
              }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-serif text-3xl font-semibold text-[#4a2c20]">
                  Website Settings
                </h2>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#c69a45] text-white text-xs font-semibold hover:bg-[#b38836] cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Settings</span>
                </button>
              </div>

              <div className="bg-white border border-[#eadcc8] rounded-2xl p-6 space-y-5">
                <h3 className="font-serif text-xl font-semibold text-[#4a2c20]">
                  Brand, Hero &amp; Social
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="text-xs text-[#6f5245] block mb-1">Hero Headline</label>
                    <input
                      type="text"
                      value={settingsDraft.heroHeadline}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, heroHeadline: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0]"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#6f5245] block mb-1">Hero Subheadline</label>
                    <input
                      type="text"
                      value={settingsDraft.heroSubheadline}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, heroSubheadline: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0]"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#6f5245] block mb-1">
                      WhatsApp Phone Number (digits with country code, e.g. 919876543210)
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.whatsappNumber}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, whatsappNumber: e.target.value }))
                      }
                      placeholder="Leave empty to use existing WhatsApp link"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0]"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#6f5245] block mb-1">Instagram URL</label>
                    <input
                      type="url"
                      value={settingsDraft.instagramUrl}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, instagramUrl: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0]"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#6f5245] block mb-1">
                      Contact Email (optional)
                    </label>
                    <input
                      type="email"
                      value={settingsDraft.contactEmail}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, contactEmail: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0]"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#6f5245] block mb-1">
                      Google Maps Embed URL (optional)
                    </label>
                    <input
                      type="url"
                      value={settingsDraft.googleMapsEmbedUrl}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, googleMapsEmbedUrl: e.target.value }))
                      }
                      placeholder="https://www.google.com/maps/embed?..."
                      className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs text-[#6f5245] block mb-1">
                      Homepage Banner Image
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        value={settingsDraft.heroBannerUrl}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({ ...s, heroBannerUrl: e.target.value }))
                        }
                        className="px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-xs"
                      >
                        {BRAND_ASSET_PRESETS.map((p) => (
                          <option key={p.url} value={p.url}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-xs cursor-pointer hover:bg-[#f5ece0]">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Banner</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file)
                              readImageAsDataUrl(file, (url) =>
                                setSettingsDraft((s) => ({ ...s, heroBannerUrl: url }))
                              );
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#eadcc8] rounded-2xl p-6 space-y-5">
                <h3 className="font-serif text-xl font-semibold text-[#4a2c20]">
                  Delivery Charges &amp; Payment Methods
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="text-xs text-[#6f5245] block mb-1">
                      Flat Delivery Charge (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={settingsDraft.deliveryCharge ?? ''}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          deliveryCharge: e.target.value === '' ? null : Number(e.target.value),
                        }))
                      }
                      placeholder="Leave blank if confirmed per order"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#6f5245] block mb-1">
                      Free Delivery Above (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={settingsDraft.freeDeliveryAbove ?? ''}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          freeDeliveryAbove: e.target.value === '' ? null : Number(e.target.value),
                        }))
                      }
                      placeholder="Optional threshold"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#6f5245] block mb-1">UPI ID</label>
                    <input
                      type="text"
                      value={settingsDraft.upiId}
                      onChange={(e) => setSettingsDraft((s) => ({ ...s, upiId: e.target.value }))}
                      placeholder="yourname@upi"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0]"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#6f5245] block mb-1">UPI Payee Name</label>
                    <input
                      type="text"
                      value={settingsDraft.upiPayeeName}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, upiPayeeName: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 pt-2 text-xs text-[#4a2c20]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.paymentMethods.upiEnabled}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          paymentMethods: { ...s.paymentMethods, upiEnabled: e.target.checked },
                        }))
                      }
                      className="accent-[#c69a45]"
                    />
                    <span>Enable UPI Payment</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.paymentMethods.onlineGatewayEnabled}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          paymentMethods: {
                            ...s.paymentMethods,
                            onlineGatewayEnabled: e.target.checked,
                          },
                        }))
                      }
                      className="accent-[#c69a45]"
                    />
                    <span>Enable Online Payment Gateway</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.paymentMethods.codEnabled}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          paymentMethods: { ...s.paymentMethods, codEnabled: e.target.checked },
                        }))
                      }
                      className="accent-[#c69a45]"
                    />
                    <span>Enable Cash on Delivery</span>
                  </label>
                </div>
              </div>

              <div className="bg-white border border-[#eadcc8] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-xl font-semibold text-[#4a2c20]">
                    Promotional Banner
                  </h3>
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.promoBanner.active}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          promoBanner: { ...s.promoBanner, active: e.target.checked },
                        }))
                      }
                      className="accent-[#c69a45]"
                    />
                    <span>Visible on Home</span>
                  </label>
                </div>
                <input
                  type="text"
                  value={settingsDraft.promoBanner.title}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({
                      ...s,
                      promoBanner: { ...s.promoBanner, title: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm"
                />
                <textarea
                  rows={2}
                  value={settingsDraft.promoBanner.subtitle}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({
                      ...s,
                      promoBanner: { ...s.promoBanner, subtitle: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm"
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={resetDemoStore}
                  className="inline-flex items-center gap-1.5 text-xs text-[#6f5245] hover:text-red-700 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset local store data to initial catalog</span>
                </button>
              </div>
            </form>
          )}

          {/* FIREBASE CONNECTION GUIDE */}
          {tab === 'firebase' && (
            <div className="bg-white border border-[#eadcc8] rounded-2xl p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-[11px] tracking-[0.14em] uppercase text-[#c69a45] font-semibold">
                  Backend Connection Guide
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#4a2c20] mt-1">
                  Connect Firebase When Ready
                </h2>
                <p className="text-sm text-[#6f5245] mt-2 leading-relaxed max-w-2xl">
                  As requested, Firebase setup is deferred for now so you can review and customize
                  the complete RR CHERISH storefront first. Whenever you are ready, just tell me
                  &ldquo;connect Firebase now&rdquo; and I will provision Cloud Firestore, Firebase
                  Authentication, and strict Security Rules for these collections:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                {[
                  { name: 'products', desc: 'Catalog items, images, variants, prices & stock.' },
                  { name: 'categories', desc: 'Dry Fruits Ladoo, Honey Mixed Nuts, Combos.' },
                  { name: 'orders', desc: 'Order IDs, customer delivery info, statuses & payments.' },
                  { name: 'customers/{uid}', desc: 'Authenticated profiles & saved addresses.' },
                  { name: 'reviews', desc: 'Genuine submitted reviews pending admin approval.' },
                  { name: 'settings/store', desc: 'Logo, banners, WhatsApp, delivery & payment config.' },
                ].map((col) => (
                  <div
                    key={col.name}
                    className="p-4 rounded-xl bg-[#fff9f0] border border-[#eadcc8]"
                  >
                    <div className="font-mono text-xs font-semibold text-[#4a2c20]">{col.name}</div>
                    <div className="text-xs text-[#6f5245] mt-1">{col.desc}</div>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-xl bg-[#f5ece0] text-xs text-[#4a2c20] leading-relaxed space-y-1.5">
                <div className="font-semibold">Security Best Practice</div>
                <p>
                  No Firebase credentials, payment secrets, or admin passwords are stored in the
                  frontend source code. Once connected, admin permissions will be verified strictly
                  via Firestore Security Rules using an authenticated admin allowlist document.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Product Editor Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#331c13]/45 backdrop-blur-[2px]">
          <div className="bg-[#fff9f0] w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[24px] p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#eadcc8] pb-4">
              <h3 className="font-serif text-2xl font-semibold text-[#4a2c20]">
                {isNewProduct ? 'Add New Product' : `Edit ${editingProduct.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1.5 rounded-full hover:bg-[#eadcc8] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveProduct(editingProduct);
                setEditingProduct(null);
              }}
              className="space-y-4 text-sm"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-[#6f5245] block mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct((p) => (p ? { ...p, name: e.target.value } : p))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6f5245] block mb-1">Category *</label>
                  <select
                    value={editingProduct.categoryId}
                    onChange={(e) =>
                      setEditingProduct((p) => (p ? { ...p, categoryId: e.target.value } : p))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-white"
                  >
                    {state.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs text-[#6f5245] block mb-1">Short Description</label>
                <input
                  type="text"
                  value={editingProduct.shortDescription}
                  onChange={(e) =>
                    setEditingProduct((p) => (p ? { ...p, shortDescription: e.target.value } : p))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-white"
                />
              </div>

              <div>
                <label className="text-xs text-[#6f5245] block mb-1">Full Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct((p) => (p ? { ...p, description: e.target.value } : p))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-white"
                />
              </div>

              {/* Variants: Weight, Real Price, Real Stock */}
              <div className="space-y-2.5 pt-2 border-t border-[#eadcc8]">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#4a2c20]">
                    Weight Variants, Prices (₹) &amp; Stock
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const nextVar: ProductVariant = {
                        id: `var-${Date.now()}`,
                        weight: '',
                        price: null,
                        stock: null,
                      };
                      setEditingProduct((p) =>
                        p ? { ...p, variants: [...p.variants, nextVar] } : p
                      );
                    }}
                    className="text-xs text-[#c69a45] font-semibold cursor-pointer"
                  >
                    + Add Weight
                  </button>
                </div>

                {editingProduct.variants.map((v, idx) => (
                  <div key={v.id} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Weight (e.g. 250g)"
                      value={v.weight}
                      onChange={(e) =>
                        setEditingProduct((p) =>
                          p
                            ? {
                                ...p,
                                variants: p.variants.map((item, i) =>
                                  i === idx ? { ...item, weight: e.target.value } : item
                                ),
                              }
                            : p
                        )
                      }
                      className="col-span-5 px-3 py-2 rounded-lg border border-[#eadcc8] bg-white text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Price ₹"
                      value={v.price ?? ''}
                      onChange={(e) =>
                        setEditingProduct((p) =>
                          p
                            ? {
                                ...p,
                                variants: p.variants.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        price: e.target.value === '' ? null : Number(e.target.value),
                                      }
                                    : item
                                ),
                              }
                            : p
                        )
                      }
                      className="col-span-3 px-3 py-2 rounded-lg border border-[#eadcc8] bg-white text-xs tabular-nums"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Stock qty"
                      value={v.stock ?? ''}
                      onChange={(e) =>
                        setEditingProduct((p) =>
                          p
                            ? {
                                ...p,
                                variants: p.variants.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        stock: e.target.value === '' ? null : Number(e.target.value),
                                      }
                                    : item
                                ),
                              }
                            : p
                        )
                      }
                      className="col-span-3 px-3 py-2 rounded-lg border border-[#eadcc8] bg-white text-xs tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct((p) =>
                          p && p.variants.length > 1
                            ? { ...p, variants: p.variants.filter((_, i) => i !== idx) }
                            : p
                        )
                      }
                      className="col-span-1 flex justify-center text-[#6f5245] hover:text-red-700 cursor-pointer"
                      aria-label="Remove variant"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Ingredients & Verified Benefits */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-[#6f5245] block mb-1">
                    Ingredients (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.ingredients.join(', ')}
                    onChange={(e) =>
                      setEditingProduct((p) =>
                        p
                          ? {
                              ...p,
                              ingredients: e.target.value
                                .split(',')
                                .map((x) => x.trim())
                                .filter(Boolean),
                            }
                          : p
                      )
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#6f5245] block mb-1">
                    Verified Benefits (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.benefits.join(', ')}
                    onChange={(e) =>
                      setEditingProduct((p) =>
                        p
                          ? {
                              ...p,
                              benefits: e.target.value
                                .split(',')
                                .map((x) => x.trim())
                                .filter(Boolean),
                            }
                          : p
                      )
                    }
                    placeholder="Only verified claims"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#eadcc8] bg-white text-xs"
                  />
                </div>
              </div>

              {/* Product Image Selection / Upload */}
              <div className="space-y-2">
                <label className="text-xs text-[#6f5245] block">Primary Image</label>
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={editingProduct.images[0] || ''}
                    onChange={(e) =>
                      setEditingProduct((p) =>
                        p
                          ? { ...p, images: [e.target.value, ...p.images.slice(1)] }
                          : p
                      )
                    }
                    className="px-3 py-2 rounded-xl border border-[#eadcc8] bg-white text-xs"
                  >
                    {BRAND_ASSET_PRESETS.map((preset) => (
                      <option key={preset.url} value={preset.url}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#eadcc8] bg-white text-xs cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          readImageAsDataUrl(file, (url) =>
                            setEditingProduct((p) => (p ? { ...p, images: [url, ...p.images] } : p))
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-6 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.featured}
                    onChange={(e) =>
                      setEditingProduct((p) => (p ? { ...p, featured: e.target.checked } : p))
                    }
                    className="accent-[#c69a45]"
                  />
                  <span>Featured on Homepage</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.active}
                    onChange={(e) =>
                      setEditingProduct((p) => (p ? { ...p, active: e.target.checked } : p))
                    }
                    className="accent-[#c69a45]"
                  />
                  <span>Active in Shop</span>
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-[#eadcc8]">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-5 py-2.5 rounded-full border border-[#eadcc8] text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#4a2c20] text-[#fff9f0] text-xs font-semibold cursor-pointer"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Details / Invoice Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#331c13]/45 backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-[24px] p-7 space-y-5 print-only-area">
            <div className="flex items-start justify-between border-b border-[#eadcc8] pb-4">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#4a2c20]">
                  Invoice · {selectedOrder.orderId}
                </h3>
                <p className="text-xs text-[#6f5245]">{safeDateTime(selectedOrder.createdAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-full hover:bg-[#f5ece0] no-print cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-sm space-y-1">
              <div className="font-semibold text-[#4a2c20]">{selectedOrder.customerName}</div>
              <div className="text-[#6f5245] tabular-nums">
                Mobile: {selectedOrder.mobile} · WhatsApp: {selectedOrder.whatsapp}
              </div>
              <div className="text-[#6f5245]">
                {selectedOrder.address}, {selectedOrder.district}, {selectedOrder.state} -{' '}
                {selectedOrder.pinCode}
              </div>
            </div>
            <div className="divide-y divide-[#eadcc8] border-y border-[#eadcc8] py-2 text-sm">
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} className="py-2 flex justify-between">
                  <span>
                    {item.productName} ({item.weight}) × {item.quantity}
                  </span>
                  <span className="tabular-nums font-medium">
                    {item.unitPrice !== null
                      ? formatINR(item.unitPrice * item.quantity)
                      : 'To confirm'}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-serif text-2xl font-semibold text-[#4a2c20]">
              <span>Total</span>
              <span className="tabular-nums">
                {selectedOrder.totalAmount !== null
                  ? formatINR(selectedOrder.totalAmount)
                  : 'To confirm'}
              </span>
            </div>
            <div className="flex gap-3 pt-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4a2c20] text-white text-xs font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Invoice</span>
              </button>
              <button
                type="button"
                onClick={() => downloadInvoiceCsv(selectedOrder)}
                className="px-5 py-2.5 rounded-full border border-[#eadcc8] text-xs font-medium cursor-pointer"
              >
                Download CSV
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
