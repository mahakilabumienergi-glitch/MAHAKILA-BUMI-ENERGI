import { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Database,
  FileCheck2,
  Gauge,
  Headphones,
  Map,
  MessageSquare,
  Mail,
  Repeat,
  ShieldCheck,
  Target,
  Truck,
  Warehouse,
  Zap,
} from 'lucide-react';
import {
  CONTACT_EMAIL,
  HERO_IMAGE_URL,
  REGION_DETAILS,
  WHATSAPP_NUMBER,
} from '../data/defaultData.ts';
import type { BlogPost, FuelPricingData, RegionKey } from '../types.ts';
import { formatRupiah, formatTanggalIndo } from '../utils/format.ts';

interface HomePageProps {
  pricing: FuelPricingData;
  posts: BlogPost[];
  onNavigate: (path: string, sectionId?: string) => void;
}

const SECTORS = [
  {
    kicker: 'Sektor Utama',
    title: 'Pertambangan',
    desc: 'Pasokan rutin untuk alat berat tambang batubara, mineral, hauling road, dan manajemen stok site.',
    image: 'https://i.ibb.co.com/67wy8QyB/35873-200kb.jpg',
    alt: 'Suplai Solar Industri Pertambangan Kalimantan',
  },
  {
    kicker: 'Agribisnis',
    title: 'Perkebunan & PKS',
    desc: 'Distribusi menjangkau area perkebunan kelapa sawit dan pabrik pengolahan hingga ke pelosok daerah.',
    image: 'https://i.ibb.co.com/pvPHWvhq/35875-200kb.jpg',
    alt: 'Suplai Solar Industri Perkebunan Kelapa Sawit',
  },
  {
    kicker: 'Power & Utilities',
    title: 'Energi & Pembangkit',
    desc: 'Bahan bakar berkualitas tinggi untuk genset industri berkapasitas besar dan operasional fasilitas energi.',
    image: HERO_IMAGE_URL,
    alt: 'Suplai Bahan Bakar Pembangkit Energi',
  },
  {
    kicker: 'Marine & Infra',
    title: 'Maritim & Konstruksi',
    desc: 'Layanan bunker kapal tugboat, tongkang, dan pasokan proyek infrastruktur jalan maupun pelabuhan.',
    image: 'https://i.ibb.co.com/67wy8QyB/35873-200kb.jpg',
    alt: 'Bunker Kapal dan Konstruksi Infrastruktur',
  },
];

