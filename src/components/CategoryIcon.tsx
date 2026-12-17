import {
  Laptop,
  Shirt,
  Home,
  Sparkles,
  Trophy,
  Gamepad2,
  BookOpen,
  HeartPulse,
  Car,
  ShoppingBasket,
} from 'lucide-react';
import { CategoryItem } from '../data/storeData';

export function CategoryIcon({
  iconKey,
  className = 'w-4 h-4',
}: {
  iconKey: CategoryItem['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'laptop':
      return <Laptop className={className} />;
    case 'shirt':
      return <Shirt className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'beauty':
      return <Sparkles className={className} />;
    case 'sports':
      return <Trophy className={className} />;
    case 'toys':
      return <Gamepad2 className={className} />;
    case 'books':
      return <BookOpen className={className} />;
    case 'health':
      return <HeartPulse className={className} />;
    case 'automotive':
      return <Car className={className} />;
    case 'groceries':
      return <ShoppingBasket className={className} />;
  }
}

export type ProductArtworkType =
  | 'lamp'
  | 'serum'
  | 'book'
  | 'controller'
  | 'kettlebell'
  | 'watch-gold'
  | 'keyboard'
  | 'speaker'
  | 'jacket'
  | 'sunglasses'
  | 'coffee'
  | 'skincare'
  | 'yogamat'
  | 'dashcam'
  | 'honey';

export function ProductSvgArtwork({ type }: { type: ProductArtworkType }) {
  switch (type) {
    case 'lamp':
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="LED Table Lamp illustration">
          <defs>
            <radialGradient id="lampGlow" cx="50%" cy="35%" r="50%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="90" cy="64" r="56" fill="url(#lampGlow)" />
          <ellipse cx="90" cy="148" rx="34" ry="8" fill="#1e293b" />
          <rect x="86" y="76" width="8" height="72" rx="4" fill="#334155" />
          <path d="M54 78 C54 44, 126 44, 126 78 Z" fill="#0f172a" />
          <ellipse cx="90" cy="78" rx="36" ry="7" fill="#fef08a" />
          <circle cx="90" cy="48" r="4" fill="#94a3b8" />
        </svg>
      );
    case 'serum':
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="Hydra Glow Serum illustration">
          <rect x="64" y="64" width="52" height="82" rx="12" fill="#f59e0b" fillOpacity="0.88" />
          <rect x="70" y="76" width="40" height="52" rx="6" fill="#fffbeb" fillOpacity="0.85" />
          <rect x="78" y="44" width="24" height="20" rx="4" fill="#1e293b" />
          <path d="M84 26 C84 18, 96 18, 96 26 L98 44 L82 44 Z" fill="#334155" />
          <circle cx="90" cy="102" r="10" fill="#f59e0b" fillOpacity="0.35" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="Hardcover Book illustration">
          <rect x="44" y="34" width="92" height="114" rx="8" fill="#0d72eb" />
          <rect x="44" y="34" width="16" height="114" rx="4" fill="#09172b" />
          <rect x="72" y="54" width="48" height="10" rx="3" fill="#ffffff" fillOpacity="0.9" />
          <rect x="72" y="72" width="36" height="6" rx="2" fill="#93c5fd" />
          <circle cx="98" cy="110" r="16" fill="#fbbf24" fillOpacity="0.9" />
        </svg>
      );
    case 'kettlebell':
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="Smart Kettlebell illustration">
          <path d="M64 66 C64 36, 116 36, 116 66" fill="none" stroke="#334155" strokeWidth="14" strokeLinecap="round" />
          <circle cx="90" cy="108" r="42" fill="#0f172a" />
          <circle cx="90" cy="108" r="24" fill="#1e293b" />
          <text x="90" y="114" textAnchor="middle" fill="#27a9ff" fontSize="16" fontWeight="bold">12KG</text>
        </svg>
      );
    case 'watch-gold':
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="Chronograph Watch illustration">
          <rect x="72" y="24" width="36" height="132" rx="8" fill="#334155" />
          <circle cx="90" cy="90" r="38" fill="#d97706" />
          <circle cx="90" cy="90" r="30" fill="#09172b" />
          <line x1="90" y1="90" x2="90" y2="68" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
          <line x1="90" y1="90" x2="106" y2="96" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="90" cy="90" r="3.5" fill="#fbbf24" />
        </svg>
      );
    case 'keyboard':
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="Mechanical Keyboard illustration">
          <rect x="22" y="58" width="136" height="66" rx="10" fill="#0f172a" />
          <rect x="30" y="66" width="120" height="50" rx="6" fill="#1e293b" />
          <rect x="36" y="72" width="14" height="10" rx="2" fill="#0d72eb" />
          <rect x="54" y="72" width="14" height="10" rx="2" fill="#cbd5e1" />
          <rect x="72" y="72" width="14" height="10" rx="2" fill="#cbd5e1" />
          <rect x="90" y="72" width="14" height="10" rx="2" fill="#cbd5e1" />
          <rect x="108" y="72" width="14" height="10" rx="2" fill="#cbd5e1" />
          <rect x="126" y="72" width="18" height="10" rx="2" fill="#27a9ff" />
          <rect x="36" y="87" width="22" height="10" rx="2" fill="#94a3b8" />
          <rect x="62" y="87" width="14" height="10" rx="2" fill="#cbd5e1" />
          <rect x="80" y="87" width="14" height="10" rx="2" fill="#cbd5e1" />
          <rect x="98" y="87" width="14" height="10" rx="2" fill="#cbd5e1" />
          <rect x="116" y="87" width="28" height="10" rx="2" fill="#94a3b8" />
          <rect x="52" y="102" width="72" height="9" rx="2" fill="#cbd5e1" />
        </svg>
      );
    case 'speaker':
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="Wireless Speaker illustration">
          <rect x="52" y="32" width="76" height="116" rx="18" fill="#09172b" />
          <circle cx="90" cy="68" r="16" fill="#1e293b" stroke="#27a9ff" strokeWidth="2.5" />
          <circle cx="90" cy="68" r="6" fill="#0d72eb" />
          <circle cx="90" cy="114" r="24" fill="#1e293b" stroke="#475569" strokeWidth="2.5" />
          <circle cx="90" cy="114" r="9" fill="#0d72eb" />
        </svg>
      );
    case 'jacket':
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="Urban Windbreaker illustration">
          <path d="M58 38 L74 30 L106 30 L122 38 L148 64 L132 82 L120 72 L120 144 L60 144 L60 72 L48 82 L32 64 Z" fill="#0f2442" />
          <line x1="90" y1="30" x2="90" y2="144" stroke="#27a9ff" strokeWidth="3" />
          <rect x="68" y="96" width="14" height="18" rx="3" fill="#1e3a5f" />
          <rect x="98" y="96" width="14" height="18" rx="3" fill="#1e3a5f" />
        </svg>
      );
    case 'sunglasses':
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="Polarized Sunglasses illustration">
          <rect x="26" y="68" width="56" height="40" rx="12" fill="#09172b" stroke="#334155" strokeWidth="4" />
          <rect x="98" y="68" width="56" height="40" rx="12" fill="#09172b" stroke="#334155" strokeWidth="4" />
          <path d="M82 80 Q90 72 98 80" fill="none" stroke="#334155" strokeWidth="5" />
          <line x1="36" y1="78" x2="54" y2="96" stroke="#38bdf8" strokeWidth="3" strokeOpacity="0.45" strokeLinecap="round" />
          <line x1="108" y1="78" x2="126" y2="96" stroke="#38bdf8" strokeWidth="3" strokeOpacity="0.45" strokeLinecap="round" />
        </svg>
      );
    case 'coffee':
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="Espresso Maker illustration">
          <rect x="44" y="34" width="92" height="114" rx="12" fill="#1e293b" />
          <rect x="54" y="44" width="72" height="28" rx="6" fill="#09172b" />
          <circle cx="90" cy="58" r="7" fill="#0d72eb" />
          <rect x="74" y="72" width="32" height="12" rx="3" fill="#94a3b8" />
          <path d="M72 98 H108 V124 C108 130 100 134 90 134 C80 134 72 130 72 124 Z" fill="#ffffff" />
          <rect x="52" y="134" width="76" height="8" rx="3" fill="#475569" />
        </svg>
      );
    case 'skincare':
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="Hydrating Cream Jar illustration">
          <rect x="50" y="76" width="80" height="62" rx="16" fill="#0ea5e9" fillOpacity="0.85" />
          <rect x="56" y="54" width="68" height="24" rx="8" fill="#09172b" />
          <rect x="64" y="94" width="52" height="26" rx="6" fill="#ffffff" fillOpacity="0.9" />
        </svg>
      );
    case 'yogamat':
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="Pro Yoga Mat illustration">
          <rect x="36" y="64" width="108" height="52" rx="22" fill="#10b981" />
          <circle cx="122" cy="90" r="24" fill="#059669" />
          <circle cx="122" cy="90" r="10" fill="#d1fae5" />
          <rect x="66" y="62" width="12" height="56" rx="3" fill="#09172b" />
        </svg>
      );
    case 'dashcam':
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="4K Car Dashcam illustration">
          <rect x="36" y="56" width="108" height="68" rx="14" fill="#0f172a" />
          <circle cx="78" cy="90" r="24" fill="#1e293b" stroke="#475569" strokeWidth="4" />
          <circle cx="78" cy="90" r="12" fill="#0d72eb" />
          <circle cx="82" cy="86" r="3.5" fill="#93c5fd" />
          <circle cx="122" cy="74" r="5" fill="#10b981" />
          <rect x="76" y="38" width="28" height="18" rx="4" fill="#334155" />
        </svg>
      );
    case 'honey':
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="Organic Raw Honey Jar illustration">
          <rect x="54" y="62" width="72" height="82" rx="18" fill="#f59e0b" />
          <rect x="62" y="42" width="56" height="20" rx="6" fill="#78350f" />
          <polygon points="90,82 106,92 106,112 90,122 74,112 74,92" fill="#fef3c7" />
        </svg>
      );
    case 'controller':
    default:
      return (
        <svg viewBox="0 0 180 180" className="w-32 h-32" aria-label="Wireless Gamepad illustration">
          <path
            d="M44 74 C44 58, 64 54, 78 62 L102 62 C116 54, 136 58, 136 74 L144 114 C146 126, 132 134, 122 124 L108 108 L72 108 L58 124 C48 134, 34 126, 36 114 Z"
            fill="#1e293b"
          />
          <circle cx="64" cy="82" r="9" fill="#475569" />
          <circle cx="116" cy="76" r="4.5" fill="#0d72eb" />
          <circle cx="125" cy="84" r="4.5" fill="#10b981" />
          <circle cx="107" cy="84" r="4.5" fill="#f59e0b" />
          <circle cx="116" cy="92" r="4.5" fill="#ef4444" />
        </svg>
      );
  }
}
