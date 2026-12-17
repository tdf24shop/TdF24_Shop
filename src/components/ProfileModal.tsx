import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Camera,
  ImagePlus,
  ThumbsUp,
  MessageSquare,
  Send,
  Trash2,
  MapPin,
  CreditCard,
  ShieldCheck,
  Globe,
  Lock,
  Plus,
  CheckCircle2,
  UserCheck,
  SlidersHorizontal,
  Shield,
  Package,
  Sun,
  Moon,
  Bell,
  KeyRound,
  LogOut,
  Phone,
  Mail,
  Star,
  RotateCcw,
  ShoppingCart,
  ShoppingBag,
  Share2,
  Smile,
  Check,
  Code2,
  Copy,
  Download,
  ShieldAlert,
  Eye,
  Monitor,
  Smartphone,
  Layers,
} from 'lucide-react';
import {
  CATEGORIES,
  CategorySlug,
  CurrencyCode,
  MAX_PRODUCT_POSTS,
  MERCHANT_WALLET_NUMBER,
  MapCoordinates,
  OFFICIAL_ADMIN_EMAIL,
  OFFICIAL_ADMIN_NAME,
  OFFICIAL_ADMIN_USERNAME,
  OrderRecord,
  PRODUCTS,
  PaymentMethod,
  Product,
  ProfilePost,
  SOCIAL_CHANNELS,
  SavedAddress,
  UserProfile,
  formatPrice,
  isOfficialAdminAccount,
} from '../data/storeData';
import {
  SINGLE_FILE_PREVIEW_DEMO,
  WEBSITE_CODE_AUDIT,
  WP_THEME_FILES,
} from '../utils/wpThemeGenerator';
import {
  WAPKA_ALL_IN_ONE_CODE,
  WAPKA_FILES,
  WAPKA_SECURITY_CHECKS,
} from '../utils/wapkaGenerator';
import { ProductSvgArtwork } from './CategoryIcon';
import { ShippingAddressMap } from './ShippingAddressMap';

export interface AuthSessionUser {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  permissions: string[];
}

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  authToken: string | null;
  serverAdminVerified: boolean;
  onAuthSuccess: (token: string, user: AuthSessionUser) => void;
  onSignOut: () => Promise<void>;
  onUpdateProfile: (next: UserProfile) => void;
  posts: ProfilePost[];
  onUpdatePosts: (next: ProfilePost[]) => void;
  orders: OrderRecord[];
  onUpdateOrderStatus: (orderId: string, status: OrderRecord['status']) => void;
  products: Product[];
  onUpdateProducts: (next: Product[]) => void;
  currency: CurrencyCode;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onAddToCart?: (product: Product, variant?: string) => void;
  onOrderNow?: (product: Product, variant?: string) => void;
  requireAuthNotice?: string | null;
  onClearRequireAuthNotice?: () => void;
  cartCount?: number;
  onOpenCart?: () => void;
  initialTab?: 'posts' | 'orders' | 'about' | 'account' | 'admin';
}

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  visa: 'VISA Card',
  mastercard: 'Mastercard',
  bkash: 'bKash Wallet',
  nagad: 'Nagad Wallet',
  cod: 'Cash on Delivery (COD)',
};

