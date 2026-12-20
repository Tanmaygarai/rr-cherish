import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/storage';
import { SafeImage } from './SafeImage';

export function CartDrawer() {
  const {
    state,
    cartDrawerOpen,
    setCartDrawerOpen,
    cartSubtotal,
    hasUnpricedCartItems,
    deliveryFee,
    cartTotal,
    updateCartQuantity,
    changeCartVariant,
    removeFromCart,
    navigate,
  } = useStore();

  if (!cartDrawerOpen) return null;

  const lines = state.cart
    .map((ci) => {
      const product = state.products.find((p) => p.id === ci.productId);
      const variant = product?.variants.find((v) => v.id === ci.variantId);
      if (!product || !variant) return null;
      return { ci, product, variant };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print" role="dialog" aria-modal="true">
      <div
        className="absolute inset-0 bg-[#331c13]/40 backdrop-blur-[2px]"
        onClick={() => setCartDrawerOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#fff9f0] h-full flex flex-col shadow-2xl animate-slide-in-right">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#eadcc8]">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#4a2c20]">Your Bag</h2>
            <p className="text-xs text-[#6f5245] tabular-nums">
              {lines.reduce((acc, l) => acc + l.ci.quantity, 0)} item(s) selected
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#4a2c20] hover:bg-[#f5ece0] transition-colors cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#f5ece0] flex items-center justify-center text-[#c69a45] mb-5">
              <ShoppingBag className="w-7 h-7" strokeWidth={1.4} />
            </div>
            <h3 className="font-serif text-2xl text-[#4a2c20] mb-2">Your bag is empty</h3>
            <p className="text-sm text-[#6f5245] mb-6 max-w-xs">
              Explore our homemade Dry Fruits Ladoo and Honey with Mixed Nuts crafted with love.
            </p>
            <button
              type="button"
              onClick={() => {
                setCartDrawerOpen(false);
                navigate('shop');
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-medium hover:bg-[#331c13] transition-colors cursor-pointer"
            >
              <span>Browse Collection</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#eadcc8]">
              {lines.map(({ ci, product, variant }) => (
                <div key={`${ci.productId}-${ci.variantId}`} className="py-5 flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate('product', product.slug);
                    }}
                    className="shrink-0 cursor-pointer"
                  >
                    <SafeImage
                      src={product.images[0]}
                      alt={product.name}
                      className="w-20 h-20 rounded-xl"
                    />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCartDrawerOpen(false);
                          navigate('product', product.slug);
                        }}
                        className="font-serif text-lg font-semibold text-[#4a2c20] leading-tight text-left hover:text-[#c69a45] transition-colors cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(ci.productId, ci.variantId)}
                        className="p-1 text-[#6f5245] hover:text-red-700 transition-colors cursor-pointer shrink-0"
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {product.variants.length > 1 ? (
                      <select
                        value={variant.id}
                        onChange={(e) =>
                          changeCartVariant(ci.productId, ci.variantId, e.target.value)
                        }
                        className="mt-1.5 text-xs bg-white border border-[#eadcc8] rounded-md px-2 py-1 text-[#4a2c20] focus:outline-none focus:border-[#c69a45]"
                        aria-label="Change pack weight"
                      >
                        {product.variants.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.weight} {v.price !== null ? `— ${formatINR(v.price)}` : ''}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="text-xs text-[#6f5245] mt-1">{variant.weight}</div>
                    )}

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#eadcc8] rounded-full bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(ci.productId, ci.variantId, ci.quantity - 1)
                          }
                          className="w-7 h-7 flex items-center justify-center text-[#4a2c20] hover:bg-[#f5ece0] rounded-l-full cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium tabular-nums">
                          {ci.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(ci.productId, ci.variantId, ci.quantity + 1)
                          }
                          className="w-7 h-7 flex items-center justify-center text-[#4a2c20] hover:bg-[#f5ece0] rounded-r-full cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-sm font-medium text-[#4a2c20] tabular-nums">
                        {variant.price !== null
                          ? formatINR(variant.price * ci.quantity)
                          : 'Price to confirm'}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-6 py-5 border-t border-[#eadcc8] bg-[#f5ece0]/60 space-y-3">
              <div className="flex items-center justify-between text-sm text-[#6f5245]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#4a2c20] font-medium">
                  {hasUnpricedCartItems ? 'To be confirmed' : formatINR(cartSubtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm text-[#6f5245]">
                <span>Delivery</span>
                <span className="tabular-nums text-[#4a2c20]">
                  {deliveryFee === null
                    ? 'To be confirmed'
                    : deliveryFee === 0
                      ? 'Free'
                      : formatINR(deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#eadcc8] font-medium text-[#4a2c20]">
                <span>Estimated Total</span>
                <span className="tabular-nums text-lg font-serif font-semibold">
                  {cartTotal !== null ? formatINR(cartTotal) : 'To be confirmed'}
                </span>
              </div>
              {hasUnpricedCartItems && (
                <p className="text-[11px] text-[#6f5245] leading-relaxed">
                  Some selected packs do not have prices set yet. You can still submit your order
                  request and confirm the final quote with RR CHERISH.
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setCartDrawerOpen(false);
                    navigate('cart');
                  }}
                  className="py-2.5 px-4 rounded-full border border-[#4a2c20]/30 text-[#4a2c20] text-sm font-medium hover:bg-white transition-colors cursor-pointer"
                >
                  View Bag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCartDrawerOpen(false);
                    navigate('checkout');
                  }}
                  className="py-2.5 px-4 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-medium hover:bg-[#331c13] transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <span>Checkout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
