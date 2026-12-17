export interface WapkaCodeFile {
  id: string;
  step: string;
  filename: string;
  wapkaTarget: string;
  language: 'html' | 'css' | 'js' | 'wapka';
  description: string;
  code: string;
}

export interface WapkaSecurityCheck {
  id: string;
  label: string;
  detail: string;
}

export const WAPKA_SECURITY_CHECKS: WapkaSecurityCheck[] = [
  {
    id: 'first-party',
    label: '100% First-Party Code (Zero Third-Party Hidden Permissions)',
    detail:
      'All HTML5, CSS3, JS, jQuery-compatible helpers, and Wapka Pseudotags are self-contained with zero external CDN scripts, zero hidden trackers, and zero eval calls.',
  },
  {
    id: 'account-gate',
    label: 'Active Account Required Before Ordering',
    detail:
      'Guest visitors cannot complete checkout until signed in or activated via Wapka :user-logged: / built-in Account Activation modal.',
  },
  {
    id: 'featured-pagination',
    label: '20 Featured Products + 15-Per-Page Next Bar',
    detail:
      'Displays products 1–15 on Page 1 with an interactive Prev, Page, Next, and View All 20 bar for products 16–20.',
  },
  {
    id: 'clean-dom',
    label: 'Safe DOM Escaping & Storage Scoping',
    detail:
      'All user-entered values pass through HTML escaping before rendering; no hardcoded credentials or external popups exist anywhere.',
  },
];

const WAPKA_PSEUDOTAGS_CODE = `<!-- ==========================================================
     TDF24.SHOP — WAPKA.ORG PSEUDOTAGS / COMMANDS MODULE
     Paste into Wapka Page Builder / Header & Member Blocks
     100% First-Party Code (No Hidden Third-Party Permissions)
=========================================================== -->

<!-- 1. Wapka Site & Member Context Bridge -->
<div id="wapka-context"
     data-site-name=":site-name:"
     data-site-url=":site-url:"
     data-user-id=":user-id:"
     data-user-name=":user-name:"
     data-user-email=":user-email:"
     data-page=":page:"
     data-date=":date:">
</div>

<!-- 2. Wapka Member Authentication Status Command -->
[if_logged]
  <div class="wapka-member-bar">
    <span>Welcome, <strong>:user-name:</strong> (:user-email:)</span>
    <a href=":url-profile:" class="ctl-btn">Profile</a>
    <a href=":url-logout:" class="ctl-btn">Sign Out</a>
  </div>
[/if_logged]
[else]
  <div class="wapka-guest-bar">
    <span>Guest Mode &middot; Account Required Before Ordering</span>
    <a href=":url-login:" class="ctl-btn">Sign In</a>
    <a href=":url-register:" class="ctl-btn">Activate Account</a>
  </div>
[/else]

<!-- 3. Wapka Search & Category Pseudotags -->
<form action=":url-search:" method="get" class="search-box">
  <input type="search" name="q" value=":search-query:" placeholder="Search 20 featured products..." />
  <button type="submit">Search</button>
</form>

<!-- 4. Wapka Product Loop & Pagination Pseudotags -->
<!-- Replace static fallback when binding dynamic Wapka Catalog Items -->
<!--
  :list-items:
    Item Name: :item-title:
    Category : :item-category:
    Price    : :item-price:
    Discount : :item-discount:
  :/list-items:
  Pagination : :pager-prev: :pager-pages: :pager-next:
-->`;

