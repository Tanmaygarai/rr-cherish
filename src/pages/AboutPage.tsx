import { ArrowRight, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SafeImage } from '../components/SafeImage';
import { buildWhatsAppUrl } from '../lib/storage';

export function AboutPage() {
  const { state, navigate } = useStore();
  const { settings } = state;

  return (
    <div className="bg-[#fff9f0] animate-fade-in">
      {/* Header split */}
      <section className="bg-[#f5ece0] border-b border-[#eadcc8] py-16 sm:py-22">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] tracking-[0.14em] uppercase text-[#c69a45] font-semibold">
              Our Story · {settings.locationText}
            </p>
            <h1 className="font-serif text-4xl sm:text-[54px] font-semibold text-[#4a2c20] leading-[1.06]">
              Made with Love, Shared with Cherish.
            </h1>
            <p className="text-base text-[#6f5245] leading-relaxed max-w-xl">
              RR CHERISH is a homemade dry fruits and healthy delights kitchen based in Kovilpatti,
              Thoothukudi, India. We focus on what matters most: carefully chosen nuts, rich
              homemade taste, and honest preparation meant for families, gifting, and everyday joy.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('shop')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-medium hover:bg-[#331c13] cursor-pointer"
              >
                <span>Explore Our Collection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#4a2c20]/30 text-[#4a2c20] text-sm font-medium hover:bg-white transition-colors"
              >
                <Instagram className="w-4 h-4 text-[#c69a45]" />
                <span>{settings.instagramHandle}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-[460px]">
              <SafeImage
                src="/assets/brand/ladoo_brass_hd.png"
                alt="RR CHERISH Dry Fruits Ladoo served on a traditional brass plate"
                className="aspect-square rounded-[28px] border border-[#eadcc8] shadow-[0_24px_48px_-28px_rgba(74,44,32,0.3)]"
              />
              <img
                src={settings.logoUrl}
                alt="RR CHERISH crest"
                referrerPolicy="no-referrer"
                className="w-24 h-24 rounded-full object-cover border-4 border-[#fff9f0] shadow-lg absolute -bottom-6 -right-4 sm:-right-6"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Authentic Moments from the Kitchen */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 sm:py-22 space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-16 border-b border-[#eadcc8]">
          {[
            {
              num: '01',
              title: 'Homemade with Care',
              body: 'Every batch of Dry Fruits Ladoo and Honey with Mixed Nuts is prepared with patience and attention to texture and taste.',
            },
            {
              num: '02',
              title: 'Selected Ingredients',
              body: 'Whole almonds, cashews, pistachios, pumpkin seeds, black raisins, and golden honey come together in honest combinations.',
            },
            {
              num: '03',
              title: 'Crafted for Gifting',
              body: 'From family jars to 50g event return-gift boxes and festive combos, every pack is arranged neatly to share.',
            },
          ].map((item) => (
            <div key={item.num} className="space-y-3">
              <span className="font-serif text-3xl text-[#c69a45] tabular-nums">{item.num}</span>
              <h2 className="font-serif text-2xl font-semibold text-[#4a2c20]">{item.title}</h2>
              <p className="text-sm text-[#6f5245] leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            <SafeImage
              src="/assets/brand/honey_nuts_bulk.png"
              alt="Freshly packed 50g Honey Mixed Nuts bulk order boxes"
              className="col-span-2 aspect-[16/10] rounded-2xl border border-[#eadcc8]"
            />
            <SafeImage
              src="/assets/brand/honey_nuts_cups.png"
              alt="Close-up of whole almonds, cashews, pumpkin seeds, and raisins in 50g cups"
              className="aspect-[4/3] rounded-2xl border border-[#eadcc8]"
            />
            <SafeImage
              src="/assets/brand/honey_nuts_jar.png"
              alt="RR CHERISH Honey with Mixed Nuts sealed jar"
              className="aspect-[4/3] rounded-2xl border border-[#eadcc8]"
            />
          </div>

          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#4a2c20] leading-tight">
              Packed fresh for real celebrations.
            </h2>
            <p className="text-sm sm:text-base text-[#6f5245] leading-relaxed">
              Whether it is a single jar for your home kitchen or sixty individual 50g boxes for a
              family gathering, every order is packed freshly right here in Kovilpatti.
            </p>
            <div className="flex items-center gap-2 text-sm text-[#4a2c20]">
              <MapPin className="w-4 h-4 text-[#c69a45]" />
              <span>{settings.locationText}</span>
            </div>
            <a
              href={buildWhatsAppUrl(settings)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#c69a45] text-white text-sm font-semibold hover:bg-[#b38836] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Talk to Us on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
