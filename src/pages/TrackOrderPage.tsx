import { useState } from 'react';
import { Check, PackageSearch, XCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ORDER_STATUS_STEPS, Order } from '../types/store';
import { formatINR, safeDateTime } from '../lib/storage';

export function TrackOrderPage() {
  const { state, route } = useStore();
  const [orderIdInput, setOrderIdInput] = useState(route.param || '');
  const [mobileInput, setMobileInput] = useState('');
  const [searched, setSearched] = useState(false);
  const [foundOrder, setFoundOrder] = useState<Order | null>(() => {
    if (!route.param) return null;
    return state.orders.find((o) => o.orderId === route.param) ?? null;
  });

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
    const cleanId = orderIdInput.trim().toUpperCase();
    const cleanMobile = mobileInput.replace(/\D/g, '');
    const match = state.orders.find(
      (o) =>
        o.orderId.toUpperCase() === cleanId &&
        o.mobile.replace(/\D/g, '').endsWith(cleanMobile.slice(-10))
    );
    setFoundOrder(match ?? null);
  };

  const currentStepIdx = foundOrder
    ? ORDER_STATUS_STEPS.indexOf(foundOrder.orderStatus)
    : -1;

  return (
    <div className="bg-[#fff9f0] min-h-[75vh] animate-fade-in">
      <section className="bg-[#f5ece0] border-b border-[#eadcc8] py-12 sm:py-16">
        <div className="max-w-[960px] mx-auto px-5 sm:px-8 text-center">
          <p className="text-[11px] tracking-[0.14em] uppercase text-[#6f5245] mb-2">
            Order Tracking
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#4a2c20]">
            Track Your RR CHERISH Order
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#6f5245] max-w-xl mx-auto">
            Enter your Order ID and registered mobile number to check live packing and delivery
            status.
          </p>
        </div>
      </section>

      <section className="max-w-[820px] mx-auto px-5 sm:px-8 py-12 space-y-10">
        <form
          onSubmit={handleTrack}
          className="bg-white border border-[#eadcc8] rounded-[24px] p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
        >
          <div className="sm:col-span-5">
            <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">Order ID</label>
            <input
              type="text"
              required
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
              placeholder="e.g. RRC-261220-AB12CD"
              className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm font-mono focus:outline-none focus:border-[#c69a45]"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">
              Registered Mobile
            </label>
            <input
              type="tel"
              required
              value={mobileInput}
              onChange={(e) => setMobileInput(e.target.value)}
              placeholder="10-digit mobile"
              className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm tabular-nums focus:outline-none focus:border-[#c69a45]"
            />
          </div>
          <button
            type="submit"
            className="sm:col-span-3 py-2.5 px-5 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-semibold hover:bg-[#331c13] cursor-pointer whitespace-nowrap"
          >
            Check Status
          </button>
        </form>

        {searched && !foundOrder && (
          <div className="bg-white border border-[#eadcc8] rounded-2xl p-10 text-center space-y-2">
            <PackageSearch className="w-8 h-8 text-[#c69a45] mx-auto" />
            <h2 className="font-serif text-2xl text-[#4a2c20]">No matching order found</h2>
            <p className="text-sm text-[#6f5245]">
              Please verify both the Order ID and the 10-digit mobile number used during checkout.
            </p>
          </div>
        )}

        {foundOrder && (
          <div className="bg-white border border-[#eadcc8] rounded-[24px] p-6 sm:p-9 space-y-8 animate-fade-in">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#eadcc8]">
              <div>
                <div className="text-xs uppercase tracking-wider text-[#6f5245]">Order ID</div>
                <div className="font-mono text-xl font-semibold text-[#4a2c20]">
                  {foundOrder.orderId}
                </div>
                <div className="text-xs text-[#6f5245] mt-1">
                  Placed on {safeDateTime(foundOrder.createdAt)}
                </div>
              </div>
              <div className="text-left sm:text-right">
                <div className="text-xs uppercase tracking-wider text-[#6f5245]">Current Status</div>
                <div
                  className={`font-serif text-2xl font-semibold ${
                    foundOrder.orderStatus === 'Cancelled' ? 'text-red-700' : 'text-[#c69a45]'
                  }`}
                >
                  {foundOrder.orderStatus}
                </div>
              </div>
            </div>

            {foundOrder.orderStatus === 'Cancelled' ? (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
                <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">This order was cancelled.</div>
                  <div className="text-xs mt-0.5">
                    Contact RR CHERISH on WhatsApp if you have any questions.
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {ORDER_STATUS_STEPS.map((step, idx) => {
                  const completed = idx <= currentStepIdx;
                  const historyEntry = foundOrder.statusHistory.find((h) => h.status === step);
                  return (
                    <div key={step} className="flex items-start gap-4">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border text-xs ${
                          completed
                            ? 'bg-[#c69a45] border-[#c69a45] text-white'
                            : 'bg-[#fff9f0] border-[#eadcc8] text-[#6f5245]'
                        }`}
                      >
                        {completed ? <Check className="w-4 h-4" /> : idx + 1}
                      </div>
                      <div className="pt-0.5">
                        <div
                          className={`text-sm font-medium ${
                            completed ? 'text-[#4a2c20]' : 'text-[#6f5245]/70'
                          }`}
                        >
                          {step}
                        </div>
                        {historyEntry && (
                          <div className="text-xs text-[#6f5245] mt-0.5">
                            {safeDateTime(historyEntry.timestamp)}
                            {historyEntry.note ? ` · ${historyEntry.note}` : ''}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-6 border-t border-[#eadcc8] grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div>
                <div className="text-xs uppercase tracking-wider text-[#6f5245] mb-2">Items</div>
                <ul className="space-y-1.5 text-[#4a2c20]">
                  {foundOrder.items.map((item, idx) => (
                    <li key={idx}>
                      {item.productName} ({item.weight}) × {item.quantity}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="sm:text-right">
                <div className="text-xs uppercase tracking-wider text-[#6f5245] mb-1">Total</div>
                <div className="font-serif text-2xl font-semibold text-[#4a2c20] tabular-nums">
                  {foundOrder.totalAmount !== null
                    ? formatINR(foundOrder.totalAmount)
                    : 'To be confirmed'}
                </div>
                <div className="text-xs text-[#6f5245] mt-1">
                  {foundOrder.paymentMethod} · {foundOrder.paymentStatus}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