const WAPKA_HTML5_CODE = `<!-- ==========================================================
     TDF24.SHOP — HTML5 SEMANTIC STOREFRONT STRUCTURE
     Includes Right-Side Top Table, 10 Categories, 20 Products,
     15/Page Next Pagination, Account Gate & 3-Column Footer
=========================================================== -->
<header>
  <div class="container">
    <div class="header-top">
      <a href="#top" class="brand" id="brand-home">
        <span class="brand-mark">T</span>
        <span>
          <strong class="brand-title">TDF24<span class="brand-accent">.SHOP</span></strong>
          <small class="brand-sub">E-Commerce &amp; Secure Shopping</small>
        </span>
      </a>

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
  <nav class="nav-bar" aria-label="Primary Navigation">
    <div class="container nav-row">
      <ul class="nav-links">
        <li><a href="#top">Home</a></li>
        <li><a href="#shop-section">Featured (20)</a></li>
        <li><a href="#footer-contact">Support</a></li>
      </ul>
      <span id="account-pill" class="account-status">Guest &middot; Account Required to Order</span>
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
      <span class="hero-kicker">WAPKA COMPLETE EDITION &middot; FIRST-PARTY CLEAN CODE</span>
      <h1>Latest Tech, Best Price</h1>
      <p>20 Featured Products with 15-per-page Next pagination, right-side search table, light/dark mode, and account-verified ordering.</p>
      <div><a href="#shop-section" class="hero-cta">Explore 20 Products &rarr;</a></div>
    </div>
  </section>

  <section class="panel strip-wrap">
    <div class="strip-head">
      <strong>Shop by Category</strong>
      <button type="button" id="reset-cat-btn" class="pg-btn">All 20 Products</button>
    </div>
    <div class="strip-grid" id="strip-cats"></div>
  </section>

  <section id="shop-section">
    <div class="shop-head">
      <h2>Featured Products (<span id="total-count">20</span>)</h2>
      <div class="filter-pills" id="filter-pills"></div>
    </div>
    <div class="product-grid" id="product-grid"></div>
    <div class="pager-card" id="pager-card">
      <div class="pager-progress"><div class="pager-bar" id="pager-bar"></div></div>
      <div class="pager-body">
        <div>
          <strong id="pager-summary">Showing 1–15 of 20 Featured Products</strong>
          <div id="pager-sub" class="pager-sub">Page 1 of 2 &middot; 15 items per page</div>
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
      <div><h4>Quick Links</h4><p>Featured Products (20)</p><p>Wapka Clean Storefront</p></div>
      <div><h4>Customer</h4><p>WhatsApp: 0561292861</p><p>Email: zilaniahamed47@gmail.com</p></div>
      <div><h4>Our Policies</h4><p>Active Account Required Before Order</p><p>VISA &middot; Mastercard &middot; bKash/Nagad: 01834307320 &middot; COD</p></div>
    </div>
    <div class="footer-bottom">
      <span>&copy; 2026 TDF24.SHOP. Zero Third-Party Hidden Permissions.</span>
      <span>HTML5 + CSS3 + JS/jQuery + Wapka Pseudotags</span>
    </div>
  </div>
</footer>

<div class="overlay" id="account-modal"><div class="modal-box"><div class="modal-head"><span id="account-modal-title">Account Activation &amp; Sign In</span><button type="button" id="close-account-btn" class="ctl-btn">&times;</button></div><div class="modal-body" id="account-modal-body"></div></div></div>
<div class="overlay" id="cart-modal"><div class="modal-box"><div class="modal-head"><span>Your Cart &amp; Checkout</span><button type="button" id="close-cart-btn" class="ctl-btn">&times;</button></div><div class="modal-body" id="cart-modal-body"></div></div></div>`;

