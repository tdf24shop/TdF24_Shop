import React from 'react';
import {
  ShoppingBag,
  Search,
  ShoppingCart,
  User,
  Menu,
  Sun,
  Moon,
  RefreshCw,
} from 'lucide-react';
import {
  CURRENCIES,
  CurrencyCode,
  ExchangeRatesMap,
  LanguageCode,
  formatExchangeRateNote,
} from '../data/storeData';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit: () => void;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  exchangeRates?: ExchangeRatesMap;
  ratesRefreshing?: boolean;
  onRefreshRates?: () => void;
  language: LanguageCode;
  onLanguageChange: (l: LanguageCode) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenProfile: () => void;
  onSelectNavSection: (section: string) => void;
  activeNav: string;
  onToggleCategories: () => void;
  avatarUrl?: string;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  currency,
  onCurrencyChange,
  exchangeRates,
  ratesRefreshing = false,
  onRefreshRates,
  language,
  onLanguageChange,
  theme,
  onToggleTheme,
  cartCount,
  onOpenCart,
  onOpenProfile,
  onSelectNavSection,
  activeNav,
  onToggleCategories,
  avatarUrl,
}) => {
  const navItems =
    language === 'bn'
      ? [
          { id: 'home', label: 'হোম' },
          { id: 'shop', label: 'শপ' },
          { id: 'about', label: 'আমাদের সম্পর্কে' },
          { id: 'contact', label: 'যোগাযোগ' },
        ]
      : [
          { id: 'home', label: 'Home' },
          { id: 'shop', label: 'Shop' },
          { id: 'about', label: 'About' },
          { id: 'contact', label: 'Contact' },
        ];

  return (
    <header className="bg-[#09172b] dark:bg-[#050d1a] text-white border-b border-white/5">
      {/* Top Bar */}
      <div className="border-b border-white/10 py-3">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex flex-wrap md:flex-nowrap items-center justify-between gap-3 lg:gap-4">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onSelectNavSection('home')}
            className="flex items-center gap-2.5 shrink-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27a9ff] rounded-lg"
          >
            <div className="w-[38px] h-[38px] rounded-[10px] bg-gradient-to-br from-[#2196f3] to-[#0052cc] flex items-center justify-center shadow-[0_4px_12px_rgba(33,150,243,0.35)]">
              <ShoppingBag className="w-[18px] h-[18px] text-white" />
            </div>
            <div>
              <div className="text-[20px] font-extrabold tracking-[0.4px] leading-tight">
                TDF24<span className="text-[#27a9ff]">.SHOP</span>
              </div>
              <p className="text-[10.5px] text-slate-400 leading-tight mt-0.5">
                {language === 'bn' ? 'ই-কমার্স ও নিরাপদ শপিং' : 'E-Commerce & Secure Shopping'}
              </p>
            </div>
          </button>

          {/* Right Side Top Table: Search Bar + Controls */}
          <div className="contents md:flex md:items-center md:ml-auto md:bg-white/[0.06] md:border md:border-white/15 md:rounded-[10px] md:divide-x md:divide-white/15">
            {/* Search Bar (Right Side) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSearchSubmit();
              }}
              className="order-3 md:order-1 w-full md:w-[300px] lg:w-[380px] xl:w-[440px] md:p-1"
            >
              <div className="flex bg-white dark:bg-slate-900 rounded-[7px] overflow-hidden h-[38px] shadow-sm border border-transparent dark:border-slate-700">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={
                    language === 'bn'
                      ? 'প্রোডাক্ট, ব্র্যান্ড বা ক্যাটাগরি খুঁজুন...'
                      : 'Search for products, brands and more...'
                  }
                  className="flex-1 min-w-0 px-3.5 text-[13px] bg-transparent text-[#162235] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                  aria-label="Search products"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="w-11 bg-[#0d72eb] hover:bg-[#095bc2] transition-colors flex items-center justify-center text-white cursor-pointer shrink-0"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Right Action Controls (Currency, Lang, Theme Toggle, Cart, Icon-Only Profile) */}
            <div className="order-2 md:order-2 flex items-center gap-2 sm:gap-2.5 md:px-2.5 md:py-1 shrink-0">
              <div
                className="bg-white/10 border border-white/15 rounded-[7px] px-2.5 py-1.5 text-[13px] flex items-center gap-1.5"
                title={formatExchangeRateNote(currency, exchangeRates)}
              >
                <select
                  value={currency}
                  onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                  aria-label="Currency"
                  className="bg-transparent text-white text-[13px] focus:outline-none cursor-pointer"
                >
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
                    const cfg = CURRENCIES[code];
                    const liveRate = exchangeRates?.[code] ?? cfg.rate;
                    const suffix =
                      code === 'USD'
                        ? ''
                        : ` · ${cfg.symbol}${code === 'BDT' ? liveRate.toFixed(1) : liveRate.toFixed(2)}`;
                    return (
                      <option key={code} value={code} className="text-[#162235]">
                        {cfg.label}
                        {suffix}
                      </option>
                    );
                  })}
                </select>
                {onRefreshRates && (
                  <button
                    type="button"
                    onClick={onRefreshRates}
                    aria-label="Refresh live exchange rates"
                    title={`Refresh live rates (${formatExchangeRateNote(currency, exchangeRates)})`}
                    className="text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${ratesRefreshing ? 'animate-spin text-[#27a9ff]' : ''}`}
                    />
                  </button>
                )}
              </div>

              <div className="bg-white/10 border border-white/15 rounded-[7px] px-2.5 py-1.5 text-[13px] hidden sm:flex items-center gap-1.5">
                <span aria-hidden="true">{language === 'bn' ? '🇧🇩' : '🇺🇸'}</span>
                <select
                  value={language}
                  onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                  aria-label="Language"
                  className="bg-transparent text-white text-[13px] focus:outline-none cursor-pointer"
                >
                  <option value="en" className="text-[#162235]">
                    English
                  </option>
                  <option value="bn" className="text-[#162235]">
                    বাংলা
                  </option>
                </select>
              </div>

              {/* Dark / Light Mode Switch */}
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                className="w-9 h-9 rounded-[7px] bg-white/10 border border-white/15 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-[17px] h-[17px] text-[#fbbf24]" />
                ) : (
                  <Moon className="w-[17px] h-[17px] text-slate-200" />
                )}
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                className="relative p-1.5 text-white hover:text-[#27a9ff] transition-colors cursor-pointer"
                aria-label="Shopping Cart"
              >
                <ShoppingCart className="w-[19px] h-[19px]" />
                <span className="absolute -top-0.5 -right-1 bg-[#ef4444] text-white text-[10px] font-bold w-[17px] h-[17px] rounded-full flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenProfile}
                className="p-1 text-white hover:text-[#27a9ff] transition-colors cursor-pointer rounded-full"
                aria-label="Profile"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Member avatar"
                    className="w-7 h-7 rounded-full object-cover border border-white/40"
                  />
                ) : (
                  <User className="w-[19px] h-[19px]" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Nav Bar */}
      <nav className="bg-[#0f2442] dark:bg-[#091426] py-2.5">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 lg:gap-8">
            <button
              type="button"
              onClick={onToggleCategories}
              className="flex items-center gap-2.5 text-white font-semibold text-[14px] pr-5 border-r border-white/15 cursor-pointer whitespace-nowrap shrink-0 hover:text-[#27a9ff] transition-colors"
            >
              <Menu className="w-4 h-4" />
              <span>{language === 'bn' ? 'সকল ক্যাটাগরি' : 'All Categories'}</span>
            </button>

            <ul className="hidden lg:flex items-center gap-6">
              {navItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelectNavSection(item.id)}
                    className={`text-[13.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      activeNav === item.id
                        ? 'text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
};
