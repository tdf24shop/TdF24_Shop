import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Star,
  ShoppingCart,
  Zap,
  MessageCircle,
  Phone,
  Mail,
} from 'lucide-react';
import {
  CurrencyCode,
  ExchangeRatesMap,
  Product,
  SOCIAL_CHANNELS,
  formatPrice,
  getCurrencyRate,
} from '../data/storeData';
import { ProductSvgArtwork } from './CategoryIcon';

export const ProductQuickViewModal: React.FC<{
  product: Product | null;
  currency: CurrencyCode;
  exchangeRates?: ExchangeRatesMap;
  signedIn?: boolean;
  onClose: () => void;
  onAddToCart: (p: Product, variant?: string) => void;
  onOrderNow: (p: Product, variant?: string) => void;
  onRequireAuth?: () => void;
}> = ({
  product,
  currency,
  exchangeRates,
  signedIn = false,
  onClose,
  onAddToCart,
  onOrderNow,
  onRequireAuth,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    product?.variants?.[0]
  );

  useEffect(() => {
    setSelectedVariant(product?.variants?.[0]);
  }, [product]);

  if (!product) return null;

  const whatsappText = encodeURIComponent(
    `Hello TDF24.SHOP! I want to order ${product.title}${
      selectedVariant ? ` (${selectedVariant})` : ''
    } at ${formatPrice(product.priceUsd, currency, exchangeRates)}.`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-[#e5eaf1] dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 z-10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="bg-[#f8fafc] dark:bg-slate-800/70 p-8 flex items-center justify-center min-h-[260px]">
          {product.image ? (
            <img
              src={product.image}
              alt={product.title}
              referrerPolicy="no-referrer"
              className="max-h-60 object-contain rounded-lg"
            />
          ) : (
            <ProductSvgArtwork type={product.svgType || 'lamp'} />
          )}
        </div>

        <div className="p-6 flex flex-col justify-between text-[#162235] dark:text-slate-100">
          <div>
            <span className="inline-block bg-[#ef4444] text-white text-[11px] font-bold px-2 py-0.5 rounded mb-2.5 tabular-nums">
              -{product.discountPercent}% OFF
            </span>
            <h3 className="text-[20px] font-extrabold mb-1.5">{product.title}</h3>
            <div className="flex items-center gap-1.5 text-[12.5px] text-slate-500 dark:text-slate-400 mb-3 tabular-nums">
              <Star className="w-4 h-4 text-[#f59e0b] fill-[#f59e0b]" />
              <span className="font-semibold text-[#162235] dark:text-slate-100">
                {product.rating}
              </span>
              <span>({product.reviews} reviews)</span>
              <span>&middot;</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                {product.stock} in stock
              </span>
            </div>

            <motion.div
              key={`${product.id}-${currency}-${getCurrencyRate(currency, exchangeRates)}`}
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="flex items-baseline gap-2.5 mb-3 tabular-nums"
            >
              <span className="text-[22px] font-extrabold text-[#0d72eb] dark:text-[#60a5fa]">
                {formatPrice(product.priceUsd, currency, exchangeRates)}
              </span>
              <span className="text-[14px] text-slate-400 line-through">
                {formatPrice(product.oldPriceUsd, currency, exchangeRates)}
              </span>
            </motion.div>

            <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              {product.description}
            </p>

            {product.variants && product.variants.length > 0 && (
              <div className="mb-5">
                <p className="text-[12px] font-bold mb-2">Select Option</p>
                <div className="flex flex-wrap gap-1.5">
                  {product.variants.map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-2.5 py-1 rounded-md text-[12px] font-semibold border cursor-pointer transition-colors ${
                        selectedVariant === variant
                          ? 'border-[#0d72eb] bg-[#eef6ff] dark:bg-blue-950/60 text-[#0d72eb] dark:text-[#60a5fa]'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onAddToCart(product, selectedVariant);
                onClose();
              }}
              className="flex-1 bg-[#0d72eb] hover:bg-[#095bc2] text-white py-2.5 rounded-lg text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Add Cart</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOrderNow(product, selectedVariant);
                onClose();
              }}
              className="flex-1 bg-[#10b981] hover:bg-emerald-600 text-white py-2.5 rounded-lg text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>Order</span>
            </button>
            {signedIn ? (
              <a
                href={`${SOCIAL_CHANNELS.whatsappUrl}?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp"
                className="p-2.5 rounded-lg bg-[#10b981] hover:bg-emerald-600 text-white inline-flex items-center justify-center"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequireAuth?.();
                }}
                aria-label="Sign in to order via WhatsApp"
                title="Sign in required to order"
                className="p-2.5 rounded-lg bg-[#10b981] hover:bg-emerald-600 text-white inline-flex items-center justify-center cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const InfoModal: React.FC<{
  info: { title: string; content: string } | null;
  onClose: () => void;
}> = ({ info, onClose }) => {
  if (!info) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 text-[#162235] dark:text-slate-100 rounded-2xl shadow-2xl overflow-hidden border border-[#e5eaf1] dark:border-slate-800">
        <div className="bg-[#09172b] text-white px-6 py-4 flex items-center justify-between">
          <h3 className="font-bold text-[15.5px]">{info.title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 rounded hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">
          <p className="text-[13.5px] text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
            {info.content}
          </p>
          <div className="flex items-center gap-2">
            <a
              href={SOCIAL_CHANNELS.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
              className="w-10 h-10 rounded-lg bg-[#1877f2] text-white inline-flex items-center justify-center font-bold hover:opacity-90 shrink-0"
            >
              f
            </a>
            <a
              href={SOCIAL_CHANNELS.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              title="WhatsApp"
              className="w-10 h-10 rounded-lg bg-[#10b981] text-white inline-flex items-center justify-center hover:opacity-90 shrink-0"
            >
              <MessageCircle className="w-5 h-5" />
            </a>
            <a
              href={SOCIAL_CHANNELS.phoneUrl}
              aria-label="Call"
              title="Call"
              className="w-10 h-10 rounded-lg bg-slate-700 text-white inline-flex items-center justify-center hover:opacity-90 shrink-0"
            >
              <Phone className="w-4 h-4" />
            </a>
            <a
              href={SOCIAL_CHANNELS.mailUrl}
              aria-label="Email"
              title="Email"
              className="w-10 h-10 rounded-lg bg-[#0d72eb] text-white inline-flex items-center justify-center hover:opacity-90 shrink-0"
            >
              <Mail className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-[#0d72eb] hover:bg-[#095bc2] text-white py-2.5 rounded-lg text-[13.5px] font-semibold cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