const WAPKA_CSS3_CODE = `/* ==========================================================
   TDF24.SHOP — CSS3 RESPONSIVE STYLESHEET FOR WAPKA.ORG
   Supports Light/Dark Theme, Flex/Grid, Zero External Fonts
========================================================== */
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
  font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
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
  display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px;
}
.brand-title { display: block; font-size: 20px; font-weight: 800; line-height: 1.1; }
.brand-accent { color: var(--cyan); }
.brand-sub { display: block; font-size: 10.5px; color: #94a3b8; margin-top: 2px; }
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
.nav-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.nav-links { display: flex; gap: 20px; list-style: none; margin: 0; padding: 0; }
.nav-links a { color: #cbd5e1; text-decoration: none; font-size: 13px; font-weight: 600; }
.nav-links a:hover { color: #fff; }
.account-status { font-size: 12px; color: #93c5fd; font-weight: 700; }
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
.hero-kicker { font-size: 12px; font-weight: 800; letter-spacing: 0.04em; opacity: 0.92; }
.hero-banner h1 { margin: 8px 0; font-size: 32px; line-height: 1.15; }
.hero-banner p { margin: 0 0 18px; color: #e2e8f0; max-width: 520px; font-size: 14px; line-height: 1.5; }
.hero-cta {
  display: inline-block; background: #fff; color: var(--navy); padding: 10px 20px;
  border-radius: 10px; font-weight: 800; font-size: 13.5px; text-decoration: none; cursor: pointer;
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
.shop-head h2 { margin: 0; font-size: 19px; font-weight: 800; }
.filter-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.filter-pill {
  padding: 6px 13px; border-radius: 999px; border: 1px solid var(--border);
  background: var(--surface); color: var(--muted); font-size: 12px; font-weight: 700; cursor: pointer;
}
.filter-pill.active { background: var(--blue); color: #fff; border-color: var(--blue); }
.product-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 14px; }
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
.card-price { display: flex; align-items: baseline; gap: 6px; margin-bottom: 10px; font-variant-numeric: tabular-nums; }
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
.pager-bar { height: 100%; width: 75%; background: linear-gradient(90deg, var(--blue), var(--cyan), var(--green)); transition: width 0.25s ease; }
.pager-body {
  padding: 14px 18px; display: flex; flex-wrap: wrap; align-items: center;
  justify-content: space-between; gap: 12px;
}
.pager-sub { font-size: 11.5px; color: var(--muted); margin-top: 2px; }
.pager-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.pg-btn {
  padding: 8px 13px; border-radius: 10px; border: 1px solid var(--border);
  background: var(--surface-soft); color: var(--text); font-size: 12.5px; font-weight: 700; cursor: pointer;
}
.pg-btn.active { background: var(--navy); color: #fff; border-color: var(--navy); }
.pg-btn.next-cta { background: linear-gradient(90deg, var(--blue), var(--cyan)); color: #fff; border: 0; padding: 8px 16px; }
.pg-btn:disabled { opacity: 0.4; cursor: not-allowed; }
footer { background: var(--navy); color: #cbd5e1; margin-top: 34px; padding: 28px 0 18px; }
.footer-cols {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px;
  padding-bottom: 18px; border-bottom: 1px solid rgba(255,255,255,0.1);
}
.footer-cols h4 { margin: 0 0 8px; color: #fff; font-size: 14px; }
.footer-cols p { margin: 4px 0; font-size: 12.5px; color: #94a3b8; }
.footer-bottom {
  padding-top: 14px; display: flex; flex-wrap: wrap; justify-content: space-between;
  gap: 10px; font-size: 12px; color: #94a3b8;
}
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
}`;

