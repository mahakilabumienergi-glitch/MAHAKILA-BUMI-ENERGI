import { Lock } from 'lucide-react';
import {
  BRAND_LOGO_URL,
  CONTACT_EMAIL,
  REGION_DETAILS,
  WHATSAPP_DISPLAY,
} from '../data/defaultData.ts';
import type { RegionKey } from '../types.ts';

interface FooterProps {
  onNavigate: (path: string, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src={BRAND_LOGO_URL}
                alt="Logo PT Mahakila Bumi Energi"
                width={40}
                height={40}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-10 w-auto shrink-0 object-contain"
              />
              <span className="font-display text-base font-bold text-brand-navy">
                PT Mahakila Bumi Energi
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
              Distributor dan agen penyalur BBM Industri resmi dengan jaringan distribusi darat dan laut yang menjangkau seluruh wilayah Kalimantan.
            </p>
            <div className="mt-5 space-y-1.5 text-xs leading-relaxed text-slate-500">
              <p>
                <strong className="text-slate-700">Alamat Kantor:</strong> Jl. Swadaya, Kumai, Kab. Kotawaringin Barat, Kalimantan Tengah 74181
              </p>
              <p>
                <strong className="text-slate-700">WhatsApp:</strong> {WHATSAPP_DISPLAY}
              </p>
              <p>
                <strong className="text-slate-700">Email:</strong> {CONTACT_EMAIL}
              </p>
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="text-xs font-bold tracking-wider text-slate-900">Perusahaan &amp; Layanan</p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/', 'tentang')}
                  className="cursor-pointer hover:text-brand-navy"
                >
                  Tentang Kami &amp; Visi Misi
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/', 'layanan')}
                  className="cursor-pointer hover:text-brand-navy"
                >
                  Skema Penyerahan BBM
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/harga')}
                  className="cursor-pointer hover:text-brand-navy"
                >
                  Halaman Khusus Harga BBM
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/berita')}
                  className="cursor-pointer hover:text-brand-navy"
                >
                  Blog &amp; Berita Terbaru
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <p className="text-xs font-bold tracking-wider text-slate-900">Area Layanan Kalimantan</p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              {(Object.keys(REGION_DETAILS) as RegionKey[]).map((key) => (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/wilayah/${key}`)}
                    className="cursor-pointer text-left hover:text-brand-orange"
                  >
                    {REGION_DETAILS[key].title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>&copy; 2026 PT Mahakila Bumi Energi (jualsolarindustri.com). Hak Cipta Dilindungi.</p>
          <div className="flex items-center gap-5">
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:text-brand-navy">
              Sitemap XML
            </a>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-slate-600 hover:text-brand-navy"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Dashboard Admin</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
