import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import {
  CategorySlug,
  CurrencyCode,
  DEFAULT_EXCHANGE_RATES,
  ExchangeRatesMap,
  LanguageCode,
  OFFICIAL_ADMIN_EMAIL,
  OrderRecord,
  PRODUCTS,
  Product,
  ProfilePost,
  SOCIAL_CHANNELS,
  SortOrder,
  UserProfile,
  setLiveExchangeRates,
} from './data/storeData';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CategoryStrip } from './components/CategoryStrip';
import { ProductGrid } from './components/ProductGrid';
import { Footer } from './components/Footer';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { ProfileModal, AuthSessionUser } from './components/ProfileModal';
import {
  InfoModal,
  ProductQuickViewModal,
} from './components/Modals';
import { OrderSuccessModal } from './components/OrderSuccessModal';

const STORAGE_CART_KEY = 'tdf24_cart_v1';
const STORAGE_PROFILE_KEY = 'tdf24_profile_v6';
const STORAGE_ORDERS_KEY = 'tdf24_orders_v1';
const STORAGE_POSTS_KEY = 'tdf24_posts_v4';
const STORAGE_PRODUCTS_KEY = 'tdf24_products_v2';
const STORAGE_THEME_KEY = 'tdf24_theme_v1';
const STORAGE_CURRENCY_KEY = 'tdf24_currency_v1';

const DEFAULT_CART: CartItem[] = [
  { product: PRODUCTS[0], quantity: 1, variant: PRODUCTS[0].variants?.[0] },
  { product: PRODUCTS[1], quantity: 1, variant: PRODUCTS[1].variants?.[0] },
  { product: PRODUCTS[3], quantity: 1, variant: PRODUCTS[3].variants?.[0] },
];

const DEFAULT_PROFILE: UserProfile = {
  name: 'Guest Shopper',
  email: '',
  phone: SOCIAL_CHANNELS.whatsappNumber,
  bio: 'Verified global shopper at TDF24.SHOP.',
  isPublic: true,
  isAdmin: false,
  notifyOrders: true,
  notifyOffers: true,
  twoFactorEnabled: false,
  followers: 148,
  membershipTier: 'Standard',
  preferredPayment: 'bkash',
  signedIn: false,
  addresses: [
    {
      id: 'addr-1',
      label: 'Primary Delivery',
      recipient: 'TDF24 Customer',
      phone: SOCIAL_CHANNELS.whatsappNumber,
      street: 'House 24, Main Avenue',
      city: 'Worldwide Express Hub',
      isDefault: true,
    },
  ],
};

const DEFAULT_POSTS: ProfilePost[] = [];

