import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  ChevronRight,
  FileText,
  MapPin,
  Send,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { WHATSAPP_NUMBER } from '../data/defaultData.ts';
import type { DeliveryScheme, FuelPricingData, RegionKey } from '../types.ts';
import {
  formatRupiah,
  formatSignedRupiah,
  formatTanggalIndo,
} from '../utils/format.ts';

interface PricingPageProps {
  pricing: FuelPricingData;
  onNavigate: (path: string, sectionId?: string) => void;
}

const VOLUME_PRESETS = [5000, 10000, 20000, 50000];

export function PricingPage({ pricing, onNavigate }: PricingPageProps) {
  const activeProducts = useMemo(
    () => pricing.products.filter((p) => p.isActive),
    [pricing.products],
  );
  const activeRegions = useMemo(
    () => pricing.regions.filter((r) => r.isActive),
    [pricing.regions],
  );

  const [selectedRegionKey, setSelectedRegionKey] = useState<RegionKey | 'nasional'>(
    activeRegions[0]?.regionKey ?? 'kalteng-barat',
  );
  const [scheme, setScheme] = useState<DeliveryScheme>('franco');
  const [calcProductId, setCalcProductId] = useState<string>(
    activeProducts[0]?.id ?? 'b40',
  );
  const [calcVolume, setCalcVolume] = useState<number>(10000);

  const selectedRegion = useMemo(
    () => activeRegions.find((r) => r.regionKey === selectedRegionKey) ?? null,
    [activeRegions, selectedRegionKey],
  );

  const getAdjustment = (regionKey: RegionKey | 'nasional', delivery: DeliveryScheme): number => {
    if (regionKey === 'nasional') return 0;
    const region = activeRegions.find((r) => r.regionKey === regionKey);
    if (!region) return 0;
    return delivery === 'franco' ? region.francoAdjustment : region.locoAdjustment;
  };

  const currentAdjustment = getAdjustment(selectedRegionKey, scheme);
  const selectedProduct =
    activeProducts.find((p) => p.id === calcProductId) ?? activeProducts[0];

  const safeVolume = Math.max(0, Number.isFinite(calcVolume) ? calcVolume : 0);
  const unitBase = selectedProduct ? selectedProduct.basePrice : 0;
  const unitAdjusted = Math.max(0, unitBase + currentAdjustment);
  const subtotal = unitAdjusted * safeVolume;
  const ppnAmount = Math.round(subtotal * pricing.ppnRate);
  const grandTotal = subtotal + ppnAmount;

  const regionLabel = selectedRegion
    ? selectedRegion.regionName
    : 'Harga Dasar (Terminal Utama)';
  const schemeLabel =
    scheme === 'franco' ? 'Franco (Terima di Lokasi)' : 'Loco (Ambil di Terminal)';

  const waQuoteHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Halo PT Mahakila Bumi Energi,\n\nKami ingin meminta Surat Penawaran Harga resmi untuk:\n- Produk: ${selectedProduct?.name || '-'}\n- Wilayah Tujuan: ${regionLabel}\n- Skema Penyerahan: ${schemeLabel}\n- Volume Pesanan: ${safeVolume.toLocaleString('id-ID')} Liter\n- Estimasi Total (termasuk PPN ${Math.round(pricing.ppnRate * 100)}%): ${formatRupiah(grandTotal)}\n\nMohon konfirmasi jadwal pengiriman dan penawaran resminya. Terima kasih.`,
  )}`;

  return (
    <div className="bg-white">
      {/* Page Header */}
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
            <span className="font-semibold text-brand-navy">Harga BBM Industri</span>
          </nav>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-7 bg-brand-orange" />
                <span className="text-xs font-bold tracking-widest text-brand-orange uppercase">
                  Daftar Harga Resmi Kalimantan
                </span>
              </div>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 text-balance sm:text-4xl">
                Harga Solar Industri Kalimantan &amp; Kalkulator Pesanan
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                Pantau pembaruan harga resmi Bio Solar Industri B40, B50, dan High Speed Diesel (HSD) sesuai koridor wilayah pengiriman di Kalimantan dan skema penyerahan Franco atau Loco.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-xs">
              <p className="text-slate-500">Periode Berlaku</p>
              <p className="mt-1 font-display text-base font-bold text-brand-navy">
                {pricing.effectivePeriod}
              </p>
              <p className="mt-1 text-slate-400">
                Diperbarui {formatTanggalIndo(pricing.updatedAt)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Interactive Controls: Region Selector + Delivery Scheme */}
          <div className="flex flex-col justify-between gap-5 rounded-xl border border-slate-200 bg-slate-50/70 p-5 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <label
                htmlFor="region-select"
                className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-700 uppercase"
              >
                <MapPin className="h-3.5 w-3.5 text-brand-orange" />
                <span>Pilih Wilayah Pengiriman Kalimantan</span>
              </label>
              <select
                id="region-select"
                value={selectedRegionKey}
                onChange={(e) =>
                  setSelectedRegionKey(e.target.value as RegionKey | 'nasional')
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-navy focus:outline-none sm:min-w-[340px]"
              >
                <option value="nasional">Harga Dasar Nasional (Tanpa Penyesuaian)</option>
                {activeRegions.map((reg) => (
                  <option key={reg.regionKey} value={reg.regionKey}>
                    {reg.regionName} ({reg.deliveryEstimate})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-700 uppercase">
                <Truck className="h-3.5 w-3.5 text-brand-navy" />
                <span>Skema Penyerahan BBM</span>
              </span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
                <button
                  type="button"
                  onClick={() => setScheme('franco')}
                  className={`cursor-pointer rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    scheme === 'franco'
                      ? 'bg-brand-navy text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Franco (Terima di Lokasi)
                </button>
                <button
                  type="button"
                  onClick={() => setScheme('loco')}
                  className={`cursor-pointer rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    scheme === 'loco'
                      ? 'bg-brand-navy text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Loco (Ambil di Terminal)
                </button>
              </div>
            </div>
          </div>

          {/* Official Regional Price Table */}
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Rincian Harga Per Liter — {selectedRegion ? selectedRegion.shortName : 'Harga Dasar'}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Skema aktif: {schemeLabel}
                  {selectedRegion ? ` · Estimasi tiba: ${selectedRegion.deliveryEstimate}` : ''}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-brand-navy bg-brand-navy text-[11px] font-bold tracking-wider text-white uppercase sm:text-xs">
                      <th className="px-4 py-3.5 sm:px-6">Produk BBM</th>
                      <th className="px-4 py-3.5 sm:px-6">Harga Dasar</th>
                      <th className="px-4 py-3.5 sm:px-6">Penyesuaian</th>
                      <th className="px-4 py-3.5 sm:px-6">Harga / Liter</th>
                      <th className="px-4 py-3.5 sm:px-6">PPN ({Math.round(pricing.ppnRate * 100)}%)</th>
                      <th className="px-4 py-3.5 text-right sm:px-6">Total Harga</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {activeProducts.map((product) => {
                      const adjusted = Math.max(0, product.basePrice + currentAdjustment);
                      const ppn = Math.round(adjusted * pricing.ppnRate);
                      const total = adjusted + ppn;
                      return (
                        <tr key={product.id} className="transition-colors hover:bg-slate-50">
                          <td className="px-4 py-4 sm:px-6">
                            <p className="font-bold text-slate-900">{product.name}</p>
                            <p className="mt-0.5 text-xs text-slate-500">{product.specSummary}</p>
                          </td>
                          <td className="px-4 py-4 font-mono text-slate-700 tabular-nums whitespace-nowrap sm:px-6">
                            {formatRupiah(product.basePrice)}
                          </td>
                          <td className="px-4 py-4 font-mono text-slate-600 tabular-nums whitespace-nowrap sm:px-6">
                            {formatSignedRupiah(currentAdjustment)}
                          </td>
                          <td className="px-4 py-4 font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap sm:px-6">
                            {formatRupiah(adjusted)}
                          </td>
                          <td className="px-4 py-4 font-mono text-slate-600 tabular-nums whitespace-nowrap sm:px-6">
                            {formatRupiah(ppn)}
                          </td>
                          <td className="px-4 py-4 text-right font-mono text-base font-extrabold text-brand-navy tabular-nums whitespace-nowrap sm:px-6">
                            {formatRupiah(total)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            {pricing.note && (
              <p className="mt-3 text-xs leading-relaxed text-slate-500">{pricing.note}</p>
            )}
          </div>

          {/* Interactive Order Calculator */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              <div className="space-y-6 lg:col-span-7">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-navy text-white">
                    <Calculator className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Kalkulator Estimasi Pesanan BBM
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      Hitung estimasi tagihan bersih berdasarkan jenis produk, wilayah Kalimantan, skema penyerahan, dan volume pesanan.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="calc-product-page"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Jenis Produk BBM
                    </label>
                    <select
                      id="calc-product-page"
                      value={calcProductId}
                      onChange={(e) => setCalcProductId(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-brand-navy focus:outline-none"
                    >
                      {activeProducts.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="calc-volume-page"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Volume Pesanan (Liter)
                    </label>
                    <input
                      id="calc-volume-page"
                      type="number"
                      min={1000}
                      step={1000}
                      value={calcVolume}
                      onChange={(e) => setCalcVolume(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-brand-navy focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-slate-500">
                    Pilihan Volume Cepat:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {VOLUME_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setCalcVolume(preset)}
                        className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold tabular-nums transition-colors ${
                          calcVolume === preset
                            ? 'border-brand-orange bg-orange-50 text-brand-orange'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {preset.toLocaleString('id-ID')} L
                      </button>
                    ))}
                  </div>
                  {selectedProduct && safeVolume < selectedProduct.minOrderLiters && (
                    <p className="mt-2 text-xs font-medium text-amber-700">
                      Catatan: Minimal pemesanan standar untuk {selectedProduct.name} adalah{' '}
                      {selectedProduct.minOrderLiters.toLocaleString('id-ID')} liter.
                    </p>
                  )}
                </div>
              </div>

              {/* Calculation Result Summary */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
                <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                  Ringkasan Estimasi Penawaran
                </p>
                <div className="mt-4 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Wilayah &amp; Skema</span>
                    <span className="font-semibold text-slate-900 text-right">
                      {selectedRegion ? selectedRegion.shortName : 'Dasar'} · {scheme.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Harga Satuan (DPP)</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatRupiah(unitAdjusted)} / L
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Subtotal ({safeVolume.toLocaleString('id-ID')} L)</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatRupiah(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>PPN ({Math.round(pricing.ppnRate * 100)}%)</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatRupiah(ppnAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                    <span className="font-bold text-slate-900">Total Estimasi</span>
                    <span className="font-mono text-xl font-extrabold text-brand-orange tabular-nums">
                      {formatRupiah(grandTotal)}
                    </span>
                  </div>
                </div>

                <a
                  href={waQuoteHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-navy px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
                >
                  <Send className="h-3.5 w-3.5 shrink-0" />
                  <span>Ajukan Penawaran via WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Kalimantan Regional Comparison Matrix */}
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Perbandingan Harga Antar Wilayah Kalimantan ({selectedProduct?.name})
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Membandingkan estimasi harga per liter termasuk PPN {Math.round(pricing.ppnRate * 100)}% di 5 koridor distribusi Kalimantan.
            </p>

            <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                      <th className="px-4 py-3.5 sm:px-6">Koridor Kalimantan</th>
                      <th className="px-4 py-3.5 sm:px-6">Estimasi Tiba</th>
                      <th className="px-4 py-3.5 sm:px-6">Franco (inc. PPN)</th>
                      <th className="px-4 py-3.5 sm:px-6">Loco (inc. PPN)</th>
                      <th className="px-4 py-3.5 text-right sm:px-6">Info Wilayah</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {activeRegions.map((reg) => {
                      const francoTotal = Math.round(
                        (unitBase + reg.francoAdjustment) * (1 + pricing.ppnRate),
                      );
                      const locoTotal = Math.round(
                        (unitBase + reg.locoAdjustment) * (1 + pricing.ppnRate),
                      );
                      return (
                        <tr key={reg.regionKey} className="transition-colors hover:bg-slate-50">
                          <td className="px-4 py-3.5 sm:px-6">
                            <p className="font-bold text-slate-900">{reg.regionName}</p>
                            <p className="text-xs text-slate-500">{reg.province}</p>
                          </td>
                          <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap sm:px-6">
                            {reg.deliveryEstimate}
                          </td>
                          <td className="px-4 py-3.5 font-mono font-bold text-brand-navy tabular-nums whitespace-nowrap sm:px-6">
                            {formatRupiah(francoTotal)}
                          </td>
                          <td className="px-4 py-3.5 font-mono font-semibold text-slate-700 tabular-nums whitespace-nowrap sm:px-6">
                            {formatRupiah(locoTotal)}
                          </td>
                          <td className="px-4 py-3.5 text-right sm:px-6">
                            <button
                              type="button"
                              onClick={() => onNavigate(`/wilayah/${reg.regionKey}`)}
                              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-brand-orange hover:underline whitespace-nowrap"
                            >
                              <span>Detail</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Compliance & Documentation Guarantees */}
          <div className="grid gap-5 border-t border-slate-200 pt-10 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <ShieldCheck className="h-5 w-5 text-brand-orange" />
              <h3 className="mt-3 font-display text-sm font-bold text-slate-900">
                Spesifikasi Standar Migas
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Seluruh produk Bio Solar B40, B50, dan HSD dilengkapi sertifikat uji kualitas dan segel pengaman tangki.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <FileText className="h-5 w-5 text-brand-navy" />
              <h3 className="mt-3 font-display text-sm font-bold text-slate-900">
                Administrasi &amp; Faktur Pajak
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Transaksi resmi dilengkapi Surat Jalan, Berita Acara Serah Terima (BAST), dan penerbitan e-Faktur PPN 11%.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <Truck className="h-5 w-5 text-brand-orange" />
              <h3 className="mt-3 font-display text-sm font-bold text-slate-900">
                Kontrak Volume &amp; Tangki Site
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Tersedia harga kontrak khusus untuk kebutuhan rutin di atas 50.000 liter/bulan beserta dukungan tangki portabel.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