function compressImageFile(file: File, maxDim: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

function isOfficialAdminIdentifier(identifier: string): boolean {
  const cleanId = identifier.trim().toLowerCase();
  return (
    cleanId === OFFICIAL_ADMIN_USERNAME.toLowerCase() ||
    cleanId === OFFICIAL_ADMIN_EMAIL
  );
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  open,
  onClose,
  profile,
  authToken,
  serverAdminVerified,
  onAuthSuccess,
  onSignOut,
  onUpdateProfile,
  posts,
  onUpdatePosts,
  orders,
  onUpdateOrderStatus,
  products,
  onUpdateProducts,
  currency,
  theme,
  onToggleTheme,
  onAddToCart,
  onOrderNow,
  requireAuthNotice,
  onClearRequireAuthNotice,
  cartCount = 0,
  onOpenCart,
  initialTab,
}) => {
  const [tab, setTab] = useState<'posts' | 'orders' | 'about' | 'account' | 'admin'>(
    initialTab || 'posts'
  );
  const [galleryPreviewUrl, setGalleryPreviewUrl] = useState<string | null>(null);

  // Facebook-style Product Post Composer state
  const [postText, setPostText] = useState('');
  const [postFeeling, setPostFeeling] = useState('Recommending');
  const [postImage, setPostImage] = useState<string | undefined>(undefined);
  const [taggedProductId, setTaggedProductId] = useState('');
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [sharedPostId, setSharedPostId] = useState<string | null>(null);

  // About / Edit Profile state
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [savedNotice, setSavedNotice] = useState(false);

  // Address form state
  const [newLabel, setNewLabel] = useState('Home');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('Worldwide Express');
  const [newCoords, setNewCoords] = useState<MapCoordinates | null>(null);

  // Account Access (Sign In / Activate Account / Initial Admin Setup)
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'adminSetup'>('login');
  const [authName, setAuthName] = useState('');
  const [authIdentifier, setAuthIdentifier] = useState('');
  const [authPass, setAuthPass] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [adminConfigured, setAdminConfigured] = useState<boolean>(true);
  const [activationBanner, setActivationBanner] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Admin Panel sub-tab & New Product state
  const [adminSection, setAdminSection] = useState<'products' | 'orders' | 'permissions' | 'code'>('products');
  const [selectedWpFileId, setSelectedWpFileId] = useState(WP_THEME_FILES[0].id);
  const [selectedWapkaFileId, setSelectedWapkaFileId] = useState(WAPKA_FILES[0].id);
  const [previewSource, setPreviewSource] = useState<'wapka' | 'demo'>('wapka');
  const [copiedWpFileId, setCopiedWpFileId] = useState<string | null>(null);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showLivePreview, setShowLivePreview] = useState(true);
  const [newProdTitle, setNewProdTitle] = useState('');
  const [newProdCat, setNewProdCat] = useState<Exclude<CategorySlug, 'all'>>('electronics');
  const [newProdPrice, setNewProdPrice] = useState('49.99');
  const [newProdOldPrice, setNewProdOldPrice] = useState('69.99');
  const [newProdStock, setNewProdStock] = useState('25');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdFeatured, setNewProdFeatured] = useState(true);
  const [newProdImage, setNewProdImage] = useState<string | undefined>(undefined);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const postPhotoInputRef = useRef<HTMLInputElement>(null);
  const adminProdPhotoInputRef = useRef<HTMLInputElement>(null);

  const hasOfficialAdminAccess =
    Boolean(authToken) && serverAdminVerified && isOfficialAdminAccount(profile);

  useEffect(() => {
    setName(profile.name);
    setBio(profile.bio);
    setEmail(profile.email);
    setPhone(profile.phone);
  }, [profile.name, profile.bio, profile.email, profile.phone]);

  useEffect(() => {
    if (open && initialTab) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch('/api/auth/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { adminConfigured?: boolean } | null) => {
        if (!active || !data) return;
        setAdminConfigured(Boolean(data.adminConfigured));
      })
      .catch(() => {
        // ignore network status check error
      });
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (!hasOfficialAdminAccess && tab === 'admin') {
      setTab('account');
      return;
    }
    if (tab === 'admin' && authToken && hasOfficialAdminAccess) {
      fetch('/api/admin/permissions', {
        headers: { Authorization: `Bearer ${authToken}` },
      })
        .then((res) => {
          if (!res.ok) {
            setTab('account');
            void onSignOut();
          }
        })
        .catch(() => {
          // keep local state if offline
        });
    }
  }, [hasOfficialAdminAccess, tab, authToken, onSignOut]);

  if (!open) return null;

  const initials = (profile.name || 'TDF')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 320);
      onUpdateProfile({ ...profile, avatarUrl: dataUrl });
    } catch {
      // ignore invalid file
    }
    e.target.value = '';
  };

  const handlePostPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 720);
      setPostImage(dataUrl);
    } catch {
      // ignore invalid file
    }
    e.target.value = '';
  };

  const handleAdminProdPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 640);
      setNewProdImage(dataUrl);
    } catch {
      // ignore invalid file
    }
    e.target.value = '';
  };

  const selectedComposerProduct = products.find((p) => p.id === taggedProductId);

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postText.trim() && !postImage && !selectedComposerProduct) return;

    const newPost: ProfilePost = {
      id: `product-post-${Date.now()}`,
      authorName: profile.name,
      authorAvatar: profile.avatarUrl,
      createdAt: 'Just now',
      feeling: postFeeling || undefined,
      text: postText.trim(),
      imageUrl: postImage || selectedComposerProduct?.image,
      taggedProductId: selectedComposerProduct?.id,
      taggedProductTitle: selectedComposerProduct?.title,
      likes: 0,
      likedByMe: false,
      comments: [],
    };
    onUpdatePosts([newPost, ...posts].slice(0, MAX_PRODUCT_POSTS));
    setPostText('');
    setPostImage(undefined);
    setTaggedProductId('');
  };

  const handleSharePost = async (post: ProfilePost) => {
    const shareText = `${post.authorName}${post.taggedProductTitle ? ` — ${post.taggedProductTitle}` : ''}: ${post.text}`;
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // ignore clipboard errors
    }
    setSharedPostId(post.id);
    setTimeout(() => setSharedPostId((prev) => (prev === post.id ? null : prev)), 1800);
  };

  const handleToggleLike = (postId: string) => {
    onUpdatePosts(
      posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1,
            }
          : p
      )
    );
  };

  const handleAddComment = (postId: string) => {
    const txt = (commentInputs[postId] || '').trim();
    if (!txt) return;
    onUpdatePosts(
      posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  author: profile.name,
                  text: txt,
                  createdAt: 'Just now',
                },
              ],
            }
          : p
      )
    );
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleDeletePost = (postId: string) => {
    onUpdatePosts(posts.filter((p) => p.id !== postId));
  };

  const handleSaveAbout = (e: React.FormEvent) => {
    e.preventDefault();
    const nextEmail = email.trim() || profile.email;
    const nextName = name.trim() || profile.name;
    const safeEmail =
      !hasOfficialAdminAccess && nextEmail.toLowerCase() === OFFICIAL_ADMIN_EMAIL
        ? profile.email
        : nextEmail;

    onUpdateProfile({
      ...profile,
      name: nextName,
      bio: bio.trim(),
      email: safeEmail,
      phone: phone.trim() || profile.phone,
      signedIn: true,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreet.trim()) return;
    const addr: SavedAddress = {
      id: `addr-${Date.now()}`,
      label: newLabel.trim() || 'Address',
      recipient: profile.name,
      phone: profile.phone,
      street: newStreet.trim(),
      city: newCity.trim() || 'Device Location',
      coordinates: newCoords || undefined,
      isDefault: profile.addresses.length === 0,
    };
    onUpdateProfile({ ...profile, addresses: [...profile.addresses, addr] });
    setNewStreet('');
    setNewCoords(null);
  };

  const handleSetDefaultAddress = (addrId: string) => {
    onUpdateProfile({
      ...profile,
      addresses: profile.addresses.map((a) => ({
        ...a,
        isDefault: a.id === addrId,
      })),
    });
  };

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessage(null);
    setAuthSubmitting(true);

    try {
      const endpoint =
        authMode === 'signup'
          ? '/api/auth/register'
          : authMode === 'adminSetup'
            ? '/api/auth/admin/setup'
            : '/api/auth/login';

      const payload =
        authMode === 'signup'
          ? { name: authName, identifier: authIdentifier, password: authPass }
          : { identifier: authIdentifier, password: authPass };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const rawText = await res.text();
      let data: {
        token?: string;
        user?: AuthSessionUser;
        error?: string;
        code?: string;
      } = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText) as typeof data;
        } catch {
          data = {};
        }
      }

      if (!res.ok || !data.token || !data.user) {
        if (data.code === 'ADMIN_SETUP_REQUIRED') {
          setAdminConfigured(false);
          setAuthMode('adminSetup');
          setAuthMessage({
            type: 'err',
            text: 'First-time setup: confirm your Official Admin password and click Activate Official Admin.',
          });
          return;
        }
        setAuthMessage({
          type: 'err',
          text: data.error || 'Authentication failed.',
        });
        return;
      }

      if (authMode === 'adminSetup') {
        setAdminConfigured(true);
      }

      onAuthSuccess(data.token, data.user);
      setAuthPass('');
      setAuthName('');
      setAuthIdentifier('');
      setTab('posts');

      if (data.user.isAdmin) {
        setActivationBanner(
          'Official Admin account active for Zilani Ahamed — Full Admin Control Panel access granted.'
        );
      } else if (authMode === 'signup') {
        setActivationBanner('Account activated! Welcome to your TDF24.SHOP profile.');
      } else {
        setActivationBanner('Signed in — Your profile is now active.');
      }
    } catch {
      setAuthMessage({
        type: 'err',
        text: 'Unable to reach authentication server. Please try again.',
      });
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleMemberSignOut = async () => {
    setActivationBanner(null);
    await onSignOut();
    setTab('posts');
  };

  const handleAdminSignOut = async () => {
    setActivationBanner(null);
    await onSignOut();
    setTab('account');
  };

  const handleCopyWpCode = async (fileId: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedWpFileId(fileId);
      setTimeout(() => setCopiedWpFileId((prev) => (prev === fileId ? null : prev)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadWpFile = (filename: string, code: string) => {
    const mimeType = filename.endsWith('.html')
      ? 'text/html;charset=utf-8'
      : 'text/plain;charset=utf-8';
    const blob = new Blob([code], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAddAdminProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdTitle.trim()) return;
    const price = Math.max(0.5, Number(newProdPrice) || 19.99);
    const oldPrice = Math.max(price, Number(newProdOldPrice) || price);
    const discount =
      oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
    const stock = Math.max(0, Math.round(Number(newProdStock) || 10));

    const item: Product = {
      id: `prod-${Date.now()}`,
      title: newProdTitle.trim(),
      category: newProdCat,
      priceUsd: Number(price.toFixed(2)),
      oldPriceUsd: Number(oldPrice.toFixed(2)),
      discountPercent: discount,
      rating: 4.9,
      reviews: 1,
      image: newProdImage,
      svgType: newProdImage ? undefined : 'lamp',
      description:
        newProdDesc.trim() || 'Curated TDF24.SHOP worldwide quality release.',
      stock,
      featured: newProdFeatured,
      variants: ['Standard Edition'],
    };

    onUpdateProducts([item, ...products]);
    setNewProdTitle('');
    setNewProdDesc('');
    setNewProdImage(undefined);
  };

  const handleAdminUpdateProduct = (
    productId: string,
    patch: Partial<Product>
  ) => {
    onUpdateProducts(
      products.map((p) => (p.id === productId ? { ...p, ...patch } : p))
    );
  };

  const handleAdminDeleteProduct = (productId: string) => {
    onUpdateProducts(products.filter((p) => p.id !== productId));
  };

  const steps: OrderRecord['status'][] = ['Confirmed', 'Packed', 'In Transit', 'Delivered'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-[2px]">
      <div className="w-full max-w-5xl bg-[#f0f2f5] dark:bg-slate-950 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh]">
        {/* Hidden Phone Gallery File Inputs */}
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarUpload}
          className="hidden"
        />
        <input
          ref={postPhotoInputRef}
          type="file"
          accept="image/*"
          onChange={handlePostPhotoUpload}
          className="hidden"
        />
        <input
          ref={adminProdPhotoInputRef}
          type="file"
          accept="image/*"
          onChange={handleAdminProdPhotoUpload}
          className="hidden"
        />

        {/* Top Modal Bar */}
        <div className="bg-[#09172b] dark:bg-slate-900 text-white px-5 py-3 flex items-center justify-between shrink-0 border-b border-white/10">
          <div className="flex items-center gap-2 text-[14px] font-bold">
            <UserCheck className="w-4 h-4 text-[#27a9ff]" />
            <span>{profile.signedIn ? 'Member Profile' : 'Sign In'}</span>
            {hasOfficialAdminAccess && (
              <span className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                <Shield className="w-3 h-3" />
                Official Admin
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {profile.signedIn && (
              <button
                type="button"
                onClick={() => void handleMemberSignOut()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-[12px] font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile"
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto">
          {!profile.signedIn ? (
            <div className="p-5 sm:p-10 flex items-center justify-center">
              <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-lg space-y-4">
                <div className="text-center space-y-1">
                  <div className="w-11 h-11 rounded-full bg-[#eef6ff] dark:bg-sky-950/70 text-[#0d72eb] dark:text-sky-300 flex items-center justify-center mx-auto">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h3 className="text-[18px] font-extrabold text-[#162235] dark:text-white">
                    {authMode === 'signup'
                      ? 'Activate Account'
                      : authMode === 'adminSetup'
                        ? 'Official Admin Activation'
                        : 'Sign In'}
                  </h3>
                  <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                    {authMode === 'signup'
                      ? 'Create and activate your account to view your profile and place orders.'
                      : authMode === 'adminSetup'
                        ? `One-time Official Admin setup for ${OFFICIAL_ADMIN_USERNAME} (${OFFICIAL_ADMIN_EMAIL}).`
                        : 'Sign in or activate your account to open your Profile and place orders.'}
                  </p>
                </div>

                {requireAuthNotice && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 flex items-start justify-between gap-2 text-left">
                    <p className="text-[12px] font-semibold text-amber-900 dark:text-amber-200 leading-relaxed">
                      {requireAuthNotice}
                    </p>
                    {onClearRequireAuthNotice && (
                      <button
                        type="button"
                        onClick={onClearRequireAuthNotice}
                        aria-label="Dismiss order auth notice"
                        className="p-1 text-amber-700 dark:text-amber-300 hover:opacity-75 cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthMessage(null);
                    }}
                    className={`flex-1 py-2 rounded-md text-[12.5px] font-semibold cursor-pointer ${
                      authMode === 'login'
                        ? 'bg-white dark:bg-slate-900 text-[#162235] dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setAuthMessage(null);
                    }}
                    className={`flex-1 py-2 rounded-md text-[12.5px] font-semibold cursor-pointer ${
                      authMode === 'signup'
                        ? 'bg-white dark:bg-slate-900 text-[#162235] dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Activate Account
                  </button>
                  {!adminConfigured && (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('adminSetup');
                        if (!isOfficialAdminIdentifier(authIdentifier)) {
                          setAuthIdentifier(OFFICIAL_ADMIN_EMAIL);
                        }
                        setAuthMessage(null);
                      }}
                      className={`flex-1 py-2 rounded-md text-[12px] font-semibold cursor-pointer ${
                        authMode === 'adminSetup'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      Admin Setup
                    </button>
                  )}
                </div>

                <form onSubmit={(e) => void handleAccountSubmit(e)} className="space-y-3.5">
                  {authMode === 'signup' && (
                    <div>
                      <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Full Name
                      </label>
                      <input
                        required
                        type="text"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#162235] dark:text-slate-100 text-[13px] focus:outline-none focus:border-[#0d72eb]"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Username or Email
                    </label>
                    <input
                      required
                      type="text"
                      value={authIdentifier}
                      onChange={(e) => setAuthIdentifier(e.target.value)}
                      placeholder={
                        authMode === 'adminSetup'
                          ? `${OFFICIAL_ADMIN_USERNAME} or ${OFFICIAL_ADMIN_EMAIL}`
                          : 'Username or email'
                      }
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#162235] dark:text-slate-100 text-[13px] focus:outline-none focus:border-[#0d72eb]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {authMode === 'adminSetup' ? 'Set Official Admin Password (min 8 chars)' : 'Password'}
                    </label>
                    <input
                      required
                      type="password"
                      minLength={authMode === 'adminSetup' ? 8 : 6}
                      value={authPass}
                      onChange={(e) => setAuthPass(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#162235] dark:text-slate-100 text-[13px] focus:outline-none focus:border-[#0d72eb]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className={`w-full py-2.5 rounded-lg text-[13.5px] font-semibold text-white cursor-pointer disabled:opacity-60 ${
                      authMode === 'adminSetup'
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : 'bg-[#0d72eb] hover:bg-[#095bc2]'
                    }`}
                  >
                    {authSubmitting
                      ? 'Activating...'
                      : authMode === 'signup'
                        ? 'Activate Account & Open Profile'
                        : authMode === 'adminSetup'
                          ? 'Activate Official Admin'
                          : 'Sign In'}
                  </button>
                  {authMessage && (
                    <p
                      className={`text-center text-[12.5px] font-semibold ${
                        authMessage.type === 'ok'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {authMessage.text}
                    </p>
                  )}
                </form>
              </div>
            </div>
          ) : (
            <>
          {activationBanner && (
            <div className="bg-emerald-50 dark:bg-emerald-950/50 border-b border-emerald-200 dark:border-emerald-800 px-5 sm:px-7 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[12.5px] font-semibold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{activationBanner}</span>
              </div>
              <div className="flex items-center gap-2">
                {cartCount > 0 && onOpenCart && (
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="px-3 py-1 rounded-lg bg-[#0d72eb] hover:bg-[#095bc2] text-white text-[11.5px] font-bold cursor-pointer"
                  >
                    Complete Order ({cartCount})
                  </button>
                )}
                {hasOfficialAdminAccess && tab !== 'admin' && (
                  <button
                    type="button"
                    onClick={() => setTab('admin')}
                    className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11.5px] font-bold cursor-pointer"
                  >
                    Open Admin Control Panel
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActivationBanner(null)}
                  aria-label="Dismiss activation message"
                  className="p-1 text-emerald-700 dark:text-emerald-300 hover:opacity-75 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
          <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 sm:px-7 pt-5 pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {/* Profile Picture with Phone Gallery Upload & Lightbox View */}
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (profile.avatarUrl) {
                        setGalleryPreviewUrl(profile.avatarUrl);
                      } else {
                        avatarInputRef.current?.click();
                      }
                    }}
                    className="w-full h-full rounded-full border-4 border-slate-100 dark:border-slate-800 shadow-lg overflow-hidden bg-gradient-to-br from-[#2196f3] to-[#0d72eb] flex items-center justify-center text-white text-2xl font-extrabold cursor-pointer"
                    title={
                      profile.avatarUrl
                        ? 'View photo'
                        : 'Upload photo from gallery'
                    }
                  >
                    {profile.avatarUrl ? (
                      <img
                        src={profile.avatarUrl}
                        alt={profile.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{initials}</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    aria-label="Upload profile picture from gallery"
                    title="Choose from phone gallery"
                    className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border-2 border-white dark:border-slate-900 text-[#162235] dark:text-slate-100 flex items-center justify-center shadow cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#162235] dark:text-white">
                      {profile.name}
                    </h2>
                    <span className="text-[11.5px] font-semibold text-[#0d72eb] dark:text-sky-300 bg-[#eef6ff] dark:bg-sky-950/60 px-2 py-0.5 rounded-full">
                      {profile.membershipTier}
                    </span>
                    {hasOfficialAdminAccess && (
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full">
                        Official Admin Control
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] text-slate-600 dark:text-slate-300 mt-0.5">
                    {profile.bio}
                  </p>
                  <div className="flex items-center gap-3 text-[12px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    <span>{profile.followers} followers</span>
                    <span>&middot;</span>
                    <span>{posts.length} posts</span>
                    <span>&middot;</span>
                    <span>{orders.length} orders</span>
                  </div>
                </div>
              </div>

              {/* Icon-only Quick Actions + Public Visibility & Wishlist */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={SOCIAL_CHANNELS.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-8 h-8 rounded-lg bg-[#1877f2] hover:bg-[#1465d2] text-white flex items-center justify-center shadow-sm"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.7v3h2.5V21h3.3z" />
                  </svg>
                </a>
                <a
                  href={SOCIAL_CHANNELS.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="w-8 h-8 rounded-lg bg-[#25d366] hover:bg-[#1fb857] text-white flex items-center justify-center shadow-sm"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12.04 2a9.9 9.9 0 0 0-8.46 15.05L2.5 22l5.1-1.34A9.9 9.9 0 1 0 12.04 2zm0 18.08a8.15 8.15 0 0 1-4.16-1.14l-.3-.18-3.03.8.81-2.95-.2-.31a8.16 8.16 0 1 1 6.88 3.78zm4.47-6.11c-.24-.12-1.45-.72-1.67-.8-.22-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.16-.28.18-.52.06a6.65 6.65 0 0 1-1.96-1.21 7.36 7.36 0 0 1-1.35-1.68c-.14-.24-.02-.37.1-.5.11-.11.25-.28.37-.43.12-.14.16-.24.25-.4.08-.16.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.22.24-.86.84-.86 2.04 0 1.2.88 2.36 1 2.52.12.16 1.72 2.63 4.18 3.69.58.25 1.04.4 1.4.51.59.19 1.12.16 1.54.1.47-.07 1.45-.59 1.66-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.47-.28z" />
                  </svg>
                </a>
                <a
                  href={SOCIAL_CHANNELS.phoneUrl}
                  aria-label="Call Support"
                  className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#162235] dark:text-slate-100 flex items-center justify-center"
                >
                  <Phone className="w-4 h-4" />
                </a>
                <a
                  href={SOCIAL_CHANNELS.mailUrl}
                  aria-label="Email Support"
                  className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#162235] dark:text-slate-100 flex items-center justify-center"
                >
                  <Mail className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateProfile({ ...profile, isPublic: !profile.isPublic })
                  }
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
                    profile.isPublic
                      ? 'bg-[#eef6ff] dark:bg-sky-950/60 border-[#bfdbfe] dark:border-sky-800 text-[#0d72eb] dark:text-sky-300'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {profile.isPublic ? (
                    <>
                      <Globe className="w-3.5 h-3.5" />
                      <span>Public</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Private</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-1 sm:gap-2 mt-4 pt-2 border-t border-slate-100 dark:border-slate-800 overflow-x-auto">
              {[
                {
                  id: 'posts',
                  label: `Product Posts (${posts.length})`,
                },
                { id: 'orders', label: `Orders (${orders.length})` },
                { id: 'about', label: 'Edit & Settings' },
                { id: 'account', label: 'Account Access' },
                ...(hasOfficialAdminAccess ? [{ id: 'admin', label: 'Admin Control Panel' }] : []),
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setTab(item.id as 'posts' | 'orders' | 'about' | 'account' | 'admin')
                  }
                  className={`px-4 py-2 text-[13px] font-bold rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                    tab === item.id
                      ? 'bg-[#eef6ff] dark:bg-sky-950/70 text-[#0d72eb] dark:text-sky-300'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-6">
            {tab === 'posts' && (
              <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-5">
                {/* Left Facebook-Style Intro + Product Photos Card */}
                <div className="space-y-4">
                  <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5">
                    <h4 className="text-[15px] font-extrabold text-[#162235] dark:text-white">
                      Intro
                    </h4>
                    <p className="text-[12.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {profile.bio}
                    </p>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-[12px] text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#0d72eb] shrink-0" />
                        <span>Verified TDF24.SHOP Profile</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#0d72eb] dark:text-sky-400 shrink-0" />
                        <span>Preferred: {PAYMENT_LABELS[profile.preferredPayment]}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                        <span>
                          {profile.addresses[0]?.city || 'Worldwide Express Member'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Facebook-style Photos Grid from Product Posts */}
                  <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[14.5px] font-extrabold text-[#162235] dark:text-white">
                        Photos
                      </h4>
                      <span className="text-[11.5px] font-semibold text-[#0d72eb] dark:text-sky-400 tabular-nums">
                        {posts.filter((p) => p.imageUrl).length} photos
                      </span>
                    </div>
                    {posts.some((p) => p.imageUrl) ? (
                      <div className="grid grid-cols-3 gap-1.5 rounded-lg overflow-hidden">
                        {posts
                          .filter((p) => p.imageUrl)
                          .slice(0, 9)
                          .map((p) => (
                            <button
                              key={`thumb-${p.id}`}
                              type="button"
                              onClick={() => setGalleryPreviewUrl(p.imageUrl!)}
                              className="aspect-square bg-slate-100 dark:bg-slate-800 overflow-hidden cursor-pointer hover:opacity-90"
                            >
                              <img
                                src={p.imageUrl}
                                alt={p.taggedProductTitle || 'Product photo'}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ))}
                      </div>
                    ) : (
                      <p className="text-[12px] text-slate-500 dark:text-slate-400 py-3 text-center bg-slate-50 dark:bg-slate-800/60 rounded-lg">
                        No photos shared yet.
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Feed: Facebook-Style Profile Post Composer + 20 Product Posts */}
                <div className="space-y-4">
                  <form
                    onSubmit={handleCreatePost}
                    className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-[13px] font-extrabold text-[#162235] dark:text-white">
                        Create Product Post
                      </span>
                      <span className="text-[11.5px] font-bold text-[#0d72eb] dark:text-sky-400 tabular-nums">
                        {posts.length} / {MAX_PRODUCT_POSTS} Product Posts
                      </span>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-[#0d72eb] text-white font-bold flex items-center justify-center shrink-0">
                        {profile.avatarUrl ? (
                          <img
                            src={profile.avatarUrl}
                            alt={profile.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          initials
                        )}
                      </div>
                      <textarea
                        rows={2}
                        value={postText}
                        onChange={(e) => setPostText(e.target.value)}
                        placeholder={`What product is on your mind, ${profile.name.split(' ')[0]}? Share a review or deal...`}
                        className="flex-1 bg-[#f0f2f5] dark:bg-slate-800 rounded-2xl px-4 py-2.5 text-[13px] text-[#162235] dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0d72eb]/30 resize-none"
                      />
                    </div>

                    {selectedComposerProduct && (
                      <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#f8fafc] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                        <div className="w-12 h-12 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 flex items-center justify-center overflow-hidden p-1 shrink-0">
                          {selectedComposerProduct.image ? (
                            <img
                              src={selectedComposerProduct.image}
                              alt={selectedComposerProduct.title}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <ProductSvgArtwork type={selectedComposerProduct.svgType || 'lamp'} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[12.5px] font-bold text-[#162235] dark:text-white truncate">
                            {selectedComposerProduct.title}
                          </p>
                          <p className="text-[11.5px] font-bold text-[#0d72eb] dark:text-sky-400 tabular-nums">
                            {formatPrice(selectedComposerProduct.priceUsd, currency)}{' '}
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                              (-{selectedComposerProduct.discountPercent}%)
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setTaggedProductId('')}
                          aria-label="Remove tagged product"
                          className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {postImage && (
                      <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                        <img
                          src={postImage}
                          alt="Post upload preview"
                          className="max-h-60 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setPostImage(undefined)}
                          aria-label="Remove post photo"
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-slate-900/75 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => postPhotoInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-[12px] font-semibold text-emerald-600 dark:text-emerald-400 cursor-pointer"
                        >
                          <ImagePlus className="w-4 h-4" />
                          <span>Photo</span>
                        </button>

                        <select
                          value={taggedProductId}
                          onChange={(e) => setTaggedProductId(e.target.value)}
                          aria-label="Tag product"
                          className="bg-[#f8fafc] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
                        >
                          <option value="">Tag product...</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title}
                            </option>
                          ))}
                        </select>

                        <div className="inline-flex items-center gap-1 bg-[#f8fafc] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1">
                          <Smile className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <select
                            value={postFeeling}
                            onChange={(e) => setPostFeeling(e.target.value)}
                            aria-label="Post activity"
                            className="bg-transparent text-[12px] text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
                          >
                            <option value="Recommending">Recommending</option>
                            <option value="Unboxing">Unboxing</option>
                            <option value="Best Deal">Best Deal</option>
                            <option value="Verified Review">Verified Review</option>
                            <option value="Gift Idea">Gift Idea</option>
                            <option value="Loving It">Loving It</option>
                          </select>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={!postText.trim() && !postImage && !selectedComposerProduct}
                        className="bg-[#0d72eb] hover:bg-[#095bc2] disabled:opacity-45 text-white px-5 py-1.5 rounded-lg text-[13px] font-semibold cursor-pointer"
                      >
                        Post
                      </button>
                    </div>
                  </form>

                  {/* Profile Product Posts Feed */}
                  {posts.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 rounded-xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm text-center space-y-1.5">
                      <p className="text-[14px] font-bold text-[#162235] dark:text-white">
                        No product posts yet
                      </p>
                      <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                        Use Create Product Post above to share a photo, tagged product, or review.
                      </p>
                    </div>
                  ) : null}
                  {posts.map((post) => {
                    const matchedProduct =
                      products.find(
                        (p) =>
                          (post.taggedProductId && p.id === post.taggedProductId) ||
                          (post.taggedProductTitle && p.title === post.taggedProductTitle)
                      ) || undefined;

                    return (
                    <article
                      key={post.id}
                      className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
                    >
                      <div className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-[#0d72eb] text-white text-[12px] font-bold flex items-center justify-center shrink-0">
                            {profile.avatarUrl ? (
                              <img
                                src={profile.avatarUrl}
                                alt={post.authorName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              initials
                            )}
                          </div>
                          <div>
                            <div className="text-[13.5px] font-bold text-[#162235] dark:text-white flex items-center gap-1.5 flex-wrap">
                              <span>{post.authorName || profile.name}</span>
                              {post.feeling && (
                                <span className="font-normal text-slate-500 dark:text-slate-400">
                                  is <span className="font-semibold text-[#162235] dark:text-slate-200">{post.feeling}</span>
                                </span>
                              )}
                              {post.taggedProductTitle && (
                                <span className="font-normal text-slate-500 dark:text-slate-400">
                                  &middot;{' '}
                                  <span className="font-semibold text-[#0d72eb] dark:text-sky-400">
                                    {post.taggedProductTitle}
                                  </span>
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                              <span>{post.createdAt}</span>
                              <span>&middot;</span>
                              <Globe className="w-3 h-3" />
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeletePost(post.id)}
                          aria-label="Delete post"
                          className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {post.text && (
                        <p className="px-4 pb-3 text-[13.5px] text-[#162235] dark:text-slate-200 leading-relaxed">
                          {post.text}
                        </p>
                      )}

                      {post.imageUrl ? (
                        <button
                          type="button"
                          onClick={() => setGalleryPreviewUrl(post.imageUrl!)}
                          className="w-full bg-slate-50 dark:bg-slate-800/80 block cursor-pointer border-y border-slate-100 dark:border-slate-800"
                        >
                          <img
                            src={post.imageUrl}
                            alt={post.taggedProductTitle || 'Product post'}
                            className="w-full max-h-72 object-contain mx-auto p-3"
                          />
                        </button>
                      ) : matchedProduct?.svgType ? (
                        <div className="w-full h-44 bg-slate-50 dark:bg-slate-800/80 border-y border-slate-100 dark:border-slate-800 flex items-center justify-center p-4">
                          <ProductSvgArtwork type={matchedProduct.svgType} />
                        </div>
                      ) : null}

                      {matchedProduct && (
                        <div className="mx-4 my-3 p-3 rounded-xl bg-[#f8fafc] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2.5">
                          <div className="min-w-0">
                            <p className="text-[13px] font-bold text-[#162235] dark:text-white truncate">
                              {matchedProduct.title}
                            </p>
                            <div className="flex items-center gap-2 text-[12px] tabular-nums mt-0.5">
                              <span className="font-extrabold text-[#0d72eb] dark:text-sky-400">
                                {formatPrice(matchedProduct.priceUsd, currency)}
                              </span>
                              <span className="line-through text-slate-400">
                                {formatPrice(matchedProduct.oldPriceUsd, currency)}
                              </span>
                              <span className="text-[11px] font-bold text-rose-500">
                                -{matchedProduct.discountPercent}%
                              </span>
                            </div>
                          </div>

                          {(onAddToCart || onOrderNow) && (
                            <div className="flex items-center gap-1.5">
                              {onAddToCart && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onAddToCart(matchedProduct, matchedProduct.variants?.[0])
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0d72eb] hover:bg-[#095bc2] text-white text-[11.5px] font-semibold cursor-pointer"
                                >
                                  <ShoppingCart className="w-3.5 h-3.5" />
                                  <span>Cart</span>
                                </button>
                              )}
                              {onOrderNow && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOrderNow(matchedProduct, matchedProduct.variants?.[0])
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#10b981] hover:bg-emerald-600 text-white text-[11.5px] font-semibold cursor-pointer"
                                >
                                  <ShoppingBag className="w-3.5 h-3.5" />
                                  <span>Order</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[12px] text-slate-500 dark:text-slate-400 tabular-nums">
                        <span>{post.likes} Likes</span>
                        <span>{post.comments.length} Comments</span>
                      </div>

                      <div className="px-4 py-1.5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleLike(post.id)}
                          className={`py-1.5 rounded-lg text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 ${
                            post.likedByMe
                              ? 'text-[#0d72eb] dark:text-sky-400'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <ThumbsUp className="w-4 h-4" />
                          <span>Like</span>
                        </button>
                        <div className="py-1.5 rounded-lg text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 text-slate-600 dark:text-slate-300">
                          <MessageSquare className="w-4 h-4" />
                          <span>Comment</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleSharePost(post)}
                          className="py-1.5 rounded-lg text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {sharedPostId === post.id ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-500" />
                              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Share2 className="w-4 h-4" />
                              <span>Share</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="px-4 pb-3.5 pt-2 bg-[#f8fafc] dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 space-y-2">
                        {post.comments.map((c) => (
                          <div
                            key={c.id}
                            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-[12px]"
                          >
                            <span className="font-bold text-[#162235] dark:text-white">
                              {c.author}
                            </span>{' '}
                            <span className="text-slate-700 dark:text-slate-300">
                              {c.text}
                            </span>
                          </div>
                        ))}
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={commentInputs[post.id] || ''}
                            onChange={(e) =>
                              setCommentInputs((prev) => ({
                                ...prev,
                                [post.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddComment(post.id);
                              }
                            }}
                            placeholder="Write a comment..."
                            className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-3.5 py-1.5 text-[12px] text-[#162235] dark:text-slate-100 focus:outline-none focus:border-[#0d72eb]"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddComment(post.id)}
                            aria-label="Send comment"
                            className="w-7 h-7 rounded-full bg-[#0d72eb] text-white flex items-center justify-center cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'orders' && (
              <div className="space-y-4">
                <h4 className="text-[15px] font-bold text-[#162235] dark:text-white">
                  Order History &amp; Live Tracking
                </h4>
                {orders.length === 0 ? (
                  <p className="text-[13.5px] text-slate-500 dark:text-slate-400 py-8 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                    No orders placed yet.
                  </p>
                ) : (
                  orders.map((order) => {
                    const activeStep = steps.indexOf(order.status);
                    return (
                      <div
                        key={order.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
                          <div>
                            <span className="text-[14px] font-extrabold text-[#162235] dark:text-white tabular-nums">
                              Order #{order.id}
                            </span>
                            <span className="text-[12px] text-slate-500 dark:text-slate-400 ml-2">
                              &middot; {order.date} &middot;{' '}
                              {PAYMENT_LABELS[order.paymentMethod]}
                            </span>
                          </div>
                          <span className="text-[14px] font-extrabold text-[#0d72eb] dark:text-sky-400 tabular-nums">
                            {formatPrice(order.totalUsd, currency)}
                          </span>
                        </div>

                        <div className="space-y-1 text-[12.5px] text-slate-700 dark:text-slate-300">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between">
                              <span>
                                {item.quantity}x {item.title}
                                {item.variant ? ` (${item.variant})` : ''}
                              </span>
                              <span className="tabular-nums font-semibold">
                                {formatPrice(item.priceUsd * item.quantity, currency)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <p className="text-[12px] text-slate-500 dark:text-slate-400">
                          Ship to: {order.shippingAddress}
                        </p>

                        <div className="grid grid-cols-4 gap-2 pt-2">
                          {steps.map((s, idx) => (
                            <div key={s} className="text-center">
                              <div
                                className={`h-1.5 rounded-full mb-1 ${
                                  idx <= activeStep
                                    ? 'bg-[#10b981]'
                                    : 'bg-slate-200 dark:bg-slate-700'
                                }`}
                              />
                              <span
                                className={`text-[11px] font-semibold ${
                                  idx <= activeStep
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-slate-400 dark:text-slate-500'
                                }`}
                              >
                                {s}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {tab === 'about' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Edit Profile & Payment */}
                <form
                  onSubmit={handleSaveAbout}
                  className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 space-y-4"
                >
                  <h4 className="text-[15px] font-bold text-[#162235] dark:text-white flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-[#0d72eb]" />
                    <span>Edit Profile &amp; Advanced Settings</span>
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Display Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#162235] dark:text-slate-100 text-[13px] focus:outline-none focus:border-[#0d72eb]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Bio
                      </label>
                      <input
                        type="text"
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#162235] dark:text-slate-100 text-[13px] focus:outline-none focus:border-[#0d72eb]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                          Email
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#162235] dark:text-slate-100 text-[13px] focus:outline-none focus:border-[#0d72eb]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                          Contact Number
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#162235] dark:text-slate-100 text-[13px] focus:outline-none focus:border-[#0d72eb]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                        Default Checkout Payment
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {(Object.keys(PAYMENT_LABELS) as PaymentMethod[]).map((method) => (
                          <button
                            key={method}
                            type="button"
                            onClick={() =>
                              onUpdateProfile({ ...profile, preferredPayment: method })
                            }
                            className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border cursor-pointer ${
                              profile.preferredPayment === method
                                ? 'bg-[#0d72eb] text-white border-[#0d72eb]'
                                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {PAYMENT_LABELS[method]}
                          </button>
                        ))}
                      </div>
                      {(profile.preferredPayment === 'bkash' ||
                        profile.preferredPayment === 'nagad') && (
                        <p className="mt-2 text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-lg px-3 py-1.5">
                          Merchant Wallet: {MERCHANT_WALLET_NUMBER}
                        </p>
                      )}
                    </div>

                    {/* Advanced Account Preferences */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                      <span className="block text-[12px] font-bold text-[#162235] dark:text-white">
                        Advanced Preferences
                      </span>

                      <div className="flex items-center justify-between py-1.5">
                        <span className="inline-flex items-center gap-2 text-[12.5px] text-slate-700 dark:text-slate-300">
                          {theme === 'dark' ? (
                            <Moon className="w-4 h-4 text-sky-400" />
                          ) : (
                            <Sun className="w-4 h-4 text-amber-500" />
                          )}
                          <span>Storefront Theme ({theme === 'dark' ? 'Dark' : 'Light'})</span>
                        </span>
                        <button
                          type="button"
                          onClick={onToggleTheme}
                          className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11.5px] font-semibold text-[#162235] dark:text-slate-100 cursor-pointer"
                        >
                          Switch
                        </button>
                      </div>

                      <label className="flex items-center justify-between py-1.5 cursor-pointer">
                        <span className="inline-flex items-center gap-2 text-[12.5px] text-slate-700 dark:text-slate-300">
                          <Bell className="w-4 h-4 text-[#0d72eb]" />
                          <span>Order &amp; Tracking Alerts</span>
                        </span>
                        <input
                          type="checkbox"
                          checked={profile.notifyOrders ?? true}
                          onChange={(e) =>
                            onUpdateProfile({
                              ...profile,
                              notifyOrders: e.target.checked,
                            })
                          }
                          className="w-4 h-4 accent-[#0d72eb] cursor-pointer"
                        />
                      </label>

                      <label className="flex items-center justify-between py-1.5 cursor-pointer">
                        <span className="inline-flex items-center gap-2 text-[12.5px] text-slate-700 dark:text-slate-300">
                          <Star className="w-4 h-4 text-amber-500" />
                          <span>Offer &amp; Price Alerts</span>
                        </span>
                        <input
                          type="checkbox"
                          checked={profile.notifyOffers ?? true}
                          onChange={(e) =>
                            onUpdateProfile({
                              ...profile,
                              notifyOffers: e.target.checked,
                            })
                          }
                          className="w-4 h-4 accent-[#0d72eb] cursor-pointer"
                        />
                      </label>

                      <label className="flex items-center justify-between py-1.5 cursor-pointer">
                        <span className="inline-flex items-center gap-2 text-[12.5px] text-slate-700 dark:text-slate-300">
                          <KeyRound className="w-4 h-4 text-emerald-500" />
                          <span>Two-Factor Security Lock</span>
                        </span>
                        <input
                          type="checkbox"
                          checked={profile.twoFactorEnabled ?? false}
                          onChange={(e) =>
                            onUpdateProfile({
                              ...profile,
                              twoFactorEnabled: e.target.checked,
                            })
                          }
                          className="w-4 h-4 accent-[#0d72eb] cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="bg-[#0d72eb] hover:bg-[#095bc2] text-white px-5 py-2 rounded-lg text-[13px] font-semibold cursor-pointer"
                    >
                      Save Settings
                    </button>
                    {savedNotice && (
                      <span className="text-[12.5px] font-semibold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        Saved
                      </span>
                    )}
                  </div>
                </form>

                {/* Saved Delivery Addresses */}
                <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
                  <h4 className="text-[15px] font-bold text-[#162235] dark:text-white">
                    Saved Delivery Addresses
                  </h4>
                  <div className="space-y-2.5 max-h-60 overflow-y-auto">
                    {profile.addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className={`p-3 rounded-lg border flex items-center justify-between gap-3 ${
                          addr.isDefault
                            ? 'border-[#0d72eb] bg-[#f1f7ff] dark:bg-sky-950/40'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSetDefaultAddress(addr.id)}
                          className="text-left flex-1 cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-bold text-[#162235] dark:text-white">
                              {addr.label}
                            </span>
                            {addr.isDefault && (
                              <span className="text-[10.5px] font-bold text-[#0d72eb] dark:text-sky-300">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-[12px] text-slate-600 dark:text-slate-300">
                            {addr.street}, {addr.city}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProfile({
                              ...profile,
                              addresses: profile.addresses.filter((a) => a.id !== addr.id),
                            })
                          }
                          aria-label="Delete address"
                          className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={handleAddAddress}
                    className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={newLabel}
                        onChange={(e) => setNewLabel(e.target.value)}
                        placeholder="Label (Home, Office)"
                        className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#162235] dark:text-slate-100 text-[12.5px] focus:outline-none focus:border-[#0d72eb]"
                      />
                      <input
                        type="text"
                        value={newCity}
                        onChange={(e) => setNewCity(e.target.value)}
                        placeholder="City"
                        className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#162235] dark:text-slate-100 text-[12.5px] focus:outline-none focus:border-[#0d72eb]"
                      />
                    </div>
                    <ShippingAddressMap
                      address={newStreet}
                      onAddressChange={setNewStreet}
                      coordinates={newCoords}
                      onCoordinatesChange={setNewCoords}
                      required
                      rows={2}
                      label="Street Address & Google Map Device Location"
                      placeholder="Write street, house, area or use device location..."
                      compact
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 bg-slate-900 dark:bg-[#0d72eb] hover:bg-slate-800 dark:hover:bg-[#095bc2] text-white px-4 py-2 rounded-lg text-[12px] font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Address</span>
                    </button>
                  </form>
                </div>
              </div>
            )}

            {tab === 'account' && (
              <div className="max-w-md mx-auto bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                {hasOfficialAdminAccess ? (
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-[14px]">
                        <Shield className="w-4 h-4" />
                        <span>Official Admin Control Active</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleAdminSignOut()}
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab('admin')}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-[13px] font-semibold cursor-pointer"
                    >
                      Open Admin Control Panel
                    </button>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div className="text-[12px] text-slate-600 dark:text-slate-300">
                      <p className="font-bold text-[#162235] dark:text-white">
                        Standard Member Permission
                      </p>
                      <p className="mt-0.5">
                        Admin Control Panel and Creator Code access are locked exclusively to Official Admin <span className="font-semibold">Zilani Ahamed</span>.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthMessage(null);
                    }}
                    className={`flex-1 py-2 rounded-md text-[12.5px] font-semibold cursor-pointer ${
                      authMode === 'login'
                        ? 'bg-white dark:bg-slate-900 text-[#162235] dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Sign In / Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setAuthMessage(null);
                    }}
                    className={`flex-1 py-2 rounded-md text-[12.5px] font-semibold cursor-pointer ${
                      authMode === 'signup'
                        ? 'bg-white dark:bg-slate-900 text-[#162235] dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Activate Account
                  </button>
                  {!adminConfigured && (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('adminSetup');
                        if (!isOfficialAdminIdentifier(authIdentifier)) {
                          setAuthIdentifier(OFFICIAL_ADMIN_EMAIL);
                        }
                        setAuthMessage(null);
                      }}
                      className={`flex-1 py-2 rounded-md text-[12px] font-semibold cursor-pointer ${
                        authMode === 'adminSetup'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      Admin Setup
                    </button>
                  )}
                </div>

                <form onSubmit={(e) => void handleAccountSubmit(e)} className="space-y-3.5">
                  {authMode === 'signup' && (
                    <div>
                      <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Full Name
                      </label>
                      <input
                        required
                        type="text"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#162235] dark:text-slate-100 text-[13px] focus:outline-none focus:border-[#0d72eb]"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Username or Email
                    </label>
                    <input
                      required
                      type="text"
                      value={authIdentifier}
                      onChange={(e) => setAuthIdentifier(e.target.value)}
                      placeholder={
                        authMode === 'adminSetup'
                          ? `${OFFICIAL_ADMIN_USERNAME} or ${OFFICIAL_ADMIN_EMAIL}`
                          : 'Username or email'
                      }
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#162235] dark:text-slate-100 text-[13px] focus:outline-none focus:border-[#0d72eb]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {authMode === 'adminSetup' ? 'Set Official Admin Password (min 8 chars)' : 'Password'}
                    </label>
                    <input
                      required
                      type="password"
                      minLength={authMode === 'adminSetup' ? 8 : 6}
                      value={authPass}
                      onChange={(e) => setAuthPass(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#162235] dark:text-slate-100 text-[13px] focus:outline-none focus:border-[#0d72eb]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className={`w-full py-2.5 rounded-lg text-[13.5px] font-semibold text-white cursor-pointer disabled:opacity-60 ${
                      authMode === 'adminSetup'
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : 'bg-[#0d72eb] hover:bg-[#095bc2]'
                    }`}
                  >
                    {authSubmitting
                      ? 'Activating...'
                      : authMode === 'signup'
                        ? 'Activate Account & Open Profile'
                        : authMode === 'adminSetup'
                          ? 'Activate Official Admin'
                          : 'Sign In'}
                  </button>
                  {authMessage && (
                    <p
                      className={`text-center text-[12.5px] font-semibold ${
                        authMessage.type === 'ok'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {authMessage.text}
                    </p>
                  )}
                </form>
              </div>
            )}

            {tab === 'admin' && hasOfficialAdminAccess && (
              <div className="space-y-5">
                {/* Admin Header & Sub-Tabs */}
                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-[15px] font-extrabold text-[#162235] dark:text-white">
                        Official Admin Control Panel
                      </h4>
                      <p className="text-[12px] text-slate-500 dark:text-slate-400">
                        Verified access for {OFFICIAL_ADMIN_NAME} ({OFFICIAL_ADMIN_EMAIL}) &middot; Other accounts blocked
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[
                      { id: 'products', label: `Products (${products.length})` },
                      { id: 'orders', label: `Orders (${orders.length})` },
                      { id: 'permissions', label: 'Permissions' },
                      { id: 'code', label: 'Code, Wapka & WP' },
                    ].map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() =>
                          setAdminSection(
                            sub.id as 'products' | 'orders' | 'permissions' | 'code'
                          )
                        }
                        className={`px-3 py-1.5 rounded-lg text-[12px] font-bold cursor-pointer ${
                          adminSection === sub.id
                            ? 'bg-[#0d72eb] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                </div>

                {adminSection === 'products' && (
                  <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-5">
                    {/* Add New Product */}
                    <form
                      onSubmit={handleAddAdminProduct}
                      className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3 h-fit"
                    >
                      <h5 className="text-[14px] font-bold text-[#162235] dark:text-white flex items-center gap-1.5">
                        <Plus className="w-4 h-4 text-[#0d72eb]" />
                        <span>Add New Product</span>
                      </h5>

                      <input
                        type="text"
                        required
                        value={newProdTitle}
                        onChange={(e) => setNewProdTitle(e.target.value)}
                        placeholder="Product Title"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[12.5px] text-[#162235] dark:text-slate-100 focus:outline-none focus:border-[#0d72eb]"
                      />

                      <select
                        value={newProdCat}
                        onChange={(e) =>
                          setNewProdCat(e.target.value as Exclude<CategorySlug, 'all'>)
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[12.5px] text-[#162235] dark:text-slate-100 focus:outline-none"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-0.5">
                            Price ($)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            required
                            value={newProdPrice}
                            onChange={(e) => setNewProdPrice(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[12.5px] text-[#162235] dark:text-slate-100"
                          />
                        </div>
                        <div>
                          <label className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-0.5">
                            Old ($)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={newProdOldPrice}
                            onChange={(e) => setNewProdOldPrice(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[12.5px] text-[#162235] dark:text-slate-100"
                          />
                        </div>
                        <div>
                          <label className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-0.5">
                            Stock
                          </label>
                          <input
                            type="number"
                            value={newProdStock}
                            onChange={(e) => setNewProdStock(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[12.5px] text-[#162235] dark:text-slate-100"
                          />
                        </div>
                      </div>

                      <textarea
                        rows={2}
                        value={newProdDesc}
                        onChange={(e) => setNewProdDesc(e.target.value)}
                        placeholder="Short description..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[12.5px] text-[#162235] dark:text-slate-100 resize-none"
                      />

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => adminProdPhotoInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[12px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          <ImagePlus className="w-3.5 h-3.5" />
                          <span>{newProdImage ? 'Photo Ready' : 'Upload Photo'}</span>
                        </button>

                        <label className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newProdFeatured}
                            onChange={(e) => setNewProdFeatured(e.target.checked)}
                            className="accent-[#0d72eb]"
                          />
                          <span>Featured</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-[#0d72eb] hover:bg-[#095bc2] text-white py-2 rounded-lg text-[13px] font-semibold cursor-pointer"
                      >
                        Publish Product
                      </button>
                    </form>

                    {/* Manage Catalog */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <h5 className="text-[14px] font-bold text-[#162235] dark:text-white flex items-center gap-1.5">
                          <Package className="w-4 h-4 text-[#0d72eb]" />
                          <span>Live Catalog Editor</span>
                        </h5>
                        <button
                          type="button"
                          onClick={() => onUpdateProducts(PRODUCTS)}
                          className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0d72eb] cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset Defaults</span>
                        </button>
                      </div>

                      <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                        {products.map((prod) => (
                          <div
                            key={prod.id}
                            className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-[#f8fafc] dark:bg-slate-800/60 flex flex-wrap items-center justify-between gap-3"
                          >
                            <div className="min-w-[160px] flex-1">
                              <p className="text-[13px] font-bold text-[#162235] dark:text-white">
                                {prod.title}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">
                                {prod.category}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap">
                              <label className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                <span>$</span>
                                <input
                                  type="number"
                                  step="0.01"
                                  value={prod.priceUsd}
                                  onChange={(e) =>
                                    handleAdminUpdateProduct(prod.id, {
                                      priceUsd: Math.max(0.5, Number(e.target.value) || 0.5),
                                    })
                                  }
                                  className="w-16 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[12px] text-[#162235] dark:text-white tabular-nums"
                                />
                              </label>

                              <label className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                <span>Off%</span>
                                <input
                                  type="number"
                                  min={0}
                                  max={90}
                                  value={prod.discountPercent}
                                  onChange={(e) =>
                                    handleAdminUpdateProduct(prod.id, {
                                      discountPercent: Math.min(
                                        90,
                                        Math.max(0, Number(e.target.value) || 0)
                                      ),
                                    })
                                  }
                                  className="w-12 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[12px] text-[#162235] dark:text-white tabular-nums"
                                />
                              </label>

                              <label className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                <span>Qty</span>
                                <input
                                  type="number"
                                  min={0}
                                  value={prod.stock}
                                  onChange={(e) =>
                                    handleAdminUpdateProduct(prod.id, {
                                      stock: Math.max(0, Number(e.target.value) || 0),
                                    })
                                  }
                                  className="w-12 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[12px] text-[#162235] dark:text-white tabular-nums"
                                />
                              </label>

                              <button
                                type="button"
                                onClick={() =>
                                  handleAdminUpdateProduct(prod.id, {
                                    featured: !prod.featured,
                                  })
                                }
                                className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                                  prod.featured
                                    ? 'bg-[#eef6ff] dark:bg-sky-950/60 text-[#0d72eb] dark:text-sky-300'
                                    : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {prod.featured ? 'Featured' : 'Standard'}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleAdminDeleteProduct(prod.id)}
                                aria-label={`Delete ${prod.title}`}
                                className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {adminSection === 'orders' && (
                  <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
                    <h5 className="text-[14px] font-bold text-[#162235] dark:text-white">
                      Order Fulfillment Control
                    </h5>
                    <div className="space-y-2.5">
                      {orders.map((order) => (
                        <div
                          key={order.id}
                          className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-[#f8fafc] dark:bg-slate-800/60 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-[13.5px] font-bold text-[#162235] dark:text-white tabular-nums">
                              #{order.id} &middot; {formatPrice(order.totalUsd, currency)}
                            </p>
                            <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                              {order.date} &middot; {PAYMENT_LABELS[order.paymentMethod]} &middot;{' '}
                              {order.shippingAddress}
                            </p>
                          </div>

                          <select
                            value={order.status}
                            onChange={(e) =>
                              onUpdateOrderStatus(
                                order.id,
                                e.target.value as OrderRecord['status']
                              )
                            }
                            aria-label={`Order ${order.id} status`}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[12.5px] font-semibold text-[#162235] dark:text-white cursor-pointer"
                          >
                            {steps.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {adminSection === 'permissions' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
                      <h5 className="text-[14px] font-bold text-[#162235] dark:text-white flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        <span>Official Admin Permission Lock</span>
                      </h5>
                      <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-1">
                        <p className="text-[12.5px] font-bold text-emerald-800 dark:text-emerald-300">
                          {OFFICIAL_ADMIN_NAME} ({OFFICIAL_ADMIN_EMAIL})
                        </p>
                        <p className="text-[11.5px] text-emerald-700 dark:text-emerald-400">
                          Status: Official Main Admin — Full Control &amp; Code Access Granted
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 space-y-1">
                        <p className="text-[12.5px] font-bold text-rose-800 dark:text-rose-300">
                          All Other Accounts &amp; New Signups
                        </p>
                        <p className="text-[11.5px] text-rose-700 dark:text-rose-400">
                          Status: Admin Panel Permission Removed &amp; Blocked automatically
                        </p>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
                      <h5 className="text-[14px] font-bold text-[#162235] dark:text-white">
                        Account Tier, Merchant Wallet &amp; Mode
                      </h5>
                      <div className="flex items-center justify-between">
                        <span className="text-[12.5px] text-slate-600 dark:text-slate-300">
                          Membership Tier
                        </span>
                        <select
                          value={profile.membershipTier}
                          onChange={(e) =>
                            onUpdateProfile({
                              ...profile,
                              membershipTier: e.target.value as 'Standard' | 'Gold VIP',
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[12px] font-semibold text-[#162235] dark:text-white"
                        >
                          <option value="Gold VIP">Gold VIP</option>
                          <option value="Standard">Standard</option>
                        </select>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[12.5px] text-slate-600 dark:text-slate-300">
                          Public Directory Visibility
                        </span>
                        <input
                          type="checkbox"
                          checked={profile.isPublic}
                          onChange={(e) =>
                            onUpdateProfile({ ...profile, isPublic: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#0d72eb] cursor-pointer"
                        />
                      </div>
                      <p className="text-[12.5px] text-slate-600 dark:text-slate-300 pt-1">
                        bKash / Nagad Merchant Wallet:{' '}
                        <span className="font-extrabold text-[#162235] dark:text-white tabular-nums">
                          {MERCHANT_WALLET_NUMBER}
                        </span>
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[12.5px] text-slate-600 dark:text-slate-300">
                          Storefront Mode
                        </span>
                        <button
                          type="button"
                          onClick={onToggleTheme}
                          className="px-3 py-1.5 rounded-lg bg-[#0d72eb] text-white text-[12px] font-semibold cursor-pointer"
                        >
                          {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {adminSection === 'code' && (() => {
                  const activeWpFile =
                    WP_THEME_FILES.find((f) => f.id === selectedWpFileId) || WP_THEME_FILES[0];
                  const activeWapkaFile =
                    WAPKA_FILES.find((f) => f.id === selectedWapkaFileId) || WAPKA_FILES[0];
                  const activePreviewHtml =
                    previewSource === 'wapka' ? WAPKA_ALL_IN_ONE_CODE : SINGLE_FILE_PREVIEW_DEMO;
                  const activePreviewFile =
                    previewSource === 'wapka'
                      ? 'tdf24-wapka-all-in-one.html'
                      : 'tdf24-shop-preview-demo.html';
                  return (
                    <div className="space-y-4">
                      {/* Website Code & Zero Hidden Third-Party Permission Verification */}
                      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h5 className="text-[14px] font-bold text-[#162235] dark:text-white flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-emerald-500" />
                            <span>100% First-Party Code &amp; Security Check (Zero Hidden Permissions)</span>
                          </h5>
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                            No Third-Party Scripts
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {WAPKA_SECURITY_CHECKS.map((chk) => (
                            <div
                              key={chk.id}
                              className="p-3 rounded-lg border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[12.5px] font-bold text-[#162235] dark:text-white">
                                  {chk.label}
                                </span>
                                <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-300">
                                  Verified
                                </span>
                              </div>
                              <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                                {chk.detail}
                              </p>
                            </div>
                          ))}
                          {WEBSITE_CODE_AUDIT.map((audit) => (
                            <div
                              key={audit.id}
                              className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-[#f8fafc] dark:bg-slate-800/60 space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[12.5px] font-bold text-[#162235] dark:text-white">
                                  {audit.area}
                                </span>
                                <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#eef6ff] dark:bg-sky-950/70 text-[#0d72eb] dark:text-sky-300">
                                  {audit.status}
                                </span>
                              </div>
                              <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                                {audit.summary}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Live Interactive Preview (Wapka All-in-One & Storefront Demo) */}
                      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h5 className="text-[14px] font-bold text-[#162235] dark:text-white flex items-center gap-1.5">
                              <Eye className="w-4 h-4 text-[#0d72eb]" />
                              <span>Live Preview Demo (Wapka.org &amp; Single-File Storefront)</span>
                            </h5>
                            <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                              Interactive preview with Wapka Pseudotags, HTML5, CSS3, self-contained JS + jQuery helpers, 20 products, 15/page Next bar &amp; account gate.
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPreviewSource('wapka')}
                              className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold cursor-pointer ${
                                previewSource === 'wapka'
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              Wapka Build
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewSource('demo')}
                              className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold cursor-pointer ${
                                previewSource === 'demo'
                                  ? 'bg-[#09172b] dark:bg-[#0d72eb] text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              Storefront Demo
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewViewport('desktop')}
                              className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                                previewViewport === 'desktop'
                                  ? 'bg-[#09172b] dark:bg-[#0d72eb] text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <Monitor className="w-3.5 h-3.5" />
                              <span>Desktop</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewViewport('mobile')}
                              className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                                previewViewport === 'mobile'
                                  ? 'bg-[#09172b] dark:bg-[#0d72eb] text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <Smartphone className="w-3.5 h-3.5" />
                              <span>Mobile</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowLivePreview((prev) => !prev)}
                              className="px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold bg-slate-100 dark:bg-slate-800 text-[#162235] dark:text-slate-200 cursor-pointer"
                            >
                              {showLivePreview ? 'Hide Preview' : 'Show Preview'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyWpCode('live-preview-copy', activePreviewHtml)
                              }
                              className="px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold bg-slate-100 dark:bg-slate-800 text-[#162235] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                            >
                              {copiedWpFileId === 'live-preview-copy' ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy HTML</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDownloadWpFile(activePreviewFile, activePreviewHtml)
                              }
                              className="px-3 py-1.5 rounded-lg text-[11.5px] font-semibold bg-[#0d72eb] hover:bg-[#095bc2] text-white inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download</span>
                            </button>
                          </div>
                        </div>

                        {showLivePreview && (
                          <div className="bg-slate-100 dark:bg-slate-950 rounded-xl p-2 sm:p-3 border border-slate-200 dark:border-slate-800 flex justify-center">
                            <iframe
                              title="TDF24.SHOP Live Preview Demo"
                              srcDoc={activePreviewHtml}
                              sandbox="allow-scripts allow-forms"
                              className={`h-[520px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white transition-all duration-200 ${
                                previewViewport === 'mobile' ? 'w-[390px] max-w-full' : 'w-full'
                              }`}
                            />
                          </div>
                        )}
                      </div>

                      {/* Wapka.org Complete Builder Modules (Pseudotags, HTML5, CSS3, JS + jQuery) */}
                      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h5 className="text-[14px] font-bold text-[#162235] dark:text-white flex items-center gap-1.5">
                              <Layers className="w-4 h-4 text-emerald-500" />
                              <span>Wapka.org Modular Code (Pseudotags, HTML5, CSS3, JS &amp; jQuery)</span>
                            </h5>
                            <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                              Paste each section into its exact Wapka.org panel slot, or use the complete single combined file at the bottom.
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap border-b border-slate-100 dark:border-slate-800 pb-2.5">
                          {WAPKA_FILES.map((wfile) => (
                            <button
                              key={wfile.id}
                              type="button"
                              onClick={() => setSelectedWapkaFileId(wfile.id)}
                              className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer ${
                                activeWapkaFile.id === wfile.id
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {wfile.step}: {wfile.filename}
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                          <div>
                            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                              Wapka Location: {activeWapkaFile.wapkaTarget}
                            </span>
                            <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                              {activeWapkaFile.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyWpCode(activeWapkaFile.id, activeWapkaFile.code)
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#162235] dark:text-white font-semibold cursor-pointer"
                            >
                              {copiedWpFileId === activeWapkaFile.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy Code</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDownloadWpFile(activeWapkaFile.filename, activeWapkaFile.code)
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download</span>
                            </button>
                          </div>
                        </div>

                        <pre className="p-4 rounded-xl bg-[#09172b] text-slate-100 text-[11.5px] leading-relaxed overflow-x-auto max-h-96 font-mono border border-slate-800">
                          <code>{activeWapkaFile.code}</code>
                        </pre>
                      </div>

                      {/* Creator Code & WordPress Theme Exporter */}
                      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h5 className="text-[14px] font-bold text-[#162235] dark:text-white flex items-center gap-1.5">
                              <Code2 className="w-4 h-4 text-[#0d72eb]" />
                              <span>WordPress Theme &amp; Storefront Creator Code</span>
                            </h5>
                            <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                              Official admin creator code matching your live storefront vision with fixed WooCommerce &amp; admin permissions.
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap border-b border-slate-100 dark:border-slate-800 pb-2.5">
                          {WP_THEME_FILES.map((file) => (
                            <button
                              key={file.id}
                              type="button"
                              onClick={() => setSelectedWpFileId(file.id)}
                              className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer ${
                                activeWpFile.id === file.id
                                  ? 'bg-[#09172b] dark:bg-[#0d72eb] text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {file.filename}
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                          <div>
                            <span className="font-mono font-bold text-[#0d72eb] dark:text-sky-400">
                              {activeWpFile.path}
                            </span>
                            <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                              {activeWpFile.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => void handleCopyWpCode(activeWpFile.id, activeWpFile.code)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#162235] dark:text-white font-semibold cursor-pointer"
                            >
                              {copiedWpFileId === activeWpFile.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy Code</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDownloadWpFile(activeWpFile.filename, activeWpFile.code)
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d72eb] hover:bg-[#095bc2] text-white font-semibold cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download</span>
                            </button>
                          </div>
                        </div>

                        <pre className="p-4 rounded-xl bg-[#09172b] text-slate-100 text-[11.5px] leading-relaxed overflow-x-auto max-h-96 font-mono border border-slate-800">
                          <code>{activeWpFile.code}</code>
                        </pre>
                      </div>

                      {/* BOTTOM: Complete All-in-One Copy & Paste File for Wapka.org */}
                      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-emerald-300 dark:border-emerald-800 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h5 className="text-[14px] font-bold text-[#162235] dark:text-white flex items-center gap-1.5">
                              <Code2 className="w-4 h-4 text-emerald-500" />
                              <span>All Code in One File — Copy &amp; Paste for Wapka.org (tdf24-wapka-all-in-one.html)</span>
                            </h5>
                            <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                              Complete HTML5 + CSS3 + JS &amp; jQuery + Wapka Pseudotags combined into one file with zero external scripts or hidden third-party permissions. Ready to copy &amp; post directly on wapka.org.
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyWpCode('wapka-bottom-all-in-one', WAPKA_ALL_IN_ONE_CODE)
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[12px] font-bold cursor-pointer"
                            >
                              {copiedWpFileId === 'wapka-bottom-all-in-one' ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Copied All Code</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy Complete All-in-One File</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDownloadWpFile(
                                  'tdf24-wapka-all-in-one.html',
                                  WAPKA_ALL_IN_ONE_CODE
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#09172b] dark:bg-[#0d72eb] text-white text-[12px] font-bold cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download .html</span>
                            </button>
                          </div>
                        </div>

                        <pre className="p-4 rounded-xl bg-[#09172b] text-slate-100 text-[11.5px] leading-relaxed overflow-x-auto max-h-[420px] font-mono border border-slate-800">
                          <code>{WAPKA_ALL_IN_ONE_CODE}</code>
                        </pre>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
            </>
          )}
        </div>
      </div>

      {/* Fullscreen Phone Gallery Photo Lightbox */}
      {galleryPreviewUrl && (
        <div
          onClick={() => setGalleryPreviewUrl(null)}
          className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-4 cursor-pointer"
        >
          <button
            type="button"
            onClick={() => setGalleryPreviewUrl(null)}
            aria-label="Close photo view"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={galleryPreviewUrl}
            alt="Gallery preview"
            className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
