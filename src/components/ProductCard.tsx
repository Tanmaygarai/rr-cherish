import { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { Product } from '../types/store';
import { useStore } from '../context/StoreContext';
import { formatINR, getVariantAvailability } from '../lib/storage';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { state, navigate, addToCart } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id ?? '');

  const category = state.categories.find((c) => c.id === product.categoryId);
  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const availability = getVariantAvailability(selectedVariant);

  return (
    <article className="group bg-white rounded-2xl border border-[#eadcc8] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-20px_rgba(74,44,32,0.32)]">
      <button
        type="button"
        onClick={() => navigate('product', product.slug)}
        className="block w-full text-left cursor-pointer"
        aria-label={`View ${product.name}`}
      >
        <div className="aspect-[4/3] w-full overflow-hidden bg-[#f5ece0]">
          <SafeImage
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full"
            imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
      </button>

      <div className="p-5 sm:p-6 flex flex-col flex-1">
        {/* Quiet unboxed metadata line */}
        <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.06em] uppercase text-[#6f5245] mb-1.5">
          <span className="truncate">{category?.name ?? 'RR CHERISH'}</span>
          {product.badge && (
            <span className="text-[#c69a45] font-semibold shrink-0">{product.badge}</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('product', product.slug)}
          className="text-left cursor-pointer"
        >
          <h3 className="font-serif text-[22px] font-semibold text-[#4a2c20] leading-snug group-hover:text-[#c69a45] transition-colors">
            {product.name}
          </h3>
        </button>

        <p className="mt-2 text-[13px] text-[#6f5245] leading-relaxed line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        {/* Pack weight selector */}
        {product.variants.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {product.variants.map((variant) => {
              const active = variant.id === selectedVariant?.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#4a2c20] text-[#fff9f0] border-[#4a2c20]'
                      : 'bg-[#fff9f0] text-[#6f5245] border-[#eadcc8] hover:border-[#c69a45] hover:text-[#4a2c20]'
                  }`}
                >
                  {variant.weight}
                </button>
              );
            })}
          </div>
        )}

        {/* Price + Availability */}
        <div className="mt-4 pt-4 border-t border-[#eadcc8] flex items-baseline justify-between gap-2">
          <div className="font-medium text-[15px] text-[#4a2c20] tabular-nums">
            {selectedVariant?.price !== null && selectedVariant?.price !== undefined
              ? formatINR(selectedVariant.price)
              : 'Price on request'}
          </div>
          <div
            className={`text-[11px] font-medium ${
              availability.inStock ? 'text-[#6f5245]' : 'text-red-700'
            }`}
          >
            {availability.label}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={!availability.inStock || !selectedVariant}
            onClick={() =>
              selectedVariant && addToCart(product.id, selectedVariant.id, 1, true)
            }
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-[#c69a45] text-white text-xs font-semibold hover:bg-[#b38836] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add to Cart</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('product', product.slug)}
            className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-full border border-[#4a2c20]/25 text-[#4a2c20] text-xs font-medium hover:bg-[#f5ece0] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
