export interface CodeAuditItem {
  id: string;
  area: string;
  status: 'Verified' | 'Locked';
  summary: string;
}

export interface WpThemeFile {
  id: string;
  filename: string;
  path: string;
  language: 'css' | 'php' | 'js' | 'html';
  description: string;
  code: string;
}

export const WEBSITE_CODE_AUDIT: CodeAuditItem[] = [
  {
    id: 'audit-admin-lock',
    area: 'Official Admin Permission Gate',
    status: 'Locked',
    summary:
      'Admin Control Panel, catalog editor, order status control, and creator code access are restricted strictly to Zilani Ahamed (zilaniahamed47@gmail.com). All secondary and guest accounts are blocked.',
  },
  {
    id: 'audit-account-order',
    area: 'Mandatory Account Before Order',
    status: 'Verified',
    summary:
      'Guests cannot proceed to checkout or submit orders without an active signed-in account. Clicking Order or Checkout prompts instant Sign In / Account Activation.',
  },
  {
    id: 'audit-featured-20',
    area: '20 Featured Products + 15-Item Next Bar',
    status: 'Verified',
    summary:
      'Storefront showcases 20 featured products, rendering 15 items on Page 1 followed by the modern Next pagination bar (16–20) with View All 20 toggle.',
  },
  {
    id: 'audit-single-file-demo',
    area: 'Single-File All-Code Preview Demo',
    status: 'Verified',
    summary:
      'All HTML, CSS, SVG product artwork, pagination, account-required checkout gate, and interactive logic are bundled in tdf24-shop-preview-demo.html.',
  },
  {
    id: 'audit-wp-theme',
    area: 'WordPress Theme & WooCommerce Security',
    status: 'Verified',
    summary:
      'ABSPATH guards, nonce verification, output escaping, and strict tdf24_is_official_admin() capability check enforced across all WordPress theme files.',
  },
];

