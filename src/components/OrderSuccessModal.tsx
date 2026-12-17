import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Home,
  MapPin,
  MessageCircle,
  PackageCheck,
  Truck,
  X,
} from 'lucide-react';
import {
  CurrencyCode,
  DeliverySpeed,
  ExchangeRatesMap,
  OrderRecord,
  PaymentMethod,
  SOCIAL_CHANNELS,
  formatPrice,
} from '../data/storeData';

interface OrderSuccessModalProps {
  order: OrderRecord | null;
  customerName: string;
  currency: CurrencyCode;
  exchangeRates?: ExchangeRatesMap;
  onClose: () => void;
  onViewOrderHistory: () => void;
}

const PAYMENT_NAMES: Record<PaymentMethod, string> = {
  visa: 'VISA Card',
  mastercard: 'Mastercard',
  bkash: 'bKash Wallet',
  nagad: 'Nagad Wallet',
  cod: 'Cash on Delivery',
};

const DELIVERY_META: Record<
  DeliverySpeed,
  { label: string; dispatchWindow: string; etaDaysMin: number; etaDaysMax: number }
> = {
  standard: {
    label: 'Standard Express',
    dispatchWindow: 'Within 24 hours',
    etaDaysMin: 3,
    etaDaysMax: 5,
  },
  sameday: {
    label: 'Same-Day Local',
    dispatchWindow: 'Today (Priority Hub)',
    etaDaysMin: 0,
    etaDaysMax: 0,
  },
  priority: {
    label: 'Priority Air',
    dispatchWindow: 'Within 12 hours',
    etaDaysMin: 1,
    etaDaysMax: 2,
  },
};

const CONFETTI_BURST = [
  { x: -78, y: -52, rotate: -35, color: '#0d72eb', size: 7, delay: 0.04 },
  { x: -56, y: -74, rotate: 28, color: '#10b981', size: 6, delay: 0.08 },
  { x: -24, y: -82, rotate: -18, color: '#f59e0b', size: 8, delay: 0.05 },
  { x: 26, y: -84, rotate: 42, color: '#27a9ff', size: 7, delay: 0.07 },
  { x: 58, y: -70, rotate: -40, color: '#10b981', size: 6, delay: 0.06 },
  { x: 82, y: -48, rotate: 32, color: '#0d72eb', size: 7, delay: 0.09 },
  { x: -86, y: 8, rotate: 22, color: '#f59e0b', size: 6, delay: 0.1 },
  { x: 88, y: 12, rotate: -26, color: '#27a9ff', size: 6, delay: 0.08 },
  { x: -64, y: 52, rotate: 48, color: '#10b981', size: 6, delay: 0.11 },
  { x: 66, y: 48, rotate: -44, color: '#0d72eb', size: 7, delay: 0.1 },
];

