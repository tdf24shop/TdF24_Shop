import type { ProductArtworkType } from '../components/CategoryIcon';

export type CurrencyCode = 'USD' | 'BDT' | 'EUR' | 'GBP';
export type LanguageCode = 'en' | 'bn';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rate: number;
  flag: string;
  label: string;
}

export type ExchangeRatesMap = Record<CurrencyCode, number>;

export const DEFAULT_EXCHANGE_RATES: ExchangeRatesMap = {
  USD: 1,
  BDT: 119.5,
  EUR: 0.92,
  GBP: 0.79,
};

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', rate: DEFAULT_EXCHANGE_RATES.USD, flag: '🇺🇸', label: 'USD ($)' },
  BDT: { code: 'BDT', symbol: '৳', rate: DEFAULT_EXCHANGE_RATES.BDT, flag: '🇧🇩', label: 'BDT (৳)' },
  EUR: { code: 'EUR', symbol: '€', rate: DEFAULT_EXCHANGE_RATES.EUR, flag: '🇪🇺', label: 'EUR (€)' },
  GBP: { code: 'GBP', symbol: '£', rate: DEFAULT_EXCHANGE_RATES.GBP, flag: '🇬🇧', label: 'GBP (£)' },
};

let liveExchangeRates: ExchangeRatesMap = { ...DEFAULT_EXCHANGE_RATES };

export function setLiveExchangeRates(next: Partial<Record<CurrencyCode, unknown>>): ExchangeRatesMap {
  const updated: ExchangeRatesMap = { ...liveExchangeRates, USD: 1 };
  (['BDT', 'EUR', 'GBP'] as const).forEach((code) => {
    const val = next[code];
    if (typeof val === 'number' && Number.isFinite(val) && val > 0 && val < 100000) {
      updated[code] = val;
      CURRENCIES[code].rate = val;
    }
  });
  liveExchangeRates = updated;
  return updated;
}

export function getCurrencyRate(currency: CurrencyCode, rates?: ExchangeRatesMap): number {
  const candidate = rates?.[currency] ?? liveExchangeRates[currency] ?? CURRENCIES[currency].rate;
  return typeof candidate === 'number' && Number.isFinite(candidate) && candidate > 0
    ? candidate
    : DEFAULT_EXCHANGE_RATES[currency];
}

