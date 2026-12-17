import React, { memo, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  Star,
  Check,
  ArrowUpDown,
  Zap,
  Eye,
  Sparkles,
} from 'lucide-react';
import {
  CATEGORIES,
  CategorySlug,
  CurrencyCode,
  ExchangeRatesMap,
  LanguageCode,
  Product,
  SortOrder,
  formatPrice,
  getCurrencyRate,
} from '../data/storeData';
import { ProductSvgArtwork } from './CategoryIcon';

const ITEMS_PER_PAGE = 15;

interface ProductGridProps {
  products: Product[];
  selectedCategory: CategorySlug;
  onSelectCategory: (cat: CategorySlug) => void;
  sortOrder: SortOrder;
  onSortOrderChange: (order: SortOrder) => void;
  currency: CurrencyCode;
  exchangeRates?: ExchangeRatesMap;
  language: LanguageCode;
  onAddToCart: (product: Product, variant?: string) => void;
  onOrderNow: (product: Product, variant?: string) => void;
  onOpenProduct: (product: Product) => void;
  searchQuery: string;
  onClearFilters: () => void;
}

const FILTER_TABS: { slug: CategorySlug; label: string; labelBn: string }[] = [
  { slug: 'all', label: 'All', labelBn: 'সব' },
  { slug: 'electronics', label: 'Electronics', labelBn: 'ইলেকট্রনিক্স' },
  { slug: 'fashion', label: 'Fashion', labelBn: 'ফ্যাশন' },
  { slug: 'home', label: 'Home & Living', labelBn: 'হোম ও লিভিং' },
  { slug: 'beauty', label: 'Beauty', labelBn: 'বিউটি' },
  { slug: 'sports', label: 'Sports', labelBn: 'স্পোর্টস' },
];

interface ProductCardProps {
  product: Product;
  currency: CurrencyCode;
  exchangeRates?: ExchangeRatesMap;
  language: LanguageCode;
  isAdded: boolean;
  hasImgError: boolean;
  onImgError: (id: string) => void;
  onAddToCart: (product: Product, variant?: string) => void;
  onOrderNow: (product: Product, variant?: string) => void;
  onOpenProduct: (product: Product) => void;
}

