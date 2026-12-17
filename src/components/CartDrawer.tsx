import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  MessageCircle,
  Truck,
  Tag,
  Copy,
  Check,
  Lock,
  UserCheck,
  RefreshCw,
} from 'lucide-react';
import {
  CURRENCIES,
  CurrencyCode,
  DeliverySpeed,
  ExchangeRatesMap,
  MERCHANT_WALLET_NUMBER,
  MapCoordinates,
  OrderRecord,
  PaymentMethod,
  Product,
  SOCIAL_CHANNELS,
  UserProfile,
  formatExchangeRateNote,
  formatPrice,
  getCurrencyRate,
} from '../data/storeData';
import { ProductSvgArtwork } from './CategoryIcon';
import { ShippingAddressMap } from './ShippingAddressMap';

export interface CartItem {
  product: Product;
  quantity: number;
  variant?: string;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  currency: CurrencyCode;
  onCurrencyChange?: (c: CurrencyCode) => void;
  exchangeRates?: ExchangeRatesMap;
  ratesUpdatedAt?: string | null;
  ratesRefreshing?: boolean;
  onRefreshRates?: () => void;
  profile: UserProfile;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onOrderPlaced: (order: OrderRecord) => void;
  onRequireAuth: () => void;
}

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; accent: string }[] = [
  { id: 'visa', label: 'VISA', accent: '#1a1f71' },
  { id: 'mastercard', label: 'Mastercard', accent: '#eb001b' },
  { id: 'bkash', label: 'bKash', accent: '#e2136e' },
  { id: 'nagad', label: 'Nagad', accent: '#ec1c24' },
  { id: 'cod', label: 'COD', accent: '#0f172a' },
];

