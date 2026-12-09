import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  KeyRound,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Save,
  Search,
  Tag,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import type {
  AdminStatusResponse,
  BlogPost,
  FuelPricingData,
  PostStatus,
  PostType,
  PublicAppData,
  RegionKey,
  SeoConfig,
} from '../types.ts';
import { formatRupiah, formatTanggalIndo, slugify } from '../utils/format.ts';
import { buildLocalBusinessSchema, generateSitemapXmlPreview } from '../utils/seo.ts';

interface AdminDashboardProps {
  token: string | null;
  onTokenChange: (nextToken: string | null) => void;
  publicData: PublicAppData;
  onDataRefresh: (authToken?: string | null) => Promise<void>;
  onNavigate: (path: string) => void;
}

type AdminTab = 'prices' | 'posts' | 'seo' | 'security';

const TARGET_REGION_OPTIONS = [
  'Seluruh Kalimantan',
  'Kalimantan Tengah',
  'Kumai & Pangkalan Bun',
  'Sampit & Palangka Raya',
  'Kalimantan Selatan',
  'Kalimantan Timur & Utara',
  'Kalimantan Barat',
];

const CATEGORY_OPTIONS = [
  'Berita Perusahaan',
  'Regulasi & Energi',
  'Tips Industri',
  'Logistik Kalimantan',
  'Update Harga BBM',
];

function createEmptyPost(): BlogPost {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: '',
    slug: '',
    title: '',
    excerpt: '',
    content: '',
    type: 'berita',
    category: 'Berita Perusahaan',
    targetRegion: 'Kalimantan Tengah',
    coverImageUrl: '',
    author: 'Tim Redaksi PT Mahakila Bumi Energi',
    publishedAt: today,
    updatedAt: new Date().toISOString(),
    status: 'published',
    seoTitle: '',
    seoDescription: '',
    focusKeywords: '',
  };
}

