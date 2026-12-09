import { useState } from 'react';
import { Menu, X, ChevronRight, Lock } from 'lucide-react';
import { BRAND_LOGO_URL, REGION_DETAILS, WHATSAPP_NUMBER } from '../data/defaultData.ts';
import type { RegionKey } from '../types.ts';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string, sectionId?: string) => void;
}

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navLinkClass = (active: boolean) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors pb-0.5 border-b-2 ${
      active
        ? 'border-brand-orange text-brand-navy font-semibold'
        : 'border-transparent text-slate-600 hover:text-brand-navy hover:border-slate-300'
    }`;

  const handleLink = (path: string, sectionId?: string) => {
    setDrawerOpen(false);
    onNavigate(path, sectionId);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleLink('/')}
            className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy rounded-md"
          >
            <img
              src={BRAND_LOGO_URL}
              alt="Logo PT Mahakila Bumi Energi"
              width={36}
              height={36}
              referrerPolicy="no-referrer"
              className="h-9 w-auto shrink-0 object-contain"
            />
            <span className="font-display text-sm font-bold tracking-tight text-brand-navy sm:text-base whitespace-nowrap shrink-0">
              PT Mahakila Bumi Energi
            </span>
          </button>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-7">
            <button
              type="button"
              onClick={() => handleLink('/')}
              className={`cursor-pointer ${navLinkClass(currentPath === '/')}`}
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => handleLink('/harga')}
              className={`cursor-pointer ${navLinkClass(currentPath === '/harga')}`}
            >
              Harga BBM
            </button>
            <button
              type="button"
              onClick={() => handleLink('/', 'wilayah')}
              className={`cursor-pointer ${navLinkClass(currentPath.startsWith('/wilayah'))}`}
            >
              Area Kalimantan
            </button>
            <button
              type="button"
              onClick={() => handleLink('/berita')}
              className={`cursor-pointer ${navLinkClass(currentPath.startsWith('/berita'))}`}
            >
              Blog &amp; Berita
            </button>
          </nav>

          {/* Zone 3: Primary CTA + Mobile Menu Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=Halo%20PT%20Mahakila%20Bumi%20Energi,%20kami%20ingin%20berkonsultasi%20mengenai%20suplai%20BBM%20Industri.`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg bg-brand-navy px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Hubungi Kami
            </a>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka Menu Navigasi"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-Over Mobile & Region Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="font-display text-sm font-bold text-brand-navy">
                  PT Mahakila Bumi Energi
                </p>
                <p className="text-xs text-slate-500">Navigasi &amp; Wilayah Kalimantan</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup Menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              <div>
                <p className="mb-2 text-xs font-semibold tracking-wider text-slate-400">
                  Halaman Utama
                </p>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => handleLink('/')}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-brand-navy"
                  >
                    <span>Beranda Perusahaan</span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLink('/harga')}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-brand-navy"
                  >
                    <span>Daftar Harga &amp; Kalkulator BBM</span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLink('/berita')}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-brand-navy"
                  >
                    <span>Blog &amp; Berita Terbaru</span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLink('/admin')}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-brand-navy"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Lock className="h-3.5 w-3.5 text-slate-400" />
                      Dashboard Admin
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-5">
                <p className="mb-2 text-xs font-semibold tracking-wider text-slate-400">
                  Area Layanan Kalimantan
                </p>
                <div className="space-y-1">
                  {(Object.keys(REGION_DETAILS) as RegionKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleLink(`/wilayah/${key}`)}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-orange-50 hover:text-brand-orange"
                    >
                      <span>{REGION_DETAILS[key].title}</span>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 p-5">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=Halo%20PT%20Mahakila%20Bumi%20Energi,%20saya%20ingin%20menanyakan%20penawaran%20harga%20BBM%20Industri.`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center rounded-lg bg-brand-orange px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-orange-hover"
              >
                Hubungi Tim Pemasaran
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
