import { useState } from 'react';
import { CheckCircle2, Instagram, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/storage';

export function ContactPage() {
  const { state, submitContactMessage } = useStore();
  const { settings } = state;

  const [form, setForm] = useState({ name: '', mobile: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.mobile.trim() || !form.message.trim()) return;
    submitContactMessage({
      name: form.name.trim(),
      mobile: form.mobile.trim(),
      email: form.email.trim() || undefined,
      message: form.message.trim(),
    });
    setForm({ name: '', mobile: '', email: '', message: '' });
    setSent(true);
  };

  return (
    <div className="bg-[#fff9f0] animate-fade-in">
      <section className="bg-[#f5ece0] border-b border-[#eadcc8] py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <p className="text-[11px] tracking-[0.14em] uppercase text-[#6f5245] mb-2">
            Get in Touch
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#4a2c20]">
            Contact RR CHERISH
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#6f5245] max-w-2xl">
            Reach out for product enquiries, custom festive hampers, return-gift boxes, or order
            support.
          </p>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-3xl font-semibold text-[#4a2c20]">
                  {settings.brandName}
                </h2>
                <p className="text-sm text-[#6f5245] mt-1">{settings.tagline}</p>
              </div>

              <div className="space-y-4 text-sm text-[#4a2c20]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#c69a45] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">Location</div>
                    <div className="text-[#6f5245]">{settings.locationText}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle className="w-5 h-5 text-[#c69a45] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">WhatsApp</div>
                    <a
                      href={buildWhatsAppUrl(settings)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#6f5245] hover:text-[#c69a45] underline underline-offset-4"
                    >
                      {settings.whatsappNumber
                        ? settings.whatsappNumber
                        : 'Message RR CHERISH on WhatsApp'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Instagram className="w-5 h-5 text-[#c69a45] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">Instagram</div>
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#6f5245] hover:text-[#c69a45] underline underline-offset-4"
                    >
                      {settings.instagramHandle}
                    </a>
                  </div>
                </div>

                {settings.contactEmail && (
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-[#c69a45] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold">Email</div>
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        className="text-[#6f5245] hover:text-[#c69a45]"
                      >
                        {settings.contactEmail}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Admin-configurable Map Embed */}
            <div className="rounded-2xl border border-[#eadcc8] bg-[#f5ece0] overflow-hidden">
              {settings.googleMapsEmbedUrl ? (
                <iframe
                  title="RR CHERISH Location Map"
                  src={settings.googleMapsEmbedUrl}
                  className="w-full h-64 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="p-8 text-center space-y-2">
                  <MapPin className="w-6 h-6 text-[#c69a45] mx-auto" />
                  <p className="font-serif text-xl text-[#4a2c20]">{settings.locationText}</p>
                  <p className="text-xs text-[#6f5245]">
                    Google Maps pin can be configured in Admin Dashboard → Website Settings.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-[#eadcc8] rounded-[24px] p-7 sm:p-10">
              <h2 className="font-serif text-3xl font-semibold text-[#4a2c20] mb-2">
                Send us a message
              </h2>
              <p className="text-sm text-[#6f5245] mb-7">
                Ask about product availability, bulk 50g boxes, or festive hampers.
              </p>

              {sent ? (
                <div className="py-10 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-[#c69a45] mx-auto" />
                  <h3 className="font-serif text-2xl text-[#4a2c20]">
                    Thank you for reaching out
                  </h3>
                  <p className="text-sm text-[#6f5245]">
                    Your enquiry has been saved for the RR CHERISH team.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-3 px-6 py-2.5 rounded-full border border-[#4a2c20]/30 text-sm text-[#4a2c20] hover:bg-[#f5ece0] cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder="Your name"
                        className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">
                        Mobile / WhatsApp Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={form.mobile}
                        onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value }))}
                        placeholder="10-digit mobile number"
                        className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">
                      Email Address (optional)
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#4a2c20] block mb-1.5">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                      placeholder="Tell us what products, quantities, or occasion you are ordering for..."
                      className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-8 py-3.5 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-semibold hover:bg-[#331c13] transition-colors cursor-pointer"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
