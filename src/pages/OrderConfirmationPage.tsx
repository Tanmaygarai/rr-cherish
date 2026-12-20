import { CheckCircle2, MessageCircle, Package, Printer } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildWhatsAppUrl,
  formatINR,
  formatOrderWhatsAppMessage,
  safeDateTime,
} from '../lib/storage';

export function OrderConfirmationPage() {
  const { state, route, navigate } = useStore();
  const order = state.orders.find((o) => o.orderId === route.param);

  if (!order) {
    return (
      <div className="max-w-[680px] mx-auto px-6 py-24 text-center">
        <h1 className="font-serif text-4xl text-[#4a2c20] mb-3">Order not found</h1>
        <p className="text-sm text-[#6f5245] mb-6">
          Use your Order ID and registered mobile number on our tracking page.
        </p>
        <button
          type="button"
          onClick={() => navigate('track')}
          className="px-7 py-3 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-medium cursor-pointer"
        >
          Track Order
        </button>
      </div>
    );
  }

  const waUrl = buildWhatsAppUrl(state.settings, formatOrderWhatsAppMessage(order));

  return (
    <div className="bg-[#fff9f0] min-h-[75vh] py-12 sm:py-16 animate-fade-in">
      <div className="max-w-[820px] mx-auto px-5 sm:px-8">
        <div className="bg-white border border-[#eadcc8] rounded-[28px] p-7 sm:p-10 print-only-area">
          <div className="text-center pb-8 border-b border-[#eadcc8]">
            <CheckCircle2 className="w-12 h-12 text-[#c69a45] mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-[11px] tracking-[0.14em] uppercase text-[#c69a45] font-semibold">
              Order Received
            </p>
            <h1 className="font-serif text-4xl font-semibold text-[#4a2c20] mt-1">
              Thank you, {order.customerName}
            </h1>
            <p className="text-sm text-[#6f5245] mt-2">
              Your order has been saved with Order ID{' '}
              <span className="font-mono font-semibold text-[#4a2c20]">{order.orderId}</span>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-7 border-b border-[#eadcc8] text-sm">
            <div>
              <div className="text-xs uppercase tracking-wider text-[#6f5245] mb-1">
                Order Details
              </div>
              <div className="text-[#4a2c20] font-mono font-medium">{order.orderId}</div>
              <div className="text-[#6f5245]">{safeDateTime(order.createdAt)}</div>
              <div className="text-[#6f5245] mt-1">
                Status: <span className="text-[#4a2c20] font-medium">{order.orderStatus}</span>
              </div>
              <div className="text-[#6f5245]">
                Payment:{' '}
                <span className="text-[#4a2c20] font-medium">
                  {order.paymentMethod} ({order.paymentStatus})
                </span>
              </div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-[#6f5245] mb-1">
                Delivery Address
              </div>
              <div className="text-[#4a2c20] font-medium">{order.customerName}</div>
              <div className="text-[#6f5245] leading-relaxed">
                {order.address}, {order.district}, {order.state} - {order.pinCode}
              </div>
              <div className="text-[#6f5245] mt-1 tabular-nums">Mobile: {order.mobile}</div>
            </div>
          </div>

          <div className="py-7 border-b border-[#eadcc8]">
            <h2 className="font-serif text-2xl font-semibold text-[#4a2c20] mb-4">Items Ordered</h2>
            <div className="space-y-3">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.productId}-${idx}`}
                  className="flex items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <div className="font-medium text-[#4a2c20]">{item.productName}</div>
                    <div className="text-xs text-[#6f5245]">
                      {item.weight} × {item.quantity}
                    </div>
                  </div>
                  <div className="font-medium text-[#4a2c20] tabular-nums">
                    {item.unitPrice !== null
                      ? formatINR(item.unitPrice * item.quantity)
                      : 'Price to confirm'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="py-6 space-y-2 text-sm text-[#6f5245]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums text-[#4a2c20]">
                {order.subtotal !== null ? formatINR(order.subtotal) : 'To be confirmed'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span className="tabular-nums text-[#4a2c20]">
                {order.deliveryCharge === null
                  ? 'To be confirmed'
                  : order.deliveryCharge === 0
                    ? 'Free'
                    : formatINR(order.deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-[#eadcc8] text-[#4a2c20]">
              <span className="font-semibold">Total</span>
              <span className="font-serif text-3xl font-semibold tabular-nums">
                {order.totalAmount !== null ? formatINR(order.totalAmount) : 'To be confirmed'}
              </span>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap gap-3 justify-center no-print">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#c69a45] text-white text-sm font-semibold hover:bg-[#b38836] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Confirm on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => navigate('track', order.orderId)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-medium hover:bg-[#331c13] cursor-pointer"
            >
              <Package className="w-4 h-4" />
              <span>Track Order</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#4a2c20]/25 text-[#4a2c20] text-sm font-medium hover:bg-[#f5ece0] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Receipt</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
