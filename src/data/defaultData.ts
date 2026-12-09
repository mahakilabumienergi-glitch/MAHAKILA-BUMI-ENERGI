import type { PublicAppData, RegionDetailInfo, RegionKey } from '../types.ts';

export const BRAND_LOGO_URL =
  'https://i.ibb.co.com/mCmY94Qj/file-00000000303c820797b78fbebc17a379.png';

export const HERO_IMAGE_URL =
  'https://i.ibb.co.com/MywTzWdP/file-0000000008fc8211a76da50b0cd86aee.png';

export const WHATSAPP_NUMBER = '6285245181074';
export const WHATSAPP_DISPLAY = '0852-4518-1074';
export const CONTACT_EMAIL = 'info@jualsolarindustri.com';

export const REGION_DETAILS: Record<RegionKey, RegionDetailInfo> = {
  'kalteng-barat': {
    key: 'kalteng-barat',
    badge: 'Pusat Operasional Utama',
    title: 'Kumai & Pangkalan Bun',
    h1: 'Agen dan Distributor Solar Industri HSD, B40 & B50 di Kumai dan Pangkalan Bun',
    desc: 'Basis operasional utama kami yang melayani pengiriman cepat melalui tangki industri dan bunker kapal di Pelabuhan Kumai, Pangkalan Bun, Sukamara, Lamandau, dan sekitarnya.',
    modes: 'Tangki Darat & Kapal SPOB',
    sectors: 'Perkebunan Sawit, Pabrik Kelapa Sawit, Pelayaran, dan Tambang',
    coverage: 'Kumai, Pangkalan Bun, Kotawaringin Barat, Sukamara, Lamandau',
    logistics:
      'Berpusat langsung di Jl. Swadaya, Kumai, kami memiliki akses cepat menuju pelabuhan maupun jalur lintas darat Kalimantan Tengah bagian barat untuk pengiriman tepat waktu.',
  },
  'kalteng-tengah': {
    key: 'kalteng-tengah',
    badge: 'Kalimantan Tengah',
    title: 'Sampit, Seruyan & Palangka Raya',
    h1: 'Distributor Solar Industri HSD, B40 & B50 di Sampit dan Palangka Raya',
    desc: 'Mendukung operasional perkebunan kelapa sawit di Kotawaringin Timur dan Seruyan serta proyek pertambangan dan konstruksi di Palangka Raya dan Gunung Mas.',
    modes: 'Tangki Industri & Tongkang Sungai',
    sectors: 'Perkebunan Kelapa Sawit, Pabrik Kelapa Sawit, dan Pertambangan',
    coverage: 'Sampit, Kuala Pembuang, Palangka Raya, Kasongan, Muara Teweh',
    logistics:
      'Distribusi dilakukan secara terjadwal melalui jalur darat lintas tengah Kalimantan maupun jalur sungai menuju dermaga kebun dan area tambang.',
  },
  kalsel: {
    key: 'kalsel',
    badge: 'Kalimantan Selatan',
    title: 'Banjarmasin, Banjarbaru & Tanah Bumbu',
    h1: 'Suplai Solar Industri HSD dan Bio Solar B40 untuk Wilayah Kalimantan Selatan',
    desc: 'Melayani kebutuhan bahan bakar industri bagi kontraktor pertambangan batubara, pelabuhan muat, dan industri manufaktur di Banjarmasin, Tapin, hingga Batulicin.',
    modes: 'Tangki Industri & Bunker Maritim',
    sectors: 'Pertambangan Batubara, Pelabuhan, dan Industri',
    coverage: 'Banjarmasin, Banjarbaru, Tapin, Hulu Sungai, Tanah Bumbu, Kotabaru',
    logistics:
      'Didukung jaringan pasokan terintegrasi untuk memenuhi kebutuhan volume besar secara berkelanjutan dengan skema pengiriman Franco maupun Loco.',
  },
  'kaltim-kaltara': {
    key: 'kaltim-kaltara',
    badge: 'Kalimantan Timur & Utara',
    title: 'Balikpapan, Samarinda, Kutai & Kaltara',
    h1: 'Agen dan Penyalur Solar Industri di Balikpapan, Samarinda dan Kalimantan Utara',
    desc: 'Menjangkau kawasan industri strategis di Kalimantan Timur hingga Kalimantan Utara meliputi Tarakan, Bulungan, dan Berau untuk sektor pertambangan, migas, dan infrastruktur.',
    modes: 'Kapal SPOB, Tongkang & Armada Tangki Darat',
    sectors: 'Pertambangan, Energi, Konstruksi, dan Maritim',
    coverage: 'Balikpapan, Samarinda, Kutai Kartanegara, Sangatta, Berau, Tarakan',
    logistics:
      'Kombinasi distribusi laut dan darat memastikan pasokan energi ke area terpencil tetap terjaga dengan dokumen pengiriman lengkap.',
  },
  kalbar: {
    key: 'kalbar',
    badge: 'Kalimantan Barat',
    title: 'Pontianak, Ketapang & Sintang',
    h1: 'Distributor Solar Industri HSD, B40 & B50 di Pontianak dan Kalimantan Barat',
    desc: 'Melayani kebutuhan BBM industri untuk kawasan perkebunan, smelter bauksit, pertambangan, dan logistik pelayaran di Ketapang, Pontianak, hingga wilayah pedalaman Kalbar.',
    modes: 'Tangki Industri & Pengiriman Laut',
    sectors: 'Perkebunan, Pertambangan Bauksit, dan Pelayaran',
    coverage: 'Pontianak, Ketapang, Kendawangan, Sanggau, Sintang, Kapuas Hulu',
    logistics:
      'Akses langsung dari jalur selatan Kalimantan memudahkan mobilisasi suplai menuju wilayah Ketapang, Kendawangan, dan sekitarnya.',
  },
};