const WAPKA_JS_JQUERY_CODE = `/* ==========================================================
   TDF24.SHOP — JAVASCRIPT & JQUERY ENGINE FOR WAPKA.ORG
   100% First-Party Clean Code (No External CDN / No Hidden Permissions)
   Includes Self-Contained Micro-jQuery ($) Bridge
========================================================== */
(function (win, doc) {
  'use strict';

  // Self-contained jQuery-compatible $ wrapper so zero external CDN scripts are needed
  function WapkaQuery(sel) {
    if (typeof sel === 'function') {
      if (doc.readyState !== 'loading') sel();
      else doc.addEventListener('DOMContentLoaded', sel);
      return;
    }
    this.els = typeof sel === 'string'
      ? Array.prototype.slice.call(doc.querySelectorAll(sel))
      : sel ? [sel] : [];
  }
  WapkaQuery.prototype.on = function (evt, fn) {
    this.els.forEach(function (el) { el.addEventListener(evt, fn); });
    return this;
  };
  WapkaQuery.prototype.text = function (val) {
    if (val === undefined) return this.els[0] ? this.els[0].textContent : '';
    this.els.forEach(function (el) { el.textContent = String(val); });
    return this;
  };
  WapkaQuery.prototype.html = function (val) {
    if (val === undefined) return this.els[0] ? this.els[0].innerHTML : '';
    this.els.forEach(function (el) { el.innerHTML = val; });
    return this;
  };
  WapkaQuery.prototype.addClass = function (cls) {
    this.els.forEach(function (el) { el.classList.add(cls); });
    return this;
  };
  WapkaQuery.prototype.removeClass = function (cls) {
    this.els.forEach(function (el) { el.classList.remove(cls); });
    return this;
  };
  WapkaQuery.prototype.toggleClass = function (cls) {
    this.els.forEach(function (el) { el.classList.toggle(cls); });
    return this;
  };

  var $ = win.jQuery
    ? win.jQuery
    : function (sel) {
        return typeof sel === 'function' ? new WapkaQuery(sel) : new WapkaQuery(sel);
      };

  $(function () {
    var RATES = {
      USD: { sym: '$', rate: 1 },
      BDT: { sym: '৳', rate: 119.5 },
      EUR: { sym: '€', rate: 0.92 },
      GBP: { sym: '£', rate: 0.79 }
    };

    var CATEGORIES = [
      { slug: 'all', name: 'All' }, { slug: 'electronics', name: 'Electronics' },
      { slug: 'fashion', name: 'Fashion' }, { slug: 'home', name: 'Home & Living' },
      { slug: 'beauty', name: 'Beauty' }, { slug: 'sports', name: 'Sports' },
      { slug: 'toys', name: 'Toys' }, { slug: 'books', name: 'Books' },
      { slug: 'health', name: 'Health' }, { slug: 'automotive', name: 'Automotive' },
      { slug: 'groceries', name: 'Groceries' }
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

    // Hydrate optional Wapka Pseudotags context if hosted on wapka.org
    var ctxEl = doc.getElementById('wapka-context');
    var wapkaName = ctxEl ? ctxEl.getAttribute('data-user-name') || '' : '';
    var wapkaEmail = ctxEl ? ctxEl.getAttribute('data-user-email') || '' : '';
    var hasLiveWapkaUser =
      wapkaName && wapkaEmail && wapkaName.indexOf(':user-') === -1 && wapkaEmail.indexOf(':user-') === -1;

    var state = {
      cat: 'all',
      query: '',
      currency: 'USD',
      page: 1,
      showAll: false,
      perPage: 15,
      cart: [],
      orders: [],
      user: hasLiveWapkaUser ? { name: wapkaName, email: wapkaEmail } : null,
      authNotice: ''
    };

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

    function selectCat(slug) {
      state.cat = slug;
      state.page = 1;
      state.showAll = false;
      renderCategories();
      renderProducts();
    }

    function renderCategories() {
      var sb = doc.getElementById('sidebar-cats');
      var st = doc.getElementById('strip-cats');
      var fp = doc.getElementById('filter-pills');
      if (!sb || !st || !fp) return;
      sb.innerHTML = ''; st.innerHTML = ''; fp.innerHTML = '';

      CATEGORIES.forEach(function (c) {
        if (c.slug !== 'all') {
          var b1 = doc.createElement('button');
          b1.className = 'sidebar-btn' + (state.cat === c.slug ? ' active' : '');
          b1.textContent = c.name;
          b1.onclick = function () { selectCat(c.slug); };
          sb.appendChild(b1);

          var b2 = doc.createElement('button');
          b2.className = 'strip-cell' + (state.cat === c.slug ? ' active' : '');
          b2.textContent = c.name;
          b2.onclick = function () { selectCat(c.slug); };
          st.appendChild(b2);
        }
        if (['all', 'electronics', 'fashion', 'home', 'beauty', 'sports'].includes(c.slug)) {
          var pill = doc.createElement('button');
          pill.className = 'filter-pill' + (state.cat === c.slug ? ' active' : '');
          pill.textContent = c.name;
          pill.onclick = function () { selectCat(c.slug); };
          fp.appendChild(pill);
        }
      });
    }

    function renderProducts() {
      var list = filtered();
      var total = list.length;
      var totalPages = Math.max(1, Math.ceil(total / state.perPage));
      if (state.page > totalPages) state.page = totalPages;
      var visible = state.showAll ? list : list.slice((state.page - 1) * state.perPage, state.page * state.perPage);

      $('#total-count').text(total);
      var grid = doc.getElementById('product-grid');
      if (!grid) return;
      grid.innerHTML = '';

      visible.forEach(function (p) {
        var card = doc.createElement('article');
        card.className = 'card';
        card.innerHTML =
          '<span class="badge-off">-' + p.off + '%</span>' +
          '<div class="art-box">' +
            '<svg width="68" height="68" viewBox="0 0 80 80" aria-hidden="true">' +
              '<rect x="10" y="10" width="60" height="60" rx="16" fill="' + p.color + '" fill-opacity="0.14"/>' +
              '<circle cx="40" cy="40" r="20" fill="' + p.color + '" fill-opacity="0.88"/>' +
              '<text x="40" y="45" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">' + p.id + '</text>' +
            '</svg>' +
          '</div>' +
          '<div class="card-cat">' + esc(p.cat.toUpperCase()) + '</div>' +
          '<h3 class="card-title">' + esc(p.title) + '</h3>' +
          '<div class="card-rate">&#9733; ' + p.rating.toFixed(1) + '</div>' +
          '<div class="card-price"><span class="price-now">' + fmt(p.price) + '</span><span class="price-old">' + fmt(p.old) + '</span></div>' +
          '<div class="card-actions">' +
            '<button type="button" class="btn-cart" data-add="' + p.id + '">Add Cart</button>' +
            '<button type="button" class="btn-order" data-order="' + p.id + '">Order</button>' +
          '</div>';
        grid.appendChild(card);
      });

      $('[data-add]').on('click', function () {
        var id = Number(this.getAttribute('data-add'));
        addToCart(id);
        var self = this;
        self.textContent = 'Added';
        setTimeout(function () { self.textContent = 'Add Cart'; }, 900);
      });

      $('[data-order]').on('click', function () {
        handleOrderNow(Number(this.getAttribute('data-order')));
      });

      var pager = doc.getElementById('pager-card');
      if (pager) pager.style.display = total > state.perPage ? 'block' : 'none';
      var start = total === 0 ? 0 : state.showAll ? 1 : (state.page - 1) * state.perPage + 1;
      var end = state.showAll ? total : Math.min(state.page * state.perPage, total);
      $('#pager-summary').text('Showing ' + start + '–' + end + ' of ' + total + ' Featured Products');
      $('#pager-sub').text(state.showAll ? 'Viewing all ' + total + ' products' : 'Page ' + state.page + ' of ' + totalPages + ' · 15 items per page');
      var bar = doc.getElementById('pager-bar');
      if (bar) bar.style.width = (total ? Math.round((end / total) * 100) : 0) + '%';

      doc.getElementById('prev-btn').disabled = state.showAll || state.page <= 1;
      doc.getElementById('next-btn').disabled = state.showAll || state.page >= totalPages;
      doc.getElementById('page1-btn').className = 'pg-btn' + (!state.showAll && state.page === 1 ? ' active' : '');
      doc.getElementById('page2-btn').className = 'pg-btn' + (!state.showAll && state.page === 2 ? ' active' : '');
      $('#show-all-btn').text(state.showAll ? '15 / Page' : 'View All ' + total);
    }

    function addToCart(id) {
      var prod = PRODUCTS.find(function (x) { return x.id === id; });
      if (!prod) return;
      var found = state.cart.find(function (c) { return c.prod.id === id; });
      if (found) found.qty += 1;
      else state.cart.push({ prod: prod, qty: 1 });
      $('#cart-count').text(state.cart.reduce(function (s, c) { return s + c.qty; }, 0));
    }

    function handleOrderNow(id) {
      addToCart(id);
      if (!state.user) {
        openAccountModal('অর্ডার করতে প্রথমে আপনার একাউন্ট একটিভ বা সাইন ইন করুন — Active account required before placing an order.');
        return;
      }
      openCartModal();
    }

    function updateAccountPill() {
      if (state.user) {
        $('#account-pill').text('Active: ' + state.user.name + ' (' + state.user.email + ')');
        $('#open-profile-btn').text('Profile');
      } else {
        $('#account-pill').text('Guest · Account Required to Order');
        $('#open-profile-btn').text('Account');
      }
    }

    function openAccountModal(notice) {
      state.authNotice = notice || '';
      renderAccountModal();
      $('#account-modal').addClass('open');
    }

    function renderAccountModal() {
      if (state.user) {
        $('#account-modal-title').text('Active Member Profile');
        $('#account-modal-body').html(
          '<div class="ok-box">Account active: ' + esc(state.user.name) + ' (' + esc(state.user.email) + ')</div>' +
          '<div style="font-size:13px;color:var(--muted);">Saved Orders: <strong>' + state.orders.length + '</strong> &middot; Cart Items: <strong>' + state.cart.reduce(function (s, c) { return s + c.qty; }, 0) + '</strong></div>' +
          '<div style="display:flex;gap:8px;">' +
            '<button type="button" id="acct-go-cart" class="pg-btn next-cta" style="flex:1;">Open Cart &amp; Checkout</button>' +
            '<button type="button" id="acct-signout" class="pg-btn">Sign Out</button>' +
          '</div>'
        );
        $('#acct-go-cart').on('click', function () {
          $('#account-modal').removeClass('open');
          openCartModal();
        });
        $('#acct-signout').on('click', function () {
          state.user = null;
          updateAccountPill();
          renderAccountModal();
        });
        return;
      }

      $('#account-modal-title').text('Activate Account / Sign In');
      $('#account-modal-body').html(
        (state.authNotice ? '<div class="notice-box">' + esc(state.authNotice) + '</div>' : '') +
        '<form id="wapka-auth-form" style="display:grid;gap:10px;">' +
          '<div class="field"><label>Full Name</label><input required id="auth-name" type="text" placeholder="Enter your name" /></div>' +
          '<div class="field"><label>Email or Username</label><input required id="auth-email" type="text" placeholder="name@example.com" /></div>' +
          '<div class="field"><label>Password (min 6 chars)</label><input required id="auth-pass" type="password" minlength="6" placeholder="••••••" /></div>' +
          '<button type="submit" class="pg-btn next-cta" style="padding:10px;">Activate Account &amp; Open Profile</button>' +
        '</form>'
      );
      $('#wapka-auth-form').on('submit', function (e) {
        e.preventDefault();
        state.user = {
          name: doc.getElementById('auth-name').value.trim(),
          email: doc.getElementById('auth-email').value.trim()
        };
        state.authNotice = '';
        updateAccountPill();
        renderAccountModal();
      });
    }

    function openCartModal() {
      if (state.cart.length === 0) {
        $('#cart-modal-body').html('<p style="text-align:center;color:var(--muted);padding:16px 0;">Your cart is empty. Add products from the grid.</p>');
        $('#cart-modal').addClass('open');
        return;
      }
      var total = state.cart.reduce(function (s, c) { return s + c.prod.price * c.qty; }, 0);
      var itemsHtml = state.cart.map(function (c) {
        return '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid var(--border);border-radius:10px;">' +
          '<div><strong style="font-size:13px;">' + esc(c.prod.title) + '</strong><div style="font-size:11.5px;color:var(--muted);">Qty: ' + c.qty + '</div></div>' +
          '<strong style="color:var(--blue);">' + fmt(c.prod.price * c.qty) + '</strong></div>';
      }).join('');

      if (!state.user) {
        $('#cart-modal-body').html(
          itemsHtml +
          '<div style="display:flex;justify-content:space-between;font-weight:800;padding-top:6px;"><span>Total</span><span>' + fmt(total) + '</span></div>' +
          '<div class="notice-box">অর্ডার করতে প্রথমে আপনার একাউন্ট সাইন ইন বা একটিভ করুন — Account required before checkout.</div>' +
          '<button type="button" id="cart-need-acct" class="pg-btn next-cta" style="padding:10px;">Sign In / Activate Account to Order</button>'
        );
        $('#cart-need-acct').on('click', function () {
          $('#cart-modal').removeClass('open');
          openAccountModal('অর্ডার করতে প্রথমে আপনার একাউন্ট একটিভ করুন।');
        });
      } else {
        $('#cart-modal-body').html(
          itemsHtml +
          '<div style="display:flex;justify-content:space-between;font-weight:800;padding-top:6px;"><span>Total (' + esc(state.user.name) + ')</span><span>' + fmt(total) + '</span></div>' +
          '<form id="wapka-checkout-form" style="display:grid;gap:9px;padding-top:6px;border-top:1px solid var(--border);">' +
            '<div class="field"><label>Shipping Address</label><input required id="ship-addr" type="text" placeholder="House, road, city" /></div>' +
            '<div class="field"><label>Payment Method</label><select id="pay-method"><option>bKash (01834307320)</option><option>Nagad (01834307320)</option><option>VISA / Mastercard</option><option>Cash on Delivery</option></select></div>' +
            '<button type="submit" class="pg-btn" style="background:var(--green);color:#fff;border:0;padding:10px;">Confirm &amp; Place Order</button>' +
          '</form>'
        );
        $('#wapka-checkout-form').on('submit', function (e) {
          e.preventDefault();
          var ordId = 'TDF-' + Math.floor(100000 + Math.random() * 900000);
          state.orders.unshift({ id: ordId, total: total });
          state.cart = [];
          $('#cart-count').text('0');
          $('#cart-modal-body').html('<div class="ok-box">Order #' + ordId + ' Confirmed! Saved under ' + esc(state.user.name) + '.</div>');
        });
      }
      $('#cart-modal').addClass('open');
    }

    // Bind interactive jQuery-style handlers
    $('#search-form').on('submit', function (e) {
      e.preventDefault();
      state.query = doc.getElementById('search-input').value;
      state.page = 1; state.showAll = false;
      renderProducts();
    });
    $('#search-input').on('input', function (e) {
      state.query = e.target.value;
      state.page = 1;
      renderProducts();
    });
    $('#currency-select').on('change', function (e) {
      state.currency = e.target.value;
      renderProducts();
    });
    $('#theme-toggle').on('click', function () {
      $(doc.documentElement).toggleClass('dark');
    });
    $('#reset-cat-btn, #brand-home').on('click', function () { selectCat('all'); });
    $('#prev-btn').on('click', function () { if (state.page > 1) { state.page--; state.showAll = false; renderProducts(); } });
    $('#next-btn').on('click', function () { state.page++; state.showAll = false; renderProducts(); });
    $('#page1-btn').on('click', function () { state.page = 1; state.showAll = false; renderProducts(); });
    $('#page2-btn').on('click', function () { state.page = 2; state.showAll = false; renderProducts(); });
    $('#show-all-btn').on('click', function () { state.showAll = !state.showAll; renderProducts(); });
    $('#open-profile-btn').on('click', function () { openAccountModal(''); });
    $('#open-cart-btn').on('click', openCartModal);
    $('#close-account-btn').on('click', function () { $('#account-modal').removeClass('open'); });
    $('#close-cart-btn').on('click', function () { $('#cart-modal').removeClass('open'); });

    renderCategories();
    renderProducts();
    updateAccountPill();
  });
})(window, document);`;

