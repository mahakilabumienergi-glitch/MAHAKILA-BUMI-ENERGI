import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Newspaper,
  Search,
} from 'lucide-react';
import { WHATSAPP_NUMBER } from '../data/defaultData.ts';
import type { BlogPost } from '../types.ts';
import { formatTanggalIndo, isSafeUrl } from '../utils/format.ts';

interface BlogPageProps {
  posts: BlogPost[];
  activeSlug?: string | null;
  onNavigate: (path: string, sectionId?: string) => void;
}

export function BlogPage({ posts, activeSlug, onNavigate }: BlogPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'berita' | 'blog'>('all');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const publishedPosts = useMemo(
    () =>
      posts
        .filter((p) => p.status === 'published')
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [posts],
  );

  const regions = useMemo(() => {
    const set = new Set<string>();
    publishedPosts.forEach((p) => {
      if (p.targetRegion) set.add(p.targetRegion);
    });
    return Array.from(set);
  }, [publishedPosts]);

  const activePost = useMemo(
    () =>
      activeSlug
        ? publishedPosts.find((p) => p.slug === activeSlug) ?? null
        : null,
    [activeSlug, publishedPosts],
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedPosts.filter((p) => {
      if (typeFilter !== 'all' && p.type !== typeFilter) return false;
      if (regionFilter !== 'all' && p.targetRegion !== regionFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.targetRegion.toLowerCase().includes(q) ||
        p.focusKeywords.toLowerCase().includes(q)
      );
    });
  }, [publishedPosts, searchQuery, typeFilter, regionFilter]);

  const renderCover = (post: BlogPost, heightClass: string) => {
    const validSrc = isSafeUrl(post.coverImageUrl) && !failedImages[post.id];
    if (validSrc) {
      return (
        <img
          src={post.coverImageUrl}
          alt={post.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedImages((prev) => ({ ...prev, [post.id]: true }))}
          className={`${heightClass} w-full object-cover`}
        />
      );
    }
    return (
      <div
        className={`${heightClass} flex w-full flex-col justify-between bg-gradient-to-br from-brand-navy via-slate-800 to-slate-900 p-5 text-white`}
      >
        <Newspaper className="h-6 w-6 text-brand-orange" />
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-orange-300 uppercase">
            {post.category}
          </p>
          <p className="mt-1 line-clamp-2 font-display text-sm font-bold text-white/95">
            {post.targetRegion}
          </p>
        </div>
      </div>
    );
  };

  // ARTICLE DETAIL VIEW
  if (activeSlug) {
    if (!activePost) {
      return (
        <section className="py-16">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Artikel Tidak Ditemukan
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Artikel atau berita yang Anda cari belum tersedia atau telah dipindahkan.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/berita')}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Blog &amp; Berita</span>
            </button>
          </div>
        </section>
      );
    }

    const relatedPosts = publishedPosts
      .filter((p) => p.id !== activePost.id)
      .slice(0, 2);

    return (
      <article className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="cursor-pointer hover:text-brand-navy"
            >
              Beranda
            </button>
            <ChevronRight className="h-3.5 w-3.5" />
            <button
              type="button"
              onClick={() => onNavigate('/berita')}
              className="cursor-pointer hover:text-brand-navy"
            >
              Blog &amp; Berita
            </button>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="max-w-xs truncate font-semibold text-brand-navy">
              {activePost.title}
            </span>
          </nav>

          <header>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-bold text-brand-orange uppercase">
                {activePost.type === 'berita' ? 'Berita Industri' : 'Artikel Blog'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activePost.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700">{activePost.targetRegion}</span>
              <span aria-hidden="true">·</span>
              <span>{formatTanggalIndo(activePost.publishedAt)}</span>
            </div>

            <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-slate-900 text-balance sm:text-4xl">
              {activePost.title}
            </h1>

            <p className="mt-4 text-sm text-slate-500">
              Oleh <strong className="font-semibold text-slate-700">{activePost.author}</strong>
            </p>
          </header>

          <div className="mt-8 overflow-hidden rounded-xl border border-slate-200">
            {renderCover(activePost, 'h-64 sm:h-80')}
          </div>

          <div className="mt-8 max-w-none space-y-5 text-base leading-[1.8] text-slate-700">
            <p className="font-medium text-slate-900">{activePost.excerpt}</p>
            {activePost.content
              .split(/\n\s*\n/)
              .map((paragraph) => paragraph.trim())
              .filter(Boolean)
              .map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
          </div>

          {activePost.focusKeywords && (
            <div className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Topik Terkait:</span>{' '}
              {activePost.focusKeywords}
            </div>
          )}

          {/* Supply Inquiry CTA Box */}
          <div className="mt-10 rounded-xl border border-brand-navy bg-brand-navy p-6 text-white sm:p-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-lg font-bold">
                  Butuh Suplai Solar Industri di {activePost.targetRegion}?
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Cek harga terbaru atau konsultasikan jadwal pengiriman Franco dan Loco bersama tim kami.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('/harga')}
                  className="cursor-pointer rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 whitespace-nowrap"
                >
                  Cek Daftar Harga
                </button>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    `Halo PT Mahakila Bumi Energi, saya membaca artikel "${activePost.title}" dan ingin menanyakan penawaran BBM Industri.`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-brand-orange px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-orange-hover whitespace-nowrap"
                >
                  Hubungi WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Related Posts */}
          {relatedPosts.length > 0 && (
            <div className="mt-14 border-t border-slate-200 pt-10">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Bacaan Terkait Lainnya
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {relatedPosts.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onNavigate(`/berita/${rel.slug}`)}
                    className="flex cursor-pointer flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5 text-left transition-colors hover:border-slate-300"
                  >
                    <div>
                      <p className="text-xs text-slate-500">
                        {rel.category} · {rel.targetRegion}
                      </p>
                      <h3 className="mt-2 font-display text-base font-bold text-slate-900">
                        {rel.title}
                      </h3>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-orange">
                      <span>Baca Artikel</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-10">
            <button
              type="button"
              onClick={() => onNavigate('/berita')}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-brand-navy hover:text-brand-orange"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Semua Blog &amp; Berita</span>
            </button>
          </div>
        </div>
      </article>
    );
  }

  // BLOG & NEWS LIST VIEW
  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-slate-50 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs font-medium text-slate-500">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="cursor-pointer hover:text-brand-navy"
            >
              Beranda
            </button>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-brand-navy">Blog &amp; Berita Terbaru</span>
          </nav>

          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-7 bg-brand-orange" />
              <span className="text-xs font-bold tracking-widest text-brand-orange uppercase">
                Publikasi &amp; Informasi Energi
              </span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 text-balance sm:text-4xl">
              Berita Terbaru &amp; Blog BBM Industri Kalimantan
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Informasi perkembangan pasokan Bio Solar B40/B50, pembaruan jalur logistik darat maupun maritim, serta panduan teknis pengadaan BBM bagi industri di Kalimantan.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Search & Filters */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 self-start">
              {[
                { key: 'all', label: 'Semua' },
                { key: 'berita', label: 'Berita Terbaru' },
                { key: 'blog', label: 'Artikel Blog' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTypeFilter(tab.key as 'all' | 'berita' | 'blog')}
                  className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    typeFilter === tab.key
                      ? 'bg-white text-brand-navy shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                aria-label="Filter wilayah Kalimantan"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-brand-navy focus:outline-none"
              >
                <option value="all">Semua Wilayah Kalimantan</option>
                {regions.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari berita atau kata kunci..."
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-xs text-slate-900 focus:border-brand-navy focus:outline-none sm:w-64"
                />
              </div>
            </div>
          </div>

          {/* Empty State */}
          {filteredPosts.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-6 py-16 text-center">
              <p className="font-display text-base font-bold text-slate-900">
                Belum ada artikel yang sesuai filter
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Coba ubah kata kunci pencarian atau pilih semua wilayah Kalimantan.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setTypeFilter('all');
                  setRegionFilter('all');
                }}
                className="mt-4 cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Atur Ulang Filter
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => onNavigate(`/berita/${post.slug}`)}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
                >
                  {renderCover(post, 'h-48')}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-bold text-brand-orange">
                          {post.type === 'berita' ? 'Berita' : 'Blog'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{post.targetRegion}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatTanggalIndo(post.publishedAt)}</span>
                      </div>

                      <h2 className="mt-3 font-display text-lg font-bold leading-snug text-slate-900 group-hover:text-brand-navy">
                        {post.title}
                      </h2>
                      <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-brand-navy group-hover:text-brand-orange">
                      <span>Baca Selengkapnya</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