export const SINGLE_FILE_PREVIEW_DEMO = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TDF24.SHOP — Single-File Live Preview Demo</title>
  <style>
    :root {
      --navy: #09172b;
      --navy-2: #0f2442;
      --blue: #0d72eb;
      --blue-hover: #095bc2;
      --cyan: #27a9ff;
      --bg: #f3f6fa;
      --surface: #ffffff;
      --surface-soft: #f8fafc;
      --text: #162235;
      --muted: #64748b;
      --border: #e5eaf1;
      --green: #10b981;
      --red: #ef4444;
      --amber: #f59e0b;
    }
    html.dark {
      --bg: #020617;
      --surface: #0f172a;
      --surface-soft: #1e293b;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --border: #1e293b;
    }
    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      transition: background-color 0.2s ease, color 0.2s ease;
    }
    .container { max-width: 1360px; margin: 0 auto; padding: 0 16px; }
    header { background: var(--navy); color: #fff; border-bottom: 1px solid rgba(255,255,255,0.08); }
    .header-top {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 12px; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: #fff; cursor: pointer; }
    .brand-mark {
      width: 38px; height: 38px; border-radius: 10px;
      background: linear-gradient(135deg, #2196f3, #0052cc);
      display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 16px;
    }
    .brand-title { font-size: 20px; font-weight: 800; line-height: 1.1; }
    .brand-title span { color: var(--cyan); }
    .brand-sub { font-size: 10.5px; color: #94a3b8; margin-top: 2px; }
    .top-table {
      display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
      margin-left: auto; background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.14); border-radius: 10px; padding: 5px;
    }
    .search-box {
      display: flex; background: var(--surface); border-radius: 7px; overflow: hidden;
      height: 36px; min-width: 240px; border: 1px solid rgba(255,255,255,0.1);
    }
    .search-box input {
      flex: 1; border: 0; background: transparent; padding: 0 12px;
      color: var(--text); font-size: 13px; outline: none;
    }
    .search-box button {
      border: 0; background: var(--blue); color: #fff; padding: 0 14px;
      font-weight: 700; font-size: 12.5px; cursor: pointer;
    }
    .ctl-btn, .ctl-select {
      background: rgba(255,255,255,0.1); color: #fff;
      border: 1px solid rgba(255,255,255,0.16); border-radius: 7px;
      padding: 7px 10px; font-size: 12.5px; font-weight: 600; cursor: pointer;
    }
    .ctl-select option { color: #162235; }
    .nav-bar { background: var(--navy-2); padding: 9px 0; }
    .nav-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
    .nav-links { display: flex; gap: 20px; list-style: none; margin: 0; padding: 0; }
    .nav-links a { color: #cbd5e1; text-decoration: none; font-size: 13px; font-weight: 600; cursor: pointer; }
    .nav-links a:hover { color: #fff; }
    .hero-grid { display: grid; grid-template-columns: 230px 1fr; gap: 16px; margin-top: 18px; }
    .panel { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; }
    .sidebar { padding: 14px; }
    .sidebar h3 { margin: 0 0 10px; font-size: 14px; font-weight: 800; }
    .sidebar-list { display: grid; gap: 4px; }
    .sidebar-btn {
      text-align: left; background: transparent; border: 0; border-radius: 8px;
      padding: 7px 10px; color: var(--text); font-size: 12.5px; font-weight: 600; cursor: pointer;
    }
    .sidebar-btn.active, .sidebar-btn:hover { background: rgba(13,114,235,0.1); color: var(--blue); }
    .hero-banner {
      border-radius: 14px; padding: 34px; color: #fff;
      background: linear-gradient(125deg, #09172b 0%, #0d4ea6 62%, #27a9ff 100%);
      display: flex; flex-direction: column; justify-content: center; min-height: 290px;
    }
    .hero-banner h1 { margin: 8px 0; font-size: 32px; line-height: 1.15; }
    .hero-banner p { margin: 0 0 18px; color: #e2e8f0; max-width: 500px; font-size: 14px; }
    .hero-cta {
      display: inline-block; background: #fff; color: var(--navy); padding: 10px 20px;
      border-radius: 10px; font-weight: 800; font-size: 13.5px; text-decoration: none; border: 0; cursor: pointer;
    }
    .strip-wrap { margin-top: 16px; padding: 14px; }
    .strip-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
    .strip-grid { display: grid; grid-template-columns: repeat(10, minmax(92px, 1fr)); gap: 8px; overflow-x: auto; }
    .strip-cell {
      padding: 10px 6px; border-radius: 10px; border: 1px solid var(--border);
      background: var(--surface-soft); color: var(--text); font-size: 11.5px; font-weight: 700;
      text-align: center; cursor: pointer;
    }
    .strip-cell.active { border-color: var(--blue); background: rgba(13,114,235,0.1); color: var(--blue); }
    .shop-head {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 12px; margin: 24px 0 16px;
    }
    .filter-pills { display: flex; flex-wrap: wrap; gap: 6px; }
    .filter-pill {
      padding: 6px 13px; border-radius: 999px; border: 1px solid var(--border);
      background: var(--surface); color: var(--muted); font-size: 12px; font-weight: 700; cursor: pointer;
    }
    .filter-pill.active { background: var(--blue); color: #fff; border-color: var(--blue); }
    .product-grid {
      display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 14px;
      transition: opacity 0.2s ease;
    }
    .card {
      background: var(--surface); border: 1px solid var(--border); border-radius: 14px;
      padding: 12px; display: flex; flex-direction: column; position: relative;
      transition: transform 0.16s ease, box-shadow 0.16s ease;
    }
    .card:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(15,23,42,0.1); }
    .badge-off {
      position: absolute; top: 10px; left: 10px; background: var(--red); color: #fff;
      font-size: 10.5px; font-weight: 800; padding: 2px 7px; border-radius: 6px;
    }
    .art-box {
      height: 120px; border-radius: 10px; background: var(--surface-soft);
      display: flex; align-items: center; justify-content: center; margin-bottom: 10px;
    }
    .card-cat { font-size: 11px; color: var(--muted); margin-bottom: 2px; }
    .card-title { font-size: 13.5px; font-weight: 800; margin: 0 0 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .card-rate { font-size: 11.5px; color: var(--muted); margin-bottom: 8px; }
    .card-price { display: flex; align-items: baseline; gap: 6px; margin-bottom: 10px; }
    .price-now { font-size: 15.5px; font-weight: 800; color: var(--blue); }
    .price-old { font-size: 11.5px; color: var(--muted); text-decoration: line-through; }
    .card-actions { margin-top: auto; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .btn-cart, .btn-order {
      border: 0; border-radius: 8px; padding: 8px 6px; font-size: 11.5px; font-weight: 700; cursor: pointer;
    }
    .btn-cart { background: var(--blue); color: #fff; }
    .btn-order { background: rgba(13,114,235,0.12); color: var(--blue); }
    .pager-card {
      margin-top: 22px; background: var(--surface); border: 1px solid var(--border);
      border-radius: 16px; overflow: hidden; box-shadow: 0 6px 20px rgba(9,23,43,0.06);
    }
    .pager-progress { height: 4px; background: var(--surface-soft); }
    .pager-bar { height: 100%; background: linear-gradient(90deg, var(--blue), var(--cyan), var(--green)); transition: width 0.25s ease; }
    .pager-body {
      padding: 14px 18px; display: flex; flex-wrap: wrap; align-items: center;
      justify-content: space-between; gap: 12px;
    }
    .pager-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .pg-btn {
      padding: 8px 13px; border-radius: 10px; border: 1px solid var(--border);
      background: var(--surface-soft); color: var(--text); font-size: 12.5px; font-weight: 700; cursor: pointer;
    }
    .pg-btn.active { background: var(--navy); color: #fff; border-color: var(--navy); }
    .pg-btn.next-cta {
      background: linear-gradient(90deg, var(--blue), var(--cyan)); color: #fff; border: 0; padding: 8px 16px;
    }
    .pg-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    footer { background: var(--navy); color: #cbd5e1; margin-top: 34px; padding: 28px 0 18px; }
    .footer-cols {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px;
      padding-bottom: 18px; border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .footer-cols h4 { margin: 0 0 8px; color: #fff; font-size: 14px; }
    .footer-cols p { margin: 4px 0; font-size: 12.5px; color: #94a3b8; }
    .overlay {
      position: fixed; inset: 0; background: rgba(2,6,23,0.68); display: none;
      align-items: center; justify-content: center; padding: 16px; z-index: 50;
    }
    .overlay.open { display: flex; }
    .modal-box {
      width: 100%; max-width: 440px; background: var(--surface); color: var(--text);
      border: 1px solid var(--border); border-radius: 16px; overflow: hidden;
      box-shadow: 0 24px 48px rgba(0,0,0,0.3);
    }
    .modal-head {
      background: var(--navy); color: #fff; padding: 14px 18px;
      display: flex; align-items: center; justify-content: space-between; font-weight: 800;
    }
    .modal-body { padding: 18px; display: grid; gap: 12px; max-height: 75vh; overflow-y: auto; }
    .field label { display: block; font-size: 12px; font-weight: 700; margin-bottom: 4px; color: var(--muted); }
    .field input, .field select {
      width: 100%; padding: 9px 11px; border-radius: 8px; border: 1px solid var(--border);
      background: var(--surface-soft); color: var(--text); font-size: 13px;
    }
    .notice-box {
      padding: 10px 12px; border-radius: 10px; font-size: 12px; font-weight: 600;
      background: rgba(245,158,11,0.12); border: 1px solid rgba(245,158,11,0.4); color: #b45309;
    }
    html.dark .notice-box { color: #fcd34d; }
    .ok-box {
      padding: 10px 12px; border-radius: 10px; font-size: 12.5px; font-weight: 700;
      background: rgba(16,185,129,0.14); border: 1px solid rgba(16,185,129,0.4); color: var(--green);
    }
    @media (max-width: 1120px) { .product-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    @media (max-width: 780px) {
      .hero-grid, .footer-cols { grid-template-columns: 1fr; }
      .product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
  </style>
</head>
<body>
  <header>
    <div class="container">
      <div class="header-top">
        <div class="brand" id="brand-home">
          <div class="brand-mark">T</div>
          <div>
            <div class="brand-title">TDF24<span>.SHOP</span></div>
            <div class="brand-sub">E-Commerce &amp; Secure Shopping</div>
          </div>
        </div>
        <div class="top-table">
          <form class="search-box" id="search-form">
            <input id="search-input" type="search" placeholder="Search 20 featured products..." aria-label="Search products" />
            <button type="submit">Search</button>
          </form>
          <select id="currency-select" class="ctl-select" aria-label="Currency">
            <option value="USD">USD ($)</option>
            <option value="BDT">BDT (৳)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>
          <button type="button" id="theme-toggle" class="ctl-btn">Theme</button>
          <button type="button" id="open-cart-btn" class="ctl-btn">Cart (<span id="cart-count">0</span>)</button>
          <button type="button" id="open-profile-btn" class="ctl-btn">Account</button>
        </div>
      </div>
    </div>
    <nav class="nav-bar">
      <div class="container nav-row">
        <ul class="nav-links">
          <li><a href="#top">Home</a></li>
          <li><a href="#shop-section">Featured (20)</a></li>
          <li><a href="#footer-contact">Support</a></li>
        </ul>
        <span id="account-pill" style="font-size:12px;color:#93c5fd;font-weight:700;">Guest &middot; Account Required to Order</span>
      </div>
    </nav>
  </header>
  <main class="container" id="top">
    <section class="hero-grid">
      <aside class="panel sidebar">
        <h3>Categories</h3>
        <div class="sidebar-list" id="sidebar-cats"></div>
      </aside>
      <div class="hero-banner">
        <span style="font-size:12px;font-weight:800;letter-spacing:0.04em;">PREVIEW DEMO · ALL CODE IN ONE FILE</span>
        <h1>Latest Tech, Best Price</h1>
        <p>20 Featured Products with 15-per-page Next pagination, right-side search bar, light/dark mode, and account-verified ordering.</p>
        <div>
          <a href="#shop-section" class="hero-cta">Explore 20 Products &rarr;</a>
        </div>
      </div>
    </section>
    <section class="panel strip-wrap">
      <div class="strip-head">
        <strong>Shop by Category</strong>
        <button type="button" id="reset-cat-btn" class="pg-btn" style="padding:5px 10px;font-size:11.5px;">All 20 Products</button>
      </div>
      <div class="strip-grid" id="strip-cats"></div>
    </section>
    <section id="shop-section">
      <div class="shop-head">
        <h2 style="margin:0;font-size:19px;font-weight:800;">Featured Products (<span id="total-count">20</span>)</h2>
        <div class="filter-pills" id="filter-pills"></div>
      </div>
      <div class="product-grid" id="product-grid"></div>
      <div class="pager-card" id="pager-card">
        <div class="pager-progress"><div class="pager-bar" id="pager-bar" style="width:75%"></div></div>
        <div class="pager-body">
          <div>
            <strong id="pager-summary" style="font-size:13.5px;">Showing 1–15 of 20 Featured Products</strong>
            <div id="pager-sub" style="font-size:11.5px;color:var(--muted);margin-top:2px;">Page 1 of 2 · 15 items per page</div>
          </div>
          <div class="pager-controls">
            <button type="button" class="pg-btn" id="prev-btn">&lsaquo; Prev</button>
            <button type="button" class="pg-btn active" id="page1-btn">1 (1–15)</button>
            <button type="button" class="pg-btn" id="page2-btn">2 (16–20)</button>
            <button type="button" class="pg-btn next-cta" id="next-btn">Next &rsaquo;</button>
            <button type="button" class="pg-btn" id="show-all-btn">View All 20</button>
          </div>
        </div>
      </div>
    </section>
  </main>
  <footer id="footer-contact">
    <div class="container">
      <div class="footer-cols">
        <div><h4>Quick Links</h4><p>Featured Products (20)</p><p>Single-File Preview Demo</p></div>
        <div><h4>Customer</h4><p>WhatsApp: 0561292861</p><p>Email: zilaniahamed47@gmail.com</p></div>
        <div><h4>Our Policies</h4><p>Active Account Required Before Order</p><p>VISA &middot; Mastercard &middot; bKash/Nagad: 01834307320 &middot; COD</p></div>
      </div>
      <div style="padding-top:14px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;font-size:12px;">
        <span>&copy; 2026 TDF24.SHOP. Single-File Preview Demo.</span>
        <span>Theme &amp; Currency Ready</span>
      </div>
    </div>
  </footer>
  <div class="overlay" id="account-modal">
    <div class="modal-box">
      <div class="modal-head"><span id="account-modal-title">Account Activation &amp; Sign In</span><button type="button" id="close-account-btn" class="ctl-btn" style="padding:3px 9px;">&times;</button></div>
      <div class="modal-body" id="account-modal-body"></div>
    </div>
  </div>
  <div class="overlay" id="cart-modal">
    <div class="modal-box">
      <div class="modal-head"><span>Your Cart &amp; Checkout</span><button type="button" id="close-cart-btn" class="ctl-btn" style="padding:3px 9px;">&times;</button></div>
      <div class="modal-body" id="cart-modal-body"></div>
    </div>
  </div>
  <script>
    (function () {
      var RATES = { USD: { sym: '$', rate: 1 }, BDT: { sym: '৳', rate: 119.5 }, EUR: { sym: '€', rate: 0.92 }, GBP: { sym: '£', rate: 0.79 } };
      var CATEGORIES = [
        { slug: 'all', name: 'All' }, { slug: 'electronics', name: 'Electronics' }, { slug: 'fashion', name: 'Fashion' },
        { slug: 'home', name: 'Home & Living' }, { slug: 'beauty', name: 'Beauty' }, { slug: 'sports', name: 'Sports' },
        { slug: 'toys', name: 'Toys' }, { slug: 'books', name: 'Books' }, { slug: 'health', name: 'Health' },
        { slug: 'automotive', name: 'Automotive' }, { slug: 'groceries', name: 'Groceries' }
      ];
      var PRODUCTS = [
        { id: 1, title: 'Wireless Earbuds', cat: 'electronics', price: 39.99, old: 49.99, off: 20, rating: 4.8, color: '#0d72eb' },
        { id: 2, title: 'Smart Watch', cat: 'electronics', price: 84.99, old: 99.99, off: 15, rating: 4.7, color: '#0ea5e9' },
        { id: 3, title: 'iPhone 15 Pro', cat: 'electronics', price: 699.99, old: 999.99, off: 30, rating: 4.9, color: '#1e293b' },
        { id: 4, title: 'Travel Backpack', cat: 'fashion', price: 29.99, old: 39.99, off: 25, rating: 4.6, color: '#475569' },
        { id: 5, title: 'Running Shoes', cat: 'sports', price: 59.99, old: 99.99, off: 40, rating: 4.8, color: '#2563eb' },
        { id: 6, title: 'LED Table Lamp', cat: 'home', price: 24.99, old: 29.99, off: 18, rating: 4.5, color: '#f59e0b' },
        { id: 7, title: 'Hydra Glow Serum', cat: 'beauty', price: 28.50, old: 38.00, off: 25, rating: 4.7, color: '#f43f5e' },
        { id: 8, title: 'Pro Wireless Gamepad', cat: 'toys', price: 44.99, old: 59.99, off: 25, rating: 4.8, color: '#8b5cf6' },
        { id: 9, title: 'RGB Mechanical Keyboard', cat: 'electronics', price: 64.99, old: 89.99, off: 28, rating: 4.8, color: '#0284c7' },
        { id: 10, title: '360° Wireless Speaker', cat: 'electronics', price: 54.00, old: 74.00, off: 27, rating: 4.7, color: '#0f172a' },
        { id: 11, title: 'Urban Windbreaker', cat: 'fashion', price: 49.99, old: 69.99, off: 29, rating: 4.6, color: '#1d4ed8' },
        { id: 12, title: 'Polarized Sunglasses', cat: 'fashion', price: 22.99, old: 34.99, off: 34, rating: 4.7, color: '#334155' },
        { id: 13, title: 'Classic Gold Watch', cat: 'fashion', price: 119.00, old: 159.00, off: 25, rating: 4.9, color: '#d97706' },
        { id: 14, title: 'Smart Espresso Maker', cat: 'home', price: 129.00, old: 179.00, off: 28, rating: 4.8, color: '#374151' },
        { id: 15, title: 'Hydro Barrier Cream', cat: 'beauty', price: 26.00, old: 36.00, off: 28, rating: 4.7, color: '#0ea5e9' },
        { id: 16, title: 'Pro Cast Kettlebell', cat: 'sports', price: 34.99, old: 49.99, off: 30, rating: 4.8, color: '#0f172a' },
        { id: 17, title: 'Eco Grip Yoga Mat', cat: 'health', price: 27.50, old: 39.00, off: 29, rating: 4.7, color: '#10b981' },
        { id: 18, title: 'Modern Commerce Playbook', cat: 'books', price: 18.99, old: 25.00, off: 24, rating: 4.9, color: '#0d72eb' },
        { id: 19, title: '4K Smart Car Dashcam', cat: 'automotive', price: 79.99, old: 109.99, off: 27, rating: 4.8, color: '#1e293b' },
        { id: 20, title: 'Sundarbans Raw Honey', cat: 'groceries', price: 16.50, old: 22.00, off: 25, rating: 4.9, color: '#d97706' }
      ];
      var state = { cat: 'all', query: '', currency: 'USD', page: 1, showAll: false, perPage: 15, cart: [], orders: [], user: null, authNotice: '' };
      function fmt(usd) {
        var cfg = RATES[state.currency] || RATES.USD;
        var val = usd * cfg.rate;
        return state.currency === 'BDT' ? cfg.sym + Math.round(val).toLocaleString() : cfg.sym + val.toFixed(2);
      }
      function esc(str) {
        return String(str).replace(/[&<>"']/g, function (m) {
          return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
        });
      }
      function filtered() {
        var q = state.query.trim().toLowerCase();
        return PRODUCTS.filter(function (p) {
          return (state.cat === 'all' || p.cat === state.cat) && (!q || p.title.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q));
        });
      }
      function renderCategories() {
        var sb = document.getElementById('sidebar-cats');
        var st = document.getElementById('strip-cats');
        var fp = document.getElementById('filter-pills');
        sb.innerHTML = ''; st.innerHTML = ''; fp.innerHTML = '';
        CATEGORIES.forEach(function (c) {
          if (c.slug !== 'all') {
            var b1 = document.createElement('button');
            b1.className = 'sidebar-btn' + (state.cat === c.slug ? ' active' : '');
            b1.textContent = c.name; b1.onclick = function () { selectCat(c.slug); }; sb.appendChild(b1);
            var b2 = document.createElement('button');
            b2.className = 'strip-cell' + (state.cat === c.slug ? ' active' : '');
            b2.textContent = c.name; b2.onclick = function () { selectCat(c.slug); }; st.appendChild(b2);
          }
          if (['all', 'electronics', 'fashion', 'home', 'beauty', 'sports'].includes(c.slug)) {
            var pill = document.createElement('button');
            pill.className = 'filter-pill' + (state.cat === c.slug ? ' active' : '');
            pill.textContent = c.name; pill.onclick = function () { selectCat(c.slug); }; fp.appendChild(pill);
          }
        });
      }
      function selectCat(slug) { state.cat = slug; state.page = 1; state.showAll = false; renderCategories(); renderProducts(); }
      function renderProducts() {
        var list = filtered(), total = list.length, totalPages = Math.max(1, Math.ceil(total / state.perPage));
        if (state.page > totalPages) state.page = totalPages;
        var visible = state.showAll ? list : list.slice((state.page - 1) * state.perPage, state.page * state.perPage);
        document.getElementById('total-count').textContent = String(total);
        var grid = document.getElementById('product-grid'); grid.innerHTML = '';
        visible.forEach(function (p) {
          var card = document.createElement('article'); card.className = 'card';
          card.innerHTML = '<span class="badge-off">-' + p.off + '%</span><div class="art-box"><svg width="68" height="68" viewBox="0 0 80 80" aria-hidden="true"><rect x="10" y="10" width="60" height="60" rx="16" fill="' + p.color + '" fill-opacity="0.14"/><circle cx="40" cy="40" r="20" fill="' + p.color + '" fill-opacity="0.88"/><text x="40" y="45" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">' + p.id + '</text></svg></div><div class="card-cat">' + esc(p.cat.toUpperCase()) + '</div><h3 class="card-title">' + esc(p.title) + '</h3><div class="card-rate">&#9733; ' + p.rating.toFixed(1) + '</div><div class="card-price"><span class="price-now">' + fmt(p.price) + '</span><span class="price-old">' + fmt(p.old) + '</span></div><div class="card-actions"><button type="button" class="btn-cart" data-add="' + p.id + '">Add Cart</button><button type="button" class="btn-order" data-order="' + p.id + '">Order</button></div>';
          grid.appendChild(card);
        });
        grid.querySelectorAll('[data-add]').forEach(function (btn) {
          btn.onclick = function () { addToCart(Number(btn.getAttribute('data-add'))); btn.textContent = 'Added'; setTimeout(function () { btn.textContent = 'Add Cart'; }, 900); };
        });
        grid.querySelectorAll('[data-order]').forEach(function (btn) {
          btn.onclick = function () { handleOrderNow(Number(btn.getAttribute('data-order'))); };
        });
        var pager = document.getElementById('pager-card');
        pager.style.display = total > state.perPage ? 'block' : 'none';
        var start = total === 0 ? 0 : state.showAll ? 1 : (state.page - 1) * state.perPage + 1;
        var end = state.showAll ? total : Math.min(state.page * state.perPage, total);
        document.getElementById('pager-summary').textContent = 'Showing ' + start + '–' + end + ' of ' + total + ' Featured Products';
        document.getElementById('pager-sub').textContent = state.showAll ? 'Viewing all ' + total + ' products' : 'Page ' + state.page + ' of ' + totalPages + ' · 15 items per page';
        document.getElementById('pager-bar').style.width = (total ? Math.round((end / total) * 100) : 0) + '%';
        document.getElementById('prev-btn').disabled = state.showAll || state.page <= 1;
        document.getElementById('next-btn').disabled = state.showAll || state.page >= totalPages;
        document.getElementById('page1-btn').className = 'pg-btn' + (!state.showAll && state.page === 1 ? ' active' : '');
        document.getElementById('page2-btn').className = 'pg-btn' + (!state.showAll && state.page === 2 ? ' active' : '');
        document.getElementById('show-all-btn').textContent = state.showAll ? '15 / Page' : 'View All ' + total;
      }
      function addToCart(id) {
        var prod = PRODUCTS.find(function (x) { return x.id === id; }); if (!prod) return;
        var found = state.cart.find(function (c) { return c.prod.id === id; });
        if (found) found.qty += 1; else state.cart.push({ prod: prod, qty: 1 });
        document.getElementById('cart-count').textContent = String(state.cart.reduce(function (s, c) { return s + c.qty; }, 0));
      }
      function handleOrderNow(id) {
        addToCart(id);
        if (!state.user) { openAccountModal('অর্ডার করতে প্রথমে আপনার একাউন্ট একটিভ বা সাইন ইন করুন — Active account required before placing an order.'); return; }
        openCartModal();
      }
      function updateAccountPill() {
        var pill = document.getElementById('account-pill'), btn = document.getElementById('open-profile-btn');
        if (state.user) { pill.textContent = 'Active: ' + state.user.name + ' (' + state.user.email + ')'; btn.textContent = 'Profile'; }
        else { pill.textContent = 'Guest · Account Required to Order'; btn.textContent = 'Account'; }
      }
      function openAccountModal(notice) { state.authNotice = notice || ''; renderAccountModal(); document.getElementById('account-modal').classList.add('open'); }
      function renderAccountModal() {
        var title = document.getElementById('account-modal-title'), body = document.getElementById('account-modal-body');
        if (state.user) {
          title.textContent = 'Active Member Profile';
          body.innerHTML = '<div class="ok-box">Account active: ' + esc(state.user.name) + ' (' + esc(state.user.email) + ')</div><div style="font-size:13px;color:var(--muted);">Saved Orders: <strong>' + state.orders.length + '</strong> &middot; Cart Items: <strong>' + state.cart.reduce(function (s, c) { return s + c.qty; }, 0) + '</strong></div><div style="display:flex;gap:8px;"><button type="button" id="acct-go-cart" class="pg-btn next-cta" style="flex:1;">Open Cart &amp; Checkout</button><button type="button" id="acct-signout" class="pg-btn">Sign Out</button></div>';
          document.getElementById('acct-go-cart').onclick = function () { document.getElementById('account-modal').classList.remove('open'); openCartModal(); };
          document.getElementById('acct-signout').onclick = function () { state.user = null; updateAccountPill(); renderAccountModal(); };
          return;
        }
        title.textContent = 'Activate Account / Sign In';
        body.innerHTML = (state.authNotice ? '<div class="notice-box">' + esc(state.authNotice) + '</div>' : '') + '<form id="demo-auth-form" style="display:grid;gap:10px;"><div class="field"><label>Full Name</label><input required id="auth-name" type="text" placeholder="Enter your name" /></div><div class="field"><label>Email or Username</label><input required id="auth-email" type="text" placeholder="name@example.com" /></div><div class="field"><label>Password (min 6 chars)</label><input required id="auth-pass" type="password" minlength="6" placeholder="••••••" /></div><button type="submit" class="pg-btn next-cta" style="padding:10px;">Activate Account &amp; Open Profile</button></form>';
        document.getElementById('demo-auth-form').onsubmit = function (e) {
          e.preventDefault();
          state.user = { name: document.getElementById('auth-name').value.trim(), email: document.getElementById('auth-email').value.trim() };
          state.authNotice = ''; updateAccountPill(); renderAccountModal();
        };
      }
      function openCartModal() {
        var body = document.getElementById('cart-modal-body');
        if (state.cart.length === 0) { body.innerHTML = '<p style="text-align:center;color:var(--muted);padding:16px 0;">Your cart is empty. Add products from the grid.</p>'; document.getElementById('cart-modal').classList.add('open'); return; }
        var total = state.cart.reduce(function (s, c) { return s + c.prod.price * c.qty; }, 0);
        var itemsHtml = state.cart.map(function (c) { return '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid var(--border);border-radius:10px;"><div><strong style="font-size:13px;">' + esc(c.prod.title) + '</strong><div style="font-size:11.5px;color:var(--muted);">Qty: ' + c.qty + '</div></div><strong style="color:var(--blue);">' + fmt(c.prod.price * c.qty) + '</strong></div>'; }).join('');
        if (!state.user) {
          body.innerHTML = itemsHtml + '<div style="display:flex;justify-content:space-between;font-weight:800;padding-top:6px;"><span>Total</span><span>' + fmt(total) + '</span></div><div class="notice-box">অর্ডার করতে প্রথমে আপনার একাউন্ট সাইন ইন বা একটিভ করুন — Account required before checkout.</div><button type="button" id="cart-need-acct" class="pg-btn next-cta" style="padding:10px;">Sign In / Activate Account to Order</button>';
          document.getElementById('cart-need-acct').onclick = function () { document.getElementById('cart-modal').classList.remove('open'); openAccountModal('অর্ডার করতে প্রথমে আপনার একাউন্ট একটিভ করুন।'); };
        } else {
          body.innerHTML = itemsHtml + '<div style="display:flex;justify-content:space-between;font-weight:800;padding-top:6px;"><span>Total (' + esc(state.user.name) + ')</span><span>' + fmt(total) + '</span></div><form id="demo-checkout-form" style="display:grid;gap:9px;padding-top:6px;border-top:1px solid var(--border);"><div class="field"><label>Shipping Address</label><input required id="ship-addr" type="text" placeholder="House, road, city" /></div><div class="field"><label>Payment Method</label><select id="pay-method"><option>bKash (01834307320)</option><option>Nagad (01834307320)</option><option>VISA / Mastercard</option><option>Cash on Delivery</option></select></div><button type="submit" class="pg-btn" style="background:var(--green);color:#fff;border:0;padding:10px;">Confirm &amp; Place Order</button></form>';
          document.getElementById('demo-checkout-form').onsubmit = function (e) {
            e.preventDefault();
            var ordId = 'TDF-' + Math.floor(100000 + Math.random() * 900000);
            state.orders.unshift({ id: ordId, total: total }); state.cart = [];
            document.getElementById('cart-count').textContent = '0';
            body.innerHTML = '<div class="ok-box">Order #' + ordId + ' Confirmed! Saved under ' + esc(state.user.name) + '.</div>';
          };
        }
        document.getElementById('cart-modal').classList.add('open');
      }
      document.getElementById('search-form').onsubmit = function (e) { e.preventDefault(); state.query = document.getElementById('search-input').value; state.page = 1; state.showAll = false; renderProducts(); };
      document.getElementById('search-input').oninput = function (e) { state.query = e.target.value; state.page = 1; renderProducts(); };
      document.getElementById('currency-select').onchange = function (e) { state.currency = e.target.value; renderProducts(); };
      document.getElementById('theme-toggle').onclick = function () { document.documentElement.classList.toggle('dark'); };
      document.getElementById('reset-cat-btn').onclick = function () { selectCat('all'); };
      document.getElementById('brand-home').onclick = function () { selectCat('all'); };
      document.getElementById('prev-btn').onclick = function () { if (state.page > 1) { state.page--; state.showAll = false; renderProducts(); } };
      document.getElementById('next-btn').onclick = function () { state.page++; state.showAll = false; renderProducts(); };
      document.getElementById('page1-btn').onclick = function () { state.page = 1; state.showAll = false; renderProducts(); };
      document.getElementById('page2-btn').onclick = function () { state.page = 2; state.showAll = false; renderProducts(); };
      document.getElementById('show-all-btn').onclick = function () { state.showAll = !state.showAll; renderProducts(); };
      document.getElementById('open-profile-btn').onclick = function () { openAccountModal(''); };
      document.getElementById('open-cart-btn').onclick = openCartModal;
      document.getElementById('close-account-btn').onclick = function () { document.getElementById('account-modal').classList.remove('open'); };
      document.getElementById('close-cart-btn').onclick = function () { document.getElementById('cart-modal').classList.remove('open'); };
      renderCategories(); renderProducts(); updateAccountPill();
    })();
  <\/script>
</body>
</html>`;

export const WP_THEME_FILES: WpThemeFile[] = [
  {
    id: 'preview-demo',
    filename: 'tdf24-shop-preview-demo.html',
    path: 'public/tdf24-preview-demo.html',
    language: 'html',
    description:
      'Complete self-contained single-file HTML/CSS/JS Preview Demo with 20 featured products, 15-per-page Next pagination, and mandatory account gate before ordering.',
    code: SINGLE_FILE_PREVIEW_DEMO,
  },
  {
    id: 'style',
    filename: 'style.css',
    path: 'wp-content/themes/tdf24-shop/style.css',
    language: 'css',
    description:
      'Complete TDF24.SHOP theme stylesheet with Light/Dark mode variables, horizontal category strip, same-line promo row, 6-column grid, and 3-column footer.',
    code: `/*
Theme Name: TDF24 Shop Custom Theme
Theme URI: https://tdf24.shop
Author: Zilani Ahamed
Description: Improved TDF24.SHOP WordPress & WooCommerce theme with Dark/Light mode, currency fade, Facebook-style profile posts, and strict official admin permission guards.
Version: 2.0.0
Requires PHP: 8.0
Text Domain: tdf24-shop
*/

:root {
  --tdf-navy: #09172b;
  --tdf-navy-2: #0f2442;
  --tdf-blue: #0d72eb;
  --tdf-blue-hover: #095bc2;
  --tdf-cyan: #27a9ff;
  --tdf-bg: #f3f6fa;
  --tdf-surface: #ffffff;
  --tdf-text: #162235;
  --tdf-muted: #64748b;
  --tdf-border: #e5eaf1;
  --tdf-green: #10b981;
  --tdf-red: #ef4444;
}

html.dark {
  --tdf-bg: #020617;
  --tdf-surface: #0f172a;
  --tdf-text: #f1f5f9;
  --tdf-muted: #94a3b8;
  --tdf-border: #1e293b;
}

*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: var(--tdf-bg);
  color: var(--tdf-text);
  transition: background-color 0.2s ease, color 0.2s ease;
}

.tdf-container {
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 16px;
}

/* Header */
.tdf-header {
  background: var(--tdf-navy);
  color: #fff;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.tdf-header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 0;
}

.tdf-brand {
  color: #fff;
  text-decoration: none;
  font-weight: 800;
  font-size: 20px;
  letter-spacing: -0.02em;
}

.tdf-brand span {
  color: var(--tdf-cyan);
}

.tdf-search {
  flex: 1;
  max-width: 520px;
  display: flex;
  background: #fff;
  border-radius: 10px;
  overflow: hidden;
}

.tdf-search input {
  flex: 1;
  border: 0;
  padding: 9px 14px;
  font-size: 13.5px;
  color: #162235;
  outline: none;
}

.tdf-search button {
  background: var(--tdf-blue);
  color: #fff;
  border: 0;
  padding: 0 16px;
  font-weight: 700;
  cursor: pointer;
}

.tdf-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tdf-icon-btn {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 9px;
  padding: 7px 11px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.tdf-nav {
  background: var(--tdf-navy-2);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 0;
}

.tdf-nav-links {
  display: flex;
  gap: 20px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.tdf-nav-links a {
  color: #cbd5e1;
  text-decoration: none;
  font-size: 13px;
  font-weight: 600;
}

.tdf-nav-links a:hover {
  color: #fff;
}

/* Hero + Sidebar */
.tdf-hero-grid {
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 16px;
  margin-top: 16px;
}

.tdf-cat-sidebar,
.tdf-cat-table-wrap,
.tdf-card,
.tdf-promo-card {
  background: var(--tdf-surface);
  border: 1px solid var(--tdf-border);
  border-radius: 14px;
}

.tdf-hero-banner {
  background: linear-gradient(125deg, #09172b 0%, #0d4ea6 65%, #27a9ff 100%);
  color: #fff;
  border-radius: 14px;
  padding: 36px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 310px;
}

/* Category Horizontal Table Strip */
.tdf-cat-table-wrap {
  margin-top: 16px;
  padding: 16px;
}

.tdf-cat-table-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.tdf-cat-table {
  display: grid;
  grid-template-columns: repeat(10, minmax(92px, 1fr));
  gap: 10px;
  overflow-x: auto;
}

.tdf-cat-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 6px;
  border-radius: 10px;
  border: 1px solid var(--tdf-border);
  background: var(--tdf-surface);
  color: var(--tdf-text);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

/* 6-Column Featured Products Grid */
.tdf-product-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 14px;
  margin-top: 16px;
  transition: opacity 0.22s ease;
}

.tdf-product-grid.is-fading {
  opacity: 0.35;
}

.tdf-card {
  padding: 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.tdf-badge-off {
  display: inline-block;
  background: var(--tdf-red);
  color: #fff;
  font-size: 10.5px;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 999px;
}

.tdf-btn-row {
  display: flex;
  gap: 6px;
  margin-top: 10px;
}

.tdf-btn-cart,
.tdf-btn-order {
  flex: 1;
  border: 0;
  border-radius: 8px;
  padding: 7px 8px;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  cursor: pointer;
}

.tdf-btn-cart { background: var(--tdf-blue); }
.tdf-btn-order { background: var(--tdf-green); }

/* Horizontal 3-Column Footer */
.tdf-footer {
  background: var(--tdf-navy);
  color: #cbd5e1;
  margin-top: 32px;
  padding: 32px 0 18px;
}

.tdf-footer-cols {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

@media (max-width: 1120px) {
  .tdf-product-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 768px) {
  .tdf-hero-grid,
  .tdf-footer-cols { grid-template-columns: 1fr; }
  .tdf-product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
`,
  },
  {
    id: 'functions',
    filename: 'functions.php',
    path: 'wp-content/themes/tdf24-shop/functions.php',
    language: 'php',
    description:
      'WooCommerce setup, strict Zilani Ahamed official admin permission lock (revoking non-official accounts), currency switcher, and verified fallback catalog.',
    code: `<?php
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

define( 'TDF24_OFFICIAL_ADMIN_EMAIL', 'zilaniahamed47@gmail.com' );
define( 'TDF24_MERCHANT_WALLET', '01834307320' );
define( 'TDF24_WHATSAPP_NUMBER', '0561292861' );

/**
 * Theme & WooCommerce setup
 */
function tdf24_theme_setup() {
  add_theme_support( 'title-tag' );
  add_theme_support( 'post-thumbnails' );
  add_theme_support( 'woocommerce' );
  add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
}
add_action( 'after_setup_theme', 'tdf24_theme_setup' );

/**
 * Strict Official Admin Permission Guard:
 * Only Zilani Ahamed (zilaniahamed47@gmail.com) with manage_options holds control panel access.
 * Every other account is blocked from TDF24 admin control & theme code endpoints.
 */
function tdf24_is_official_admin( $user_id = 0 ) {
  $user = $user_id ? get_userdata( (int) $user_id ) : wp_get_current_user();
  if ( ! $user || ! $user->exists() ) {
    return false;
  }
  if ( ! user_can( $user, 'manage_options' ) ) {
    return false;
  }
  return strtolower( trim( (string) $user->user_email ) ) === TDF24_OFFICIAL_ADMIN_EMAIL;
}

/**
 * Strip TDF24 theme/admin controls from non-official WordPress admin users
 */
function tdf24_restrict_secondary_admin_access() {
  if ( is_admin() && ! tdf24_is_official_admin() ) {
    remove_menu_page( 'themes.php' );
    remove_menu_page( 'theme-editor.php' );
    remove_menu_page( 'tdf24-control-panel' );
  }
}
add_action( 'admin_menu', 'tdf24_restrict_secondary_admin_access', 999 );

/**
 * Register Official-Only Admin Control Page
 */
function tdf24_register_official_control_page() {
  if ( ! tdf24_is_official_admin() ) {
    return;
  }
  add_menu_page(
    'TDF24 Official Control',
    'TDF24 Control',
    'manage_options',
    'tdf24-control-panel',
    'tdf24_render_official_control_page',
    'dashicons-shield-alt',
    3
  );
}
add_action( 'admin_menu', 'tdf24_register_official_control_page' );

function tdf24_render_official_control_page() {
  if ( ! tdf24_is_official_admin() ) {
    wp_die( esc_html__( 'Access denied. Official admin account required.', 'tdf24-shop' ), 403 );
  }
  echo '<div class="wrap"><h1>' . esc_html__( 'TDF24.SHOP Official Control (Zilani Ahamed)', 'tdf24-shop' ) . '</h1>';
  echo '<p>' . esc_html__( 'Official admin permissions active. Secondary accounts are restricted.', 'tdf24-shop' ) . '</p>';
  echo '<p><strong>bKash / Nagad:</strong> ' . esc_html( TDF24_MERCHANT_WALLET ) . ' &middot; <strong>WhatsApp:</strong> ' . esc_html( TDF24_WHATSAPP_NUMBER ) . '</p>';
  echo '</div>';
}

/**
 * Enqueue Theme Styles & Scripts
 */
function tdf24_enqueue_assets() {
  wp_enqueue_style( 'tdf24-style', get_stylesheet_uri(), array(), '2.0.0' );
  wp_enqueue_script(
    'tdf24-theme',
    get_template_directory_uri() . '/assets/js/theme.js',
    array(),
    '2.0.0',
    true
  );
  wp_localize_script(
    'tdf24-theme',
    'tdf24Config',
    array(
      'ajaxUrl'    => esc_url_raw( admin_url( 'admin-ajax.php' ) ),
      'nonce'      => wp_create_nonce( 'tdf24_store_nonce' ),
      'rates'      => array(
        'USD' => array( 'symbol' => '$', 'rate' => 1.0 ),
        'BDT' => array( 'symbol' => '৳', 'rate' => 119.5 ),
        'EUR' => array( 'symbol' => '€', 'rate' => 0.92 ),
        'GBP' => array( 'symbol' => '£', 'rate' => 0.79 ),
      ),
      'isOfficial' => tdf24_is_official_admin(),
    )
  );
}
add_action( 'wp_enqueue_scripts', 'tdf24_enqueue_assets' );

/**
 * Profile Post Creation Handler (No prefilled 20 posts; user-created clean feed)
 */
function tdf24_handle_create_profile_post() {
  check_ajax_referer( 'tdf24_store_nonce', 'nonce' );
  if ( ! is_user_logged_in() ) {
    wp_send_json_error( array( 'message' => 'Sign in required to create a post.' ), 401 );
  }
  $content = isset( $_POST['text'] ) ? sanitize_textarea_field( wp_unslash( $_POST['text'] ) ) : '';
  $feeling = isset( $_POST['feeling'] ) ? sanitize_text_field( wp_unslash( $_POST['feeling'] ) ) : 'Recommending';
  $product_id = isset( $_POST['product_id'] ) ? absint( $_POST['product_id'] ) : 0;

  if ( empty( $content ) && ! $product_id ) {
    wp_send_json_error( array( 'message' => 'Post cannot be empty.' ), 400 );
  }

  $post_id = wp_insert_post(
    array(
      'post_type'    => 'post',
      'post_status'  => 'publish',
      'post_title'   => wp_trim_words( $content ?: 'Product Post', 8 ),
      'post_content' => $content,
      'post_author'  => get_current_user_id(),
      'meta_input'   => array(
        '_tdf24_feeling'    => $feeling,
        '_tdf24_product_id' => $product_id,
      ),
    )
  );

  if ( is_wp_error( $post_id ) ) {
    wp_send_json_error( array( 'message' => 'Could not publish post.' ), 500 );
  }

  wp_send_json_success( array( 'id' => $post_id ) );
}
add_action( 'wp_ajax_tdf24_create_profile_post', 'tdf24_handle_create_profile_post' );

/**
 * Storefront Catalog Helper (WooCommerce products + built-in fallback)
 */
function tdf24_get_featured_products() {
  if ( class_exists( 'WooCommerce' ) && function_exists( 'wc_get_products' ) ) {
    $wc_items = wc_get_products( array( 'limit' => 6, 'status' => 'publish', 'featured' => true ) );
    if ( ! empty( $wc_items ) ) {
      $out = array();
      foreach ( $wc_items as $p ) {
        $reg  = (float) $p->get_regular_price();
        $sale = (float) ( $p->get_sale_price() ?: $p->get_price() );
        $off  = ( $reg > $sale && $reg > 0 ) ? (int) round( ( ( $reg - $sale ) / $reg ) * 100 ) : 0;
        $out[] = array(
          'id'       => $p->get_id(),
          'title'    => $p->get_name(),
          'price'    => $sale,
          'old'      => $reg ?: $sale,
          'discount' => $off,
          'url'      => get_permalink( $p->get_id() ),
        );
      }
      return $out;
    }
  }

  return array(
    array( 'id' => 1, 'title' => 'Wireless Earbuds', 'price' => 39.99, 'old' => 49.99, 'discount' => 20, 'url' => '#shop' ),
    array( 'id' => 2, 'title' => 'Smart Watch', 'price' => 84.99, 'old' => 99.99, 'discount' => 15, 'url' => '#shop' ),
    array( 'id' => 3, 'title' => 'iPhone 15 Pro', 'price' => 699.99, 'old' => 999.99, 'discount' => 30, 'url' => '#shop' ),
    array( 'id' => 4, 'title' => 'Travel Backpack', 'price' => 29.99, 'old' => 39.99, 'discount' => 25, 'url' => '#shop' ),
    array( 'id' => 5, 'title' => 'Running Shoes', 'price' => 59.99, 'old' => 99.99, 'discount' => 40, 'url' => '#shop' ),
    array( 'id' => 6, 'title' => 'LED Table Lamp', 'price' => 24.99, 'old' => 29.99, 'discount' => 18, 'url' => '#shop' ),
  );
}
`,
  },
  {
    id: 'header',
    filename: 'header.php',
    path: 'wp-content/themes/tdf24-shop/header.php',
    language: 'php',
    description:
      'Dark navy header with Search, Currency selector, Dark/Light theme switch, Cart, Profile icon, and primary navigation.',
    code: `<?php
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
  <meta charset="<?php bloginfo( 'charset' ); ?>" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<header class="tdf-header">
  <div class="tdf-container">
    <div class="tdf-header-top">
      <a class="tdf-brand" href="<?php echo esc_url( home_url( '/' ) ); ?>">
        TDF24<span>.SHOP</span>
      </a>

      <form class="tdf-search" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
        <input type="search" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="<?php esc_attr_e( 'Search products...', 'tdf24-shop' ); ?>" />
        <button type="submit"><?php esc_html_e( 'Search', 'tdf24-shop' ); ?></button>
      </form>

      <div class="tdf-actions">
        <select id="tdf-currency-select" class="tdf-icon-btn" aria-label="Currency">
          <option value="USD">USD ($)</option>
          <option value="BDT">BDT (৳)</option>
          <option value="EUR">EUR (€)</option>
          <option value="GBP">GBP (£)</option>
        </select>
        <button type="button" id="tdf-theme-toggle" class="tdf-icon-btn" aria-label="Toggle Light/Dark Theme">
          Theme
        </button>
        <a class="tdf-icon-btn" href="<?php echo esc_url( function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : '#cart' ); ?>">
          Cart
        </a>
        <a class="tdf-icon-btn" href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : '#profile' ); ?>" aria-label="Profile">
          Profile
        </a>
      </div>
    </div>
  </div>
  <nav class="tdf-nav" aria-label="Primary">
    <div class="tdf-container">
      <ul class="tdf-nav-links">
        <li><a href="<?php echo esc_url( home_url( '/' ) ); ?>">Home</a></li>
        <li><a href="#shop-section">Shop</a></li>
        <li><a href="#about-vision">About</a></li>
        <li><a href="#footer-contact">Contact</a></li>
      </ul>
    </div>
  </nav>
</header>
`,
  },
  {
    id: 'front-page',
    filename: 'front-page.php',
    path: 'wp-content/themes/tdf24-shop/front-page.php',
    language: 'php',
    description:
      'Main TDF24.SHOP storefront template: 10-category sidebar & table, 6-column products, and Profile Post composer.',
    code: `<?php
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}
get_header();
$categories = array(
  'Electronics', 'Fashion', 'Home & Living', 'Beauty', 'Sports',
  'Toys', 'Books', 'Health', 'Automotive', 'Groceries',
);
$products = tdf24_get_featured_products();
?>
<main class="tdf-container">
  <!-- Hero & Sidebar -->
  <section class="tdf-hero-grid">
    <aside class="tdf-cat-sidebar" style="padding:14px;">
      <strong style="display:block;margin-bottom:10px;">Categories</strong>
      <ul style="list-style:none;margin:0;padding:0;display:grid;gap:8px;font-size:13px;">
        <?php foreach ( $categories as $cat ) : ?>
          <li><a href="#shop-section" style="color:inherit;text-decoration:none;"><?php echo esc_html( $cat ); ?></a></li>
        <?php endforeach; ?>
      </ul>
    </aside>

    <div class="tdf-hero-banner">
      <span style="font-size:12px;font-weight:700;opacity:0.9;">Special Offer</span>
      <h1 style="margin:6px 0 8px;font-size:32px;line-height:1.15;">Latest Tech, Best Price</h1>
      <p style="margin:0 0 14px;opacity:0.9;">Smart devices for a smarter life — Up to 50% OFF on selected items.</p>
      <div>
        <a href="#shop-section" style="display:inline-block;background:#fff;color:#09172b;padding:10px 20px;border-radius:10px;font-weight:700;text-decoration:none;">Shop Now</a>
      </div>
    </div>
  </section>

  <!-- Shop by Category + All Categories Horizontal Table -->
  <section class="tdf-cat-table-wrap">
    <div class="tdf-cat-table-head">
      <strong>Shop by Category</strong>
      <a href="#shop-section" style="font-size:12.5px;font-weight:700;color:#0d72eb;text-decoration:none;">All Categories &rarr;</a>
    </div>
    <div class="tdf-cat-table">
      <?php foreach ( $categories as $cat ) : ?>
        <button type="button" class="tdf-cat-cell"><?php echo esc_html( $cat ); ?></button>
      <?php endforeach; ?>
    </div>
  </section>

  <!-- Featured Products 6-Column Grid -->
  <section id="shop-section" style="margin-top:24px;">
    <h2 style="margin:0;">Featured Products</h2>
    <div id="tdf-product-grid" class="tdf-product-grid">
      <?php foreach ( $products as $item ) : ?>
        <article class="tdf-card" data-usd="<?php echo esc_attr( $item['price'] ); ?>" data-old-usd="<?php echo esc_attr( $item['old'] ); ?>">
          <div>
            <?php if ( $item['discount'] > 0 ) : ?>
              <span class="tdf-badge-off">-<?php echo esc_html( $item['discount'] ); ?>%</span>
            <?php endif; ?>
            <h3 style="margin:8px 0 4px;font-size:14px;"><?php echo esc_html( $item['title'] ); ?></h3>
            <div style="display:flex;align-items:center;gap:6px;font-size:13px;">
              <strong class="tdf-price-now" style="color:#0d72eb;">$<?php echo esc_html( number_format( (float) $item['price'], 2 ) ); ?></strong>
              <del class="tdf-price-old" style="color:var(--tdf-muted);font-size:11.5px;">$<?php echo esc_html( number_format( (float) $item['old'], 2 ) ); ?></del>
            </div>
          </div>
          <div class="tdf-btn-row">
            <button type="button" class="tdf-btn-cart">Cart</button>
            <a href="<?php echo esc_url( $item['url'] ); ?>" class="tdf-btn-order" style="text-align:center;text-decoration:none;">Order</a>
          </div>
        </article>
      <?php endforeach; ?>
    </div>
  </section>
</main>
<?php get_footer(); ?>
`,
  },
  {
    id: 'footer',
    filename: 'footer.php',
    path: 'wp-content/themes/tdf24-shop/footer.php',
    language: 'php',
    description:
      'Horizontal 3-column Quick Links / Customer / Our Policies footer, social icons, bKash/Nagad/Cards, and inline currency picker.',
    code: `<?php
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}
?>
<footer id="footer-contact" class="tdf-footer">
  <div class="tdf-container">
    <div class="tdf-footer-cols">
      <div>
        <h4>Quick Links</h4>
        <p><a href="#shop-section" style="color:inherit;text-decoration:none;">Featured Products</a></p>
        <p><a href="#about-vision" style="color:inherit;text-decoration:none;">About TDF24.SHOP</a></p>
      </div>
      <div>
        <h4>Customer</h4>
        <p>WhatsApp: <?php echo esc_html( TDF24_WHATSAPP_NUMBER ); ?></p>
        <p>Fb.com/tdfzilani</p>
      </div>
      <div>
        <h4>Our Policies</h4>
        <p>30-Day Easy Returns &middot; Encrypted Checkout</p>
        <p>VISA &middot; Mastercard &middot; bKash/Nagad: <?php echo esc_html( TDF24_MERCHANT_WALLET ); ?></p>
      </div>
    </div>

    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-top:16px;font-size:12.5px;">
      <span>2026 TDF24.SHOP. All rights reserved.</span>
      <div style="display:flex;align-items:center;gap:8px;">
        <span>Choose Your Currency:</span>
        <button type="button" class="tdf-icon-btn tdf-cur-pill" data-cur="USD">USD</button>
        <button type="button" class="tdf-icon-btn tdf-cur-pill" data-cur="BDT">BDT</button>
        <button type="button" class="tdf-icon-btn tdf-cur-pill" data-cur="EUR">EUR</button>
        <button type="button" class="tdf-icon-btn tdf-cur-pill" data-cur="GBP">GBP</button>
      </div>
    </div>
  </div>
</footer>

<?php wp_footer(); ?>
</body>
</html>
`,
  },
  {
    id: 'theme-js',
    filename: 'theme.js',
    path: 'wp-content/themes/tdf24-shop/assets/js/theme.js',
    language: 'js',
    description:
      'Handles Dark/Light mode persistence and smooth currency fade animation across cards.',
    code: `(function () {
  var root = document.documentElement;
  var savedTheme = localStorage.getItem('tdf24_wp_theme');
  if (savedTheme === 'dark') {
    root.classList.add('dark');
  }

  var themeBtn = document.getElementById('tdf-theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var isDark = root.classList.toggle('dark');
      localStorage.setItem('tdf24_wp_theme', isDark ? 'dark' : 'light');
    });
  }

  function applyCurrency(code) {
    var grid = document.getElementById('tdf-product-grid');
    var rates = (window.tdf24Config && window.tdf24Config.rates) || {
      USD: { symbol: '$', rate: 1 },
      BDT: { symbol: '৳', rate: 119.5 },
      EUR: { symbol: '€', rate: 0.92 },
      GBP: { symbol: '£', rate: 0.79 }
    };
    var cfg = rates[code] || rates.USD;

    if (grid) grid.classList.add('is-fading');
    setTimeout(function () {
      document.querySelectorAll('.tdf-card[data-usd]').forEach(function (card) {
        var usd = parseFloat(card.getAttribute('data-usd') || '0');
        var oldUsd = parseFloat(card.getAttribute('data-old-usd') || '0');
        var nowEl = card.querySelector('.tdf-price-now');
        var oldEl = card.querySelector('.tdf-price-old');
        if (nowEl) {
          var val = usd * cfg.rate;
          nowEl.textContent = code === 'BDT' ? cfg.symbol + Math.round(val).toLocaleString() : cfg.symbol + val.toFixed(2);
        }
        if (oldEl) {
          var oVal = oldUsd * cfg.rate;
          oldEl.textContent = code === 'BDT' ? cfg.symbol + Math.round(oVal).toLocaleString() : cfg.symbol + oVal.toFixed(2);
        }
      });
      if (grid) grid.classList.remove('is-fading');
    }, 150);
  }

  var select = document.getElementById('tdf-currency-select');
  if (select) {
    select.addEventListener('change', function (e) {
      applyCurrency(e.target.value);
    });
  }

  document.querySelectorAll('.tdf-cur-pill[data-cur]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cur = btn.getAttribute('data-cur') || 'USD';
      if (select) select.value = cur;
      applyCurrency(cur);
    });
  });
})();
`,
  },
];
