import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

const PORT = Number(process.env.PORT) || 3000;
const OFFICIAL_ADMIN_EMAIL = 'zilaniahamed47@gmail.com';
const OFFICIAL_ADMIN_USERNAME = 'zilani';
const OFFICIAL_ADMIN_NAME = 'Zilani Ahamed';
const AUTH_STORE_PATH = path.resolve(process.cwd(), '.tdf24-auth-store.json');
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const EXCHANGE_RATE_CACHE_TTL_MS = 1000 * 60 * 15; // 15 minutes
const EXCHANGE_RATE_REFRESH_COOLDOWN_MS = 1000 * 15; // 15 seconds

type SupportedCurrency = 'USD' | 'BDT' | 'EUR' | 'GBP';

interface ExchangeRatesCacheEntry {
  rates: Record<SupportedCurrency, number>;
  source: 'live' | 'fallback';
  updatedAt: string;
  fetchedAtMs: number;
}

const FALLBACK_RATES: Record<SupportedCurrency, number> = {
  USD: 1,
  BDT: 119.5,
  EUR: 0.92,
  GBP: 0.79,
};

let exchangeRatesCache: ExchangeRatesCacheEntry | null = null;
let lastManualRateFetchMs = 0;

function isValidRate(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val) && val > 0 && val < 100000;
}

async function fetchLiveExchangeRates(): Promise<ExchangeRatesCacheEntry> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`Exchange API returned ${response.status}`);
    }
    const payload = (await response.json()) as {
      result?: string;
      time_last_update_utc?: string;
      rates?: Record<string, unknown>;
    };
    const rawRates = payload?.rates;
    if (!rawRates || typeof rawRates !== 'object') {
      throw new Error('Invalid exchange payload');
    }

    const bdt = isValidRate(rawRates.BDT) ? rawRates.BDT : FALLBACK_RATES.BDT;
    const eur = isValidRate(rawRates.EUR) ? rawRates.EUR : FALLBACK_RATES.EUR;
    const gbp = isValidRate(rawRates.GBP) ? rawRates.GBP : FALLBACK_RATES.GBP;

    const entry: ExchangeRatesCacheEntry = {
      rates: {
        USD: 1,
        BDT: Number(bdt.toFixed(4)),
        EUR: Number(eur.toFixed(4)),
        GBP: Number(gbp.toFixed(4)),
      },
      source: 'live',
      updatedAt:
        typeof payload.time_last_update_utc === 'string' && payload.time_last_update_utc
          ? payload.time_last_update_utc
          : new Date().toUTCString(),
      fetchedAtMs: Date.now(),
    };
    exchangeRatesCache = entry;
    return entry;
  } catch {
    if (exchangeRatesCache) {
      return exchangeRatesCache;
    }
    return {
      rates: { ...FALLBACK_RATES },
      source: 'fallback',
      updatedAt: new Date().toUTCString(),
      fetchedAtMs: Date.now(),
    };
  } finally {
    clearTimeout(timeout);
  }
}

interface StoredCredential {
  salt: string;
  hash: string;
}

interface StoredMember {
  id: string;
  name: string;
  email: string;
  salt: string;
  hash: string;
  createdAt: string;
}

interface AuthStoreData {
  adminAuth?: StoredCredential & { configuredAt: string };
  members: Record<string, StoredMember>;
}

interface SessionPayload {
  jti: string;
  sub: string;
  name: string;
  email: string;
  isAdmin: boolean;
  permissions: string[];
  exp: number;
}

