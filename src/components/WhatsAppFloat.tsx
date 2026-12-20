import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/storage';

export function WhatsAppFloat() {
  const { state, route } = useStore();
  if (route.name === 'admin') return null;

  const href = buildWhatsAppUrl(
    state.settings,
    'Hello RR CHERISH, I would like to enquire about your homemade Dry Fruits Ladoo and Honey Mixed Nuts.'
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp with RR CHERISH"
      className="fixed bottom-5 right-5 z-30 w-13 h-13 rounded-full bg-[#4a2c20] text-[#fff9f0] border border-[#c69a45]/60 shadow-lg hover:bg-[#331c13] hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center no-print"
    >
      <MessageCircle className="w-6 h-6 text-[#e6d1a4]" strokeWidth={1.7} />
    </a>
  );
}