function formatEstimatedArrival(speed: DeliverySpeed): string {
  const meta = DELIVERY_META[speed];
  if (meta.etaDaysMax === 0) {
    return 'Today by 9:00 PM';
  }
  const now = new Date();
  const minDate = new Date(now);
  minDate.setDate(now.getDate() + meta.etaDaysMin);
  const maxDate = new Date(now);
  maxDate.setDate(now.getDate() + meta.etaDaysMax);
  const fmt = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${fmt(minDate)} – ${fmt(maxDate)}`;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  order,
  customerName,
  currency,
  exchangeRates,
  onClose,
  onViewOrderHistory,
}) => {
  const [copiedId, setCopiedId] = useState(false);

  const trackingData = useMemo(() => {
    if (!order) return null;
    const speed: DeliverySpeed = order.deliverySpeed || 'standard';
    const delivery = DELIVERY_META[speed];
    const etaText = formatEstimatedArrival(speed);
    const totalQty = order.items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotalUsd = order.items.reduce(
      (sum, i) => sum + i.priceUsd * i.quantity,
      0
    );
    const discountUsd = order.discountUsd ?? 0;
    const shippingUsd = Math.max(0, order.totalUsd - (subtotalUsd - discountUsd));
    const placedTime = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });

    const steps = [
      {
        id: 'confirmed',
        title: 'Order Placed & Verified',
        detail: `${PAYMENT_NAMES[order.paymentMethod]} confirmed for ${totalQty} ${totalQty === 1 ? 'item' : 'items'}.`,
        timeLabel: `${order.date}, ${placedTime}`,
        state: 'done' as const,
        Icon: CheckCircle2,
      },
      {
        id: 'packing',
        title: 'Packing & Quality Check',
        detail: 'Fulfillment team is inspecting and sealing your package.',
        timeLabel: 'In progress',
        state: 'current' as const,
        Icon: PackageCheck,
      },
      {
        id: 'dispatch',
        title: 'Out for Courier Dispatch',
        detail: `${delivery.label} handoff to carrier network.`,
        timeLabel: delivery.dispatchWindow,
        state: 'upcoming' as const,
        Icon: Truck,
      },
      {
        id: 'delivered',
        title: 'Estimated Delivery',
        detail: order.shippingAddress,
        timeLabel: etaText,
        state: 'upcoming' as const,
        Icon: Home,
      },
    ];

    return {
      delivery,
      etaText,
      totalQty,
      subtotalUsd,
      discountUsd,
      shippingUsd,
      steps,
    };
  }, [order]);

  if (!order || !trackingData) return null;

  const handleCopyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(order.id);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1600);
    } catch {
      setCopiedId(false);
    }
  };

  const whatsappTrackUrl = `${SOCIAL_CHANNELS.whatsappUrl}?text=${encodeURIComponent(
    `Hello TDF24.SHOP! Please share live courier updates for Order #${order.id} (Total: ${formatPrice(
      order.totalUsd,
      currency,
      exchangeRates
    )}).`
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-success-heading"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-[3px] overflow-y-auto"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 text-[#162235] dark:text-slate-100 rounded-2xl border border-[#e5eaf1] dark:border-slate-800 shadow-2xl overflow-hidden my-auto"
      >
        {/* Top Celebratory Header */}
        <div className="relative bg-[#09172b] dark:bg-[#050d1a] text-white px-6 pt-8 pb-6 text-center border-b border-white/10 overflow-hidden">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order confirmation"
            className="absolute top-4 right-4 w-9 h-9 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Celebratory Checkmark + Particle Burst */}
          <div className="relative w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            {CONFETTI_BURST.map((piece, idx) => (
              <motion.span
                key={idx}
                aria-hidden="true"
                initial={{ opacity: 0, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  x: piece.x,
                  y: piece.y,
                  scale: [0.4, 1.15, 0.9, 0.6],
                  rotate: piece.rotate,
                }}
                transition={{
                  duration: 1.05,
                  delay: piece.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  width: piece.size,
                  height: piece.size,
                  backgroundColor: piece.color,
                }}
                className="absolute rounded-[2px] pointer-events-none"
              />
            ))}

            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400 relative z-10"
            >
              <CheckCircle2 className="w-9 h-9" />
            </motion.div>
          </div>

          <h2
            id="order-success-heading"
            className="text-[22px] sm:text-[24px] font-extrabold tracking-tight text-white text-balance"
          >
            Order Confirmed
          </h2>
          <p className="text-[13.5px] text-slate-300 mt-1 max-w-md mx-auto">
            Thank you{customerName ? `, ${customerName}` : ''}. Your order has been received and assigned for express fulfillment.
          </p>

          {/* Unboxed Order Metadata Bar + Copy Tracking Code */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[12.5px] text-slate-300 tabular-nums">
            <span className="font-mono font-bold text-white">#{order.id}</span>
            <button
              type="button"
              onClick={() => void handleCopyOrderId()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white text-[11.5px] font-semibold cursor-pointer transition-colors"
            >
              {copiedId ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy ID</span>
                </>
              )}
            </button>
            <span aria-hidden="true" className="text-slate-500">&middot;</span>
            <span>{trackingData.delivery.label}</span>
            <span aria-hidden="true" className="text-slate-500">&middot;</span>
            <span className="text-emerald-300 font-semibold">
              Est. Arrival: {trackingData.etaText}
            </span>
          </div>
        </div>

        {/* Body: Tracking Timeline + Order Receipt */}
        <div className="p-5 sm:p-6 space-y-6 max-h-[68vh] overflow-y-auto">
          {/* Tracking Timeline */}
          <section aria-label="Order tracking timeline">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-[14px] font-extrabold text-[#162235] dark:text-white">
                Shipment Tracking Timeline
              </h3>
              <span className="text-[12px] text-slate-500 dark:text-slate-400 tabular-nums">
                {trackingData.totalQty} {trackingData.totalQty === 1 ? 'item' : 'items'} &middot;{' '}
                {PAYMENT_NAMES[order.paymentMethod]}
              </span>
            </div>

            <ol className="space-y-0">
              {trackingData.steps.map((step, index) => {
                const isLast = index === trackingData.steps.length - 1;
                const IconComp = step.Icon;
                const iconWrapClass =
                  step.state === 'done'
                    ? 'bg-emerald-500 text-white border-emerald-500'
                    : step.state === 'current'
                      ? 'bg-[#0d72eb] text-white border-[#0d72eb]'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700';

                const connectorClass =
                  step.state === 'done'
                    ? 'bg-emerald-500/60'
                    : 'bg-slate-200 dark:bg-slate-800';

                return (
                  <motion.li
                    key={step.id}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.22,
                      delay: 0.08 + index * 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="relative flex gap-3.5"
                  >
                    <div className="flex flex-col items-center shrink-0">
                      <div
                        className={`w-8 h-8 rounded-full border flex items-center justify-center relative z-10 ${iconWrapClass}`}
                      >
                        <IconComp className="w-4 h-4" />
                      </div>
                      {!isLast && (
                        <div className={`w-[2px] flex-1 min-h-[26px] my-1 ${connectorClass}`} />
                      )}
                    </div>

                    <div className={`flex-1 min-w-0 ${isLast ? 'pb-0' : 'pb-4'}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                        <p
                          className={`text-[13.5px] font-bold ${
                            step.state === 'upcoming'
                              ? 'text-slate-500 dark:text-slate-400'
                              : 'text-[#162235] dark:text-white'
                          }`}
                        >
                          {step.title}
                        </p>
                        <span
                          className={`text-[11.5px] font-semibold tabular-nums ${
                            step.state === 'done'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : step.state === 'current'
                                ? 'text-[#0d72eb] dark:text-[#60a5fa]'
                                : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {step.timeLabel}
                        </span>
                      </div>
                      <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          </section>

          <hr className="border-slate-200 dark:border-slate-800" />

          {/* Delivery Destination & Receipt Breakdown */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2.5">
              <h4 className="text-[13px] font-bold text-[#162235] dark:text-white flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#0d72eb]" />
                <span>Delivery Destination</span>
              </h4>
              <p className="text-[12.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {order.shippingAddress}
              </p>
              {order.notes && (
                <p className="text-[12px] text-slate-500 dark:text-slate-400">
                  Note: {order.notes}
                </p>
              )}
              <div className="text-[12px] text-slate-500 dark:text-slate-400 tabular-nums pt-1">
                Payment: <strong className="text-[#162235] dark:text-slate-200">{PAYMENT_NAMES[order.paymentMethod]}</strong>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-[13px] font-bold text-[#162235] dark:text-white">
                Order Summary
              </h4>
              <ul className="space-y-1.5 text-[12.5px] max-h-28 overflow-y-auto pr-1">
                {order.items.map((item, idx) => (
                  <li
                    key={`${item.title}-${idx}`}
                    className="flex items-baseline justify-between gap-2 text-slate-600 dark:text-slate-300"
                  >
                    <span className="truncate">
                      {item.quantity}x {item.title}
                      {item.variant ? ` (${item.variant})` : ''}
                    </span>
                    <span className="font-semibold text-[#162235] dark:text-white tabular-nums shrink-0">
                      {formatPrice(item.priceUsd * item.quantity, currency, exchangeRates)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1 text-[12px] tabular-nums">
                {trackingData.discountUsd > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>Promo{order.promoCode ? ` (${order.promoCode})` : ''}</span>
                    <span>-{formatPrice(trackingData.discountUsd, currency, exchangeRates)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Shipping ({trackingData.delivery.label})</span>
                  <span>
                    {trackingData.shippingUsd <= 0.01
                      ? 'FREE'
                      : formatPrice(trackingData.shippingUsd, currency, exchangeRates)}
                  </span>
                </div>
                <div className="flex justify-between text-[14.5px] font-extrabold text-[#162235] dark:text-white pt-1">
                  <span>Total Paid</span>
                  <span className="text-[#0d72eb] dark:text-[#60a5fa]">
                    {formatPrice(order.totalUsd, currency, exchangeRates)}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Action Footer */}
        <div className="px-5 sm:px-6 py-4 bg-[#f8fafc] dark:bg-slate-800/60 border-t border-[#e5eaf1] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
          <a
            href={whatsappTrackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[12.5px] font-semibold text-[#162235] dark:text-slate-200 whitespace-nowrap shrink-0 transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-emerald-500" />
            <span>WhatsApp Updates</span>
          </a>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onViewOrderHistory}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[12.5px] font-semibold text-[#162235] dark:text-white cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <ClipboardList className="w-4 h-4 text-[#0d72eb]" />
              <span>View Order History</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-lg bg-[#0d72eb] hover:bg-[#095bc2] text-white text-[13px] font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
