import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, CreditCard, ShieldCheck, Smartphone, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PaymentMethod } from '../types/store';
import { formatINR } from '../lib/storage';
import { SafeImage } from '../components/SafeImage';

export function CheckoutPage() {
  const {
    state,
    navigate,
    currentUser,
    cartSubtotal,
    hasUnpricedCartItems,
    deliveryFee,
    cartTotal,
    placeOrder,
  } = useStore();

  const { settings } = state;
  const { paymentMethods } = settings;

  const availableMethods: { id: PaymentMethod; label: string; desc: string; icon: typeof Smartphone }[] = [];
  if (paymentMethods.upiEnabled) {
    availableMethods.push({
      id: 'UPI',
      label: 'UPI Payment',
      desc: settings.upiId
        ? `Pay via UPI to ${settings.upiId} (${settings.upiPayeeName})`
        : 'UPI details will be shared on order confirmation & WhatsApp.',
      icon: Smartphone,
    });
  }
  if (paymentMethods.onlineGatewayEnabled) {
    availableMethods.push({
      id: 'Online',
      label: paymentMethods.onlineGatewayName || 'Online Payment Gateway',
      desc: 'Payment gateway link shared after confirming live gateway credentials.',
      icon: CreditCard,
    });
  }
  if (paymentMethods.codEnabled) {
    availableMethods.push({
      id: 'COD',
      label: 'Cash on Delivery',
      desc: 'Pay in cash when your RR CHERISH parcel arrives.',
      icon: Truck,
    });
  }

  const defaultAddr = currentUser?.addresses.find((a) => a.isDefault) ?? currentUser?.addresses[0];

  const [form, setForm] = useState({
    customerName: defaultAddr?.fullName || currentUser?.name || '',
    mobile: defaultAddr?.mobile || currentUser?.mobile || '',
    whatsapp: defaultAddr?.whatsapp || currentUser?.whatsapp || '',
    email: defaultAddr?.email || currentUser?.email || '',
    address: defaultAddr?.address || '',
    state: defaultAddr?.state || 'Tamil Nadu',
    district: defaultAddr?.district || 'Thoothukudi',
    pinCode: defaultAddr?.pinCode || '',
    notes: '',
    saveAddress: Boolean(currentUser),
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    availableMethods[0]?.id ?? 'UPI'
  );
  const [error, setError] = useState('');

  useEffect(() => {
    if (availableMethods.length > 0 && !availableMethods.some((m) => m.id === paymentMethod)) {
      setPaymentMethod(availableMethods[0].id);
    }
  }, [availableMethods, paymentMethod]);

  const lines = state.cart
    .map((ci) => {
      const product = state.products.find((p) => p.id === ci.productId);
      const variant = product?.variants.find((v) => v.id === ci.variantId);
      if (!product || !variant) return null;
      return { ci, product, variant };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (lines.length === 0) {
    return (
      <div className="max-w-[720px] mx-auto px-6 py-24 text-center">
        <h1 className="font-serif text-4xl text-[#4a2c20] mb-3">Nothing to check out yet</h1>
        <p className="text-sm text-[#6f5245] mb-6">
          Add Dry Fruits Ladoo or Honey Mixed Nuts to your bag before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="px-7 py-3 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-semibold hover:bg-[#331c13] cursor-pointer"
        >
          Shop Collection
        </button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.customerName.trim() || !form.mobile.trim() || !form.address.trim() || !form.pinCode.trim()) {
      setError('Please fill in all required delivery fields.');
      return;
    }
    if (form.mobile.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!/^\d{6}$/.test(form.pinCode.trim())) {
      setError('Please enter a valid 6-digit PIN Code.');
      return;
    }

    const order = placeOrder({
      ...form,
      paymentMethod,
    });
    navigate('order-confirmation', order.orderId);
  };

  return (
    <div className="bg-[#fff9f0] min-h-[75vh] animate-fade-in">
      <section className="bg-[#f5ece0] border-b border-[#eadcc8] py-10 sm:py-14">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <p className="text-[11px] tracking-[0.14em] uppercase text-[#6f5245] mb-1.5">
            Secure Checkout
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#4a2c20]">
            Complete Your Order
          </h1>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
      >
        {/* Customer & Delivery Details */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white border border-[#eadcc8] rounded-[24px] p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-[#4a2c20] pb-3 border-b border-[#eadcc8]">
              1. Customer Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.mobile}
                  onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value }))}
                  placeholder="10-digit mobile number"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">
                  WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.whatsapp}
                  onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))}
                  placeholder="For order updates"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">
                  Email Address (optional)
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#eadcc8] rounded-[24px] p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-[#4a2c20] pb-3 border-b border-[#eadcc8]">
              2. Delivery Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">
                  Complete Delivery Address *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                  placeholder="Door number, street name, landmark, town/city"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">State *</label>
                <input
                  type="text"
                  required
                  value={form.state}
                  onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">
                  District *
                </label>
                <input
                  type="text"
                  required
                  value={form.district}
                  onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">
                  PIN Code *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={form.pinCode}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, pinCode: e.target.value.replace(/\D/g, '') }))
                  }
                  placeholder="628501"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm tabular-nums focus:outline-none focus:border-[#c69a45]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">
                  Order Note (optional)
                </label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Gift note, preferred delivery timing..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                />
              </div>

              {currentUser && (
                <label className="sm:col-span-2 flex items-center gap-2 text-xs text-[#6f5245] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.saveAddress}
                    onChange={(e) => setForm((f) => ({ ...f, saveAddress: e.target.checked }))}
                    className="accent-[#c69a45]"
                  />
                  <span>Save this address to my account</span>
                </label>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#eadcc8] rounded-[24px] p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#4a2c20] pb-3 border-b border-[#eadcc8]">
              3. Payment Option
            </h2>
            {availableMethods.length === 0 ? (
              <p className="text-sm text-[#6f5245]">
                Payment methods are currently being configured. You can place this order and confirm
                payment directly with RR CHERISH.
              </p>
            ) : (
              <div className="space-y-3">
                {availableMethods.map((method) => {
                  const Icon = method.icon;
                  const active = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className={`w-full text-left p-4 rounded-xl border flex items-start gap-3.5 transition-colors cursor-pointer ${
                        active
                          ? 'border-[#c69a45] bg-[#fff9f0]'
                          : 'border-[#eadcc8] bg-white hover:border-[#c69a45]/60'
                      }`}
                    >
                      <Icon className="w-5 h-5 text-[#c69a45] shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="text-sm font-semibold text-[#4a2c20]">{method.label}</div>
                        <div className="text-xs text-[#6f5245] mt-0.5">{method.desc}</div>
                      </div>
                      {active && <CheckCircle2 className="w-4 h-4 text-[#c69a45] shrink-0 mt-1" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-28 bg-white border border-[#eadcc8] rounded-[24px] p-6 sm:p-7 space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-[#4a2c20] pb-3 border-b border-[#eadcc8]">
            Order Summary
          </h2>

          <div className="divide-y divide-[#eadcc8] max-h-80 overflow-y-auto pr-1">
            {lines.map(({ ci, product, variant }) => (
              <div key={`${ci.productId}-${ci.variantId}`} className="py-3.5 flex items-center gap-3.5">
                <SafeImage
                  src={product.images[0]}
                  alt={product.name}
                  className="w-14 h-14 rounded-lg shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-[#4a2c20] truncate">
                    {product.name}
                  </div>
                  <div className="text-xs text-[#6f5245]">
                    {variant.weight} × {ci.quantity}
                  </div>
                </div>
                <div className="text-sm font-medium text-[#4a2c20] tabular-nums shrink-0">
                  {variant.price !== null
                    ? formatINR(variant.price * ci.quantity)
                    : 'To confirm'}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 pt-3 border-t border-[#eadcc8] text-sm text-[#6f5245]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-[#4a2c20] tabular-nums">
                {hasUnpricedCartItems ? 'To be confirmed' : formatINR(cartSubtotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Charge</span>
              <span className="text-[#4a2c20] tabular-nums">
                {deliveryFee === null
                  ? 'To be confirmed'
                  : deliveryFee === 0
                    ? 'Free'
                    : formatINR(deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-[#eadcc8] text-[#4a2c20]">
              <span className="font-semibold">Total Amount</span>
              <span className="font-serif text-3xl font-semibold tabular-nums">
                {cartTotal !== null ? formatINR(cartTotal) : 'To be confirmed'}
              </span>
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3.5 px-6 rounded-full bg-[#c69a45] text-white text-sm font-semibold hover:bg-[#b38836] transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <span>Place Order</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-2 text-[11px] text-[#6f5245] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#c69a45] shrink-0 mt-0.5" />
            <span>
              Orders placed here are saved immediately with a unique Order ID. Connect Firebase in
              Admin Settings when ready for cloud sync across all devices.
            </span>
          </div>
        </aside>
      </form>
    </div>
  );
}
