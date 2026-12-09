import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import { DEFAULT_PUBLIC_DATA, REGION_DETAILS } from './src/data/defaultData.ts';
import type {
  BlogPost,
  FuelPricingData,
  PublicAppData,
  RegionKey,
  SeoConfig,
} from './src/types.ts';

dotenv.config();

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'cms-data.json');
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

interface StoredData extends PublicAppData {
  adminAuth: {
    pinHash: string;
    pinSalt: string;
    updatedAt: string;
  } | null;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function cloneDefaults(): StoredData {
  return {
    pricing: structuredClone(DEFAULT_PUBLIC_DATA.pricing),
    posts: structuredClone(DEFAULT_PUBLIC_DATA.posts),
    seo: structuredClone(DEFAULT_PUBLIC_DATA.seo),
    adminAuth: null,
  };
}

function loadStore(): StoredData {
  ensureDataDir();
  if (!fs.existsSync(DATA_FILE)) {
    const initial = cloneDefaults();
    saveStore(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoredData>;
    const defaults = cloneDefaults();
    return {
      pricing: parsed.pricing ?? defaults.pricing,
      posts: Array.isArray(parsed.posts) ? parsed.posts : defaults.posts,
      seo: parsed.seo ?? defaults.seo,
      adminAuth: parsed.adminAuth ?? null,
    };
  } catch {
    const fallback = cloneDefaults();
    saveStore(fallback);
    return fallback;
  }
}

function saveStore(data: StoredData): void {
  ensureDataDir();
  const tmpPath = `${DATA_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DATA_FILE);
}

function hashPin(pin: string, saltHex?: string): { hash: string; salt: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, salt, 64).toString('hex');
  return { hash: derived, salt };
}

function verifyHash(pin: string, expectedHash: string, salt: string): boolean {
  try {
    const derived = crypto.scryptSync(pin, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function constantTimeEqualsString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + SESSION_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    }),
    'utf-8',
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  if (!constantTimeEqualsString(sig, expectedSig)) return false;
  try {
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf-8'),
    ) as { role?: string; exp?: number };
    return (
      decoded.role === 'admin' &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;
  return authHeader.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Sesi admin tidak valid atau telah berakhir.' });
    return;
  }
  next();
}

function getEnvPin(): string {
  return (process.env.ADMIN_PIN || '').trim();
}

function isSafeHttpUrl(url: string, allowEmpty = true): boolean {
  const trimmed = url.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeSlug(input: unknown): string {
  const str = typeof input === 'string' ? input : '';
  const base = str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 100);
  return base || `artikel-${Date.now()}`;
}

const ALLOWED_REGION_KEYS = new Set<RegionKey>([
  'kalteng-barat',
  'kalteng-tengah',
  'kalsel',
  'kaltim-kaltara',
  'kalbar',
]);

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getBaseUrlFromRequest(req: Request, configuredDomain: string): string {
  const appUrl = (process.env.APP_URL || '').trim();
  if (appUrl && isSafeHttpUrl(appUrl, false)) {
    return appUrl.replace(/\/+$/, '');
  }
  if (configuredDomain && isSafeHttpUrl(configuredDomain, false)) {
    return configuredDomain.replace(/\/+$/, '');
  }
  const host = req.get('host');
  if (host) {
    const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
    return `${proto}://${host}`.replace(/\/+$/, '');
  }
  return 'https://jualsolarindustri.com';
}

function sanitizePublicData(store: StoredData): PublicAppData {
  return {
    pricing: store.pricing,
    posts: store.posts,
    seo: store.seo,
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Ensure initial store exists on boot
  loadStore();

  // Public content endpoint (returns only published posts for non-admin or all? Return all and filter on public pages, or separate)
  app.get('/api/public/data', (req: Request, res: Response) => {
    const store = loadStore();
    const isAdmin = verifySessionToken(extractBearerToken(req));
    const data = sanitizePublicData(store);
    if (!isAdmin) {
      data.posts = data.posts.filter((p) => p.status === 'published');
    }
    res.json(data);
  });

  // Admin auth status
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const store = loadStore();
    const envPin = getEnvPin();
    const envPinConfigured = envPin.length > 0;
    const requiresSetup = !envPinConfigured && !store.adminAuth;
    const authenticated = verifySessionToken(extractBearerToken(req));
    res.json({
      requiresSetup,
      envPinConfigured,
      authenticated,
    });
  });