export function HomePage({ pricing, posts, onNavigate }: HomePageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedSectors, setFailedSectors] = useState<Record<number, boolean>>({});

  const activeProducts = pricing.products.filter((p) => p.isActive);
  const latestPosts = posts.filter((p) => p.status === 'published').slice(0, 3);

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section id="top" className="relative overflow-hidden border-b border-slate-200 bg-brand-navy">
        <div className="absolute inset-0">
          {!heroImgFailed && (
            <img
              src={HERO_IMAGE_URL}
              alt="Fasilitas Penyimpanan & Distribusi BBM Industri PT Mahakila Bumi Energi"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover object-center opacity-40"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A]/95 via-[#0F294A]/85 to-[#0F294A]/70" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-3xl">
            <p className="mb-4 text-xs font-semibold tracking-widest text-orange-300 uppercase">
              Agen &amp; Distributor BBM Industri Kalimantan
            </p>

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white text-balance sm:text-5xl lg:text-[52px] lg:leading-[1.12]">
              Agen BBM Solar Industri Terpercaya di Seluruh Kalimantan
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Kami mendukung kelancaran operasional pertambangan, perkebunan kelapa sawit, pembangkit energi, dan armada maritim dengan jaminan spesifikasi standar Migas serta pengiriman tepat waktu ke seluruh wilayah Kalimantan.
            </p>

            <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=Halo%20PT%20Mahakila%20Bumi%20Energi,%20kami%20membutuhkan%20penawaran%20suplai%20Solar%20Industri.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-orange px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-orange-hover whitespace-nowrap shrink-0"
              >
                <span>Hubungi Kami</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </a>
              <button
                type="button"
                onClick={() => onNavigate('/harga')}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
              >
                <span>Lihat Daftar Harga Kalimantan</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MITRA SUPLAI */}
      <section aria-label="Mitra Suplai dan Logistik" className="border-b border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-5 text-center text-xs font-semibold tracking-wider text-slate-500">
            Mitra Suplai Energi &amp; Jaringan Logistik Terintegrasi
          </p>
          <div className="flex items-center justify-center">
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdrD7XMrCHyu8BSArOYwwZEAO2QpjnpJhG8IhKw5YRjw&s=10"
              alt="Mitra Suplai Energi PT Mahakila Bumi Energi"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-12 w-auto object-contain opacity-85 grayscale transition hover:opacity-100 hover:grayscale-0"
            />
          </div>
        </div>
      </section>

      {/* 3. TENTANG KAMI & VISI MISI */}
      <section id="tentang" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-7 bg-brand-orange" />
                <span className="text-xs font-bold tracking-widest text-brand-orange uppercase">
                  Tentang Perusahaan
                </span>
              </div>
              <h2 className="mt-3.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 text-balance sm:text-4xl">
                Mitra <span className="text-brand-orange">Andal</span> Energi Industri Anda
              </h2>
              <div className="mt-6 space-y-5 text-[15px] leading-[1.8] text-slate-600 sm:text-base">
                <p>
                  <strong className="font-bold text-slate-900">PT Mahakila Bumi Energi</strong> adalah perusahaan distributor bahan bakar minyak industri yang berkantor pusat di Kumai, Kabupaten Kotawaringin Barat, Kalimantan Tengah. Kehadiran kami didedikasikan untuk menjembatani kebutuhan energi sektor industri melalui pasokan BBM berkualitas tinggi secara konsisten.
                </p>
                <p>
                  Dengan pondasi jaringan pemasok strategis yang terverifikasi serta dukungan armada darat dan maritim, kami menyalurkan <strong className="font-semibold text-slate-900">High Speed Diesel (HSD)</strong>, <strong className="font-semibold text-slate-900">Bio Solar B40</strong>, dan <strong className="font-semibold text-slate-900">Bio Solar B50</strong> sesuai standar tertinggi di setiap lini distribusi operasional kami.
                </p>
                <p>
                  Melayani sektor pertambangan, perkebunan kelapa sawit, pembangkit energi, hingga pelayaran di seluruh Kalimantan dengan komitmen ketepatan jadwal dan akurasi volume.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="font-mono text-xl font-extrabold text-brand-navy tabular-nums sm:text-2xl">5</p>
                  <p className="mt-1 text-xs leading-snug font-medium text-slate-500">
                    Provinsi Layanan Kalimantan
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="font-mono text-xl font-extrabold text-brand-navy tabular-nums sm:text-2xl">100%</p>
                  <p className="mt-1 text-xs leading-snug font-medium text-slate-500">
                    Spesifikasi Standar Migas
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="font-mono text-xl font-extrabold text-brand-orange tabular-nums sm:text-2xl">24/7</p>
                  <p className="mt-1 text-xs leading-snug font-medium text-slate-500">
                    Dukungan Logistik Site
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="text-lg font-extrabold leading-tight text-brand-navy sm:text-xl">
                    Darat &amp; Laut
                  </p>
                  <p className="mt-1 text-xs leading-snug font-medium text-slate-500">
                    Armada Tangki &amp; SPOB
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-5 lg:col-span-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-navy text-white">
                    <Compass className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">Visi</h3>
                    <p className="text-xs text-slate-500">Arah Jangka Panjang Kami</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Menjadi mitra distribusi energi dan bahan bakar industri terdepan di Kalimantan yang diakui atas keandalan pasokan, kepatuhan tata kelola, serta keunggulan layanan logistik terintegrasi.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-orange text-white">
                    <Target className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">Misi</h3>
                    <p className="text-xs text-slate-500">Komitmen Operasional Kami</p>
                  </div>
                </div>
                <ol className="mt-4 space-y-3.5 text-sm leading-relaxed text-slate-600">
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 font-mono text-xs font-bold text-brand-navy">
                      01
                    </span>
                    <span>
                      Menjamin ketersediaan dan kualitas BBM industri secara konsisten untuk menjaga produktivitas operasional mitra usaha.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 font-mono text-xs font-bold text-brand-navy">
                      02
                    </span>
                    <span>
                      Menyelenggarakan sistem distribusi darat dan maritim yang aman, akurat, dan tepat waktu hingga ke wilayah operasional terpencil.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 font-mono text-xs font-bold text-brand-navy">
                      03
                    </span>
                    <span>
                      Membangun hubungan kemitraan jangka panjang yang transparan, akuntabel, dan berorientasi pada efisiensi rantai pasok pelanggan.
                    </span>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SKEMA PENYERAHAN & SEKTOR INDUSTRI */}
      <section id="layanan" className="border-y border-slate-200 bg-slate-50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-7 bg-brand-orange" />
              <span className="text-xs font-bold tracking-widest text-brand-orange uppercase">
                Solusi Bisnis &amp; Distribusi
              </span>
            </div>
            <h2 className="mt-3.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 text-balance sm:text-4xl">
              Skema Penyerahan &amp; <span className="text-brand-orange">Sektor Industri</span> Utama
            </h2>
            <p className="mt-5 text-[15px] leading-[1.8] text-slate-600 sm:text-base">
              Fleksibilitas metode pengiriman dan dukungan pasokan khusus yang dirancang menyesuaikan infrastruktur penyimpanan di lokasi operasional Anda.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-brand-navy">
                <Truck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-slate-900">Pengiriman Franco</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Penyerahan BBM langsung di lokasi tangki timbun atau proyek pelanggan. Seluruh armada pengangkutan ditangani penuh oleh tim kami.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-brand-navy">
                <Warehouse className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-slate-900">Pengambilan Loco</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Penyerahan BBM di titik terminal suplai atau dermaga muat yang disepakati bagi perusahaan yang memiliki armada pengangkut mandiri.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-brand-navy">
                <Database className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-slate-900">Pengelolaan Stok Site</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Pengelolaan ketersediaan stok bahan bakar di lokasi pelanggan untuk menjaga cadangan persediaan tetap aman tanpa henti.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-brand-navy">
                <Gauge className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-slate-900">Dukungan Sarana Tangki</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Penyediaan dukungan tangki penyimpanan portabel dan sistem pencatatan penyaluran harian untuk kontrak pasokan berjangka.
              </p>
            </div>
          </div>

          <div className="mt-14">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Mendukung Bisnis Anda di Berbagai Sektor Industri
            </h3>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SECTORS.map((sector, idx) => (
                <div
                  key={sector.title}
                  className="group relative h-72 overflow-hidden rounded-xl border border-slate-200 bg-slate-900"
                >
                  {!failedSectors[idx] ? (
                    <img
                      src={sector.image}
                      alt={sector.alt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedSectors((prev) => ({ ...prev, [idx]: true }))
                      }
                      className="h-full w-full object-cover opacity-75 transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-brand-navy via-slate-800 to-slate-900" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="text-[11px] font-semibold tracking-wider text-orange-300 uppercase">
                      {sector.kicker}
                    </p>
                    <h4 className="mt-1.5 font-display text-lg font-bold text-white">{sector.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">{sector.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. MENGAPA MEMILIH KAMI */}
      <section id="keunggulan" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-7 bg-brand-orange" />
              <span className="text-xs font-bold tracking-widest text-brand-orange uppercase">
                Keunggulan Operasional
              </span>
            </div>
            <h2 className="mt-3.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 text-balance sm:text-4xl">
              Standar Layanan <span className="text-brand-orange">Teruji</span> &amp; Terpercaya
            </h2>
            <p className="mt-5 text-[15px] leading-[1.8] text-slate-600 sm:text-base">
              Komitmen operasional yang dirancang untuk meminimalkan risiko hambatan pasokan dan memastikan efisiensi pengadaan energi perusahaan Anda.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Zap,
                tint: 'bg-orange-50 text-brand-orange',
                title: '01. Pengiriman Cepat & Terjadwal',
                desc: 'Kesiapan armada tangki darat dan dukungan kapal SPOB memastikan pengiriman tepat waktu sesuai jadwal operasional site Anda.',
              },
              {
                icon: Map,
                tint: 'bg-blue-50 text-brand-navy',
                title: '02. Melayani Seluruh Area Kalimantan',
                desc: 'Jangkauan distribusi menyeluruh mencakup Kalimantan Tengah, Kalimantan Barat, Kalimantan Selatan, Timur, hingga Kalimantan Utara.',
              },
              {
                icon: ShieldCheck,
                tint: 'bg-orange-50 text-brand-orange',
                title: '03. Jaminan Mutu & Akurasi Volume',
                desc: 'Setiap pengiriman dilengkapi segel resmi, surat jalan terverifikasi, serta kesesuaian spesifikasi teknis standar industri.',
              },
              {
                icon: FileCheck2,
                tint: 'bg-blue-50 text-brand-navy',
                title: '04. Legalitas & Administrasi Lengkap',
                desc: 'Transaksi didukung kelengkapan izin usaha niaga, dokumen pengiriman resmi, serta penerbitan faktur pajak yang tertib.',
              },
              {
                icon: Repeat,
                tint: 'bg-orange-50 text-brand-orange',
                title: '05. Fleksibilitas Volume & Kontrak',
                desc: 'Melayani pembelian langsung maupun kontrak pasokan berkala dengan kuantitas fleksibel mulai dari kapasitas 5.000 liter.',
              },
              {
                icon: Headphones,
                tint: 'bg-blue-50 text-brand-navy',
                title: '06. Koordinasi Operasional 24/7',
                desc: 'Tim logistik dan pemasaran kami siap merespons kebutuhan pasokan mendesak maupun pembaruan posisi armada secara langsung.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-6">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${item.tint}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. JANGKAUAN WILAYAH KALIMANTAN */}
      <section id="wilayah" className="border-y border-slate-200 bg-slate-50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-7 bg-brand-orange" />
                <span className="text-xs font-bold tracking-widest text-brand-orange uppercase">
                  Jangkauan Distribusi Regional
                </span>
              </div>
              <h2 className="mt-3.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 text-balance sm:text-4xl">
                Melayani Seluruh Area <span className="text-brand-orange">Pulau Kalimantan</span>
              </h2>
              <p className="mt-5 text-[15px] leading-[1.8] text-slate-600 sm:text-base">
                Jaringan logistik darat dan laut kami siap menjangkau titik operasional pelanggan di lima provinsi Kalimantan secara terjadwal dan tepat waktu.
              </p>
            </div>
            <p className="text-xs font-semibold text-slate-600">
              Pusat Operasi Utama: <span className="text-brand-navy">Kumai, Kalimantan Tengah</span>
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(REGION_DETAILS) as RegionKey[]).map((key, idx) => {
              const region = REGION_DETAILS[key];
              const isPrimary = idx === 0;
              return (
                <div
                  key={key}
                  className={`flex flex-col justify-between rounded-xl bg-white p-6 ${
                    isPrimary
                      ? 'border-2 border-brand-navy lg:col-span-2'
                      : 'border border-slate-200 transition-colors hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span className={isPrimary ? 'font-bold text-brand-orange' : 'font-semibold text-brand-navy'}>
                        {region.badge}
                      </span>
                      {isPrimary && <span className="font-medium text-emerald-700">Jalur Distribusi Aktif</span>}
                    </div>

                    <h3 className="mt-3 font-display text-xl font-bold text-slate-900">
                      {region.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{region.desc}</p>

                    <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2">
                      <div>
                        <span className="block text-slate-400">Cakupan Wilayah</span>
                        <span className="mt-0.5 block font-semibold text-slate-800">{region.coverage}</span>
                      </div>
                      <div>
                        <span className="block text-slate-400">Moda Pengiriman</span>
                        <span className="mt-0.5 block font-semibold text-slate-800">{region.modes}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/wilayah/${key}`)}
                      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isPrimary
                          ? 'bg-brand-navy text-white hover:bg-slate-800'
                          : 'border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <span>Detail Layanan Wilayah</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. RINGKASAN HARGA BBM & TAUTAN HALAMAN HARGA KHUSUS */}
      <section id="harga" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-7 bg-brand-orange" />
                <span className="text-xs font-bold tracking-widest text-brand-orange uppercase">
                  Informasi Harga BBM Industri
                </span>
              </div>
              <h2 className="mt-3.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 text-balance sm:text-4xl">
                Daftar Harga &amp; <span className="text-brand-orange">Simulasi</span> Pesanan
              </h2>
              <p className="mt-5 text-[15px] leading-[1.8] text-slate-600 sm:text-base">
                Harga dasar resmi BBM industri beserta PPN {Math.round(pricing.ppnRate * 100)}% untuk pemesanan minimal 5.000 liter. Lihat halaman harga khusus untuk simulasi per wilayah Kalimantan.
              </p>
            </div>
            <div className="flex flex-col items-start gap-2 sm:items-end">
              <span className="text-xs text-slate-500">
                Periode Berlaku: <strong className="text-slate-800">{pricing.effectivePeriod}</strong>
              </span>
              <button
                type="button"
                onClick={() => onNavigate('/harga')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-orange px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-orange-hover whitespace-nowrap shrink-0"
              >
                <span>Buka Halaman Harga &amp; Kalkulator Lengkap</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            </div>
          </div>

          <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="w-full overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-brand-navy bg-brand-navy text-[11px] font-bold tracking-wider text-white uppercase sm:text-xs">
                    <th className="px-4 py-3.5 sm:px-6">Produk</th>
                    <th className="px-4 py-3.5 sm:px-6">Harga Dasar</th>
                    <th className="px-4 py-3.5 sm:px-6">PPN ({Math.round(pricing.ppnRate * 100)}%)</th>
                    <th className="px-4 py-3.5 text-right sm:px-6">Total Harga / Liter</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {activeProducts.map((product) => {
                    const ppn = Math.round(product.basePrice * pricing.ppnRate);
                    const total = product.basePrice + ppn;
                    return (
                      <tr key={product.id} className="transition-colors hover:bg-slate-50">
                        <td className="px-4 py-4 sm:px-6">
                          <p className="font-bold text-slate-900">{product.name}</p>
                          <p className="mt-0.5 text-xs text-slate-500">{product.specSummary}</p>
                        </td>
                        <td className="px-4 py-4 font-mono font-semibold text-slate-800 tabular-nums whitespace-nowrap sm:px-6">
                          {formatRupiah(product.basePrice)}
                        </td>
                        <td className="px-4 py-4 font-mono text-slate-600 tabular-nums whitespace-nowrap sm:px-6">
                          {formatRupiah(ppn)}
                        </td>
                        <td className="px-4 py-4 text-right font-mono font-extrabold text-brand-navy tabular-nums whitespace-nowrap sm:px-6">
                          {formatRupiah(total)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 8. BERITA & ARTIKEL TERBARU KALIMANTAN */}
      {latestPosts.length > 0 && (
        <section className="border-t border-slate-200 bg-slate-50 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <div className="flex items-center gap-3">
                  <span className="h-[2px] w-7 bg-brand-orange" />
                  <span className="text-xs font-bold tracking-widest text-brand-orange uppercase">
                    Wawasan &amp; Berita Terbaru
                  </span>
                </div>
                <h2 className="mt-3.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 text-balance sm:text-4xl">
                  Kabar Energi &amp; <span className="text-brand-orange">Distribusi</span> Kalimantan
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/berita')}
                className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-brand-navy hover:text-brand-orange whitespace-nowrap shrink-0"
              >
                <span>Semua Berita &amp; Blog</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {latestPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => onNavigate(`/berita/${post.slug}`)}
                  className="group flex cursor-pointer flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-brand-orange">
                        {post.type === 'berita' ? 'Berita' : 'Blog'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{post.targetRegion}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatTanggalIndo(post.publishedAt)}</span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold leading-snug text-slate-900 group-hover:text-brand-navy">
                      {post.title}
                    </h3>
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-brand-navy group-hover:text-brand-orange">
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. KLIEN KAMI */}
      <section aria-label="Klien Kami" className="border-t border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-7 bg-brand-orange" />
              <span className="text-xs font-bold tracking-widest text-brand-orange uppercase">
                Klien &amp; Kepercayaan Industri
              </span>
            </div>
            <h2 className="mt-3.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 text-balance sm:text-4xl">
              Dipercaya oleh <span className="text-brand-orange">Perusahaan</span> Terkemuka
            </h2>
            <p className="mt-5 text-[15px] leading-[1.8] text-slate-600 sm:text-base">
              Mitra korporasi pertambangan, perkebunan, kontraktor alat berat, dan pelayaran yang mempercayakan kebutuhan energinya kepada kami.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 items-center justify-items-center gap-x-8 gap-y-10 sm:max-w-lg">
            <img
              src="https://www.petromindo.com/storage/company-logos/eljbn2fh0L8uy3SBaTOjPZA5l3hK4Oqru4aDthMs.png"
              alt="Klien Industri 1 PT Mahakila Bumi Energi"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="max-h-14 w-auto object-contain opacity-85 grayscale transition hover:opacity-100 hover:grayscale-0"
            />
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT-jk2ihaxR9oetW9r2ExAvKwdARXksN0EWUcdMm8gBd85SiYPHSik74cg3&s=10"
              alt="Klien Industri 2 PT Mahakila Bumi Energi"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="max-h-14 w-auto object-contain opacity-85 grayscale transition hover:opacity-100 hover:grayscale-0"
            />
          </div>
        </div>
      </section>

      {/* 10. FINAL CTA BANNER */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl border border-brand-navy bg-brand-navy px-6 py-12 sm:px-12 sm:py-16">
            <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Pastikan Pasokan Energi Operasional Anda Tetap Terjaga
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Diskusikan kebutuhan volume, jadwal pengiriman, dan penerbitan surat penawaran harga resmi untuk lokasi proyek Anda bersama tim kami.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:shrink-0">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=Halo%20PT%20Mahakila%20Bumi%20Energi,%20kami%20ingin%20meminta%20Surat%20Penawaran%20Harga%20BBM%20Industri.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-orange px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-orange-hover whitespace-nowrap shrink-0"
                >
                  <MessageSquare className="h-4 w-4 shrink-0" />
                  <span>Hubungi Kami</span>
                </a>
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=Permintaan%20Penawaran%20BBM%20Industri`}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span>Email Resmi</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