export function formatPrice(
  usdAmount: number,
  currency: CurrencyCode,
  rates?: ExchangeRatesMap
): string {
  const cfg = CURRENCIES[currency];
  const rate = getCurrencyRate(currency, rates);
  const converted = usdAmount * rate;
  if (currency === 'BDT') {
    return `${cfg.symbol}${Math.round(converted).toLocaleString('en-US')}`;
  }
  return `${cfg.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatExchangeRateNote(
  currency: CurrencyCode,
  rates?: ExchangeRatesMap
): string {
  const cfg = CURRENCIES[currency];
  const rate = getCurrencyRate(currency, rates);
  if (currency === 'USD') {
    return `1 USD = ${CURRENCIES.BDT.symbol}${getCurrencyRate('BDT', rates).toFixed(2)} BDT`;
  }
  return `1 USD = ${cfg.symbol}${rate.toFixed(2)} ${cfg.code}`;
}

export type CategorySlug =
  | 'all'
  | 'electronics'
  | 'fashion'
  | 'home'
  | 'beauty'
  | 'sports'
  | 'toys'
  | 'books'
  | 'health'
  | 'automotive'
  | 'groceries';

export interface CategoryItem {
  slug: Exclude<CategorySlug, 'all'>;
  name: string;
  shortName: string;
  nameBn: string;
  iconKey:
    | 'laptop'
    | 'shirt'
    | 'home'
    | 'beauty'
    | 'sports'
    | 'toys'
    | 'books'
    | 'health'
    | 'automotive'
    | 'groceries';
  sidebarColor: string;
  circleBg: string;
  circleText: string;
}

export const CATEGORIES: CategoryItem[] = [
  {
    slug: 'electronics',
    name: 'Electronics',
    shortName: 'Electronics',
    nameBn: 'ইলেকট্রনিক্স',
    iconKey: 'laptop',
    sidebarColor: '#0d72eb',
    circleBg: '#e0f2fe',
    circleText: '#0284c7',
  },
  {
    slug: 'fashion',
    name: 'Fashion & Clothing',
    shortName: 'Fashion',
    nameBn: 'ফ্যাশন',
    iconKey: 'shirt',
    sidebarColor: '#ec4899',
    circleBg: '#fce7f3',
    circleText: '#db2777',
  },
  {
    slug: 'home',
    name: 'Home & Living',
    shortName: 'Home & Living',
    nameBn: 'হোম ও লিভিং',
    iconKey: 'home',
    sidebarColor: '#10b981',
    circleBg: '#dcfce7',
    circleText: '#16a34a',
  },
  {
    slug: 'beauty',
    name: 'Beauty & Personal Care',
    shortName: 'Beauty',
    nameBn: 'বিউটি কেয়ার',
    iconKey: 'beauty',
    sidebarColor: '#f43f5e',
    circleBg: '#ffe4e6',
    circleText: '#e11d48',
  },
  {
    slug: 'sports',
    name: 'Sports & Outdoors',
    shortName: 'Sports',
    nameBn: 'স্পোর্টস',
    iconKey: 'sports',
    sidebarColor: '#0ea5e9',
    circleBg: '#e0f2fe',
    circleText: '#0369a1',
  },
  {
    slug: 'toys',
    name: 'Toys & Games',
    shortName: 'Toys',
    nameBn: 'খেলনা ও গেমস',
    iconKey: 'toys',
    sidebarColor: '#8b5cf6',
    circleBg: '#f3e8ff',
    circleText: '#7c3aed',
  },
  {
    slug: 'books',
    name: 'Books & Stationery',
    shortName: 'Books',
    nameBn: 'বই ও স্টেশনারি',
    iconKey: 'books',
    sidebarColor: '#2563eb',
    circleBg: '#dbeafe',
    circleText: '#2563eb',
  },
  {
    slug: 'health',
    name: 'Health & Fitness',
    shortName: 'Health',
    nameBn: 'স্বাস্থ্য ও ফিটনেস',
    iconKey: 'health',
    sidebarColor: '#ef4444',
    circleBg: '#fee2e2',
    circleText: '#dc2626',
  },
  {
    slug: 'automotive',
    name: 'Automotive',
    shortName: 'Automotive',
    nameBn: 'অটোমোটিভ',
    iconKey: 'automotive',
    sidebarColor: '#3b82f6',
    circleBg: '#e0e7ff',
    circleText: '#4f46e5',
  },
  {
    slug: 'groceries',
    name: 'Groceries & Food',
    shortName: 'Groceries',
    nameBn: 'গ্রোসারি ও ফুড',
    iconKey: 'groceries',
    sidebarColor: '#22c55e',
    circleBg: '#dcfce7',
    circleText: '#15803d',
  },
];

export interface Product {
  id: string;
  title: string;
  category: Exclude<CategorySlug, 'all'>;
  priceUsd: number;
  oldPriceUsd: number;
  discountPercent: number;
  rating: number;
  reviews: number;
  image?: string;
  svgType?: ProductArtworkType;
  description: string;
  stock: number;
  featured: boolean;
  variants?: string[];
}

export type SortOrder =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'rating'
  | 'discount';

export type PaymentMethod = 'cod' | 'bkash' | 'nagad' | 'visa' | 'mastercard';

export interface MapCoordinates {
  lat: number;
  lng: number;
}

export interface SavedAddress {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  street: string;
  city: string;
  coordinates?: MapCoordinates;
  isDefault: boolean;
}

export type DeliverySpeed = 'standard' | 'priority' | 'sameday';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  bio: string;
  avatarUrl?: string;
  isPublic: boolean;
  isAdmin?: boolean;
  notifyOrders?: boolean;
  notifyOffers?: boolean;
  twoFactorEnabled?: boolean;
  followers: number;
  membershipTier: 'Standard' | 'Gold VIP';
  preferredPayment: PaymentMethod;
  signedIn: boolean;
  addresses: SavedAddress[];
}

export const MAX_PRODUCT_POSTS = 20;

export interface ProfilePost {
  id: string;
  authorName: string;
  authorAvatar?: string;
  createdAt: string;
  text: string;
  feeling?: string;
  imageUrl?: string;
  taggedProductId?: string;
  taggedProductTitle?: string;
  likes: number;
  likedByMe: boolean;
  comments: { id: string; author: string; text: string; createdAt: string }[];
}

export interface OrderRecord {
  id: string;
  date: string;
  items: { title: string; quantity: number; priceUsd: number; variant?: string }[];
  totalUsd: number;
  discountUsd?: number;
  deliverySpeed?: DeliverySpeed;
  promoCode?: string;
  paymentMethod: PaymentMethod;
  status: 'Confirmed' | 'Packed' | 'In Transit' | 'Delivered';
  shippingAddress: string;
  coordinates?: MapCoordinates;
  notes?: string;
}

export const MERCHANT_WALLET_NUMBER = '01834307320';

export const SOCIAL_CHANNELS = {
  facebookUrl: 'https://fb.com/tdfzilani',
  facebookLabel: 'Fb.com/tdfzilani',
  whatsappNumber: '0561292861',
  whatsappUrl: 'https://wa.me/0561292861',
  phoneUrl: 'tel:0561292861',
  email: 'zilaniahamed47@gmail.com',
  mailUrl: 'mailto:zilaniahamed47@gmail.com',
};

export const PRODUCTS: Product[] = [
  {
    id: 'prod-earbuds',
    title: 'Wireless Earbuds',
    category: 'electronics',
    priceUsd: 39.99,
    oldPriceUsd: 49.99,
    discountPercent: 20,
    rating: 4.8,
    reviews: 120,
    image: '/src/assets/images/product_wireless_earbuds_1797182362296.jpg',
    description: 'Active noise cancellation with 32-hour battery life, Bluetooth 5.3, and fast USB-C charging case.',
    stock: 24,
    featured: true,
    variants: ['Matte Black', 'Arctic White', 'Midnight Blue'],
  },
  {
    id: 'prod-watch',
    title: 'Smart Watch',
    category: 'electronics',
    priceUsd: 84.99,
    oldPriceUsd: 99.99,
    discountPercent: 15,
    rating: 4.7,
    reviews: 98,
    image: '/src/assets/images/product_smart_watch_1797182360803.jpg',
    description: 'AMOLED always-on display, continuous heart rate & SpO2 tracking, 5ATM water resistance.',
    stock: 18,
    featured: true,
    variants: ['41mm Obsidian', '45mm Obsidian', '45mm Titanium'],
  },
  {
    id: 'prod-iphone',
    title: 'iPhone 15 Pro',
    category: 'electronics',
    priceUsd: 699.99,
    oldPriceUsd: 999.99,
    discountPercent: 30,
    rating: 4.9,
    reviews: 210,
    image: '/src/assets/images/product_smartphone_pro_1797182360783.jpg',
    description: 'Aerospace-grade titanium design, A17 Pro chip, and pro-grade 48MP triple camera system.',
    stock: 9,
    featured: true,
    variants: ['128GB Natural Titanium', '256GB Natural Titanium', '512GB Black'],
  },
  {
    id: 'prod-backpack',
    title: 'Travel Backpack',
    category: 'fashion',
    priceUsd: 29.99,
    oldPriceUsd: 39.99,
    discountPercent: 25,
    rating: 4.6,
    reviews: 75,
    image: '/src/assets/images/product_travel_backpack_1797182361686.jpg',
    description: 'Water-resistant rolltop urban backpack with padded 16" laptop sleeve and ergonomic straps.',
    stock: 32,
    featured: true,
    variants: ['22L Charcoal', '28L Charcoal', '28L Slate Navy'],
  },
  {
    id: 'prod-shoes',
    title: 'Running Shoes',
    category: 'sports',
    priceUsd: 59.99,
    oldPriceUsd: 99.99,
    discountPercent: 40,
    rating: 4.8,
    reviews: 145,
    image: '/src/assets/images/product_running_shoes_1797182363129.jpg',
    description: 'Breathable engineered knit upper with dual-density EVA cushioning for daily road mileage.',
    stock: 15,
    featured: true,
    variants: ['EU 41 / Navy', 'EU 42 / Navy', 'EU 43 / Navy', 'EU 44 / Navy'],
  },
  {
    id: 'prod-lamp',
    title: 'LED Table Lamp',
    category: 'home',
    priceUsd: 24.99,
    oldPriceUsd: 29.99,
    discountPercent: 18,
    rating: 4.5,
    reviews: 66,
    svgType: 'lamp',
    description: 'Minimalist stepless dimming desk lamp with 3 color temperatures and eye-care diffuser.',
    stock: 40,
    featured: true,
    variants: ['Matte Black', 'Warm Brass'],
  },
  {
    id: 'prod-serum',
    title: 'Hydra Glow Serum',
    category: 'beauty',
    priceUsd: 28.5,
    oldPriceUsd: 38.0,
    discountPercent: 25,
    rating: 4.7,
    reviews: 84,
    svgType: 'serum',
    description: 'Hyaluronic acid & vitamin C botanical serum for daily skin barrier hydration.',
    stock: 28,
    featured: true,
    variants: ['30ml Bottle', '50ml Bottle'],
  },
  {
    id: 'prod-controller',
    title: 'Pro Wireless Gamepad',
    category: 'toys',
    priceUsd: 44.99,
    oldPriceUsd: 59.99,
    discountPercent: 25,
    rating: 4.8,
    reviews: 112,
    svgType: 'controller',
    description: 'Low-latency wireless gaming controller with Hall-effect joysticks and tactile triggers.',
    stock: 19,
    featured: true,
    variants: ['Carbon Black', 'Cobalt Blue'],
  },
  {
    id: 'prod-keyboard',
    title: 'RGB Mechanical Keyboard',
    category: 'electronics',
    priceUsd: 64.99,
    oldPriceUsd: 89.99,
    discountPercent: 28,
    rating: 4.8,
    reviews: 134,
    svgType: 'keyboard',
    description: 'Hot-swappable 75% aluminum mechanical keyboard with tactile switches and tri-mode wireless.',
    stock: 21,
    featured: true,
    variants: ['Tactile Brown', 'Linear Red'],
  },
  {
    id: 'prod-speaker',
    title: '360° Wireless Speaker',
    category: 'electronics',
    priceUsd: 54.0,
    oldPriceUsd: 74.0,
    discountPercent: 27,
    rating: 4.7,
    reviews: 91,
    svgType: 'speaker',
    description: 'Deep bass waterproof Bluetooth 5.3 portable speaker with 24-hour continuous playback.',
    stock: 30,
    featured: true,
    variants: ['Midnight Navy', 'Graphite'],
  },
  {
    id: 'prod-jacket',
    title: 'Urban Windbreaker',
    category: 'fashion',
    priceUsd: 49.99,
    oldPriceUsd: 69.99,
    discountPercent: 29,
    rating: 4.6,
    reviews: 63,
    svgType: 'jacket',
    description: 'Featherweight water-repellent technical shell jacket built for city rain and travel.',
    stock: 22,
    featured: true,
    variants: ['Medium / Navy', 'Large / Navy', 'XL / Charcoal'],
  },
  {
    id: 'prod-sunglasses',
    title: 'Polarized Sunglasses',
    category: 'fashion',
    priceUsd: 22.99,
    oldPriceUsd: 34.99,
    discountPercent: 34,
    rating: 4.7,
    reviews: 77,
    svgType: 'sunglasses',
    description: 'UV400 polarized polycarbonate lenses in an ultra-lightweight matte acetate frame.',
    stock: 45,
    featured: true,
    variants: ['Matte Black', 'Tortoise Slate'],
  },
  {
    id: 'prod-chronograph',
    title: 'Classic Gold Watch',
    category: 'fashion',
    priceUsd: 119.0,
    oldPriceUsd: 159.0,
    discountPercent: 25,
    rating: 4.9,
    reviews: 54,
    svgType: 'watch-gold',
    description: 'Sapphire crystal analog chronograph with brushed gold bezel and precision quartz movement.',
    stock: 11,
    featured: true,
    variants: ['40mm Gold / Navy', '42mm Gold / Black'],
  },
  {
    id: 'prod-coffee',
    title: 'Smart Espresso Maker',
    category: 'home',
    priceUsd: 129.0,
    oldPriceUsd: 179.0,
    discountPercent: 28,
    rating: 4.8,
    reviews: 109,
    svgType: 'coffee',
    description: '15-bar compact stainless espresso brewer with rapid thermoblock heating and milk wand.',
    stock: 14,
    featured: true,
    variants: ['Matte Slate', 'Brushed Steel'],
  },
  {
    id: 'prod-skincare',
    title: 'Hydro Barrier Cream',
    category: 'beauty',
    priceUsd: 26.0,
    oldPriceUsd: 36.0,
    discountPercent: 28,
    rating: 4.7,
    reviews: 88,
    svgType: 'skincare',
    description: 'Ceramide-rich moisturizing daily cream for calm, radiant skin in every climate.',
    stock: 36,
    featured: true,
    variants: ['50g Jar', '100g Value Jar'],
  },
  {
    id: 'prod-kettlebell',
    title: 'Pro Cast Kettlebell',
    category: 'sports',
    priceUsd: 34.99,
    oldPriceUsd: 49.99,
    discountPercent: 30,
    rating: 4.8,
    reviews: 72,
    svgType: 'kettlebell',
    description: 'Powder-coated solid iron kettlebell with wide ergonomic grip for full-body conditioning.',
    stock: 20,
    featured: true,
    variants: ['8KG', '12KG', '16KG'],
  },
  {
    id: 'prod-yogamat',
    title: 'Eco Grip Yoga Mat',
    category: 'health',
    priceUsd: 27.5,
    oldPriceUsd: 39.0,
    discountPercent: 29,
    rating: 4.7,
    reviews: 95,
    svgType: 'yogamat',
    description: '6mm high-density natural TPE non-slip alignment mat with carry strap included.',
    stock: 38,
    featured: true,
    variants: ['Emerald Green', 'Ocean Blue'],
  },
  {
    id: 'prod-book',
    title: 'Modern Commerce Playbook',
    category: 'books',
    priceUsd: 18.99,
    oldPriceUsd: 25.0,
    discountPercent: 24,
    rating: 4.9,
    reviews: 156,
    svgType: 'book',
    description: 'Hardcover guide to building trusted digital storefronts, logistics, and customer loyalty.',
    stock: 50,
    featured: true,
    variants: ['Hardcover Edition', 'Collector Box'],
  },
  {
    id: 'prod-dashcam',
    title: '4K Smart Car Dashcam',
    category: 'automotive',
    priceUsd: 79.99,
    oldPriceUsd: 109.99,
    discountPercent: 27,
    rating: 4.8,
    reviews: 104,
    svgType: 'dashcam',
    description: 'Ultra-HD 4K wide-angle night vision dashcam with GPS route logging and Wi-Fi sync.',
    stock: 16,
    featured: true,
    variants: ['Front 4K', 'Dual Front + Rear'],
  },
  {
    id: 'prod-honey',
    title: 'Sundarbans Raw Honey',
    category: 'groceries',
    priceUsd: 16.5,
    oldPriceUsd: 22.0,
    discountPercent: 25,
    rating: 4.9,
    reviews: 189,
    svgType: 'honey',
    description: '100% pure cold-extracted wildflower honey harvested fresh in airtight glass jars.',
    stock: 60,
    featured: true,
    variants: ['500g Glass Jar', '1KG Family Jar'],
  },
];

export interface HeroSlide {
  badge: string;
  title: string;
  subtitle: string;
  offerHighlight: string;
  offerTail: string;
  ctaLabel: string;
  filterTarget: CategorySlug;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    badge: 'Special Offer',
    title: 'Latest Tech, Best Price',
    subtitle: 'Smart devices for a smarter life.',
    offerHighlight: 'Up to 50% OFF',
    offerTail: 'on selected items',
    ctaLabel: 'Shop Now',
    filterTarget: 'electronics',
  },
  {
    badge: 'Active Gear',
    title: 'Run Further Every Day',
    subtitle: 'Lightweight footwear & fitness essentials.',
    offerHighlight: 'Up to 40% OFF',
    offerTail: 'on athletic arrivals',
    ctaLabel: 'Shop Sports',
    filterTarget: 'sports',
  },
  {
    badge: 'Smart Living',
    title: 'Modern Home & Lighting',
    subtitle: 'Minimalist accessories for calm spaces.',
    offerHighlight: 'Free Shipping',
    offerTail: 'on orders over $50',
    ctaLabel: 'Browse Home',
    filterTarget: 'home',
  },
];

export const HERO_IMAGE_PATH = '/src/assets/images/hero_tech_showcase_1797182362146.jpg';

export const OFFICIAL_ADMIN_NAME = 'Zilani Ahamed';
export const OFFICIAL_ADMIN_USERNAME = 'Zilani';
export const OFFICIAL_ADMIN_EMAIL = 'zilaniahamed47@gmail.com';

export function isOfficialAdminAccount(profile: UserProfile): boolean {
  if (!profile.signedIn || !profile.isAdmin) return false;
  return (
    profile.email.trim().toLowerCase() === OFFICIAL_ADMIN_EMAIL &&
    profile.name.trim().toLowerCase() === OFFICIAL_ADMIN_NAME.toLowerCase()
  );
}

