import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { getProductPriceSummary } from '../lib/storage';

export function ShopPage() {
  const { state, route, navigate } = useStore();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'name' | 'price-asc' | 'price-desc'>('featured');

  const activeCategoryId = route.param || 'all';
  const categories = state.categories.filter((c) => c.active);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base = state.products.filter((p) => {
      if (!p.active) return false;
      if (activeCategoryId !== 'all' && p.categoryId !== activeCategoryId) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.ingredients.some((i) => i.toLowerCase().includes(q))
      );
    });

    const sorted = [...base];
    if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => {
        const pa = getProductPriceSummary(a).minPrice ?? Number.MAX_SAFE_INTEGER;
        const pb = getProductPriceSummary(b).minPrice ?? Number.MAX_SAFE_INTEGER;
        return pa - pb;
      });
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => {
        const pa = getProductPriceSummary(a).minPrice ?? -1;
        const pb = getProductPriceSummary(b).minPrice ?? -1;
        return pb - pa;
      });
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return sorted;
  }, [activeCategoryId, search, sortBy, state.products]);

  const selectedCatObj = categories.find((c) => c.id === activeCategoryId);

  return (
    <div className="bg-[#fff9f0] min-h-[70vh] animate-fade-in">
      {/* Header band */}
      <section className="bg-[#f5ece0] border-b border-[#eadcc8] py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <p className="text-[11px] tracking-[0.14em] uppercase text-[#6f5245] mb-2">
            RR CHERISH Catalogue
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#4a2c20]">
            {selectedCatObj ? selectedCatObj.name : 'Shop Our Delights'}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#6f5245] max-w-2xl">
            {selectedCatObj
              ? selectedCatObj.description
              : 'Explore homemade Dry Fruits Ladoo, Honey Mixed Nuts, Premium Nuts, Gift Hampers, and Special Combos crafted with love in Kovilpatti.'}
          </p>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {/* Category filter tabs + search + sort */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-8 border-b border-[#eadcc8]">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => navigate('shop')}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeCategoryId === 'all'
                  ? 'bg-[#4a2c20] text-[#fff9f0]'
                  : 'bg-[#f5ece0] text-[#4a2c20] hover:bg-[#eadcc8]'
              }`}
            >
              All Products
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate('shop', cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeCategoryId === cat.id
                    ? 'bg-[#4a2c20] text-[#fff9f0]'
                    : 'bg-[#f5ece0] text-[#4a2c20] hover:bg-[#eadcc8]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6f5245] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full sm:w-56 pl-9 pr-4 py-2 rounded-full bg-white border border-[#eadcc8] text-sm text-[#4a2c20] focus:outline-none focus:border-[#c69a45]"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'featured' | 'name' | 'price-asc' | 'price-desc')
              }
              aria-label="Sort products"
              className="px-4 py-2 rounded-full bg-white border border-[#eadcc8] text-sm text-[#4a2c20] focus:outline-none focus:border-[#c69a45]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="name">Sort: Name (A–Z)</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product grid */}
        <div className="pt-8">
          <p className="text-xs text-[#6f5245] mb-6 tabular-nums">
            Showing {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
          </p>

          {filteredProducts.length === 0 ? (
            <div className="bg-[#f5ece0] border border-[#eadcc8] rounded-2xl p-12 text-center">
              <h2 className="font-serif text-2xl text-[#4a2c20] mb-2">No products found</h2>
              <p className="text-sm text-[#6f5245] mb-5">
                Try clearing your search or choosing another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  navigate('shop');
                }}
                className="px-6 py-2.5 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-medium hover:bg-[#331c13] cursor-pointer"
              >
                Show All Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