export function AdminDashboard({
  token,
  onTokenChange,
  publicData,
  onDataRefresh,
  onNavigate,
}: AdminDashboardProps) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [authStatus, setAuthStatus] = useState<AdminStatusResponse>({
    requiresSetup: false,
    envPinConfigured: false,
    authenticated: false,
  });

  // Auth inputs
  const [pinInput, setPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard tabs & feedback
  const [activeTab, setActiveTab] = useState<AdminTab>('prices');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );

  // Pricing draft state
  const [pricingDraft, setPricingDraft] = useState<FuelPricingData>(() =>
    structuredClone(publicData.pricing),
  );
  const [savingPrices, setSavingPrices] = useState(false);

  // Posts state
  const [postSearch, setPostSearch] = useState('');
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [savingPost, setSavingPost] = useState(false);

  // SEO state
  const [seoDraft, setSeoDraft] = useState<SeoConfig>(() =>
    structuredClone(publicData.seo),
  );
  const [newKeyword, setNewKeyword] = useState('');
  const [savingSeo, setSavingSeo] = useState(false);
  const [seoPreviewKey, setSeoPreviewKey] = useState<'home' | 'harga' | 'berita' | RegionKey>('home');

  // Security PIN change state
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [savingPin, setSavingPin] = useState(false);

  useEffect(() => {
    setPricingDraft(structuredClone(publicData.pricing));
  }, [publicData.pricing]);

  useEffect(() => {
    setSeoDraft(structuredClone(publicData.seo));
  }, [publicData.seo]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  const checkAdminStatus = async (bearerToken: string | null) => {
    setStatusLoading(true);
    try {
      const res = await fetch('/api/admin/status', {
        headers: bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {},
      });
      const data = (await res.json()) as AdminStatusResponse;
      setAuthStatus(data);
      if (bearerToken && !data.authenticated) {
        onTokenChange(null);
      }
    } catch {
      setAuthError('Gagal memeriksa status autentikasi server.');
    } finally {
      setStatusLoading(false);
    }
  };

  useEffect(() => {
    void checkAdminStatus(token);
  }, [token]);

  const handleSetupPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (pinInput.trim().length < 4) {
      setAuthError('PIN minimal 4 karakter.');
      return;
    }
    if (pinInput !== confirmPinInput) {
      setAuthError('Konfirmasi PIN tidak cocok.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Gagal membuat PIN Admin.');
        return;
      }
      onTokenChange(data.token);
      setPinInput('');
      setConfirmPinInput('');
      await onDataRefresh(data.token);
      showToast('success', 'PIN Admin berhasil dibuat dan sesi aktif.');
    } catch {
      setAuthError('Terjadi gangguan jaringan saat membuat PIN.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!pinInput.trim()) {
      setAuthError('Masukkan PIN Admin.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'PIN tidak sesuai.');
        return;
      }
      onTokenChange(data.token);
      setPinInput('');
      await onDataRefresh(data.token);
      showToast('success', 'Berhasil masuk ke Dashboard Admin.');
    } catch {
      setAuthError('Terjadi gangguan jaringan saat verifikasi PIN.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = () => {
    onTokenChange(null);
    setPinInput('');
    setAuthError('');
  };

  const handleSavePrices = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingPrices(true);
    try {
      const res = await fetch('/api/admin/prices', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(pricingDraft),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Gagal menyimpan pembaruan harga.');
        return;
      }
      await onDataRefresh(token);
      showToast('success', 'Daftar harga BBM dan matriks Kalimantan berhasil disimpan.');
    } catch {
      showToast('error', 'Terjadi kesalahan saat menyimpan data harga.');
    } finally {
      setSavingPrices(false);
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingPost) return;
    setSavingPost(true);
    try {
      const isEdit = Boolean(editingPost.id);
      const url = isEdit ? `/api/admin/posts/${editingPost.id}` : '/api/admin/posts';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editingPost),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Gagal menyimpan artikel.');
        return;
      }
      await onDataRefresh(token);
      setEditingPost(null);
      showToast(
        'success',
        isEdit ? 'Artikel berhasil diperbarui.' : 'Artikel baru berhasil ditambahkan.',
      );
    } catch {
      showToast('error', 'Gagal menghubungi server saat menyimpan artikel.');
    } finally {
      setSavingPost(false);
    }
  };

  const handleTogglePostStatus = async (post: BlogPost) => {
    if (!token) return;
    const nextStatus: PostStatus = post.status === 'published' ? 'draft' : 'published';
    try {
      const res = await fetch(`/api/admin/posts/${post.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...post, status: nextStatus }),
      });
      if (!res.ok) {
        showToast('error', 'Gagal mengubah status publikasi.');
        return;
      }
      await onDataRefresh(token);
      showToast(
        'success',
        nextStatus === 'published' ? 'Artikel diterbitkan.' : 'Artikel disimpan sebagai Draft.',
      );
    } catch {
      showToast('error', 'Gagal memperbarui status artikel.');
    }
  };

  const handleDeletePost = async (post: BlogPost) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/posts/${post.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        showToast('error', 'Gagal menghapus artikel.');
        return;
      }
      await onDataRefresh(token);
      showToast('success', `Artikel "${post.title}" telah dihapus.`);
    } catch {
      showToast('error', 'Gagal menghubungi server saat menghapus artikel.');
    }
  };

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingSeo(true);
    try {
      const res = await fetch('/api/admin/seo', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(seoDraft),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Gagal menyimpan konfigurasi SEO.');
        return;
      }
      await onDataRefresh(token);
      showToast('success', 'Konfigurasi SEO Kalimantan dan Schema.org berhasil disimpan.');
    } catch {
      showToast('error', 'Terjadi kesalahan saat menyimpan pengaturan SEO.');
    } finally {
      setSavingSeo(false);
    }
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (newPin.trim().length < 4) {
      showToast('error', 'PIN baru minimal 4 karakter.');
      return;
    }
    if (newPin !== confirmNewPin) {
      showToast('error', 'Konfirmasi PIN baru tidak cocok.');
      return;
    }

    setSavingPin(true);
    try {
      const res = await fetch('/api/admin/change-pin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPin: currentPin.trim(),
          newPin: newPin.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Gagal mengubah PIN Admin.');
        return;
      }
      setCurrentPin('');
      setNewPin('');
      setConfirmNewPin('');
      showToast('success', 'PIN Admin berhasil diperbarui.');
    } catch {
      showToast('error', 'Gagal memperbarui PIN.');
    } finally {
      setSavingPin(false);
    }
  };

  const filteredPosts = useMemo(() => {
    const q = postSearch.trim().toLowerCase();
    if (!q) return publicData.posts;
    return publicData.posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.targetRegion.toLowerCase().includes(q),
    );
  }, [publicData.posts, postSearch]);

  const sitemapPreview = useMemo(
    () => generateSitemapXmlPreview(seoDraft, pricingDraft, publicData.posts),
    [seoDraft, pricingDraft, publicData.posts],
  );

  const schemaJsonPreview = useMemo(
    () => JSON.stringify(buildLocalBusinessSchema(seoDraft, pricingDraft), null, 2),
    [seoDraft, pricingDraft],
  );

  const activeSeoPreview = useMemo(() => {
    if (seoPreviewKey === 'home' || seoPreviewKey === 'harga' || seoPreviewKey === 'berita') {
      const item = seoDraft.pages[seoPreviewKey];
      const pathMap = { home: '/', harga: '/harga', berita: '/berita' };
      return {
        title: item.title,
        description: item.description,
        url: `${seoDraft.domainUrl}${pathMap[seoPreviewKey]}`,
      };
    }
    const region = seoDraft.regions.find((r) => r.regionKey === seoPreviewKey);
    return {
      title: region?.title || '',
      description: region?.description || '',
      url: `${seoDraft.domainUrl}/wilayah/${seoPreviewKey}`,
    };
  }, [seoDraft, seoPreviewKey]);

  const handleDownloadSitemap = () => {
    const blob = new Blob([sitemapPreview], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.xml';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySitemap = async () => {
    try {
      await navigator.clipboard.writeText(sitemapPreview);
      showToast('success', 'Konten sitemap.xml disalin ke clipboard.');
    } catch {
      showToast('error', 'Gagal menyalin sitemap ke clipboard.');
    }
  };

  // LOADING GATE
  if (statusLoading) {
    return (
      <section className="mx-auto max-w-md px-4 py-24 text-center">
        <div className="rounded-xl border border-slate-200 bg-white p-8">
          <p className="text-sm font-medium text-slate-600">Memeriksa akses Dashboard Admin...</p>
        </div>
      </section>
    );
  }

  // PIN SETUP OR LOGIN GATE
  if (!authStatus.authenticated) {
    return (
      <section className="min-h-[70vh] bg-slate-50 px-4 py-16 sm:py-24">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-7 sm:p-9">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-navy text-white">
            <Lock className="h-5 w-5" />
          </div>

          <h1 className="mt-5 font-display text-2xl font-extrabold text-slate-900">
            {authStatus.requiresSetup ? 'Buat PIN Dashboard Admin' : 'Masuk Dashboard Admin'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {authStatus.requiresSetup
              ? 'Belum ada PIN Admin tersimpan di server. Tetapkan PIN pertama Anda (minimal 4 karakter) untuk mengelola harga BBM, blog, berita, dan SEO Kalimantan.'
              : 'Masukkan PIN pengelola PT Mahakila Bumi Energi untuk membuka panel pengelolaan harga, konten berita, dan SEO.'}
          </p>

          {authError && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {authError}
            </div>
          )}

          <form
            onSubmit={authStatus.requiresSetup ? handleSetupPin : handleLogin}
            className="mt-6 space-y-4"
          >
            <div>
              <label htmlFor="admin-pin" className="mb-1.5 block text-xs font-semibold text-slate-700">
                {authStatus.requiresSetup ? 'PIN Baru (4–32 karakter)' : 'PIN Admin'}
              </label>
              <input
                id="admin-pin"
                type="password"
                autoComplete="current-password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Masukkan PIN..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-navy focus:outline-none"
              />
            </div>

            {authStatus.requiresSetup && (
              <div>
                <label
                  htmlFor="admin-pin-confirm"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Konfirmasi PIN Baru
                </label>
                <input
                  id="admin-pin-confirm"
                  type="password"
                  value={confirmPinInput}
                  onChange={(e) => setConfirmPinInput(e.target.value)}
                  placeholder="Ulangi PIN..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-navy focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-navy px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" />
              <span>
                {authSubmitting
                  ? 'Memproses...'
                  : authStatus.requiresSetup
                    ? 'Simpan PIN & Masuk Dashboard'
                    : 'Buka Dashboard Admin'}
              </span>
            </button>
          </form>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="mt-5 w-full cursor-pointer text-center text-xs font-medium text-slate-500 hover:text-brand-navy"
          >
            ← Kembali ke Beranda Website
          </button>
        </div>
      </section>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof TrendingUp }> = [
    { id: 'prices', label: 'Kelola Harga BBM', icon: TrendingUp },
    { id: 'posts', label: 'Blog & Berita', icon: FileText },
    { id: 'seo', label: 'SEO & Sitemap XML', icon: Globe },
    { id: 'security', label: 'Keamanan PIN', icon: KeyRound },
  ];

  const renderLengthBadge = (len: number, min: number, max: number) => {
    const ok = len >= min && len <= max;
    return (
      <span
        className={`font-mono text-[11px] tabular-nums ${
          ok ? 'text-emerald-700' : 'text-amber-700'
        }`}
      >
        {len} karakter ({ok ? 'Ideal' : `Disarankan ${min}–${max}`})
      </span>
    );
  };

  return (
    <div className="min-h-[82vh] bg-slate-50">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold shadow-lg ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-900'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Sidebar Navigation (240px–260px on Desktop) */}
        <aside className="w-full border-b border-slate-200 bg-white lg:min-h-[82vh] lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0">
          <div className="p-5">
            <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">
              Panel Pengelola
            </p>
            <h1 className="mt-1 font-display text-lg font-extrabold text-brand-navy">
              Admin Mahakila
            </h1>

            <nav aria-label="Menu Admin" className="mt-6 flex flex-wrap gap-1.5 lg:flex-col">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      if (item.id !== 'posts') setEditingPost(null);
                    }}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-brand-navy text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-8 hidden border-t border-slate-200 pt-5 lg:block space-y-2">
              <button
                type="button"
                onClick={() => onNavigate('/harga')}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                <span>Lihat Halaman Harga</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/berita')}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                <span>Lihat Blog &amp; Berita</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Keluar Sesi Admin</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace Viewport */}
        <div className="flex-1 p-5 sm:p-8">
          {/* Top Breadcrumb Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="text-xs font-medium text-slate-500">
              <span>Dashboard Admin</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-slate-900">
                {navItems.find((n) => n.id === activeTab)?.label}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 lg:hidden"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          </div>

          {/* ===============================================================
              TAB 1: KELOLA HARGA BBM & WILAYAH KALIMANTAN
          =============================================================== */}
          {activeTab === 'prices' && (
            <form onSubmit={handleSavePrices} className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Pengaturan Harga BBM &amp; Variasi Wilayah Kalimantan
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Pembaruan harga langsung tersinkronisasi ke halaman utama, halaman harga khusus, dan kalkulator pesanan.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingPrices}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-orange px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-orange-hover disabled:opacity-60 whitespace-nowrap"
                >
                  <Save className="h-4 w-4" />
                  <span>{savingPrices ? 'Menyimpan...' : 'Simpan Perubahan Harga'}</span>
                </button>
              </div>

              {/* Period & PPN */}
              <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Periode Berlaku
                  </label>
                  <input
                    type="text"
                    value={pricingDraft.effectivePeriod}
                    onChange={(e) =>
                      setPricingDraft((prev) => ({
                        ...prev,
                        effectivePeriod: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-navy focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Tarif PPN (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    step={0.5}
                    value={Math.round(pricingDraft.ppnRate * 1000) / 10}
                    onChange={(e) =>
                      setPricingDraft((prev) => ({
                        ...prev,
                        ppnRate: Math.max(0, (Number(e.target.value) || 0) / 100),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-brand-navy focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Catatan Ketentuan Harga
                  </label>
                  <input
                    type="text"
                    value={pricingDraft.note}
                    onChange={(e) =>
                      setPricingDraft((prev) => ({ ...prev, note: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-navy focus:outline-none"
                  />
                </div>
              </div>

              {/* Base Product Prices */}
              <div className="rounded-xl border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-5 py-4">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Harga Dasar Produk BBM (Per Liter, Sebelum PPN)
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="px-4 py-3">Nama Produk &amp; Spesifikasi</th>
                        <th className="px-4 py-3">Harga Dasar (Rp)</th>
                        <th className="px-4 py-3">Min. Liter</th>
                        <th className="px-4 py-3">Total + PPN</th>
                        <th className="px-4 py-3 text-right">Aktif</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {pricingDraft.products.map((product, idx) => {
                        const total = Math.round(
                          product.basePrice * (1 + pricingDraft.ppnRate),
                        );
                        return (
                          <tr key={product.id}>
                            <td className="px-4 py-3.5 space-y-1.5">
                              <input
                                type="text"
                                value={product.name}
                                onChange={(e) =>
                                  setPricingDraft((prev) => {
                                    const next = [...prev.products];
                                    next[idx] = { ...next[idx], name: e.target.value };
                                    return { ...prev, products: next };
                                  })
                                }
                                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-900"
                              />
                              <input
                                type="text"
                                value={product.specSummary}
                                onChange={(e) =>
                                  setPricingDraft((prev) => {
                                    const next = [...prev.products];
                                    next[idx] = {
                                      ...next[idx],
                                      specSummary: e.target.value,
                                    };
                                    return { ...prev, products: next };
                                  })
                                }
                                className="w-full rounded border border-slate-200 px-2.5 py-1 text-xs text-slate-600"
                              />
                            </td>
                            <td className="px-4 py-3.5">
                              <input
                                type="number"
                                min={1000}
                                step={50}
                                value={product.basePrice}
                                onChange={(e) =>
                                  setPricingDraft((prev) => {
                                    const next = [...prev.products];
                                    next[idx] = {
                                      ...next[idx],
                                      basePrice: Number(e.target.value) || 0,
                                    };
                                    return { ...prev, products: next };
                                  })
                                }
                                className="w-32 rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs font-bold tabular-nums text-slate-900"
                              />
                            </td>
                            <td className="px-4 py-3.5">
                              <input
                                type="number"
                                min={1000}
                                step={1000}
                                value={product.minOrderLiters}
                                onChange={(e) =>
                                  setPricingDraft((prev) => {
                                    const next = [...prev.products];
                                    next[idx] = {
                                      ...next[idx],
                                      minOrderLiters: Number(e.target.value) || 5000,
                                    };
                                    return { ...prev, products: next };
                                  })
                                }
                                className="w-24 rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs tabular-nums text-slate-900"
                              />
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs font-bold text-brand-navy tabular-nums whitespace-nowrap">
                              {formatRupiah(total)}
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <input
                                type="checkbox"
                                checked={product.isActive}
                                onChange={(e) =>
                                  setPricingDraft((prev) => {
                                    const next = [...prev.products];
                                    next[idx] = {
                                      ...next[idx],
                                      isActive: e.target.checked,
                                    };
                                    return { ...prev, products: next };
                                  })
                                }
                                className="h-4 w-4 accent-brand-navy"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Regional Kalimantan Adjustments */}
              <div className="rounded-xl border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-5 py-4">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Matriks Penyesuaian Harga Wilayah Kalimantan (Rp / Liter)
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Gunakan angka positif untuk biaya angkut tambahan atau negatif untuk diskon pengambilan Loco terminal.
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="px-4 py-3">Koridor Wilayah</th>
                        <th className="px-4 py-3">Selisih Franco (Rp)</th>
                        <th className="px-4 py-3">Selisih Loco (Rp)</th>
                        <th className="px-4 py-3">Estimasi Pengiriman</th>
                        <th className="px-4 py-3">Preview B40 Franco</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {pricingDraft.regions.map((reg, idx) => {
                        const b40Base = pricingDraft.products[0]?.basePrice ?? 22500;
                        const previewB40 = Math.round(
                          (b40Base + reg.francoAdjustment) * (1 + pricingDraft.ppnRate),
                        );
                        return (
                          <tr key={reg.regionKey}>
                            <td className="px-4 py-3.5">
                              <p className="font-bold text-slate-900">{reg.regionName}</p>
                              <p className="text-xs text-slate-500">{reg.province}</p>
                            </td>
                            <td className="px-4 py-3.5">
                              <input
                                type="number"
                                step={50}
                                value={reg.francoAdjustment}
                                onChange={(e) =>
                                  setPricingDraft((prev) => {
                                    const next = [...prev.regions];
                                    next[idx] = {
                                      ...next[idx],
                                      francoAdjustment: Number(e.target.value) || 0,
                                    };
                                    return { ...prev, regions: next };
                                  })
                                }
                                className="w-28 rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs tabular-nums text-slate-900"
                              />
                            </td>
                            <td className="px-4 py-3.5">
                              <input
                                type="number"
                                step={50}
                                value={reg.locoAdjustment}
                                onChange={(e) =>
                                  setPricingDraft((prev) => {
                                    const next = [...prev.regions];
                                    next[idx] = {
                                      ...next[idx],
                                      locoAdjustment: Number(e.target.value) || 0,
                                    };
                                    return { ...prev, regions: next };
                                  })
                                }
                                className="w-28 rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs tabular-nums text-slate-900"
                              />
                            </td>
                            <td className="px-4 py-3.5">
                              <input
                                type="text"
                                value={reg.deliveryEstimate}
                                onChange={(e) =>
                                  setPricingDraft((prev) => {
                                    const next = [...prev.regions];
                                    next[idx] = {
                                      ...next[idx],
                                      deliveryEstimate: e.target.value,
                                    };
                                    return { ...prev, regions: next };
                                  })
                                }
                                className="w-40 rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                              />
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs font-bold text-brand-navy tabular-nums whitespace-nowrap">
                              {formatRupiah(previewB40)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </form>
          )}

          {/* ===============================================================
              TAB 2: BLOG & BERITA TERBARU
          =============================================================== */}
          {activeTab === 'posts' && !editingPost && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Manajemen Blog &amp; Berita Terbaru
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Publikasikan berita operasional atau artikel edukasi BBM industri untuk meningkatkan peringkat pencarian di Kalimantan.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingPost(createEmptyPost())}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-orange px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-orange-hover whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" />
                  <span>Buat Artikel / Berita Baru</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={postSearch}
                    onChange={(e) => setPostSearch(e.target.value)}
                    placeholder="Cari judul, kategori, atau wilayah..."
                    className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-brand-navy focus:outline-none"
                  />
                </div>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {filteredPosts.length} Artikel
                </span>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="px-4 py-3">Judul &amp; Metadata</th>
                        <th className="px-4 py-3">Wilayah Target</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredPosts.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-10 text-center text-xs text-slate-500">
                            Belum ada artikel yang cocok dengan pencarian Anda.
                          </td>
                        </tr>
                      ) : (
                        filteredPosts.map((post) => (
                          <tr key={post.id} className="hover:bg-slate-50">
                            <td className="px-4 py-3.5">
                              <p className="font-bold text-slate-900">{post.title}</p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {post.type === 'berita' ? 'Berita' : 'Blog'} · {post.category} ·{' '}
                                {formatTanggalIndo(post.publishedAt)}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 text-xs font-medium text-slate-700 whitespace-nowrap">
                              {post.targetRegion}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => void handleTogglePostStatus(post)}
                                className={`cursor-pointer text-xs font-bold ${
                                  post.status === 'published'
                                    ? 'text-emerald-700 hover:underline'
                                    : 'text-amber-700 hover:underline'
                                }`}
                              >
                                {post.status === 'published' ? 'Published' : 'Draft'}
                              </button>
                            </td>
                            <td className="px-4 py-3.5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setEditingPost(structuredClone(post))}
                                  aria-label={`Edit ${post.title}`}
                                  className="cursor-pointer rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-brand-navy"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeletePost(post)}
                                  aria-label={`Hapus ${post.title}`}
                                  className="cursor-pointer rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* POST EDITOR PANEL */}
          {activeTab === 'posts' && editingPost && (
            <form onSubmit={handleSavePost} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {editingPost.id ? 'Edit Artikel / Berita' : 'Tambah Artikel / Berita Baru'}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Lengkapi konten dan metadata SEO Kalimantan sebelum diterbitkan.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEditingPost(null)}
                    className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingPost}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-navy px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{savingPost ? 'Menyimpan...' : 'Simpan Artikel'}</span>
                  </button>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Judul Artikel / Berita
                    </label>
                    <input
                      type="text"
                      required
                      value={editingPost.title}
                      onChange={(e) => {
                        const title = e.target.value;
                        setEditingPost((prev) =>
                          prev
                            ? {
                                ...prev,
                                title,
                                slug: prev.id ? prev.slug : slugify(title),
                              }
                            : null,
                        );
                      }}
                      placeholder="Contoh: Kesiapan Suplai Bio Solar B40 di Samarinda..."
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-navy focus:outline-none"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Slug URL Ramah SEO
                      </label>
                      <input
                        type="text"
                        value={editingPost.slug}
                        onChange={(e) =>
                          setEditingPost((prev) =>
                            prev ? { ...prev, slug: slugify(e.target.value) } : null,
                          )
                        }
                        placeholder="otomatis-dari-judul"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-800 focus:border-brand-navy focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        URL Gambar Sampul (Opsional)
                      </label>
                      <input
                        type="url"
                        value={editingPost.coverImageUrl}
                        onChange={(e) =>
                          setEditingPost((prev) =>
                            prev ? { ...prev, coverImageUrl: e.target.value } : null,
                          )
                        }
                        placeholder="https://..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-brand-navy focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Ringkasan Singkat (Excerpt)
                    </label>
                    <textarea
                      rows={2}
                      value={editingPost.excerpt}
                      onChange={(e) =>
                        setEditingPost((prev) =>
                          prev ? { ...prev, excerpt: e.target.value } : null,
                        )
                      }
                      placeholder="Ringkasan 1–2 kalimat yang tampil di daftar berita..."
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-800 focus:border-brand-navy focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Isi Konten Lengkap (Pisahkan paragraf dengan baris kosong)
                    </label>
                    <textarea
                      rows={10}
                      required
                      value={editingPost.content}
                      onChange={(e) =>
                        setEditingPost((prev) =>
                          prev ? { ...prev, content: e.target.value } : null,
                        )
                      }
                      placeholder="Tulis isi artikel lengkap di sini..."
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 focus:border-brand-navy focus:outline-none"
                    />
                  </div>
                </div>

                {/* Right Column: Classification & SEO Meta */}
                <div className="space-y-5 lg:col-span-4">
                  <div className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                      Publikasi &amp; Target Area
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Jenis Konten
                        </label>
                        <select
                          value={editingPost.type}
                          onChange={(e) =>
                            setEditingPost((prev) =>
                              prev ? { ...prev, type: e.target.value as PostType } : null,
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-900"
                        >
                          <option value="berita">Berita Terbaru</option>
                          <option value="blog">Artikel Blog</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Status
                        </label>
                        <select
                          value={editingPost.status}
                          onChange={(e) =>
                            setEditingPost((prev) =>
                              prev
                                ? { ...prev, status: e.target.value as PostStatus }
                                : null,
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-900"
                        >
                          <option value="published">Published</option>
                          <option value="draft">Draft</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Kategori
                      </label>
                      <select
                        value={editingPost.category}
                        onChange={(e) =>
                          setEditingPost((prev) =>
                            prev ? { ...prev, category: e.target.value } : null,
                          )
                        }
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-900"
                      >
                        {CATEGORY_OPTIONS.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Target Wilayah Kalimantan
                      </label>
                      <select
                        value={editingPost.targetRegion}
                        onChange={(e) =>
                          setEditingPost((prev) =>
                            prev ? { ...prev, targetRegion: e.target.value } : null,
                          )
                        }
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-900"
                      >
                        {TARGET_REGION_OPTIONS.map((reg) => (
                          <option key={reg} value={reg}>
                            {reg}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Tanggal Terbit
                        </label>
                        <input
                          type="date"
                          value={editingPost.publishedAt}
                          onChange={(e) =>
                            setEditingPost((prev) =>
                              prev ? { ...prev, publishedAt: e.target.value } : null,
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Penulis
                        </label>
                        <input
                          type="text"
                          value={editingPost.author}
                          onChange={(e) =>
                            setEditingPost((prev) =>
                              prev ? { ...prev, author: e.target.value } : null,
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-900"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Per-Article SEO Panel */}
                  <div className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-xs font-bold tracking-wider text-brand-orange uppercase">
                      Optimasi SEO Artikel
                    </p>

                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-700">SEO Title</label>
                        {renderLengthBadge(
                          (editingPost.seoTitle || editingPost.title).length,
                          30,
                          65,
                        )}
                      </div>
                      <input
                        type="text"
                        value={editingPost.seoTitle}
                        onChange={(e) =>
                          setEditingPost((prev) =>
                            prev ? { ...prev, seoTitle: e.target.value } : null,
                          )
                        }
                        placeholder="Judul khusus di Google Search..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                      />
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-700">
                          Meta Description
                        </label>
                        {renderLengthBadge(
                          (editingPost.seoDescription || editingPost.excerpt).length,
                          120,
                          160,
                        )}
                      </div>
                      <textarea
                        rows={3}
                        value={editingPost.seoDescription}
                        onChange={(e) =>
                          setEditingPost((prev) =>
                            prev ? { ...prev, seoDescription: e.target.value } : null,
                          )
                        }
                        placeholder="Deskripsi singkat 120–160 karakter..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Kata Kunci Fokus Kalimantan
                      </label>
                      <input
                        type="text"
                        value={editingPost.focusKeywords}
                        onChange={(e) =>
                          setEditingPost((prev) =>
                            prev ? { ...prev, focusKeywords: e.target.value } : null,
                          )
                        }
                        placeholder="contoh: solar industri sampit, b40 kalteng"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* ===============================================================
              TAB 3: SEO KALIMANTAN, SCHEMA.ORG & SITEMAP XML
          =============================================================== */}
          {activeTab === 'seo' && (
            <form onSubmit={handleSaveSeo} className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Optimasi SEO Kalimantan, Schema.org &amp; Sitemap XML
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Atur kata kunci regional, meta tags setiap halaman, data terstruktur LocalBusiness, dan pantau indeks Sitemap XML.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingSeo}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-orange px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-orange-hover disabled:opacity-60 whitespace-nowrap"
                >
                  <Save className="h-4 w-4" />
                  <span>{savingSeo ? 'Menyimpan...' : 'Simpan Pengaturan SEO'}</span>
                </button>
              </div>

              {/* Global Kalimantan Keywords & Domain */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Identitas Situs &amp; Kata Kunci Area Kalimantan
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Nama Brand
                      </label>
                      <input
                        type="text"
                        value={seoDraft.siteName}
                        onChange={(e) =>
                          setSeoDraft((prev) => ({ ...prev, siteName: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Domain Kanonik
                      </label>
                      <input
                        type="url"
                        value={seoDraft.domainUrl}
                        onChange={(e) =>
                          setSeoDraft((prev) => ({ ...prev, domainUrl: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Tambah Kata Kunci Target Kalimantan
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newKeyword}
                        onChange={(e) => setNewKeyword(e.target.value)}
                        placeholder="contoh: distributor solar industri berau"
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const kw = newKeyword.trim();
                          if (!kw) return;
                          if (!seoDraft.kalimantanKeywords.includes(kw)) {
                            setSeoDraft((prev) => ({
                              ...prev,
                              kalimantanKeywords: [...prev.kalimantanKeywords, kw],
                            }));
                          }
                          setNewKeyword('');
                        }}
                        className="cursor-pointer rounded-lg bg-brand-navy px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Tambah
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {seoDraft.kalimantanKeywords.map((kw, i) => (
                      <div
                        key={kw}
                        className="flex items-center justify-between border-b border-slate-100 py-1.5 text-xs"
                      >
                        <span className="inline-flex items-center gap-2 text-slate-700">
                          <Tag className="h-3 w-3 text-brand-orange" />
                          <span>{kw}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSeoDraft((prev) => ({
                              ...prev,
                              kalimantanKeywords: prev.kalimantanKeywords.filter(
                                (_, idx) => idx !== i,
                              ),
                            }))
                          }
                          className="cursor-pointer text-[11px] font-medium text-red-600 hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Google Search Snippet Preview */}
                <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Pratinjau Hasil Pencarian Google (SERP)
                    </h3>
                    <select
                      value={seoPreviewKey}
                      onChange={(e) =>
                        setSeoPreviewKey(
                          e.target.value as 'home' | 'harga' | 'berita' | RegionKey,
                        )
                      }
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700"
                    >
                      <option value="home">Halaman Beranda (/)</option>
                      <option value="harga">Halaman Harga (/harga)</option>
                      <option value="berita">Halaman Blog &amp; Berita (/berita)</option>
                      {seoDraft.regions.map((r) => (
                        <option key={r.regionKey} value={r.regionKey}>
                          Wilayah: {r.regionKey}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="truncate text-xs text-emerald-800">{activeSeoPreview.url}</p>
                    <p className="mt-1 text-base font-semibold leading-snug text-blue-800">
                      {activeSeoPreview.title || 'Judul Halaman'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {activeSeoPreview.description || 'Deskripsi halaman belum diisi.'}
                    </p>
                  </div>

                  {/* Quick Edit Active Page/Region Meta */}
                  {seoPreviewKey === 'home' ||
                  seoPreviewKey === 'harga' ||
                  seoPreviewKey === 'berita' ? (
                    <div className="space-y-3 pt-2">
                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <label className="text-xs font-semibold text-slate-700">
                            Meta Title
                          </label>
                          {renderLengthBadge(
                            seoDraft.pages[seoPreviewKey].title.length,
                            30,
                            65,
                          )}
                        </div>
                        <input
                          type="text"
                          value={seoDraft.pages[seoPreviewKey].title}
                          onChange={(e) =>
                            setSeoDraft((prev) => ({
                              ...prev,
                              pages: {
                                ...prev.pages,
                                [seoPreviewKey]: {
                                  ...prev.pages[seoPreviewKey],
                                  title: e.target.value,
                                },
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                        />
                      </div>
                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <label className="text-xs font-semibold text-slate-700">
                            Meta Description
                          </label>
                          {renderLengthBadge(
                            seoDraft.pages[seoPreviewKey].description.length,
                            120,
                            160,
                          )}
                        </div>
                        <textarea
                          rows={2}
                          value={seoDraft.pages[seoPreviewKey].description}
                          onChange={(e) =>
                            setSeoDraft((prev) => ({
                              ...prev,
                              pages: {
                                ...prev.pages,
                                [seoPreviewKey]: {
                                  ...prev.pages[seoPreviewKey],
                                  description: e.target.value,
                                },
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Keywords Halaman
                        </label>
                        <input
                          type="text"
                          value={seoDraft.pages[seoPreviewKey].keywords}
                          onChange={(e) =>
                            setSeoDraft((prev) => ({
                              ...prev,
                              pages: {
                                ...prev.pages,
                                [seoPreviewKey]: {
                                  ...prev.pages[seoPreviewKey],
                                  keywords: e.target.value,
                                },
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                        />
                      </div>
                    </div>
                  ) : (
                    (() => {
                      const regIdx = seoDraft.regions.findIndex(
                        (r) => r.regionKey === seoPreviewKey,
                      );
                      if (regIdx === -1) return null;
                      const reg = seoDraft.regions[regIdx];
                      return (
                        <div className="space-y-3 pt-2">
                          <div>
                            <div className="mb-1 flex items-center justify-between">
                              <label className="text-xs font-semibold text-slate-700">
                                Meta Title Wilayah
                              </label>
                              {renderLengthBadge(reg.title.length, 30, 65)}
                            </div>
                            <input
                              type="text"
                              value={reg.title}
                              onChange={(e) =>
                                setSeoDraft((prev) => {
                                  const next = [...prev.regions];
                                  next[regIdx] = { ...next[regIdx], title: e.target.value };
                                  return { ...prev, regions: next };
                                })
                              }
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                            />
                          </div>
                          <div>
                            <div className="mb-1 flex items-center justify-between">
                              <label className="text-xs font-semibold text-slate-700">
                                Meta Description Wilayah
                              </label>
                              {renderLengthBadge(reg.description.length, 120, 160)}
                            </div>
                            <textarea
                              rows={2}
                              value={reg.description}
                              onChange={(e) =>
                                setSeoDraft((prev) => {
                                  const next = [...prev.regions];
                                  next[regIdx] = {
                                    ...next[regIdx],
                                    description: e.target.value,
                                  };
                                  return { ...prev, regions: next };
                                })
                              }
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                              Keywords Lokal Kalimantan
                            </label>
                            <input
                              type="text"
                              value={reg.keywords}
                              onChange={(e) =>
                                setSeoDraft((prev) => {
                                  const next = [...prev.regions];
                                  next[regIdx] = {
                                    ...next[regIdx],
                                    keywords: e.target.value,
                                  };
                                  return { ...prev, regions: next };
                                })
                              }
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                            />
                          </div>
                        </div>
                      );
                    })()
                  )}
                </div>
              </div>

              {/* Schema.org LocalBusiness & Sitemap XML */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Data Terstruktur Schema.org (LocalBusiness)
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Nama Badan Usaha
                      </label>
                      <input
                        type="text"
                        value={seoDraft.businessSchema.companyName}
                        onChange={(e) =>
                          setSeoDraft((prev) => ({
                            ...prev,
                            businessSchema: {
                              ...prev.businessSchema,
                              companyName: e.target.value,
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Telepon / WhatsApp
                      </label>
                      <input
                        type="text"
                        value={seoDraft.businessSchema.telephone}
                        onChange={(e) =>
                          setSeoDraft((prev) => ({
                            ...prev,
                            businessSchema: {
                              ...prev.businessSchema,
                              telephone: e.target.value,
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Kota / Kecamatan
                      </label>
                      <input
                        type="text"
                        value={seoDraft.businessSchema.addressLocality}
                        onChange={(e) =>
                          setSeoDraft((prev) => ({
                            ...prev,
                            businessSchema: {
                              ...prev.businessSchema,
                              addressLocality: e.target.value,
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Provinsi
                      </label>
                      <input
                        type="text"
                        value={seoDraft.businessSchema.addressRegion}
                        onChange={(e) =>
                          setSeoDraft((prev) => ({
                            ...prev,
                            businessSchema: {
                              ...prev.businessSchema,
                              addressRegion: e.target.value,
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Cakupan Wilayah (areaServed)
                    </label>
                    <input
                      type="text"
                      value={seoDraft.businessSchema.areaServed}
                      onChange={(e) =>
                        setSeoDraft((prev) => ({
                          ...prev,
                          businessSchema: {
                            ...prev.businessSchema,
                            areaServed: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold text-slate-700">
                      Pratinjau Output JSON-LD
                    </p>
                    <pre className="max-h-48 overflow-auto rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-[11px] text-slate-100">
                      {schemaJsonPreview}
                    </pre>
                  </div>
                </div>

                {/* Sitemap XML & Robots.txt */}
                <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Sitemap XML Otomatis &amp; Ekspor
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopySitemap()}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Copy className="h-3 w-3" />
                        <span>Salin</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadSitemap}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Download className="h-3 w-3" />
                        <span>Unduh XML</span>
                      </button>
                      <a
                        href="/sitemap.xml"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md bg-brand-navy px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
                      >
                        <span>Buka /sitemap.xml</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>

                  <pre className="max-h-56 overflow-auto rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-[11px] text-emerald-300">
                    {sitemapPreview}
                  </pre>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Aturan robots.txt
                    </label>
                    <textarea
                      rows={3}
                      value={seoDraft.robotsCustomRules}
                      onChange={(e) =>
                        setSeoDraft((prev) => ({
                          ...prev,
                          robotsCustomRules: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-800"
                    />
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* ===============================================================
              TAB 4: KEAMANAN PIN ADMIN
          =============================================================== */}
          {activeTab === 'security' && (
            <div className="max-w-lg space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Pengaturan Keamanan PIN Admin
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Perbarui PIN akses Dashboard Admin secara berkala untuk menjaga keamanan data harga dan artikel.
                </p>
              </div>

              {authStatus.envPinConfigured ? (
                <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
                  PIN Admin saat ini dikelola melalui variabel lingkungan server (<code className="font-mono text-xs">ADMIN_PIN</code>). Untuk mengubahnya, perbarui nilai <code className="font-mono text-xs">ADMIN_PIN</code> di panel Secrets server.
                </div>
              ) : (
                <form
                  onSubmit={handleChangePin}
                  className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
                >
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      PIN Saat Ini
                    </label>
                    <input
                      type="password"
                      required
                      value={currentPin}
                      onChange={(e) => setCurrentPin(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      PIN Baru (4–32 karakter)
                    </label>
                    <input
                      type="password"
                      required
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Konfirmasi PIN Baru
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmNewPin}
                      onChange={(e) => setConfirmNewPin(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingPin}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-navy px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{savingPin ? 'Memperbarui...' : 'Simpan PIN Baru'}</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
