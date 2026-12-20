import { useState } from 'react';
import { ArrowRight, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/storage';

export function Footer() {
  const { state, navigate, subscribeNewsletter } = useStore();
  const { settings } = state;
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(email);
    if (res.ok) {
      setEmail('');
      setFeedback({ ok: true, text: 'Thank you for joining the RR CHERISH family.' });
    } else {
      setFeedback({ ok: false, text: res.error || 'Unable to subscribe.' });
    }
  };

  return (
    <footer className="bg-[#4a2c20] text-[#fff9f0] no-print">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-14 border-b border-[#fff9f0]/15">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={settings.logoUrl}
                alt={settings.brandName}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-[#c69a45]/50"
              />
              <div>
                <div className="font-serif text-2xl font-semibold tracking-wide text-[#fff9f0]">
                  {settings.brandName}
                </div>
                <div className="text-xs text-[#e6d1a4]">{settings.tagline}</div>
              </div>
            </div>
            <p className="text-sm text-[#eadcc8]/85 leading-relaxed max-w-xs">
              Homemade dry fruits ladoo, honey mixed nuts, and healthy delights crafted with love.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#eadcc8]/85">
              <MapPin className="w-3.5 h-3.5 text-[#c69a45] shrink-0" />
              <span>{settings.locationText}</span>
            </div>
          </div>

          {/* Navigate */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#e6d1a4] mb-4">Explore</h3>
            <ul className="space-y-2.5 text-sm text-[#eadcc8]/90">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Shop Collection
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('track')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Track Your Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#e6d1a4] mb-4">Connect</h3>
            <ul className="space-y-3 text-sm text-[#eadcc8]/90">
              <li>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#c69a45]" />
                  <span>{settings.instagramHandle}</span>
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl(settings)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#c69a45]" />
                  <span>WhatsApp Enquiries</span>
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('account')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Customer Account
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="hover:text-white transition-colors cursor-pointer text-[#e6d1a4]/90"
                >
                  Admin Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#e6d1a4] mb-4">
              Seasonal Updates
            </h3>
            <p className="text-sm text-[#eadcc8]/85 leading-relaxed mb-4">
              Hear when festive gift hampers, return-gift boxes, and fresh batches open for order.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2.5">
              <div className="flex items-center border-b border-[#e6d1a4]/45 pb-2 focus-within:border-[#c69a45]">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="w-full bg-transparent text-sm text-[#fff9f0] placeholder-[#eadcc8]/55 focus:outline-none"
                />
                <button
                  type="submit"
                  className="p-1 text-[#e6d1a4] hover:text-white transition-colors cursor-pointer"
                  aria-label="Subscribe to newsletter"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              {feedback && (
                <p
                  className={`text-xs ${
                    feedback.ok ? 'text-[#e6d1a4]' : 'text-amber-300'
                  }`}
                >
                  {feedback.text}
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#eadcc8]/70">
          <span>© {new Date().getFullYear()} RR CHERISH. All rights reserved.</span>
          <span>Homemade with Love · {settings.locationText}</span>
        </div>
      </div>
    </footer>
  );
}