const DELIVERY_TIERS: {
  id: DeliverySpeed;
  label: string;
  eta: string;
  feeUsd: number;
}[] = [
  { id: 'standard', label: 'Standard Express', eta: '3-5 days', feeUsd: 4.99 },
  { id: 'sameday', label: 'Same-Day Local', eta: 'Today', feeUsd: 6.99 },
  { id: 'priority', label: 'Priority Air', eta: '1-2 days', feeUsd: 9.99 },
];

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  items,
  currency,
  onCurrencyChange,
  exchangeRates,
  ratesUpdatedAt,
  ratesRefreshing = false,
  onRefreshRates,
  profile,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderPlaced,
  onRequireAuth,
}) => {
  const defaultAddr =
    profile.addresses.find((a) => a.isDefault) || profile.addresses[0];

  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(
    defaultAddr ? `${defaultAddr.street}, ${defaultAddr.city}` : ''
  );
  const [coordinates, setCoordinates] = useState<MapCoordinates | null>(
    defaultAddr?.coordinates ?? null
  );
  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>('standard');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; rate: number } | null>(
    null
  );
  const [promoError, setPromoError] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    profile.preferredPayment
  );
  const [walletRef, setWalletRef] = useState('');
  const [copiedWallet, setCopiedWallet] = useState(false);

  useEffect(() => {
    if (open) {
      setName(profile.name);
      setPhone(profile.phone);
      setPaymentMethod(profile.preferredPayment);
      if (defaultAddr) {
        setAddress(`${defaultAddr.street}, ${defaultAddr.city}`);
        setCoordinates(defaultAddr.coordinates ?? null);
      }
    }
  }, [open, profile.name, profile.phone, profile.preferredPayment, defaultAddr]);

  if (!open) return null;

  const subtotalUsd = items.reduce(
    (sum, item) => sum + item.product.priceUsd * item.quantity,
    0
  );
  const discountUsd = appliedPromo ? subtotalUsd * appliedPromo.rate : 0;
  const selectedTier =
    DELIVERY_TIERS.find((t) => t.id === deliverySpeed) || DELIVERY_TIERS[0];
  const shippingUsd =
    subtotalUsd === 0
      ? 0
      : deliverySpeed === 'standard' && subtotalUsd >= 50
        ? 0
        : selectedTier.feeUsd;
  const totalUsd = Math.max(0, subtotalUsd - discountUsd + shippingUsd);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'TDF15' || code === 'EID15') {
      setAppliedPromo({ code, rate: 0.15 });
      setPromoError('');
    } else if (code === 'WELCOME10') {
      setAppliedPromo({ code, rate: 0.1 });
      setPromoError('');
    } else {
      setAppliedPromo(null);
      setPromoError('Try TDF15 or WELCOME10');
    }
  };

  const handleCopyWallet = async () => {
    try {
      await navigator.clipboard.writeText(MERCHANT_WALLET_NUMBER);
      setCopiedWallet(true);
      setTimeout(() => setCopiedWallet(false), 1500);
    } catch {
      setCopiedWallet(false);
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.signedIn) {
      setStep('cart');
      onRequireAuth();
      return;
    }
    const num = `TDF-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder: OrderRecord = {
      id: num,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      items: items.map((i) => ({
        title: i.product.title,
        quantity: i.quantity,
        priceUsd: i.product.priceUsd,
        variant: i.variant,
      })),
      totalUsd,
      discountUsd,
      deliverySpeed,
      promoCode: appliedPromo?.code,
      paymentMethod,
      status: 'Confirmed',
      shippingAddress: address || 'Verified Worldwide Delivery',
      coordinates: coordinates || undefined,
      notes: notes.trim() || undefined,
    };
    onOrderPlaced(newOrder);
    onClearCart();
    setStep('cart');
    onClose();
  };

  const resetAndClose = () => {
    setStep('cart');
    onClose();
  };

  const activeRate = getCurrencyRate(currency, exchangeRates);
  const whatsappSummary = encodeURIComponent(
    `Hello TDF24.SHOP! I want to order: ${items
      .map((i) => `${i.quantity}x ${i.product.title}`)
      .join(', ')} (Total: ${formatPrice(totalUsd, currency, exchangeRates)}).`
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-[2px]">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 text-[#162235] dark:text-slate-100 h-full shadow-2xl flex flex-col border-l border-transparent dark:border-slate-800">
        <div className="px-5 py-4 bg-[#09172b] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#27a9ff]" />
            <h3 className="font-bold text-[16px]">
              {step === 'cart'
                ? `Your Cart (${items.reduce((a, b) => a + b.quantity, 0)})`
                : 'Checkout Details'}
            </h3>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close cart"
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {step === 'checkout' ? (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[13px] focus:outline-none focus:border-[#0d72eb]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phone Number
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[13px] focus:outline-none focus:border-[#0d72eb]"
                  />
                </div>
              </div>

              <ShippingAddressMap
                address={address}
                onAddressChange={setAddress}
                coordinates={coordinates}
                onCoordinatesChange={setCoordinates}
                required
                rows={2}
                label="Shipping Address & Device Location"
                placeholder="Write house, road, area, city, country"
                compact
              />

              {/* Delivery Speed */}
              <div>
                <label className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#0d72eb]" />
                  <span>Delivery Speed</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {DELIVERY_TIERS.map((tier) => {
                    const active = deliverySpeed === tier.id;
                    const feeLabel =
                      tier.id === 'standard' && subtotalUsd >= 50
                        ? 'FREE'
                        : formatPrice(tier.feeUsd, currency, exchangeRates);
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setDeliverySpeed(tier.id)}
                        className={`p-2 rounded-lg border text-left cursor-pointer transition-colors ${
                          active
                            ? 'border-[#0d72eb] bg-[#f1f7ff] dark:bg-blue-950/60'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                      >
                        <div className="text-[11.5px] font-bold text-[#162235] dark:text-slate-100 truncate">
                          {tier.label}
                        </div>
                        <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                          {tier.eta} &middot; {feeLabel}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Promo Code */}
              <div>
                <label className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#0d72eb]" />
                  <span>Promo Code</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter TDF15 or WELCOME10"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[12.5px] uppercase focus:outline-none focus:border-[#0d72eb]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-[#0d72eb] hover:bg-slate-800 text-white text-[12px] font-semibold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {appliedPromo && (
                  <p className="text-[11.5px] text-emerald-600 font-semibold mt-1">
                    {appliedPromo.code} applied ({Math.round(appliedPromo.rate * 100)}% OFF)
                  </p>
                )}
                {promoError && (
                  <p className="text-[11.5px] text-amber-600 mt-1">{promoError}</p>
                )}
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {PAYMENT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`py-2 px-2.5 rounded-lg border text-[12.5px] font-bold cursor-pointer transition-all ${
                        paymentMethod === opt.id
                          ? 'border-[#0d72eb] bg-[#f1f7ff] dark:bg-slate-800 ring-1 ring-[#0d72eb]'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 hover:bg-slate-50'
                      }`}
                      style={{ color: opt.id === 'cod' ? undefined : opt.accent }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {(paymentMethod === 'bkash' || paymentMethod === 'nagad') && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 font-medium">
                        {paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} Send Money Number
                      </p>
                      <p className="text-[15px] font-extrabold font-mono text-[#e2136e] dark:text-pink-400 tabular-nums">
                        {MERCHANT_WALLET_NUMBER}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyWallet}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedWallet ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Sender Number / TrxID
                    </label>
                    <input
                      required
                      type="text"
                      value={walletRef}
                      onChange={(e) => setWalletRef(e.target.value)}
                      placeholder="e.g. 01XXXXXXXXX / TrxID"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[13px] focus:outline-none focus:border-[#0d72eb]"
                    />
                  </div>
                </div>
              )}

              {(paymentMethod === 'visa' || paymentMethod === 'mastercard') && (
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Card Number (Encrypted)
                  </label>
                  <input
                    required
                    type="text"
                    value={walletRef}
                    onChange={(e) => setWalletRef(e.target.value)}
                    placeholder="4532 •••• •••• 8842"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[13px] focus:outline-none focus:border-[#0d72eb]"
                  />
                </div>
              )}

              <div>
                <label className="block text-[12px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Order Note (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Delivery instructions or gift note"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[12.5px] focus:outline-none focus:border-[#0d72eb]"
                />
              </div>
            </form>
          ) : items.length === 0 ? (
            <div className="py-16 text-center text-slate-500 dark:text-slate-400">
              <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
              <p className="text-[14.5px] font-semibold text-[#162235] dark:text-slate-200">
                Your cart is empty
              </p>
              <p className="text-[13px] mt-1">Add products from the storefront to get started.</p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {items.map(({ product, quantity, variant }) => (
                <div
                  key={`${product.id}-${variant || 'std'}`}
                  className="flex items-center gap-3.5 p-3 rounded-xl border border-[#e5eaf1] dark:border-slate-800 bg-[#f8fafc] dark:bg-slate-800/60"
                >
                  <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700 flex items-center justify-center shrink-0 overflow-hidden p-1">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <ProductSvgArtwork type={product.svgType || 'lamp'} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[13.5px] font-bold text-[#162235] dark:text-slate-100 truncate">
                      {product.title}
                    </h4>
                    {variant && (
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400">{variant}</p>
                    )}
                    <motion.p
                      key={`${product.id}-${currency}-${quantity}-${activeRate}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="text-[13px] font-bold text-[#0d72eb] dark:text-[#60a5fa] tabular-nums mt-0.5"
                    >
                      {formatPrice(product.priceUsd * quantity, currency, exchangeRates)}
                    </motion.p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1)}
                        aria-label="Decrease quantity"
                        className="w-6 h-6 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-[12.5px] font-semibold tabular-nums px-1">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, 1)}
                        aria-label="Increase quantity"
                        className="w-6 h-6 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(product.id)}
                    aria-label="Remove item"
                    className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-[#e5eaf1] dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            {onCurrencyChange && (
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1 flex-wrap">
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
                    const cfg = CURRENCIES[code];
                    const active = currency === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => onCurrencyChange(code)}
                        className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#09172b] dark:bg-[#0d72eb] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {cfg.flag} {cfg.code}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                  <span title={ratesUpdatedAt ? `Updated: ${ratesUpdatedAt}` : undefined}>
                    {formatExchangeRateNote(currency, exchangeRates)}
                  </span>
                  {onRefreshRates && (
                    <button
                      type="button"
                      onClick={onRefreshRates}
                      aria-label="Refresh exchange rates"
                      title="Refresh real-time rates"
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-[#0d72eb] cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3 h-3 ${ratesRefreshing ? 'animate-spin text-[#0d72eb]' : ''}`}
                      />
                    </button>
                  )}
                </div>
              </div>
            )}

            <motion.div
              key={`${currency}-${deliverySpeed}-${appliedPromo?.code || 'none'}-${activeRate}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.22 }}
              className="space-y-1.5 text-[13px] tabular-nums"
            >
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Subtotal</span>
                <span>{formatPrice(subtotalUsd, currency, exchangeRates)}</span>
              </div>
              {discountUsd > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Promo ({appliedPromo?.code})</span>
                  <span>-{formatPrice(discountUsd, currency, exchangeRates)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Shipping ({selectedTier.label})</span>
                <span className={shippingUsd === 0 ? 'text-emerald-600 font-semibold' : ''}>
                  {shippingUsd === 0 ? 'FREE' : formatPrice(shippingUsd, currency, exchangeRates)}
                </span>
              </div>
              <div className="flex justify-between text-[15px] font-extrabold text-[#162235] dark:text-slate-100 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span>Total</span>
                <span className="text-[#0d72eb] dark:text-[#60a5fa]">
                  {formatPrice(totalUsd, currency, exchangeRates)}
                </span>
              </div>
            </motion.div>

            {step === 'cart' ? (
              profile.signedIn ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="flex-1 bg-[#0d72eb] hover:bg-[#095bc2] text-white py-3 rounded-lg text-[14px] font-semibold transition-colors cursor-pointer"
                  >
                    Proceed to Checkout
                  </button>
                  <a
                    href={`${SOCIAL_CHANNELS.whatsappUrl}?text=${whatsappSummary}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    title="WhatsApp"
                    className="w-11 h-11 rounded-lg bg-[#10b981] hover:bg-emerald-600 text-white inline-flex items-center justify-center shrink-0 transition-colors"
                  >
                    <MessageCircle className="w-5 h-5" />
                  </a>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 flex items-start gap-2.5">
                    <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div className="text-[12px] leading-snug text-amber-900 dark:text-amber-200">
                      <p className="font-bold">Account Required to Order</p>
                      <p className="opacity-90 mt-0.5">
                        অর্ডার করতে প্রথমে আপনার একাউন্ট সাইন ইন বা একটিভ করুন।
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onRequireAuth}
                    className="w-full bg-[#0d72eb] hover:bg-[#095bc2] text-white py-3 rounded-lg text-[13.5px] font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Sign In / Activate Account to Order</span>
                  </button>
                </div>
              )
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 text-[13.5px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 bg-[#10b981] hover:bg-emerald-600 text-white py-3 rounded-lg text-[14px] font-semibold transition-colors cursor-pointer"
                >
                  Place Order
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