const ProductCard = memo<ProductCardProps>(
  ({
    product,
    currency,
    exchangeRates,
    language,
    isAdded,
    hasImgError,
    onImgError,
    onAddToCart,
    onOrderNow,
    onOpenProduct,
  }) => {
    const activeRate = getCurrencyRate(currency, exchangeRates);
    const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
      product.variants?.[0]
    );

    const categoryMeta = CATEGORIES.find((c) => c.slug === product.category);
    const categoryLabel = language === 'bn' ? categoryMeta?.nameBn : categoryMeta?.shortName;

    return (
      <article className="group bg-white dark:bg-slate-900 rounded-[14px] p-3.5 border border-[#e5eaf1] dark:border-slate-800 shadow-[0_2px_8px_rgba(15,23,42,0.04)] hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(15,23,42,0.12)] transition-all duration-200 relative flex flex-col">
        <span className="absolute top-3 left-3 bg-[#ef4444] text-white text-[11px] font-bold px-2 py-0.5 rounded-[6px] z-10 tabular-nums">
          -{product.discountPercent}%
        </span>

        <div className="absolute top-3 right-3 flex items-center gap-1 z-10">
          <button
            type="button"
            onClick={() => onOpenProduct(product)}
            aria-label={`Quick view ${product.title}`}
            className="w-7 h-7 rounded-full flex items-center justify-center border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 text-slate-500 dark:text-slate-300 hover:text-[#0d72eb] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          className="h-[158px] w-full flex items-center justify-center mb-3 bg-[#f8fafc] dark:bg-slate-800/70 rounded-[10px] overflow-hidden p-2.5 cursor-pointer"
        >
          {product.image && !hasImgError ? (
            <img
              src={product.image}
              alt={product.title}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => onImgError(product.id)}
              className="max-h-full max-w-full object-contain rounded-md transition-transform duration-200 group-hover:scale-105"
            />
          ) : (
            <div className="transition-transform duration-200 group-hover:scale-105">
              <ProductSvgArtwork type={product.svgType || 'lamp'} />
            </div>
          )}
        </button>

        <div className="text-[11px] font-medium text-slate-400 dark:text-slate-400 mb-0.5 truncate">
          {categoryLabel} &middot; {product.stock} in stock
        </div>

        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          className="text-left text-[14px] font-bold text-[#162235] dark:text-slate-100 hover:text-[#0d72eb] dark:hover:text-[#60a5fa] mb-1 truncate cursor-pointer"
        >
          {product.title}
        </button>

        <div className="flex items-center gap-1 text-[11.5px] text-slate-500 dark:text-slate-400 mb-2 tabular-nums">
          <Star className="w-3.5 h-3.5 text-[#f59e0b] fill-[#f59e0b]" />
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {product.rating.toFixed(1)}
          </span>
          <span>({product.reviews})</span>
        </div>

        {product.variants && product.variants.length > 0 && (
          <div className="mb-2.5">
            <select
              value={selectedVariant}
              onChange={(e) => setSelectedVariant(e.target.value)}
              aria-label={`Select option for ${product.title}`}
              className="w-full text-[11.5px] font-medium text-slate-600 dark:text-slate-200 bg-[#f8fafc] dark:bg-slate-800 border border-[#e5eaf1] dark:border-slate-700 rounded-md px-2 py-1 focus:outline-none focus:border-[#0d72eb] cursor-pointer truncate"
            >
              {product.variants.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        )}

        <motion.div
          key={`${product.id}-${currency}-${activeRate}`}
          initial={{ opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-baseline gap-1.5 mb-3 tabular-nums"
        >
          <span className="text-[16px] font-extrabold text-[#0d72eb] dark:text-[#60a5fa]">
            {formatPrice(product.priceUsd, currency, exchangeRates)}
          </span>
          <span className="text-[12px] text-slate-400 line-through">
            {formatPrice(product.oldPriceUsd, currency, exchangeRates)}
          </span>
        </motion.div>

        {/* Cart and Order Same Line */}
        <div className="mt-auto grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onAddToCart(product, selectedVariant)}
            className={`py-2 px-1.5 rounded-lg text-[11.5px] font-semibold text-white transition-colors flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
              isAdded ? 'bg-[#10b981]' : 'bg-[#0d72eb] hover:bg-[#095bc2]'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-3 h-3 shrink-0" />
                <span>{language === 'bn' ? 'যোগ' : 'Added'}</span>
              </>
            ) : (
              <span>{language === 'bn' ? 'কার্ট' : 'Add Cart'}</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOrderNow(product, selectedVariant)}
            className="py-2 px-1.5 rounded-lg text-[11.5px] font-semibold text-[#0d72eb] dark:text-[#60a5fa] bg-[#eef6ff] dark:bg-blue-950/60 hover:bg-[#dbeafe] dark:hover:bg-blue-900/60 transition-colors flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <Zap className="w-3 h-3 shrink-0" />
            <span>{language === 'bn' ? 'অর্ডার' : 'Order'}</span>
          </button>
        </div>
      </article>
    );
  }
);

ProductCard.displayName = 'ProductCard';

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  selectedCategory,
  onSelectCategory,
  sortOrder,
  onSortOrderChange,
  currency,
  exchangeRates,
  language,
  onAddToCart,
  onOrderNow,
  onOpenProduct,
  searchQuery,
  onClearFilters,
}) => {
  const [recentlyAdded, setRecentlyAdded] = useState<Record<string, boolean>>({});
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
    setShowAll(false);
  }, [selectedCategory, searchQuery, sortOrder, products.length]);

  const totalPages = Math.max(1, Math.ceil(products.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleProducts = showAll
    ? products
    : products.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const rangeStart = products.length === 0 ? 0 : showAll ? 1 : (safePage - 1) * ITEMS_PER_PAGE + 1;
  const rangeEnd = showAll ? products.length : Math.min(safePage * ITEMS_PER_PAGE, products.length);
  const progressPercent = products.length > 0 ? Math.round((rangeEnd / products.length) * 100) : 0;

  const goToPage = (page: number) => {
    const next = Math.min(totalPages, Math.max(1, page));
    setShowAll(false);
    setCurrentPage(next);
    const el = document.getElementById('shop-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAdd = (product: Product, variant?: string) => {
    onAddToCart(product, variant);
    setRecentlyAdded((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setRecentlyAdded((prev) => ({ ...prev, [product.id]: false }));
    }, 1100);
  };

  const handleImgError = (id: string) => {
    setImgErrors((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section className="pb-12" id="shop-section">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-[18px] flex-wrap gap-3">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-[19px] font-extrabold text-[#162235] dark:text-slate-100">
              {language === 'bn' ? 'ফিচার্ড প্রোডাক্টস' : 'Featured Products'}
            </h2>
            <span className="text-[12.5px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
              ({products.length})
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {FILTER_TABS.map((tab) => {
              const active = selectedCategory === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  onClick={() => onSelectCategory(tab.slug)}
                  className={`px-[15px] py-1.5 rounded-full text-[12.5px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0d72eb] text-white border-[#0d72eb]'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-[#e5eaf1] dark:border-slate-700 hover:bg-[#0d72eb] hover:text-white hover:border-[#0d72eb]'
                  }`}
                >
                  {language === 'bn' ? tab.labelBn : tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-[#e5eaf1] dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-[12.5px] text-slate-700 dark:text-slate-200">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#0d72eb]" />
              <select
                value={sortOrder}
                onChange={(e) => onSortOrderChange(e.target.value as SortOrder)}
                aria-label="Sort products"
                className="bg-transparent font-semibold text-[12.5px] focus:outline-none cursor-pointer"
              >
                <option value="featured" className="text-[#162235]">Order: Featured</option>
                <option value="price-asc" className="text-[#162235]">Price: Low to High</option>
                <option value="price-desc" className="text-[#162235]">Price: High to Low</option>
                <option value="rating" className="text-[#162235]">Top Rated</option>
                <option value="discount" className="text-[#162235]">Biggest Discount</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                onClearFilters();
                setShowAll(false);
                setCurrentPage(1);
              }}
              className="text-[13px] font-semibold text-[#0d72eb] dark:text-[#60a5fa] hover:underline flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>{language === 'bn' ? 'সব রিসেট' : 'Reset'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-[14px] border border-[#e5eaf1] dark:border-slate-800 p-10 text-center">
            <p className="text-[15px] font-semibold text-[#162235] dark:text-slate-100 mb-2">
              No products matched{searchQuery ? ` "${searchQuery}"` : ''} in this category.
            </p>
            <button
              type="button"
              onClick={onClearFilters}
              className="mt-2 bg-[#0d72eb] text-white px-5 py-2 rounded-lg text-[13px] font-semibold hover:bg-[#095bc2] cursor-pointer"
            >
              Show All Featured Products
            </button>
          </div>
        ) : (
          <>
            <motion.div
              key={`${safePage}-${showAll ? 'all' : 'paged'}-${selectedCategory}-${sortOrder}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4"
            >
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currency={currency}
                  exchangeRates={exchangeRates}
                  language={language}
                  isAdded={!!recentlyAdded[product.id]}
                  hasImgError={!!imgErrors[product.id]}
                  onImgError={handleImgError}
                  onAddToCart={handleAdd}
                  onOrderNow={onOrderNow}
                  onOpenProduct={onOpenProduct}
                />
              ))}
            </motion.div>

            {/* Advanced Modern Next Pagination Bar after 15 Products */}
            {products.length > ITEMS_PER_PAGE && (
              <div className="mt-7 rounded-2xl border border-[#dce4ef] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_6px_24px_rgba(9,23,43,0.06)] overflow-hidden">
                <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
                  <motion.div
                    className="h-full bg-gradient-to-r from-[#0d72eb] via-[#27a9ff] to-[#10b981]"
                    initial={false}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>

                <div className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-center sm:text-left">
                    <div className="w-9 h-9 rounded-xl bg-[#eef6ff] dark:bg-sky-950/60 text-[#0d72eb] dark:text-[#60a5fa] flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[13.5px] font-extrabold text-[#162235] dark:text-slate-100 tabular-nums">
                        {language === 'bn'
                          ? `দেখানো হচ্ছে ${rangeStart}–${rangeEnd} (মোট ${products.length}টি প্রোডাক্ট)`
                          : `Showing ${rangeStart}–${rangeEnd} of ${products.length} Featured Products`}
                      </p>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {showAll
                          ? language === 'bn'
                            ? 'সব প্রোডাক্ট একসাথে দেখানো হচ্ছে'
                            : 'Viewing full 20-item catalog'
                          : language === 'bn'
                            ? `পেজ ${safePage} / ${totalPages} · প্রতি পেজে ${ITEMS_PER_PAGE}টি প্রোডাক্ট`
                            : `Page ${safePage} of ${totalPages} · ${ITEMS_PER_PAGE} items per page`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => goToPage(safePage - 1)}
                      disabled={showAll || safePage <= 1}
                      className="px-3.5 py-2 rounded-xl border border-[#dce4ef] dark:border-slate-700 bg-[#f8fafc] dark:bg-slate-800 text-[12.5px] font-bold text-[#162235] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>{language === 'bn' ? 'আগের পেজ' : 'Prev'}</span>
                    </button>

                    <div className="flex items-center gap-1 bg-[#f1f5f9] dark:bg-slate-800 p-1 rounded-xl">
                      {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
                        const isActive = !showAll && safePage === pageNum;
                        const pStart = (pageNum - 1) * ITEMS_PER_PAGE + 1;
                        const pEnd = Math.min(pageNum * ITEMS_PER_PAGE, products.length);
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => goToPage(pageNum)}
                            aria-label={`Page ${pageNum}`}
                            className={`px-3 py-1.5 rounded-lg text-[12px] font-extrabold tabular-nums transition-all cursor-pointer ${
                              isActive
                                ? 'bg-[#09172b] dark:bg-[#0d72eb] text-white shadow-sm'
                                : 'text-slate-600 dark:text-slate-300 hover:text-[#162235] dark:hover:text-white'
                            }`}
                          >
                            {pageNum} <span className="hidden md:inline font-semibold opacity-75">({pStart}–{pEnd})</span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => goToPage(safePage + 1)}
                      disabled={showAll || safePage >= totalPages}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0d72eb] to-[#27a9ff] hover:from-[#095bc2] hover:to-[#0d72eb] text-white text-[13px] font-extrabold shadow-sm disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <span>
                        {language === 'bn'
                          ? `পরবর্তী (${Math.min(ITEMS_PER_PAGE + 1, products.length)}–${products.length})`
                          : 'Next'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowAll((prev) => !prev)}
                      className="px-3 py-2 rounded-xl border border-[#dce4ef] dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#0d72eb] text-[12px] font-bold text-[#0d72eb] dark:text-[#60a5fa] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>
                        {showAll
                          ? language === 'bn'
                            ? '১৫টি করে দেখুন'
                            : '15 / Page'
                          : language === 'bn'
                            ? `সব ${products.length}টি দেখুন`
                            : `View All ${products.length}`}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
