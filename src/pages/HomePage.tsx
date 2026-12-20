import { useState } from 'react';
import { ArrowRight, Instagram, MessageCircle, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { buildWhatsAppUrl, safeDate } from '../lib/storage';

export function HomePage() {
  const { state, navigate, submitReview } = useStore();
  const { settings } = state;
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    customerName: '',
    location: '',
    rating: 5,
    comment: '',
  });

  const featuredProducts = state.products.filter((p) => p.active && p.featured).slice(0, 4);
  const approvedReviews = state.reviews.filter((r) => r.approved);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.customerName.trim() || !reviewForm.comment.trim()) return;
    submitReview({
      customerName: reviewForm.customerName.trim(),
      location: reviewForm.location.trim() || 'India',
      rating: reviewForm.rating,
      comment: reviewForm.comment.trim(),
    });
    setReviewForm({ customerName: '', location: '', rating: 5, comment: '' });
    setShowReviewForm(false);
  };

  return (
    <div className="animate-fade-in">
      {/* 1. Editorial Hero Section (Honeyvale-inspired calm luxury on Warm Cream) */}
      <section className="relative bg-[#fff9f0] overflow-hidden border-b border-[#eadcc8]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-[12px] tracking-[0.14em] uppercase text-[#6f5245] font-medium">
                {settings.locationText} · Homemade Delights
              </p>
              <h1 className="font-serif text-[clamp(2.9rem,5.4vw,4.75rem)] font-semibold leading-[1.03] tracking-[-0.015em] text-[#4a2c20]">
                {settings.heroHeadline}
              </h1>
              <p className="text-base sm:text-lg text-[#6f5245] leading-relaxed max-w-lg">
                {settings.heroSubheadline}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#c69a45] text-white text-sm font-semibold hover:bg-[#b38836] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    document
                      .getElementById('featured-collection')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#4a2c20]/30 text-[#4a2c20] text-sm font-medium hover:bg-[#f5ece0] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Our Products</span>
                </button>
              </div>

              <div className="pt-5 border-t border-[#eadcc8] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#6f5245]">
                <span>Premium Quality</span>
                <span aria-hidden="true">·</span>
                <span>Rich Taste</span>
                <span aria-hidden="true">·</span>
                <span>Homemade with Love</span>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="relative mx-auto max-w-[540px] lg:max-w-none">
                <div className="aspect-[4/3] sm:aspect-[5/4] rounded-[26px] overflow-hidden border border-[#eadcc8] shadow-[0_24px_50px_-28px_rgba(74,44,32,0.35)] bg-[#f5ece0]">
                  <SafeImage
                    src={settings.heroBannerUrl}
                    alt="RR CHERISH Honey with Mixed Nuts and homemade delights"
                    className="w-full h-full"
                  />
                </div>
                {/* Authentic secondary product inset */}
                <button
                  type="button"
                  onClick={() => navigate('product', 'dry-fruits-ladoo')}
                  className="hidden sm:flex items-center gap-3.5 bg-white/95 backdrop-blur-sm border border-[#eadcc8] rounded-2xl p-2.5 pr-5 shadow-lg absolute -bottom-6 -left-6 hover:-translate-y-0.5 transition-transform cursor-pointer"
                >
                  <SafeImage
                    src="/assets/brand/ladoo_brass_hd.png"
                    alt="RR CHERISH Dry Fruits Ladoo"
                    className="w-16 h-16 rounded-xl shrink-0"
                  />
                  <div className="text-left">
                    <div className="text-[10px] tracking-[0.1em] uppercase text-[#c69a45] font-semibold">
                      Signature Sweet
                    </div>
                    <div className="font-serif text-lg font-semibold text-[#4a2c20] leading-tight">
                      Dry Fruits Ladoo
                    </div>
                    <div className="text-xs text-[#6f5245] inline-flex items-center gap-1 mt-0.5">
                      <span>View details</span>
                      <ArrowRight className="w-3 h-3" />
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Signature Collection Row (alternating warm cream-deep surface) */}
      <section id="featured-collection" className="bg-[#f5ece0] border-b border-[#eadcc8] py-16 sm:py-22 scroll-mt-20">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-12">
            <div>
              <p className="text-[11px] tracking-[0.14em] uppercase text-[#6f5245] font-medium mb-2">
                Our Collection
              </p>
              <h2 className="font-serif text-4xl sm:text-[46px] font-semibold text-[#4a2c20] leading-[1.08]">
                Crafted for everyday nourishment.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#4a2c20] border-b border-[#4a2c20]/40 pb-1 hover:text-[#c69a45] hover:border-[#c69a45] transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap"
            >
              <span>View All Products</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Three-step Thoughtful Process Strip (echoing reference layout) */}
      <section className="bg-[#fff9f0] border-b border-[#eadcc8] py-14 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-3">
              <p className="text-[11px] tracking-[0.14em] uppercase text-[#6f5245] mb-1.5">
                Homemade with Love
              </p>
              <h2 className="font-serif text-3xl sm:text-[34px] font-semibold text-[#4a2c20] leading-tight">
                A thoughtful process.
              </h2>
            </div>

            <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  num: '01',
                  title: 'Careful Selection',
                  desc: 'Whole almonds, cashews, pistachios, raisins, and seeds chosen for freshness and rich crunch.',
                },
                {
                  num: '02',
                  title: 'Small-Batch Crafting',
                  desc: 'Hand-prepared homemade Dry Fruits Ladoo and Honey Mixed Nuts crafted carefully with love.',
                },
                {
                  num: '03',
                  title: 'Freshly Packed',
                  desc: 'Sealed in jars, wraps, and custom 50g return-gift boxes ready for homes and celebrations.',
                },
              ].map((step, i) => (
                <div key={step.num} className="flex items-start gap-4">
                  <span className="w-10 h-10 rounded-full border border-[#c69a45]/60 text-[#4a2c20] font-serif text-sm font-semibold flex items-center justify-center shrink-0 tabular-nums">
                    {step.num}
                  </span>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif text-xl font-semibold text-[#4a2c20]">
                        {step.title}
                      </h3>
                      {i < 2 && (
                        <ArrowRight className="hidden md:inline w-3.5 h-3.5 text-[#c69a45]/70" />
                      )}
                    </div>
                    <p className="text-sm text-[#6f5245] leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Promotional Festive Combo / Brand Story Split */}
      <section className="bg-[#f5ece0] border-b border-[#eadcc8] py-16 sm:py-24">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-20">
          {settings.promoBanner.active && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-6">
                <div className="grid grid-cols-2 gap-4">
                  <SafeImage
                    src="/assets/brand/combo_jar_ladoo_hd.png"
                    alt="RR CHERISH Festive Special Combo"
                    className="col-span-2 aspect-[16/10] rounded-2xl border border-[#eadcc8]"
                  />
                  <SafeImage
                    src="/assets/brand/honey_nuts_bulk.png"
                    alt="60 boxes bulk order of Honey Mixed Nuts 50g"
                    className="aspect-[4/3] rounded-2xl border border-[#eadcc8]"
                  />
                  <SafeImage
                    src="/assets/brand/honey_nuts_jar.png"
                    alt="RR CHERISH Honey with Mixed Nuts 50g jar"
                    className="aspect-[4/3] rounded-2xl border border-[#eadcc8]"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <p className="text-[11px] tracking-[0.14em] uppercase text-[#c69a45] font-semibold">
                  Gifting &amp; Bulk Orders
                </p>
                <h2 className="font-serif text-4xl sm:text-[46px] font-semibold text-[#4a2c20] leading-[1.08]">
                  {settings.promoBanner.title}
                </h2>
                <p className="text-base text-[#6f5245] leading-relaxed max-w-lg">
                  {settings.promoBanner.subtitle}
                </p>
                <div className="pt-2 flex flex-wrap gap-3.5">
                  <button
                    type="button"
                    onClick={() => navigate('shop', settings.promoBanner.ctaCategory)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-medium hover:bg-[#331c13] transition-colors cursor-pointer"
                  >
                    <span>{settings.promoBanner.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      settings,
                      'Hello RR CHERISH, I would like to enquire about bulk/event gift boxes.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#4a2c20]/30 text-[#4a2c20] text-sm font-medium hover:bg-white transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#c69a45]" />
                    <span>Enquire on WhatsApp</span>
                  </a>
                </div>
                <div className="pt-4 border-t border-[#eadcc8]">
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs text-[#6f5245] hover:text-[#4a2c20] transition-colors"
                  >
                    <Instagram className="w-4 h-4 text-[#c69a45]" />
                    <span>See recent orders and festive combos on {settings.instagramHandle}</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Genuine Customer Reviews Section (Never Fabricated) */}
          <div className="pt-4 border-t border-[#eadcc8]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-[11px] tracking-[0.14em] uppercase text-[#6f5245] mb-1.5">
                  Customer Voices
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#4a2c20]">
                  Genuine customer reviews
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewForm((v) => !v)}
                className="text-sm font-medium text-[#4a2c20] border-b border-[#4a2c20]/40 pb-1 hover:text-[#c69a45] hover:border-[#c69a45] transition-colors self-start sm:self-auto cursor-pointer"
              >
                {showReviewForm ? 'Close form' : 'Write a review'}
              </button>
            </div>

            {showReviewForm && (
              <form
                onSubmit={handleReviewSubmit}
                className="mb-10 bg-white border border-[#eadcc8] rounded-2xl p-6 max-w-2xl space-y-4 animate-fade-in"
              >
                <p className="text-sm text-[#6f5245]">
                  Only genuine customer feedback approved by RR CHERISH is displayed here.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Your full name"
                    value={reviewForm.customerName}
                    onChange={(e) =>
                      setReviewForm((f) => ({ ...f, customerName: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-lg border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                  />
                  <input
                    type="text"
                    placeholder="City / Town (e.g. Kovilpatti)"
                    value={reviewForm.location}
                    onChange={(e) => setReviewForm((f) => ({ ...f, location: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-lg border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#6f5245] mr-1">Rating:</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setReviewForm((f) => ({ ...f, rating: n }))}
                      className="cursor-pointer p-0.5"
                      aria-label={`${n} stars`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          n <= reviewForm.rating
                            ? 'text-[#c69a45] fill-[#c69a45]'
                            : 'text-[#dbc6a8]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder="Share your honest experience with RR CHERISH..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-lg border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-medium hover:bg-[#331c13] transition-colors cursor-pointer"
                >
                  Submit Review
                </button>
              </form>
            )}

            {approvedReviews.length === 0 ? (
              <div className="bg-white/70 border border-[#eadcc8] rounded-2xl p-8 text-center">
                <p className="font-serif text-2xl text-[#4a2c20] mb-2">
                  Be the first to share your experience
                </p>
                <p className="text-sm text-[#6f5245] max-w-md mx-auto">
                  We publish only verified customer reviews after tasting our homemade Dry Fruits
                  Ladoo and Honey Mixed Nuts.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {approvedReviews.map((review) => (
                  <article
                    key={review.id}
                    className="bg-white border border-[#eadcc8] rounded-2xl p-6 space-y-3"
                  >
                    <div className="flex items-center gap-0.5 text-[#c69a45]">
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-[#c69a45]" />
                      ))}
                    </div>
                    <p className="text-sm text-[#4a2c20] leading-relaxed">&ldquo;{review.comment}&rdquo;</p>
                    <div className="text-xs text-[#6f5245] pt-2 border-t border-[#eadcc8]">
                      <span className="font-semibold text-[#4a2c20]">{review.customerName}</span>
                      <span> · {review.location} · {safeDate(review.createdAt)}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