export const DEFAULT_PUBLIC_DATA: PublicAppData = {
  pricing: {
    effectivePeriod: 'Desember 2026',
    updatedAt: '2026-12-08T08:00:00.000Z',
    ppnRate: 0.11,
    note: 'Harga dapat disesuaikan untuk kontrak volume besar atau pengadaan jangka panjang. Minimal pemesanan 5.000 liter dengan kelengkapan faktur pajak dan surat jalan resmi.',
    products: [
      {
        id: 'b40',
        code: 'B40',
        name: 'Bio Solar Industri B40',
        specSummary: 'Standar Migas B40, minimal 5.000 liter',
        minOrderLiters: 5000,
        basePrice: 22500,
        isActive: true,
      },
      {
        id: 'b50',
        code: 'B50',
        name: 'Bio Solar Industri B50',
        specSummary: 'Standar Biodiesel B50, minimal 5.000 liter',
        minOrderLiters: 5000,
        basePrice: 22700,
        isActive: true,
      },
      {
        id: 'hsd',
        code: 'HSD',
        name: 'High Speed Diesel HSD',
        specSummary: 'Solar Industri Murni, minimal 5.000 liter',
        minOrderLiters: 5000,
        basePrice: 22800,
        isActive: true,
      },
    ],
    regions: [
      {
        regionKey: 'kalteng-barat',
        regionName: 'Kumai & Pangkalan Bun (Kalteng Barat)',
        shortName: 'Kumai & Pangkalan Bun',
        province: 'Kalimantan Tengah',
        francoAdjustment: 0,
        locoAdjustment: -300,
        deliveryEstimate: 'Same Day – 1 Hari Kerja',
        isActive: true,
      },
      {
        regionKey: 'kalteng-tengah',
        regionName: 'Sampit, Seruyan & Palangka Raya',
        shortName: 'Sampit & Palangka Raya',
        province: 'Kalimantan Tengah',
        francoAdjustment: 350,
        locoAdjustment: -150,
        deliveryEstimate: '1 – 2 Hari Kerja',
        isActive: true,
      },
      {
        regionKey: 'kalsel',
        regionName: 'Banjarmasin, Banjarbaru & Tanah Bumbu',
        shortName: 'Banjarmasin & Kalsel',
        province: 'Kalimantan Selatan',
        francoAdjustment: 450,
        locoAdjustment: -100,
        deliveryEstimate: '1 – 2 Hari Kerja',
        isActive: true,
      },
      {
        regionKey: 'kaltim-kaltara',
        regionName: 'Balikpapan, Samarinda, Kutai & Kaltara',
        shortName: 'Balikpapan & Kaltara',
        province: 'Kalimantan Timur & Utara',
        francoAdjustment: 600,
        locoAdjustment: 0,
        deliveryEstimate: '2 – 3 Hari Kerja',
        isActive: true,
      },
      {
        regionKey: 'kalbar',
        regionName: 'Pontianak, Ketapang & Sintang',
        shortName: 'Pontianak & Ketapang',
        province: 'Kalimantan Barat',
        francoAdjustment: 500,
        locoAdjustment: -100,
        deliveryEstimate: '1 – 3 Hari Kerja',
        isActive: true,
      },
    ],
  },
  posts: [
    {
      id: 'post-1',
      slug: 'kesiapan-suplai-bio-solar-b40-b50-kumai-pangkalan-bun-2026',
      title: 'Kesiapan Suplai Bio Solar Industri B40 & B50 dari Terminal Kumai untuk Sektor Kalimantan Tengah',
      excerpt:
        'PT Mahakila Bumi Energi memperluas kapasitas jadwal pengiriman tangki darat dan bunker kapal SPOB dari Kumai untuk menjaga ketahanan stok perkebunan sawit dan tambang.',
      content:
        'Kebutuhan bahan bakar solar industri di wilayah Kotawaringin Barat, Seruyan, dan Kotawaringin Timur terus menunjukkan peningkatan seiring padatnya jadwal panen kelapa sawit dan aktivitas pengangkutan mineral.\n\nSebagai pusat operasi utama di Jl. Swadaya, Kumai, PT Mahakila Bumi Energi memastikan ketersediaan pasokan Bio Solar Industri B40, B50, dan High Speed Diesel (HSD) dengan spesifikasi standar Ditjen Migas.\n\nSetiap pengiriman melalui armada tangki industri maupun kapal SPOB dilengkapi segel resmi, surat jalan terverifikasi, serta dukungan faktur pajak untuk menjamin tata kelola pengadaan energi perusahaan Anda tetap transparan dan tepat waktu.',
      type: 'berita',
      category: 'Berita Perusahaan',
      targetRegion: 'Kalimantan Tengah',
      coverImageUrl: 'https://i.ibb.co.com/67wy8QyB/35873-200kb.jpg',
      author: 'Tim Operasional PT Mahakila Bumi Energi',
      publishedAt: '2026-12-05',
      updatedAt: '2026-12-05T09:00:00.000Z',
      status: 'published',
      seoTitle: 'Suplai Bio Solar B40 & B50 Kumai Pangkalan Bun | Mahakila Bumi Energi',
      seoDescription:
        'Informasi kesiapan stok dan jadwal pengiriman Bio Solar Industri B40, B50, dan HSD dari Terminal Kumai untuk sektor sawit dan tambang Kalimantan Tengah.',
      focusKeywords: 'solar industri kumai, distributor b40 pangkalan bun, agen bbm kalteng',
    },
    {
      id: 'post-2',
      slug: 'perbedaan-skema-franco-dan-loco-pembelian-solar-industri-kalimantan',
      title: 'Memilih Skema Pengiriman Franco atau Loco untuk Efisiensi Biaya Solar Industri di Kalimantan',
      excerpt:
        'Panduan praktis bagi tim procurement tambang dan pabrik kelapa sawit dalam menentukan skema penyerahan BBM industri yang paling hemat dan aman.',
      content:
        'Dalam pengadaan bahan bakar minyak (BBM) industri berskala minimal 5.000 liter per pengiriman, pemilihan skema penyerahan antara Franco dan Loco berpengaruh langsung terhadap struktur biaya logistik perusahaan.\n\nPada skema Franco, pemasok bertanggung jawab penuh atas pengangkutan bahan bakar hingga masuk ke tangki timbun di site pelanggan. Skema ini sangat cocok bagi perusahaan yang ingin meminimalkan risiko perjalanan di jalur hauling atau akses perkebunan terpencil.\n\nSebaliknya, skema Loco memberikan harga pengambilan langsung di terminal atau dermaga muat bagi perusahaan yang telah memiliki armada tangki darat maupun kapal pengangkut sendiri. Tim kami siap membantu menghitung simulasi biaya terbaik untuk koridor Kalimantan Selatan, Timur, Tengah, maupun Barat.',
      type: 'blog',
      category: 'Tips Industri',
      targetRegion: 'Seluruh Kalimantan',
      coverImageUrl: 'https://i.ibb.co.com/pvPHWvhq/35875-200kb.jpg',
      author: 'Divisi Logistik & Pengadaan',
      publishedAt: '2026-12-02',
      updatedAt: '2026-12-02T10:30:00.000Z',
      status: 'published',
      seoTitle: 'Perbedaan Skema Franco vs Loco Solar Industri Kalimantan',
      seoDescription:
        'Pelajari perbandingan skema pengiriman BBM Franco dan Loco untuk menekan biaya logistik pertambangan dan perkebunan sawit di Kalimantan.',
      focusKeywords: 'skema franco solar industri, harga loco bbm kalimantan, pengadaan hsd tambang',
    },
    {
      id: 'post-3',
      slug: 'standar-penyimpanan-tangki-site-bio-solar-b40-area-pertambangan',
      title: 'Standar Perawatan Tangki Timbun Site agar Kualitas Bio Solar B40 Tetap Optimal',
      excerpt:
        'Langkah preventif menjaga kebersihan tangki penyimpanan di lokasi proyek tambang dan PKS guna mencegah kontaminasi air dan endapan pada mesin alat berat.',
      content:
        'Penggunaan bahan bakar biodiesel campuran seperti Bio Solar B40 dan B50 menuntut tata kelola penyimpanan yang lebih disiplin di tangki site pelanggan, terutama di wilayah beriklim tropis lembap seperti Kalimantan.\n\nBeberapa langkah utama yang direkomendasikan tim teknis kami meliputi pemeriksaan water separator secara berkala, pembersihan sedimen dasar tangki (tank cleaning) minimal setiap enam bulan, serta menjaga kerapatan ventilasi dan segel manhole.\n\nDengan menjaga standar mutu tangki timbun sekaligus memperoleh pasokan BBM tersegel dari distributor resmi, umur pakai injektor alat berat dan genset industri dapat meningkat secara signifikan.',
      type: 'blog',
      category: 'Regulasi & Energi',
      targetRegion: 'Kalimantan Timur & Utara',
      coverImageUrl: 'https://i.ibb.co.com/MywTzWdP/file-0000000008fc8211a76da50b0cd86aee.png',
      author: 'Engineering & Quality Assurance',
      publishedAt: '2026-11-28',
      updatedAt: '2026-11-28T14:15:00.000Z',
      status: 'published',
      seoTitle: 'Perawatan Tangki Solar Industri B40 Tambang Kalimantan',
      seoDescription:
        'Tips perawatan tangki timbun BBM industri untuk menjaga performa alat berat dan genset menggunakan Bio Solar B40 di Kalimantan.',
      focusKeywords: 'tangki solar industri b40, perawatan bbm tambang balikpapan, solar b40 samarinda',
    },
    {
      id: 'post-4',
      slug: 'ekspansi-layanan-bunker-maritim-spob-kalimantan-selatan-timur',
      title: 'Optimalisasi Layanan Bunker Maritim dan Pengiriman Tongkang di Jalur Kalsel dan Kaltim',
      excerpt:
        'Dukungan jadwal bunker kapal tugboat dan tongkang pengangkut komoditas di Banjarmasin, Batulicin, hingga Balikpapan dengan pengawasan volume ketat.',
      content:
        'Aktivitas pelayaran tugboat dan tongkang di perairan selatan dan timur Kalimantan membutuhkan kecepatan layanan pengisian bahan bakar (bunkering) yang terjadwal tanpa mengorbankan akurasi volume.\n\nPT Mahakila Bumi Energi mengoordinasikan layanan bunker maritim menggunakan kapal SPOB dan tangki dermaga terkalibrasi di area Banjarmasin, Tanah Bumbu (Batulicin), Balikpapan, dan Samarinda.\n\nKoordinasi operasional 24/7 memastikan nakhoda dan tim marine superintendent memperoleh pembaruan jadwal sandar serta kelengkapan dokumen bunker secara real-time.',
      type: 'berita',
      category: 'Logistik Kalimantan',
      targetRegion: 'Kalimantan Selatan',
      coverImageUrl: '',
      author: 'Divisi Maritim & Bunker',
      publishedAt: '2026-11-20',
      updatedAt: '2026-11-20T08:00:00.000Z',
      status: 'published',
      seoTitle: 'Layanan Bunker Solar Kapal Banjarmasin, Batulicin & Balikpapan',
      seoDescription:
        'Jasa suplai bunker solar industri HSD dan B40 untuk kapal tugboat dan tongkang di Kalimantan Selatan dan Kalimantan Timur.',
      focusKeywords: 'bunker solar kapal banjarmasin, jual solar spob batulicin, agen hsd balikpapan',
    },
  ],
  seo: {
    siteName: 'PT Mahakila Bumi Energi',
    domainUrl: 'https://jualsolarindustri.com',
    ogImageUrl:
      'https://i.ibb.co.com/mCmY94Qj/file-00000000303c820797b78fbebc17a379.png',
    kalimantanKeywords: [
      'jual solar industri kalimantan',
      'agen solar hsd kalimantan',
      'distributor b40 kumai pangkalan bun',
      'harga solar industri kalimantan tengah',
      'supplier bbm industri kalimantan selatan',
      'agen solar industri balikpapan samarinda',
      'jual bio solar b40 b50 pontianak ketapang',
      'pt mahakila bumi energi',
    ],
    pages: {
      home: {
        title: 'PT Mahakila Bumi Energi | Agen & Distributor Solar Industri Kalimantan',
        description:
          'Distributor resmi BBM Industri HSD, Bio Solar B40, dan B50 di Kalimantan. Melayani pengiriman Franco & Loco untuk tambang, sawit, pembangkit, dan kapal.',
        keywords:
          'jual solar industri kalimantan, agen solar hsd kalimantan, distributor b40 kumai pangkalan bun, pt mahakila bumi energi',
      },
      harga: {
        title: 'Harga Solar Industri Kalimantan Terbaru | B40, B50 & HSD – Mahakila Bumi Energi',
        description:
          'Cek daftar harga BBM Solar Industri B40, B50, dan HSD per wilayah Kalimantan lengkap dengan kalkulator PPN 11% dan simulasi pengiriman Franco/Loco.',
        keywords:
          'harga solar industri kalimantan, harga b40 per liter kalimantan, harga hsd industri pangkalan bun, kalkulator harga solar industri',
      },
      berita: {
        title: 'Blog & Berita Industri BBM Kalimantan | PT Mahakila Bumi Energi',
        description:
          'Berita terbaru distribusi energi, regulasi Bio Solar B40/B50, serta panduan efisiensi pengadaan BBM industri di seluruh wilayah Kalimantan.',
        keywords:
          'berita solar industri kalimantan, regulasi bio solar b40 b50, tips pengadaan bbm tambang sawit kalimantan',
      },
    },
    regions: [
      {
        regionKey: 'kalteng-barat',
        title: 'Jual Solar Industri Kumai & Pangkalan Bun | PT Mahakila Bumi Energi',
        description:
          'Distributor resmi solar industri HSD, B40, dan B50 di Kumai, Pangkalan Bun, Sukamara, dan Lamandau. Pengiriman tangki darat & bunker kapal cepat.',
        keywords:
          'jual solar industri kumai, agen solar pangkalan bun, distributor b40 kotawaringin barat, bunker kapal kumai',
      },
      {
        regionKey: 'kalteng-tengah',
        title: 'Distributor Solar Industri Sampit, Seruyan & Palangka Raya | Mahakila Energi',
        description:
          'Suplai BBM industri B40, B50, dan HSD untuk perkebunan sawit, PKS, dan tambang di Sampit, Kuala Pembuang, dan Palangka Raya.',
        keywords:
          'jual solar industri sampit, agen hsd palangka raya, supplier b40 seruyan, bbm pabrik kelapa sawit kalteng',
      },
      {
        regionKey: 'kalsel',
        title: 'Agen Solar Industri Banjarmasin, Batulicin & Kalsel | Mahakila Bumi Energi',
        description:
          'Pemasok solar industri HSD dan Bio Solar B40 untuk pertambangan batubara dan bunker pelabuhan di Banjarmasin, Tapin, Tanah Bumbu, dan Kotabaru.',
        keywords:
          'jual solar industri banjarmasin, agen hsd tanah bumbu batulicin, supplier solar tambang kalimantan selatan',
      },
      {
        regionKey: 'kaltim-kaltara',
        title: 'Distributor Solar Industri Balikpapan, Samarinda & Kaltara | Mahakila Energi',
        description:
          'Layanan pengiriman solar industri via tangki darat dan kapal SPOB untuk Balikpapan, Samarinda, Kutai, Sangatta, Berau, dan Tarakan.',
        keywords:
          'jual solar industri balikpapan, agen hsd samarinda, distributor b40 kutai kartanegara, supplier solar tarakan kaltara',
      },
      {
        regionKey: 'kalbar',
        title: 'Agen Solar Industri Pontianak, Ketapang & Kalbar | PT Mahakila Bumi Energi',
        description:
          'Pengiriman solar industri B40, B50, dan HSD ke Pontianak, Ketapang, Kendawangan, Sanggau, dan Sintang untuk perkebunan & tambang bauksit.',
        keywords:
          'jual solar industri pontianak, agen hsd ketapang kalbar, distributor b40 kalimantan barat, solar industri kendawangan',
      },
    ],
    businessSchema: {
      companyName: 'PT Mahakila Bumi Energi',
      legalUrl: 'https://jualsolarindustri.com',
      telephone: '+6285245181074',
      email: 'info@jualsolarindustri.com',
      streetAddress: 'Jl. Swadaya',
      addressLocality: 'Kumai',
      addressRegion: 'Kalimantan Tengah',
      postalCode: '74181',
      areaServed:
        'Kalimantan Tengah, Kalimantan Selatan, Kalimantan Timur, Kalimantan Utara, Kalimantan Barat',
      description:
        'Distributor dan agen resmi BBM Industri (HSD, Bio Solar B40, Bio Solar B50) melayani sektor pertambangan, perkebunan, kelistrikan, dan maritim di seluruh Kalimantan.',
    },
    robotsCustomRules: 'User-agent: *\nAllow: /\nDisallow: /admin',
    updatedAt: '2026-12-08T08:00:00.000Z',
  },
};
