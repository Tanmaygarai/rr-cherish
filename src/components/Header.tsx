import { useMemo, useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';
import { getProductPriceSummary } from '../lib/storage';

export function Header() {
  const {
    state,
    route,
    navigate,
    cartCount,
    setCartDrawerOpen,
    searchOpen,
    setSearchOpen,
    currentUser,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { settings } = state;

  const navItems: { label: string; route: 'home' | 'shop' | 'about' | 'track' | 'contact' }[] = [
    { label: 'Home', route: 'home' },
    { label: 'Shop', route: 'shop' },
    { label: 'About', route: 'about' },
    { label: 'Track', route: 'track' },
    { label: 'Contact', route: 'contact' },
  ];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return state.products.filter((p) => p.active).slice(0, 4);
    return state.products
      .filter(
        (p) =>
          p.active &&
          (p.name.toLowerCase().includes(q) ||
            p.shortDescription.toLowerCase().includes(q) ||
            p.ingredients.some((i) => i.toLowerCase().includes(q)))
      )
      .slice(0, 6);
  }, [searchQuery, state.products]);

  const handleNav = (target: 'home' | 'shop' | 'about' | 'track' | 'contact') => {
    navigate(target);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#fff9f0]/95 backdrop-blur-sm border-b border-[#eadcc8] no-print">
        {settings.showTopAnnouncement && settings.topAnnouncement && (
          <div className="bg-[#4a2c20] text-[#fff9f0] text-center text-[11px] sm:text-xs tracking-wide py-1.5 px-4">
            <span className="truncate block">{settings.topAnnouncement}</span>
          </div>
        )}

        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Brand Crest + Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded"
            aria-label="RR CHERISH Home"
          >
            <img
              src={settings.logoUrl}
              alt="RR CHERISH"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border border-[#eadcc8]"
            />
            <span className="font-serif text-xl sm:text-[22px] font-semibold tracking-[0.06em] text-[#4a2c20] whitespace-nowrap">
              {settings.brandName}
            </span>
          </button>

          {/* Zone 2: Primary navigation (single line, clean editorial links) */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const active =
                route.name === item.route ||
                (item.route === 'shop' && route.name === 'product');
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`relative py-1 text-[13px] tracking-[0.04em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#4a2c20] font-semibold'
                      : 'text-[#6f5245] hover:text-[#4a2c20] font-medium'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#c69a45] transition-opacity duration-200 ${
                      active ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Utility Icons (Search, Account, Shopping Bag) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              className="w-10 h-10 flex items-center justify-center rounded-full text-[#4a2c20] hover:bg-[#f5ece0] transition-colors cursor-pointer"
              aria-label="Search products"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => navigate('account')}
              className="w-10 h-10 flex items-center justify-center rounded-full text-[#4a2c20] hover:bg-[#f5ece0] transition-colors cursor-pointer"
              aria-label={currentUser ? `Account: ${currentUser.name}` : 'Login or Account'}
              title={currentUser ? currentUser.name : 'Account'}
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="relative h-10 px-2.5 flex items-center gap-1.5 rounded-full text-[#4a2c20] hover:bg-[#f5ece0] transition-colors cursor-pointer"
              aria-label={`Shopping bag with ${cartCount} items`}
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
              {cartCount > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#c69a45] text-white text-[11px] font-semibold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-full text-[#4a2c20] hover:bg-[#f5ece0] transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" strokeWidth={1.6} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.6} />
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Panel */}
        {searchOpen && (
          <div className="border-t border-[#eadcc8] bg-[#fff9f0] animate-fade-in">
            <div className="max-w-[960px] mx-auto px-5 sm:px-8 py-6">
              <div className="flex items-center gap-3 border-b border-[#4a2c20]/25 pb-2.5">
                <Search className="w-4 h-4 text-[#6f5245] shrink-0" />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dry fruits ladoo, honey mixed nuts, gift hampers..."
                  className="w-full bg-transparent text-[#4a2c20] placeholder-[#6f5245]/60 text-sm focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="text-xs text-[#6f5245] hover:text-[#4a2c20] whitespace-nowrap cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {searchResults.length === 0 ? (
                  <p className="text-sm text-[#6f5245] py-3">
                    No products matched &ldquo;{searchQuery}&rdquo;.
                  </p>
                ) : (
                  searchResults.map((product) => {
                    const price = getProductPriceSummary(product);
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          navigate('product', product.slug);
                          setSearchQuery('');
                        }}
                        className="flex items-center gap-3.5 text-left p-2 rounded-xl hover:bg-[#f5ece0] transition-colors cursor-pointer"
                      >
                        <SafeImage
                          src={product.images[0]}
                          alt={product.name}
                          className="w-14 h-14 rounded-lg shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-serif text-base font-semibold text-[#4a2c20] truncate">
                            {product.name}
                          </div>
                          <div className="text-xs text-[#6f5245] tabular-nums">{price.label}</div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#eadcc8] bg-[#fff9f0] px-6 py-5 animate-fade-in">
            <nav className="flex flex-col gap-3">
              {navItems.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`text-left py-2 text-base font-serif tracking-wide border-b border-[#eadcc8]/60 ${
                    route.name === item.route ? 'text-[#c69a45] font-semibold' : 'text-[#4a2c20]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  navigate('account');
                  setMobileMenuOpen(false);
                }}
                className="text-left py-2 text-base font-serif text-[#4a2c20] border-b border-[#eadcc8]/60"
              >
                {currentUser ? `Account (${currentUser.name})` : 'Login / Register'}
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate('admin');
                  setMobileMenuOpen(false);
                }}
                className="text-left py-2 text-sm text-[#6f5245]"
              >
                Admin Portal
              </button>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
