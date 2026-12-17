import React from 'react';
import { ShoppingBag, MessageCircle, Phone, Mail } from 'lucide-react';
import {
  CURRENCIES,
  CurrencyCode,
  ExchangeRatesMap,
  SOCIAL_CHANNELS,
  formatExchangeRateNote,
  getCurrencyRate,
} from '../data/storeData';

interface FooterProps {
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  exchangeRates?: ExchangeRatesMap;
  onNavigateSection: (section: string) => void;
  onOpenInfoModal: (title: string, content: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  currency,
  onCurrencyChange,
  exchangeRates,
  onNavigateSection,
  onOpenInfoModal,
}) => {
  return (
    <footer className="bg-[#09172b] dark:bg-[#050d1a] text-slate-300 pt-10 border-t border-white/5">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_2.2fr_1.15fr] gap-8 pb-8 border-b border-white/10 items-start">
          {/* Site Name + Facebook, WhatsApp, Phone, Mail Icons on Same Line */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-[38px] h-[38px] rounded-[10px] bg-gradient-to-br from-[#2196f3] to-[#0052cc] flex items-center justify-center shadow-[0_4px_12px_rgba(33,150,243,0.35)]">
                <ShoppingBag className="w-[18px] h-[18px] text-white" />
              </div>
              <div>
                <div className="text-[20px] font-extrabold tracking-[0.4px] leading-tight text-white">
                  TDF24<span className="text-[#27a9ff]">.SHOP</span>
                </div>
                <p className="text-[10.5px] text-slate-400 leading-tight mt-0.5">
                  E-Commerce &amp; Secure Shopping
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={SOCIAL_CHANNELS.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
                style={{ backgroundColor: '#1877f2' }}
                className="w-8 h-8 rounded-[8px] flex items-center justify-center text-white text-[13px] font-bold hover:opacity-90 transition-opacity"
              >
                f
              </a>
              <a
                href={SOCIAL_CHANNELS.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp"
                style={{ backgroundColor: '#10b981' }}
                className="w-8 h-8 rounded-[8px] flex items-center justify-center text-white hover:opacity-90 transition-opacity"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={SOCIAL_CHANNELS.phoneUrl}
                aria-label="Call"
                title="Call"
                className="w-8 h-8 rounded-[8px] bg-slate-700 hover:bg-slate-600 flex items-center justify-center text-white transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
              </a>
              <a
                href={SOCIAL_CHANNELS.mailUrl}
                aria-label="Email"
                title="Email"
                className="w-8 h-8 rounded-[8px] bg-[#0d72eb] hover:bg-[#095bc2] flex items-center justify-center text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick Links, Customer, Our Policies Always on Same Horizontal Line */}
          <div className="grid grid-cols-3 gap-4 sm:gap-8">
            {/* Quick Links */}
            <div>
              <h4 className="text-white text-[14px] font-bold mb-3 whitespace-nowrap">
                Quick Links
              </h4>
              <ul className="space-y-2 text-[12.5px] text-slate-400">
                {[
                  { id: 'home', label: 'Home' },
                  { id: 'shop', label: 'Shop' },
                  { id: 'about', label: 'About' },
                  { id: 'contact', label: 'Contact' },
                ].map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => onNavigateSection(link.id)}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer */}
            <div>
              <h4 className="text-white text-[14px] font-bold mb-3 whitespace-nowrap">
                Customer
              </h4>
              <ul className="space-y-2 text-[12.5px] text-slate-400">
                {[
                  'Help Center',
                  'Track Order',
                  'Return Policy',
                  'Shipping Info',
                  'FAQs',
                ].map((item) => (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInfoModal(
                          item,
                          `TDF24.SHOP ${item}: Express worldwide dispatch with real-time order tracking and 30-day return protection.`
                        )
                      }
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Our Policies */}
            <div>
              <h4 className="text-white text-[14px] font-bold mb-3 whitespace-nowrap">
                Our Policies
              </h4>
              <ul className="space-y-2 text-[12.5px] text-slate-400">
                {[
                  'Privacy Policy',
                  'Terms & Conditions',
                  'Cookie Policy',
                  'Security',
                  'Sitemap',
                ].map((item) => (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInfoModal(
                          item,
                          `All TDF24.SHOP checkouts across VISA, Mastercard, bKash, Nagad & COD are SSL encrypted.`
                        )
                      }
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Payments */}
          <div>
            <h4 className="text-white text-[14px] font-bold mb-3">We Accept</h4>
            <div className="flex flex-wrap gap-1.5">
              <span className="bg-white text-[#1a1f71] text-[11px] font-extrabold px-2.5 py-1 rounded">
                VISA
              </span>
              <span className="bg-white text-[#eb001b] text-[11px] font-extrabold px-2.5 py-1 rounded">
                Mastercard
              </span>
              <span className="bg-[#e2136e] text-white text-[11px] font-extrabold px-2.5 py-1 rounded">
                bKash
              </span>
              <span className="bg-[#ec1c24] text-white text-[11px] font-extrabold px-2.5 py-1 rounded">
                Nagad
              </span>
              <span className="bg-slate-700 text-[#fbbf24] text-[11px] font-extrabold px-2.5 py-1 rounded">
                COD
              </span>
            </div>
          </div>
        </div>

        {/* Single-Line Copyright & Choose Your Currency */}
        <div className="py-4 flex items-center justify-between gap-4 text-[12px] text-slate-400 overflow-x-auto whitespace-nowrap">
          <p className="shrink-0">&copy; 2026 TDF24.SHOP. All rights reserved.</p>

          <div className="flex items-center gap-3.5 shrink-0">
            <span className="text-slate-400">
              Currency ({formatExchangeRateNote(currency, exchangeRates)}):
            </span>
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
              const cfg = CURRENCIES[code];
              const rate = getCurrencyRate(code, exchangeRates);
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onCurrencyChange(code)}
                  title={
                    code === 'USD'
                      ? 'Base currency (USD)'
                      : `1 USD = ${cfg.symbol}${rate.toFixed(2)} ${code}`
                  }
                  className={`inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                    currency === code ? 'text-white font-bold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <span>{cfg.flag}</span>
                  <span>{cfg.code}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
};
