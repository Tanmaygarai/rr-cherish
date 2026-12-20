import { useEffect, useState } from 'react';
import { ArrowLeft, MessageCircle, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatINR, getVariantAvailability } from '../lib/storage';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage() {
  const { state, route, navigate, addToCart } = useStore();

  const product = state.products.find(
    (p) => (p.slug === route.param || p.id === route.param) && p.active
  );

  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setActiveImage(0);
    setQuantity(1);
    setSelectedVariantId(product?.variants[0]?.id ?? '');
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-[960px] mx-auto px-6 py-24 text-center">
        <h1 className="font-serif text-4xl text-[#4a2c20] mb-3">Product not found</h1>
        <p className="text-sm text-[#6f5245] mb-6">
          This item may have been removed or is currently unavailable.
        </p>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="px-6 py-3 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-medium hover:bg-[#331c13] cursor-pointer"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const category = state.categories.find((c) => c.id === product.categoryId);
  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const availability = getVariantAvailability(selectedVariant);
  const related = state.products
    .filter((p) => p.active && p.id !== product.id)
    .slice(0, 3);

  const waUrl = buildWhatsAppUrl(
    state.settings,
    `Hello RR CHERISH, I would like to enquire about ${product.name} (${
      selectedVariant?.weight ?? ''
    }).`
  );

  return (
    <div className="bg-[#fff9f0] animate-fade-in">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-8 sm:py-12">
        {/* Breadcrumb */}
        <button
          type="button"
          onClick={() => navigate('shop', category?.id)}
          className="inline-flex items-center gap-2 text-xs text-[#6f5245] hover:text-[#4a2c20] mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {category?.name ?? 'Shop'}</span>
        </button>

        {/* Contiguous Purchase Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-4">
            <div className="aspect-[4/3] rounded-[24px] overflow-hidden border border-[#eadcc8] bg-[#f5ece0]">
              <SafeImage
                src={product.images[activeImage] ?? product.images[0]}
                alt={product.name}
                className="w-full h-full"
              />
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                      idx === activeImage
                        ? 'border-[#c69a45]'
                        : 'border-[#eadcc8] opacity-75 hover:opacity-100'
                    }`}
                    aria-label={`View photo ${idx + 1}`}
                  >
                    <SafeImage src={img} alt={`${product.name} view ${idx + 1}`} className="w-full h-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Purchase details */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs tracking-[0.12em] uppercase text-[#6f5245] mb-2">
                <span>{category?.name ?? 'RR CHERISH'}</span>
                {product.badge && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#c69a45] font-semibold">{product.badge}</span>
                  </>
                )}
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#4a2c20] leading-[1.08]">
                {product.name}
              </h1>
            </div>

            <div className="flex items-baseline gap-4 pb-5 border-b border-[#eadcc8]">
              <span className="font-serif text-3xl font-semibold text-[#4a2c20] tabular-nums">
                {selectedVariant?.price !== null && selectedVariant?.price !== undefined
                  ? formatINR(selectedVariant.price)
                  : 'Price on request'}
              </span>
              <span
                className={`text-xs font-medium ${
                  availability.inStock ? 'text-[#6f5245]' : 'text-red-700'
                }`}
              >
                {availability.label}
              </span>
            </div>

            <p className="text-base text-[#6f5245] leading-relaxed">{product.description}</p>

            {/* Weight Selection */}
            {product.variants.length > 0 && (
              <div className="space-y-2.5">
                <label className="text-xs font-semibold uppercase tracking-[0.08em] text-[#4a2c20] block">
                  Select Weight / Pack
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((variant) => {
                    const active = variant.id === selectedVariant?.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(variant.id);
                          setQuantity(1);
                        }}
                        className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#4a2c20] text-[#fff9f0] border-[#4a2c20]'
                            : 'bg-white text-[#4a2c20] border-[#eadcc8] hover:border-[#c69a45]'
                        }`}
                      >
                        <span>{variant.weight}</span>
                        {variant.price !== null && (
                          <span className="ml-2 opacity-80 tabular-nums">
                            {formatINR(variant.price)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity selector */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold uppercase tracking-[0.08em] text-[#4a2c20] block">
                Quantity
              </label>
              <div className="inline-flex items-center border border-[#eadcc8] rounded-full bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-11 h-11 flex items-center justify-center text-[#4a2c20] hover:bg-[#f5ece0] rounded-l-full cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      selectedVariant?.stock !== null && selectedVariant?.stock !== undefined
                        ? Math.min(Math.max(1, selectedVariant.stock), q + 1)
                        : q + 1
                    )
                  }
                  className="w-11 h-11 flex items-center justify-center text-[#4a2c20] hover:bg-[#f5ece0] rounded-r-full cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                disabled={!availability.inStock || !selectedVariant}
                onClick={() =>
                  selectedVariant && addToCart(product.id, selectedVariant.id, quantity, true)
                }
                className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#c69a45] text-white text-sm font-semibold hover:bg-[#b38836] disabled:opacity-45 cursor-pointer transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>
              <button
                type="button"
                disabled={!availability.inStock || !selectedVariant}
                onClick={() => {
                  if (!selectedVariant) return;
                  addToCart(product.id, selectedVariant.id, quantity, false);
                  navigate('checkout');
                }}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-semibold hover:bg-[#331c13] disabled:opacity-45 cursor-pointer transition-colors"
              >
                <span>Buy Now</span>
              </button>
            </div>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full border border-[#4a2c20]/25 bg-white text-[#4a2c20] text-sm font-medium hover:bg-[#f5ece0] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#c69a45]" />
              <span>Enquire on WhatsApp</span>
            </a>

            {/* Ingredients & Verified Benefits */}
            <div className="pt-6 border-t border-[#eadcc8] space-y-5">
              {product.ingredients.length > 0 && (
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#4a2c20] mb-2">
                    Ingredients
                  </h2>
                  <p className="text-sm text-[#6f5245] leading-relaxed">
                    {product.ingredients.join(' · ')}
                  </p>
                </div>
              )}

              {product.benefits.length > 0 && (
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#4a2c20] mb-2">
                    Product Benefits
                  </h2>
                  <ul className="space-y-1.5 text-sm text-[#6f5245] list-disc pl-5">
                    {product.benefits.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[#eadcc8]">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#4a2c20] mb-8">
              You may also enjoy
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