export const WAPKA_ALL_IN_ONE_CODE = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TDF24.SHOP — Wapka.org Complete Storefront (Pseudotags + HTML5 + CSS3 + JS/jQuery)</title>
  <style>
${WAPKA_CSS3_CODE}
  </style>
</head>
<body>
  <!-- Wapka.org Pseudotags & Member Context Bridge -->
  <div id="wapka-context"
       data-site-name=":site-name:"
       data-site-url=":site-url:"
       data-user-id=":user-id:"
       data-user-name=":user-name:"
       data-user-email=":user-email:"
       data-page=":page:"
       data-date=":date:"
       hidden></div>

${WAPKA_HTML5_CODE}

  <script>
${WAPKA_JS_JQUERY_CODE}
  <\/script>
</body>
</html>`;

export const WAPKA_FILES: WapkaCodeFile[] = [
  {
    id: 'wapka-all-in-one',
    step: 'Complete Bundle',
    filename: 'tdf24-wapka-all-in-one.html',
    wapkaTarget: 'Wapka Full Page / Site Root (Copy & Paste All-in-One)',
    language: 'html',
    description:
      'Complete all-in-one Wapka.org file combining Wapka Pseudotags, HTML5, CSS3, and JS/jQuery with zero third-party hidden permissions.',
    code: WAPKA_ALL_IN_ONE_CODE,
  },
  {
    id: 'wapka-pseudotags',
    step: '1. Wapka Pseudotags',
    filename: '01-wapka-pseudotags.html',
    wapkaTarget: 'Wapka Page Builder -> Commands / Member Tags',
    language: 'wapka',
    description:
      'Wapka.org Pseudotags & Commands (:site-name:, :user-name:, :user-email:, [if_logged], :search-query:, :list-items:, :pager-next:).',
    code: WAPKA_PSEUDOTAGS_CODE,
  },
  {
    id: 'wapka-html5',
    step: '2. HTML5 Markup',
    filename: '02-html5-storefront.html',
    wapkaTarget: 'Wapka Body -> Header, Catalog, Pagination & Footer',
    language: 'html',
    description:
      'Semantic HTML5 storefront markup with right-side search bar, 10 categories, 20 products, 15/page Next pagination, and 3-column footer.',
    code: WAPKA_HTML5_CODE,
  },
  {
    id: 'wapka-css3',
    step: '3. CSS3 Stylesheet',
    filename: '03-css3-styles.css',
    wapkaTarget: 'Wapka Head / CSS Stylesheet Editor',
    language: 'css',
    description:
      'Complete CSS3 stylesheet with Light/Dark mode variables, CSS Grid/Flexbox responsive cards, and clean modals.',
    code: WAPKA_CSS3_CODE,
  },
  {
    id: 'wapka-js-jquery',
    step: '4. JS & jQuery',
    filename: '04-js-jquery-store.js',
    wapkaTarget: 'Wapka Footer -> <script> Block (First-Party $ + ES6 JS)',
    language: 'js',
    description:
      'Zero-dependency jQuery ($) + JS engine handling search, categories, 15/page Next bar, currency switching, and mandatory account gate.',
    code: WAPKA_JS_JQUERY_CODE,
  },
];
