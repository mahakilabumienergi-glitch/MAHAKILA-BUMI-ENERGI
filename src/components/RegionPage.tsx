import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
import { REGION_DETAILS, WHATSAPP_NUMBER } from '../data/defaultData.ts';
import type { FuelPricingData, RegionKey } from '../types.ts';
import { formatRupiah } from '../utils/format.ts';

interface RegionPageProps {
  regionKey: RegionKey;
  pricing: FuelPricingData;
  onNavigate: (path: string, sectionId?: string) => void;
}

export function RegionPage({ regionKey, pricing, onNavigate }: RegionPageProps) {
  const region = REGION_DETAILS[regionKey] ?? REGION_DETAILS['kalteng-barat'];
  const regionPricing = pricing.regions.find((r) => r.regionKey === regionKey);
  const activeProducts = pricing.products.filter((p) => p.isActive);

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Halo PT Mahakila Bumi Energi, kami membutuhkan penawaran suplai Solar Industri untuk area ${region.title}.`,
  )}`;

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="cursor-pointer hover:text-brand-navy"
          >
            Beranda
          </button>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>Area Layanan Kalimantan</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-brand-navy">{region.title}</span>
        </nav>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
          <p className="text-xs font-bold tracking-wider text-brand-orange uppercase">
            {region.badge}
          </p>
          <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-slate-900 text-balance sm:text-4xl">
            {region.h1}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">{region.desc}</p>

          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-400 uppercase">Cakupan Area</p>
              <p className="mt-1.5 text-sm font-bold text-slate-900">{region.coverage}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-400 uppercase">Armada Pengiriman</p>
              <p className="mt-1.5 text-sm font-bold text-slate-900">{region.modes}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-400 uppercase">Estimasi Pengiriman</p>
              <p className="mt-1.5 text-sm font-bold text-slate-900">
                {regionPricing?.deliveryEstimate || 'Terjadwal'}
              </p>
            </div>
          </div>

          {/* Regional Price Preview Table */}
          {regionPricing && (
            <div className="mt-8 border-t border-slate-200 pt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Estimasi Harga Wilayah {region.title} ({pricing.effectivePeriod})
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Simulasi harga Franco (terima di lokasi) termasuk PPN {Math.round(pricing.ppnRate * 100)}%.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/harga')}
                  className="cursor-pointer text-xs font-semibold text-brand-orange hover:underline"
                >
                  Hitung Volume di Kalkulator →
                </button>
              </div>

              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="px-4 py-3">Produk BBM</th>
                      <th className="px-4 py-3">Harga Franco / Liter</th>
                      <th className="px-4 py-3 text-right">Total (+ PPN)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {activeProducts.map((product) => {
                      const unitPrice = product.basePrice + regionPricing.francoAdjustment;
                      const totalUnit = Math.round(unitPrice * (1 + pricing.ppnRate));
                      return (
                        <tr key={product.id}>
                          <td className="px-4 py-3 font-semibold text-slate-900">{product.name}</td>
                          <td className="px-4 py-3 font-mono text-slate-700 tabular-nums">
                            {formatRupiah(unitPrice)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-bold text-brand-navy tabular-nums">
                            {formatRupiah(totalUnit)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="mt-8 border-t border-slate-200 pt-8">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Kesiapan Logistik &amp; Standar Pasokan Lokal
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{region.logistics}</p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-orange px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-orange-hover whitespace-nowrap shrink-0"
            >
              <span>Minta Penawaran Area Ini</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </a>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span>Kembali ke Beranda</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
