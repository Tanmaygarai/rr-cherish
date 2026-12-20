import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/storage';
import { SafeImage } from '../components/SafeImage';

export function CartPage() {
  const {
    state,
    navigate,
    cartSubtotal,
    hasUnpricedCartItems,
    deliveryFee,
    cartTotal,
    updateCartQuantity,
    changeCartVariant,
    removeFromCart,
    clearCart,
  } = useStore();

  const lines = state.cart
    .map((ci) => {
      const product = state.products.find((p) => p.id === ci.productId);
      const variant = product?.variants.find((v) => v.id === ci.variantId);
      if (!product || !variant) return null;
      return { ci, product, variant };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <div className="bg-[#fff9f0] min-h-[70vh] animate-fade-in">
      <section className="bg-[#f5ece0] border-b border-[#eadcc8] py-10 sm:py-14">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.14em] uppercase text-[#6f5245] mb-1.5">
              Shopping Bag
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#4a2c20]">
              Your Selected Delights
            </h1>
          </div>
          {lines.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs text-[#6f5245] hover:text-red-700 underline underline-offset-4 cursor-pointer"
            >
              Clear bag
            </button>
          )}
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
        {lines.length === 0 ? (
          <div className="max-w-lg mx-auto text-center py-12 px-6 bg-white border border-[#eadcc8] rounded-[24px]">
            <div className="w-16 h-16 rounded-full bg-[#f5ece0] flex items-center justify-center text-[#c69a45] mx-auto mb-5">
              <ShoppingBag className="w-7 h-7" strokeWidth={1.4} />
            </div>
            <h2 className="font-serif text-3xl text-[#4a2c20] mb-2">Your shopping bag is empty</h2>
            <p className="text-sm text-[#6f5245] mb-7">
              Browse our homemade Dry Fruits Ladoo, Honey with Mixed Nuts, and festive gift combos.
            </p>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-semibold hover:bg-[#331c13] cursor-pointer"
            >
              <span>Explore Shop</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 bg-white border border-[#eadcc8] rounded-[24px] divide-y divide-[#eadcc8]">
              {lines.map(({ ci, product, variant }) => (
                <div
                  key={`${ci.productId}-${ci.variantId}`}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5"
                >
                  <button
                    type="button"
                    onClick={() => navigate('product', product.slug)}
                    className="shrink-0 cursor-pointer"
                  >
                    <SafeImage
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full sm:w-28 h-40 sm:h-28 rounded-xl"
                    />
                  </button>

                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <button
                          type="button"
                          onClick={() => navigate('product', product.slug)}
                          className="font-serif text-2xl font-semibold text-[#4a2c20] hover:text-[#c69a45] text-left cursor-pointer"
                        >
                          {product.name}
                        </button>
                        <div className="mt-2">
                          {product.variants.length > 1 ? (
                            <select
                              value={variant.id}
                              onChange={(e) =>
                                changeCartVariant(ci.productId, ci.variantId, e.target.value)
                              }
                              className="text-xs bg-[#fff9f0] border border-[#eadcc8] rounded-lg px-3 py-1.5 text-[#4a2c20] focus:outline-none focus:border-[#c69a45]"
                              aria-label="Select weight"
                            >
                              {product.variants.map((v) => (
                                <option key={v.id} value={v.id}>
                                  {v.weight} {v.price !== null ? `— ${formatINR(v.price)}` : ''}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-xs text-[#6f5245]">{variant.weight}</span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(ci.productId, ci.variantId)}
                        className="p-2 rounded-full text-[#6f5245] hover:bg-[#f5ece0] hover:text-red-700 cursor-pointer"
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <div className="inline-flex items-center border border-[#eadcc8] rounded-full bg-[#fff9f0]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(ci.productId, ci.variantId, ci.quantity - 1)
                          }
                          className="w-9 h-9 flex items-center justify-center text-[#4a2c20] hover:bg-[#eadcc8]/50 rounded-l-full cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-medium tabular-nums">
                          {ci.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(ci.productId, ci.variantId, ci.quantity + 1)
                          }
                          className="w-9 h-9 flex items-center justify-center text-[#4a2c20] hover:bg-[#eadcc8]/50 rounded-r-full cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="font-semibold text-base text-[#4a2c20] tabular-nums">
                          {variant.price !== null
                            ? formatINR(variant.price * ci.quantity)
                            : 'Price to confirm'}
                        </div>
                        {variant.price !== null && ci.quantity > 1 && (
                          <div className="text-[11px] text-[#6f5245] tabular-nums">
                            {formatINR(variant.price)} each
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 lg:sticky lg:top-28 bg-white border border-[#eadcc8] rounded-[24px] p-6 sm:p-7 space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#4a2c20] pb-3 border-b border-[#eadcc8]">
                Order Summary
              </h2>
              <div className="space-y-3 text-sm text-[#6f5245]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-[#4a2c20] font-medium tabular-nums">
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
                <div className="pt-3 border-t border-[#eadcc8] flex justify-between items-baseline text-[#4a2c20]">
                  <span className="font-semibold">Total</span>
                  <span className="font-serif text-2xl font-semibold tabular-nums">
                    {cartTotal !== null ? formatINR(cartTotal) : 'To be confirmed'}
                  </span>
                </div>
              </div>

              {state.settings.freeDeliveryAbove !== null && (
                <p className="text-xs text-[#6f5245] bg-[#f5ece0] rounded-xl px-3.5 py-2.5">
                  Free delivery on orders of {formatINR(state.settings.freeDeliveryAbove)} and above.
                </p>
              )}

              {hasUnpricedCartItems && (
                <p className="text-xs text-[#6f5245] leading-relaxed">
                  One or more items are awaiting final price setup by the admin. You can proceed to
                  checkout to submit your order request and confirm the total with RR CHERISH.
                </p>
              )}

              <button
                type="button"
                onClick={() => navigate('checkout')}
                className="w-full py-3.5 px-6 rounded-full bg-[#c69a45] text-white text-sm font-semibold hover:bg-[#b38836] transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('shop')}
                className="w-full py-2.5 px-4 text-xs text-[#6f5245] hover:text-[#4a2c20] cursor-pointer"
              >
                Continue Shopping
              </button>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