  // One-time bootstrap PIN setup when ADMIN_PIN env is unset and no hash exists
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const envPin = getEnvPin();
    if (envPin.length > 0) {
      res.status(409).json({
        error: 'PIN Admin dikelola melalui variabel lingkungan server.',
      });
      return;
    }

    const store = loadStore();
    if (store.adminAuth) {
      res.status(409).json({
        error: 'PIN Admin sudah terdaftar sebelumnya. Silakan login.',
      });
      return;
    }

    const rawPin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    if (rawPin.length < 4 || rawPin.length > 32) {
      res.status(400).json({
        error: 'PIN harus terdiri dari 4 hingga 32 karakter.',
      });
      return;
    }

    const { hash, salt } = hashPin(rawPin);
    store.adminAuth = {
      pinHash: hash,
      pinSalt: salt,
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);

    const token = createSessionToken();
    res.status(201).json({ token, message: 'PIN Admin berhasil dibuat.' });
  });

  // Admin login with PIN
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const rawPin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    if (!rawPin) {
      res.status(400).json({ error: 'Masukkan PIN Admin.' });
      return;
    }

    const envPin = getEnvPin();
    const store = loadStore();

    let valid = false;
    if (envPin.length > 0) {
      valid = constantTimeEqualsString(rawPin, envPin);
    } else if (store.adminAuth) {
      valid = verifyHash(
        rawPin,
        store.adminAuth.pinHash,
        store.adminAuth.pinSalt,
      );
    } else {
      res.status(400).json({
        error: 'PIN Admin belum diatur. Silakan buat PIN baru terlebih dahulu.',
      });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'PIN Admin tidak sesuai.' });
      return;
    }

    const token = createSessionToken();
    res.json({ token });
  });

  // Change admin PIN
  app.post('/api/admin/change-pin', requireAdmin, (req: Request, res: Response) => {
    const envPin = getEnvPin();
    if (envPin.length > 0) {
      res.status(400).json({
        error: 'PIN dikelola melalui pengaturan Secrets server (ADMIN_PIN).',
      });
      return;
    }

    const currentPin =
      typeof req.body?.currentPin === 'string' ? req.body.currentPin.trim() : '';
    const newPin =
      typeof req.body?.newPin === 'string' ? req.body.newPin.trim() : '';

    if (newPin.length < 4 || newPin.length > 32) {
      res.status(400).json({
        error: 'PIN baru harus terdiri dari 4 hingga 32 karakter.',
      });
      return;
    }

    const store = loadStore();
    if (!store.adminAuth) {
      res.status(400).json({ error: 'PIN belum dikonfigurasi.' });
      return;
    }

    if (
      !verifyHash(
        currentPin,
        store.adminAuth.pinHash,
        store.adminAuth.pinSalt,
      )
    ) {
      res.status(401).json({ error: 'PIN saat ini tidak sesuai.' });
      return;
    }

    const { hash, salt } = hashPin(newPin);
    store.adminAuth = {
      pinHash: hash,
      pinSalt: salt,
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);

    res.json({ message: 'PIN Admin berhasil diperbarui.' });
  });

  // Update fuel prices & regional matrix
  app.put('/api/admin/prices', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Partial<FuelPricingData>;
    if (
      !body ||
      typeof body.effectivePeriod !== 'string' ||
      !Array.isArray(body.products) ||
      !Array.isArray(body.regions)
    ) {
      res.status(400).json({ error: 'Format data harga tidak valid.' });
      return;
    }

    const ppnRate = Number(body.ppnRate);
    if (!Number.isFinite(ppnRate) || ppnRate < 0 || ppnRate > 0.5) {
      res.status(400).json({ error: 'Tarif PPN harus antara 0% hingga 50%.' });
      return;
    }

    for (const product of body.products) {
      if (
        !product.id ||
        !product.name ||
        !Number.isFinite(Number(product.basePrice)) ||
        Number(product.basePrice) <= 0
      ) {
        res.status(400).json({
          error: `Harga dasar untuk produk "${product.name || 'tidak dikenal'}" harus lebih dari 0.`,
        });
        return;
      }
    }

    const store = loadStore();
    store.pricing = {
      effectivePeriod: body.effectivePeriod.trim().slice(0, 80),
      updatedAt: new Date().toISOString(),
      ppnRate,
      note: typeof body.note === 'string' ? body.note.trim().slice(0, 500) : '',
      products: body.products.map((p) => ({
        id: String(p.id).trim().slice(0, 32),
        code: String(p.code || p.id).trim().slice(0, 16),
        name: String(p.name).trim().slice(0, 120),
        specSummary: String(p.specSummary || '').trim().slice(0, 180),
        minOrderLiters: Math.max(1000, Math.round(Number(p.minOrderLiters) || 5000)),
        basePrice: Math.round(Number(p.basePrice)),
        isActive: Boolean(p.isActive),
      })),
      regions: body.regions
        .filter((r) => r && ALLOWED_REGION_KEYS.has(r.regionKey))
        .map((r) => ({
          regionKey: r.regionKey,
          regionName: String(r.regionName || '').trim().slice(0, 120),
          shortName: String(r.shortName || '').trim().slice(0, 60),
          province: String(r.province || '').trim().slice(0, 80),
          francoAdjustment: Math.round(Number(r.francoAdjustment) || 0),
          locoAdjustment: Math.round(Number(r.locoAdjustment) || 0),
          deliveryEstimate: String(r.deliveryEstimate || '').trim().slice(0, 60),
          isActive: Boolean(r.isActive),
        })),
    };
    saveStore(store);
    res.json({ pricing: store.pricing });
  });

  // Create blog / news post
  app.post('/api/admin/posts', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Partial<BlogPost>;
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    if (title.length < 5 || content.length < 20) {
      res.status(400).json({
        error: 'Judul minimal 5 karakter dan isi artikel minimal 20 karakter.',
      });
      return;
    }

    const coverImageUrl =
      typeof body.coverImageUrl === 'string' ? body.coverImageUrl.trim() : '';
    if (!isSafeHttpUrl(coverImageUrl, true)) {
      res.status(400).json({
        error: 'URL gambar sampul harus menggunakan protokol http/https atau path relatif valid.',
      });
      return;
    }

    const store = loadStore();
    const baseSlug = sanitizeSlug(body.slug || title);
    let uniqueSlug = baseSlug;
    let counter = 2;
    while (store.posts.some((p) => p.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter += 1;
    }

    const now = new Date().toISOString();
    const newPost: BlogPost = {
      id: `post-${crypto.randomUUID().slice(0, 8)}`,
      slug: uniqueSlug,
      title: title.slice(0, 180),
      excerpt: (typeof body.excerpt === 'string' && body.excerpt.trim()
        ? body.excerpt.trim()
        : content.slice(0, 180)
      ).slice(0, 320),
      content: content.slice(0, 20000),
      type: body.type === 'blog' ? 'blog' : 'berita',
      category:
        typeof body.category === 'string' && body.category.trim()
          ? body.category.trim().slice(0, 60)
          : 'Berita Perusahaan',
      targetRegion:
        typeof body.targetRegion === 'string' && body.targetRegion.trim()
          ? body.targetRegion.trim().slice(0, 80)
          : 'Seluruh Kalimantan',
      coverImageUrl,
      author:
        typeof body.author === 'string' && body.author.trim()
          ? body.author.trim().slice(0, 80)
          : 'Tim Redaksi Mahakila Energi',
      publishedAt:
        typeof body.publishedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.publishedAt)
          ? body.publishedAt
          : now.slice(0, 10),
      updatedAt: now,
      status: body.status === 'draft' ? 'draft' : 'published',
      seoTitle:
        typeof body.seoTitle === 'string' && body.seoTitle.trim()
          ? body.seoTitle.trim().slice(0, 120)
          : title.slice(0, 70),
      seoDescription:
        typeof body.seoDescription === 'string' && body.seoDescription.trim()
          ? body.seoDescription.trim().slice(0, 220)
          : content.slice(0, 160),
      focusKeywords:
        typeof body.focusKeywords === 'string'
          ? body.focusKeywords.trim().slice(0, 240)
          : '',
    };

    store.posts.unshift(newPost);
    saveStore(store);
    res.status(201).json({ post: newPost });
  });

  // Update blog / news post
  app.put('/api/admin/posts/:id', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const body = req.body as Partial<BlogPost>;
    const store = loadStore();
    const index = store.posts.findIndex((p) => p.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Artikel tidak ditemukan.' });
      return;
    }

    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    if (title.length < 5 || content.length < 20) {
      res.status(400).json({
        error: 'Judul minimal 5 karakter dan isi artikel minimal 20 karakter.',
      });
      return;
    }

    const coverImageUrl =
      typeof body.coverImageUrl === 'string' ? body.coverImageUrl.trim() : '';
    if (!isSafeHttpUrl(coverImageUrl, true)) {
      res.status(400).json({
        error: 'URL gambar sampul harus menggunakan protokol http/https atau path relatif valid.',
      });
      return;
    }

    const baseSlug = sanitizeSlug(body.slug || title);
    let uniqueSlug = baseSlug;
    let counter = 2;
    while (store.posts.some((p) => p.slug === uniqueSlug && p.id !== id)) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter += 1;
    }

    const existing = store.posts[index];
    const updated: BlogPost = {
      ...existing,
      slug: uniqueSlug,
      title: title.slice(0, 180),
      excerpt: (typeof body.excerpt === 'string' && body.excerpt.trim()
        ? body.excerpt.trim()
        : content.slice(0, 180)
      ).slice(0, 320),
      content: content.slice(0, 20000),
      type: body.type === 'blog' ? 'blog' : 'berita',
      category:
        typeof body.category === 'string' && body.category.trim()
          ? body.category.trim().slice(0, 60)
          : existing.category,
      targetRegion:
        typeof body.targetRegion === 'string' && body.targetRegion.trim()
          ? body.targetRegion.trim().slice(0, 80)
          : existing.targetRegion,
      coverImageUrl,
      author:
        typeof body.author === 'string' && body.author.trim()
          ? body.author.trim().slice(0, 80)
          : existing.author,
      publishedAt:
        typeof body.publishedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.publishedAt)
          ? body.publishedAt
          : existing.publishedAt,
      updatedAt: new Date().toISOString(),
      status: body.status === 'draft' ? 'draft' : 'published',
      seoTitle:
        typeof body.seoTitle === 'string' && body.seoTitle.trim()
          ? body.seoTitle.trim().slice(0, 120)
          : title.slice(0, 70),
      seoDescription:
        typeof body.seoDescription === 'string' && body.seoDescription.trim()
          ? body.seoDescription.trim().slice(0, 220)
          : content.slice(0, 160),
      focusKeywords:
        typeof body.focusKeywords === 'string'
          ? body.focusKeywords.trim().slice(0, 240)
          : '',
    };

    store.posts[index] = updated;
    saveStore(store);
    res.json({ post: updated });
  });

  // Delete blog / news post
  app.delete('/api/admin/posts/:id', requireAdmin, (req: Request, res: Response) => {
    const id = req.params.id;
    const store = loadStore();
    const nextPosts = store.posts.filter((p) => p.id !== id);
    if (nextPosts.length === store.posts.length) {
      res.status(404).json({ error: 'Artikel tidak ditemukan.' });
      return;
    }
    store.posts = nextPosts;
    saveStore(store);
    res.json({ deletedId: id });
  });

  // Update SEO configuration
  app.put('/api/admin/seo', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Partial<SeoConfig>;
    if (
      !body ||
      !body.pages ||
      !body.pages.home ||
      !body.pages.harga ||
      !body.pages.berita ||
      !body.businessSchema
    ) {
      res.status(400).json({ error: 'Format konfigurasi SEO tidak valid.' });
      return;
    }

    if (
      !isSafeHttpUrl(body.domainUrl || '', false) ||
      !isSafeHttpUrl(body.ogImageUrl || '', true) ||
      !isSafeHttpUrl(body.businessSchema.legalUrl || '', false)
    ) {
      res.status(400).json({
        error: 'URL domain atau gambar OpenGraph harus menggunakan protokol http/https yang valid.',
      });
      return;
    }

    const store = loadStore();
    store.seo = {
      siteName: String(body.siteName || 'PT Mahakila Bumi Energi').trim().slice(0, 100),
      domainUrl: String(body.domainUrl).trim().replace(/\/+$/, '').slice(0, 200),
      ogImageUrl: String(body.ogImageUrl || '').trim().slice(0, 500),
      kalimantanKeywords: Array.isArray(body.kalimantanKeywords)
        ? body.kalimantanKeywords
            .map((k) => String(k).trim().slice(0, 100))
            .filter(Boolean)
            .slice(0, 30)
        : store.seo.kalimantanKeywords,
      pages: {
        home: {
          title: String(body.pages.home.title || '').trim().slice(0, 120),
          description: String(body.pages.home.description || '').trim().slice(0, 240),
          keywords: String(body.pages.home.keywords || '').trim().slice(0, 300),
        },
        harga: {
          title: String(body.pages.harga.title || '').trim().slice(0, 120),
          description: String(body.pages.harga.description || '').trim().slice(0, 240),
          keywords: String(body.pages.harga.keywords || '').trim().slice(0, 300),
        },
        berita: {
          title: String(body.pages.berita.title || '').trim().slice(0, 120),
          description: String(body.pages.berita.description || '').trim().slice(0, 240),
          keywords: String(body.pages.berita.keywords || '').trim().slice(0, 300),
        },
      },
      regions: Array.isArray(body.regions)
        ? body.regions.map((r) => ({
            regionKey: r.regionKey,
            title: String(r.title || '').trim().slice(0, 120),
            description: String(r.description || '').trim().slice(0, 240),
            keywords: String(r.keywords || '').trim().slice(0, 300),
          }))
        : store.seo.regions,
      businessSchema: {
        companyName: String(body.businessSchema.companyName || '').trim().slice(0, 120),
        legalUrl: String(body.businessSchema.legalUrl || '').trim().slice(0, 200),
        telephone: String(body.businessSchema.telephone || '').trim().slice(0, 40),
        email: String(body.businessSchema.email || '').trim().slice(0, 120),
        streetAddress: String(body.businessSchema.streetAddress || '').trim().slice(0, 160),
        addressLocality: String(body.businessSchema.addressLocality || '').trim().slice(0, 80),
        addressRegion: String(body.businessSchema.addressRegion || '').trim().slice(0, 80),
        postalCode: String(body.businessSchema.postalCode || '').trim().slice(0, 20),
        areaServed: String(body.businessSchema.areaServed || '').trim().slice(0, 300),
        description: String(body.businessSchema.description || '').trim().slice(0, 400),
      },
      robotsCustomRules: String(body.robotsCustomRules || 'User-agent: *\nAllow: /\nDisallow: /admin')
        .trim()
        .slice(0, 1000),
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);
    res.json({ seo: store.seo });
  });

  // Dynamic XML Sitemap for search engines (Kalimantan regional pages + price + published posts)
  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const store = loadStore();
    const baseUrl = getBaseUrlFromRequest(req, store.seo.domainUrl);
    const today = new Date().toISOString().slice(0, 10);

    const urls: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [
      { loc: `${baseUrl}/`, lastmod: store.seo.updatedAt.slice(0, 10) || today, changefreq: 'weekly', priority: '1.0' },
      { loc: `${baseUrl}/harga`, lastmod: store.pricing.updatedAt.slice(0, 10) || today, changefreq: 'daily', priority: '0.95' },
      { loc: `${baseUrl}/berita`, lastmod: today, changefreq: 'daily', priority: '0.9' },
    ];

    (Object.keys(REGION_DETAILS) as RegionKey[]).forEach((regionKey) => {
      urls.push({
        loc: `${baseUrl}/wilayah/${regionKey}`,
        lastmod: store.seo.updatedAt.slice(0, 10) || today,
        changefreq: 'weekly',
        priority: '0.85',
      });
    });

    store.posts
      .filter((p) => p.status === 'published')
      .forEach((post) => {
        urls.push({
          loc: `${baseUrl}/berita/${encodeURIComponent(post.slug)}`,
          lastmod: post.updatedAt.slice(0, 10) || post.publishedAt || today,
          changefreq: 'monthly',
          priority: '0.8',
        });
      });

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
      )
      .join('\n')}\n</urlset>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(xml);
  });

  // Dynamic robots.txt
  app.get('/robots.txt', (req: Request, res: Response) => {
    const store = loadStore();
    const baseUrl = getBaseUrlFromRequest(req, store.seo.domainUrl);
    const rules = store.seo.robotsCustomRules || 'User-agent: *\nAllow: /\nDisallow: /admin';
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(`${rules.trim()}\n\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