const DEFAULT_ORDERS: OrderRecord[] = [
  {
    id: 'TDF-204819',
    date: 'Apr 12, 2025',
    items: [
      {
        title: 'Wireless Earbuds',
        quantity: 1,
        priceUsd: 39.99,
        variant: 'Matte Black',
      },
      {
        title: 'Smart Watch',
        quantity: 1,
        priceUsd: 84.99,
        variant: '41mm Obsidian',
      },
    ],
    totalUsd: 124.98,
    paymentMethod: 'bkash',
    status: 'In Transit',
    shippingAddress: 'House 24, Main Avenue, Worldwide Express Hub',
  },
];

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');
  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CURRENCY_KEY);
      if (saved === 'USD' || saved === 'BDT' || saved === 'EUR' || saved === 'GBP') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'USD';
  });
  const [exchangeRates, setExchangeRates] = useState<ExchangeRatesMap>({
    ...DEFAULT_EXCHANGE_RATES,
  });
  const [ratesUpdatedAt, setRatesUpdatedAt] = useState<string | null>(null);
  const [ratesRefreshing, setRatesRefreshing] = useState(false);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [activeNav, setActiveNav] = useState('home');
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PRODUCTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Product[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return PRODUCTS;
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          id: string;
          quantity: number;
          variant?: string;
        }[];
        const hydrated = parsed
          .map((entry): CartItem | null => {
            const found = PRODUCTS.find((p) => p.id === entry.id);
            return found
              ? { product: found, quantity: entry.quantity, variant: entry.variant }
              : null;
          })
          .filter((x): x is CartItem => x !== null);
        if (hydrated.length > 0) return hydrated;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CART;
  });

  // Never trust client storage for authentication or admin privileges;
  // session token and admin status stay strictly in memory from server responses.
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [serverAdminVerified, setServerAdminVerified] = useState(false);

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<UserProfile>;
        return {
          ...DEFAULT_PROFILE,
          ...parsed,
          signedIn: false,
          isAdmin: false,
        };
      }
      return DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [posts, setPosts] = useState<ProfilePost[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_POSTS_KEY);
      return saved ? (JSON.parse(saved) as ProfilePost[]) : DEFAULT_POSTS;
    } catch {
      return DEFAULT_POSTS;
    }
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ORDERS_KEY);
      return saved ? (JSON.parse(saved) as OrderRecord[]) : DEFAULT_ORDERS;
    } catch {
      return DEFAULT_ORDERS;
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileInitialTab, setProfileInitialTab] = useState<
    'posts' | 'orders' | 'about' | 'account' | 'admin' | undefined
  >(undefined);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);
  const [orderAuthNotice, setOrderAuthNotice] = useState<string | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(
    null
  );

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const loadExchangeRates = useCallback(async (forceRefresh = false) => {
    setRatesRefreshing(true);
    try {
      const url = forceRefresh ? '/api/exchange-rates?refresh=true' : '/api/exchange-rates';
      const res = await fetch(url);
      if (!res.ok) return;
      const data = (await res.json()) as {
        rates?: Partial<Record<CurrencyCode, number>>;
        updatedAt?: string;
      };
      if (data?.rates) {
        const synced = setLiveExchangeRates(data.rates);
        setExchangeRates({ ...synced });
      }
      if (typeof data?.updatedAt === 'string') {
        setRatesUpdatedAt(data.updatedAt);
      }
    } catch {
      // keep existing fallback/cached rates if offline
    } finally {
      setRatesRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadExchangeRates(false);
    const intervalId = window.setInterval(() => {
      void loadExchangeRates(false);
    }, 1000 * 60 * 15);
    return () => window.clearInterval(intervalId);
  }, [loadExchangeRates]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CURRENCY_KEY, currency);
    } catch {
      // ignore storage errors
    }
  }, [currency]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(products));
    } catch {
      // ignore storage errors
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_CART_KEY,
        JSON.stringify(
          cartItems.map((item) => ({
            id: item.product.id,
            quantity: item.quantity,
            variant: item.variant,
          }))
        )
      );
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      const { isAdmin: _omitAdmin, signedIn: _omitSignedIn, ...safePrefs } = profile;
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(safePrefs));
    } catch {
      // ignore storage errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_POSTS_KEY, JSON.stringify(posts));
    } catch {
      // ignore storage errors
    }
  }, [posts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    if (selectedCategory === 'all' && !q && sortOrder === 'featured') {
      list = list.filter((p) => p.featured);
    }

    const sorted = [...list];
    if (sortOrder === 'price-asc') {
      sorted.sort((a, b) => a.priceUsd - b.priceUsd);
    } else if (sortOrder === 'price-desc') {
      sorted.sort((a, b) => b.priceUsd - a.priceUsd);
    } else if (sortOrder === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating);
    } else if (sortOrder === 'discount') {
      sorted.sort((a, b) => b.discountPercent - a.discountPercent);
    }
    return sorted;
  }, [products, selectedCategory, searchQuery, sortOrder]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleOpenProduct = (product: Product) => {
    setQuickViewProduct(product);
  };

  const handleAddToCart = (product: Product, variant?: string) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (item) => item.product.id === product.id && item.variant === variant
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id && item.variant === variant
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1, variant }];
    });
  };

  const promptAccountForOrder = () => {
    setCartOpen(false);
    setOrderAuthNotice(
      'অর্ডার করতে প্রথমে আপনার একাউন্ট সাইন ইন বা একটিভ করুন — Account sign-in or activation is required before placing an order.'
    );
    setProfileOpen(true);
  };

  const handleOrderNow = (product: Product, variant?: string) => {
    handleAddToCart(product, variant);
    if (!profile.signedIn) {
      promptAccountForOrder();
      return;
    }
    setCartOpen(true);
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderRecord['status']) => {
    if (!serverAdminVerified) return;
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  };

  const scrollToShop = (cat: CategorySlug) => {
    setSelectedCategory(cat);
    const el = document.getElementById('shop-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleNavigateSection = (section: string) => {
    setActiveNav(section);
    if (section === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (section === 'shop') {
      scrollToShop('all');
      return;
    }
    if (section === 'about') {
      setInfoModal({
        title: 'About TDF24.SHOP',
        content:
          'Curated electronics, fashion, and home essentials with worldwide delivery and encrypted payments via VISA, Mastercard, bKash, Nagad & COD.',
      });
      return;
    }
    if (section === 'contact') {
      setInfoModal({
        title: 'Direct Support',
        content:
          'Reach our support team anytime via the social, phone, or email icons below.',
      });
    }
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleUpdateProfile = (next: UserProfile) => {
    const verifiedAdmin =
      serverAdminVerified &&
      next.signedIn &&
      next.email.trim().toLowerCase() === OFFICIAL_ADMIN_EMAIL;
    setProfile({
      ...next,
      isAdmin: verifiedAdmin,
    });
  };

  const handleAuthSuccess = (token: string, user: AuthSessionUser) => {
    const isVerifiedAdmin =
      Boolean(user.isAdmin) &&
      user.email.trim().toLowerCase() === OFFICIAL_ADMIN_EMAIL;
    setAuthToken(token);
    setServerAdminVerified(isVerifiedAdmin);
    setOrderAuthNotice(null);
    setProfile((prev) => ({
      ...prev,
      name: user.name,
      email: user.email,
      phone: isVerifiedAdmin ? SOCIAL_CHANNELS.whatsappNumber : prev.phone,
      membershipTier: isVerifiedAdmin ? 'Gold VIP' : prev.membershipTier,
      isAdmin: isVerifiedAdmin,
      signedIn: true,
    }));
  };

  const handleSignOut = async () => {
    if (authToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {
        // ignore network errors during logout
      }
    }
    setAuthToken(null);
    setServerAdminVerified(false);
    setProfile((prev) => ({
      ...prev,
      signedIn: false,
      isAdmin: false,
    }));
  };

  const handleAdminUpdateProducts = (next: Product[]) => {
    if (!serverAdminVerified) return;
    setProducts(next);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#f3f6fa] dark:bg-slate-950 text-[#162235] dark:text-slate-100 transition-colors duration-200">
        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={() => {
            const el = document.getElementById('shop-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          currency={currency}
          onCurrencyChange={setCurrency}
          exchangeRates={exchangeRates}
          ratesRefreshing={ratesRefreshing}
          onRefreshRates={() => void loadExchangeRates(true)}
          language={language}
          onLanguageChange={setLanguage}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
          onOpenProfile={() => {
            setProfileInitialTab(undefined);
            setProfileOpen(true);
          }}
          onSelectNavSection={handleNavigateSection}
          activeNav={activeNav}
          onToggleCategories={() => setSidebarOpenMobile((prev) => !prev)}
          avatarUrl={profile.signedIn ? profile.avatarUrl : undefined}
        />

        <main className="flex-1">
          <HeroSection
            selectedCategory={selectedCategory}
            onSelectCategory={(cat) => scrollToShop(cat)}
            language={language}
            onShopNow={(cat) => scrollToShop(cat)}
            sidebarOpenMobile={sidebarOpenMobile}
          />

          <CategoryStrip
            selectedCategory={selectedCategory}
            onSelectCategory={(cat) => scrollToShop(cat)}
            language={language}
          />

          <ProductGrid
            products={filteredProducts}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            sortOrder={sortOrder}
            onSortOrderChange={setSortOrder}
            currency={currency}
            exchangeRates={exchangeRates}
            language={language}
            onAddToCart={handleAddToCart}
            onOrderNow={handleOrderNow}
            onOpenProduct={handleOpenProduct}
            searchQuery={searchQuery}
            onClearFilters={() => {
              setSelectedCategory('all');
              setSearchQuery('');
              setSortOrder('featured');
            }}
          />
        </main>

        <Footer
          currency={currency}
          onCurrencyChange={setCurrency}
          exchangeRates={exchangeRates}
          onNavigateSection={handleNavigateSection}
          onOpenInfoModal={(title, content) => setInfoModal({ title, content })}
        />

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cartItems}
          currency={currency}
          onCurrencyChange={setCurrency}
          exchangeRates={exchangeRates}
          ratesUpdatedAt={ratesUpdatedAt}
          ratesRefreshing={ratesRefreshing}
          onRefreshRates={() => void loadExchangeRates(true)}
          profile={profile}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={() => setCartItems([])}
          onOrderPlaced={(newOrder) => {
            setOrders((prev) => [newOrder, ...prev]);
            setCompletedOrder(newOrder);
          }}
          onRequireAuth={promptAccountForOrder}
        />

        <ProfileModal
          open={profileOpen}
          initialTab={profileInitialTab}
          onClose={() => {
            setProfileOpen(false);
            setOrderAuthNotice(null);
            setProfileInitialTab(undefined);
          }}
          profile={profile}
          authToken={authToken}
          serverAdminVerified={serverAdminVerified}
          onAuthSuccess={handleAuthSuccess}
          onSignOut={handleSignOut}
          onUpdateProfile={handleUpdateProfile}
          posts={posts}
          onUpdatePosts={setPosts}
          orders={orders}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          products={products}
          onUpdateProducts={handleAdminUpdateProducts}
          currency={currency}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onAddToCart={handleAddToCart}
          onOrderNow={(prod, variant) => {
            setProfileOpen(false);
            handleOrderNow(prod, variant);
          }}
          requireAuthNotice={orderAuthNotice}
          onClearRequireAuthNotice={() => setOrderAuthNotice(null)}
          cartCount={cartCount}
          onOpenCart={() => {
            setProfileOpen(false);
            setCartOpen(true);
          }}
        />

        <OrderSuccessModal
          order={completedOrder}
          customerName={profile.name}
          currency={currency}
          exchangeRates={exchangeRates}
          onClose={() => setCompletedOrder(null)}
          onViewOrderHistory={() => {
            setCompletedOrder(null);
            setProfileInitialTab('orders');
            setProfileOpen(true);
          }}
        />

        <ProductQuickViewModal
          product={quickViewProduct}
          currency={currency}
          exchangeRates={exchangeRates}
          signedIn={profile.signedIn}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={handleAddToCart}
          onOrderNow={handleOrderNow}
          onRequireAuth={promptAccountForOrder}
        />

        <InfoModal info={infoModal} onClose={() => setInfoModal(null)} />
      </div>
    </MotionConfig>
  );
}