interface AuthenticatedRequest extends Request {
  session?: SessionPayload;
}

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const activeSessionIds = new Set<string>();
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function readAuthStore(): AuthStoreData {
  try {
    if (fs.existsSync(AUTH_STORE_PATH)) {
      const raw = fs.readFileSync(AUTH_STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<AuthStoreData>;
      return {
        adminAuth: parsed.adminAuth,
        members: parsed.members && typeof parsed.members === 'object' ? parsed.members : {},
      };
    }
  } catch {
    // fallback to clean store if unreadable
  }
  return { members: {} };
}

function writeAuthStore(data: AuthStoreData): void {
  try {
    fs.writeFileSync(AUTH_STORE_PATH, JSON.stringify(data, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });
  } catch {
    // keep in-memory store active if filesystem is read-only
  }
}

function hashPassword(password: string): StoredCredential {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password: string, cred: StoredCredential): boolean {
  try {
    const expected = Buffer.from(cred.hash, 'hex');
    const actual = crypto.scryptSync(password, cred.salt, 64);
    if (expected.length !== actual.length) return false;
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

let store: AuthStoreData = readAuthStore();
let envAdminCredential: StoredCredential | null = null;
if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length >= 8) {
  envAdminCredential = hashPassword(process.env.ADMIN_PASSCODE.trim());
}

function getEffectiveAdminCredential(): StoredCredential | null {
  return envAdminCredential ?? store.adminAuth ?? null;
}

function isOfficialAdminIdentifier(identifier: string): boolean {
  const clean = identifier.trim().toLowerCase();
  return clean === OFFICIAL_ADMIN_EMAIL || clean === OFFICIAL_ADMIN_USERNAME;
}

function signSessionToken(payload: Omit<SessionPayload, 'jti' | 'exp'>): {
  token: string;
  session: SessionPayload;
} {
  const jti = crypto.randomBytes(16).toString('hex');
  const session: SessionPayload = {
    ...payload,
    jti,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(session), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  activeSessionIds.add(jti);
  return { token: `${encoded}.${sig}`, session };
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const bufA = Buffer.from(providedSig, 'utf8');
  const bufB = Buffer.from(expectedSig, 'utf8');
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (!payload.jti || !activeSessionIds.has(payload.jti)) return null;
    if (typeof payload.exp !== 'number' || payload.exp <= Date.now()) {
      activeSessionIds.delete(payload.jti);
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function authRateLimit(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = rateBuckets.get(ip);

  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + windowMs });
    next();
    return;
  }

  if (entry.count >= 30) {
    res.status(429).json({
      error: 'Too many authentication attempts. Please wait a few minutes and try again.',
    });
    return;
  }

  entry.count += 1;
  next();
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Session expired or invalid.' });
    return;
  }
  req.session = session;
  next();
}

function requireOfficialAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  requireAuth(req, res, () => {
    const s = req.session;
    if (
      !s ||
      !s.isAdmin ||
      s.email.toLowerCase() !== OFFICIAL_ADMIN_EMAIL
    ) {
      res.status(403).json({
        error: 'Access denied. Official main admin permission required.',
      });
      return;
    }
    next();
  });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    next();
  });

  app.get('/api/auth/status', (_req, res) => {
    const adminConfigured = getEffectiveAdminCredential() !== null;
    res.json({
      adminConfigured,
      officialAdminEmail: OFFICIAL_ADMIN_EMAIL,
      officialAdminUsername: 'Zilani',
    });
  });

  app.post('/api/auth/admin/setup', authRateLimit, (req, res) => {
    if (getEffectiveAdminCredential() !== null) {
      res.status(409).json({
        error: 'Official admin credentials are already configured. Use Sign In.',
      });
      return;
    }

    const body = (req.body || {}) as { identifier?: unknown; password?: unknown };
    const identifier = typeof body.identifier === 'string' ? body.identifier.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!isOfficialAdminIdentifier(identifier)) {
      res.status(403).json({
        error: 'Only the official admin account (Zilani / zilaniahamed47@gmail.com) can initialize admin access.',
      });
      return;
    }

    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: 'Admin password must be between 8 and 128 characters.',
      });
      return;
    }

    const cred = hashPassword(password);
    store = {
      ...store,
      adminAuth: {
        ...cred,
        configuredAt: new Date().toISOString(),
      },
    };
    writeAuthStore(store);

    const { token, session } = signSessionToken({
      sub: 'official-admin',
      name: OFFICIAL_ADMIN_NAME,
      email: OFFICIAL_ADMIN_EMAIL,
      isAdmin: true,
      permissions: [
        'full_access',
        'manage_products',
        'manage_orders',
        'manage_permissions',
        'view_creator_code',
      ],
    });

    res.status(201).json({
      token,
      user: {
        id: session.sub,
        name: session.name,
        email: session.email,
        isAdmin: session.isAdmin,
        permissions: session.permissions,
      },
    });
  });

  app.post('/api/auth/register', authRateLimit, (req, res) => {
    const body = (req.body || {}) as {
      name?: unknown;
      identifier?: unknown;
      password?: unknown;
    };
    const rawName = typeof body.name === 'string' ? body.name.trim() : '';
    const rawIdentifier = typeof body.identifier === 'string' ? body.identifier.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (rawName.length < 2 || rawName.length > 80) {
      res.status(400).json({ error: 'Please enter your full name (2-80 characters).' });
      return;
    }
    if (rawIdentifier.length < 3 || rawIdentifier.length > 120) {
      res.status(400).json({ error: 'Please enter a valid username or email.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    const key = rawIdentifier.toLowerCase();
    if (isOfficialAdminIdentifier(key)) {
      res.status(403).json({
        error: 'Official admin account email/username is reserved. Use Sign In instead.',
      });
      return;
    }

    if (store.members[key]) {
      res.status(409).json({ error: 'Account already exists. Please sign in.' });
      return;
    }

    const cred = hashPassword(password);
    const member: StoredMember = {
      id: `member-${crypto.randomUUID()}`,
      name: rawName,
      email: rawIdentifier,
      salt: cred.salt,
      hash: cred.hash,
      createdAt: new Date().toISOString(),
    };
    store = {
      ...store,
      members: {
        ...store.members,
        [key]: member,
      },
    };
    writeAuthStore(store);

    const { token, session } = signSessionToken({
      sub: member.id,
      name: member.name,
      email: member.email,
      isAdmin: false,
      permissions: ['profile', 'posts', 'orders'],
    });

    res.status(201).json({
      token,
      user: {
        id: session.sub,
        name: session.name,
        email: session.email,
        isAdmin: false,
        permissions: session.permissions,
      },
    });
  });

  app.post('/api/auth/login', authRateLimit, (req, res) => {
    const body = (req.body || {}) as { identifier?: unknown; password?: unknown };
    const identifier = typeof body.identifier === 'string' ? body.identifier.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!identifier || !password) {
      res.status(400).json({ error: 'Username/email and password are required.' });
      return;
    }

    if (isOfficialAdminIdentifier(identifier)) {
      const adminCred = getEffectiveAdminCredential();
      if (!adminCred) {
        res.status(409).json({
          code: 'ADMIN_SETUP_REQUIRED',
          error: 'Official admin password is not activated yet. Activate Official Admin access first.',
        });
        return;
      }

      if (!verifyPassword(password, adminCred)) {
        res.status(401).json({ error: 'Invalid admin credentials.' });
        return;
      }

      const { token, session } = signSessionToken({
        sub: 'official-admin',
        name: OFFICIAL_ADMIN_NAME,
        email: OFFICIAL_ADMIN_EMAIL,
        isAdmin: true,
        permissions: [
          'full_access',
          'manage_products',
          'manage_orders',
          'manage_permissions',
          'view_creator_code',
        ],
      });

      res.json({
        token,
        user: {
          id: session.sub,
          name: session.name,
          email: session.email,
          isAdmin: true,
          permissions: session.permissions,
        },
      });
      return;
    }

    const member = store.members[identifier.toLowerCase()];
    if (!member || !verifyPassword(password, { salt: member.salt, hash: member.hash })) {
      res.status(401).json({ error: 'Invalid username/email or password.' });
      return;
    }

    const { token, session } = signSessionToken({
      sub: member.id,
      name: member.name,
      email: member.email,
      isAdmin: false,
      permissions: ['profile', 'posts', 'orders'],
    });

    res.json({
      token,
      user: {
        id: session.sub,
        name: session.name,
        email: session.email,
        isAdmin: false,
        permissions: session.permissions,
      },
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const s = req.session!;
    res.json({
      user: {
        id: s.sub,
        name: s.name,
        email: s.email,
        isAdmin: s.isAdmin && s.email.toLowerCase() === OFFICIAL_ADMIN_EMAIL,
        permissions: s.permissions,
      },
    });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res) => {
    if (req.session?.jti) {
      activeSessionIds.delete(req.session.jti);
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/permissions', requireOfficialAdmin, (req: AuthenticatedRequest, res) => {
    res.json({
      officialAdmin: OFFICIAL_ADMIN_NAME,
      officialEmail: OFFICIAL_ADMIN_EMAIL,
      permissions: req.session?.permissions || [],
      secondaryAccountsBlocked: true,
    });
  });

  app.get('/api/exchange-rates', async (req, res) => {
    const forceRefresh = req.query.refresh === 'true';
    const now = Date.now();
    const cacheFresh =
      exchangeRatesCache !== null &&
      now - exchangeRatesCache.fetchedAtMs < EXCHANGE_RATE_CACHE_TTL_MS;

    if (cacheFresh && (!forceRefresh || now - lastManualRateFetchMs < EXCHANGE_RATE_REFRESH_COOLDOWN_MS)) {
      res.json({
        base: 'USD',
        rates: exchangeRatesCache!.rates,
        source: exchangeRatesCache!.source === 'live' ? 'cached' : 'fallback',
        updatedAt: exchangeRatesCache!.updatedAt,
      });
      return;
    }

    if (forceRefresh) {
      lastManualRateFetchMs = now;
    }

    const entry = await fetchLiveExchangeRates();
    res.json({
      base: 'USD',
      rates: entry.rates,
      source: entry.source,
      updatedAt: entry.updatedAt,
    });
  });

  app.get('/tdf24-preview-demo.html', (_req, res) => {
    const prodFile = path.resolve(process.cwd(), 'dist', 'tdf24-preview-demo.html');
    const pubFile = path.resolve(process.cwd(), 'public', 'tdf24-preview-demo.html');
    const target = fs.existsSync(pubFile) ? pubFile : prodFile;
    if (fs.existsSync(target)) {
      res.type('html').sendFile(target);
    } else {
      res.status(404).send('Preview demo file not found.');
    }
  });

  app.get('/tdf24-wapka-all-in-one.html', (_req, res) => {
    const prodFile = path.resolve(process.cwd(), 'dist', 'tdf24-wapka-all-in-one.html');
    const pubFile = path.resolve(process.cwd(), 'public', 'tdf24-wapka-all-in-one.html');
    const target = fs.existsSync(pubFile) ? pubFile : prodFile;
    if (fs.existsSync(target)) {
      res.type('html').sendFile(target);
    } else {
      res.status(404).send('Wapka file not found.');
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    const distIndex = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      if (fs.existsSync(distIndex)) {
        res.sendFile(distIndex);
      } else {
        res.status(404).send('Production build not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TDF24.SHOP server running on http://localhost:${PORT}`);
  });
}

void startServer();
