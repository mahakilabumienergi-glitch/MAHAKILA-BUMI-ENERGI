export type DeliveryScheme = 'franco' | 'loco';

export type PostType = 'berita' | 'blog';

export type PostStatus = 'published' | 'draft';

export type RegionKey =
  | 'kalteng-barat'
  | 'kalteng-tengah'
  | 'kalsel'
  | 'kaltim-kaltara'
  | 'kalbar';

export interface FuelProduct {
  id: string;
  code: string;
  name: string;
  specSummary: string;
  minOrderLiters: number;
  basePrice: number;
  isActive: boolean;
}

export interface RegionPriceAdjustment {
  regionKey: RegionKey;
  regionName: string;
  shortName: string;
  province: string;
  francoAdjustment: number;
  locoAdjustment: number;
  deliveryEstimate: string;
  isActive: boolean;
}

export interface FuelPricingData {
  effectivePeriod: string;
  updatedAt: string;
  ppnRate: number;
  note: string;
  products: FuelProduct[];
  regions: RegionPriceAdjustment[];
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  type: PostType;
  category: string;
  targetRegion: string;
  coverImageUrl: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  status: PostStatus;
  seoTitle: string;
  seoDescription: string;
  focusKeywords: string;
}

export interface PageSeoMeta {
  title: string;
  description: string;
  keywords: string;
}

export interface RegionSeoMeta {
  regionKey: RegionKey;
  title: string;
  description: string;
  keywords: string;
}

export interface BusinessSchemaConfig {
  companyName: string;
  legalUrl: string;
  telephone: string;
  email: string;
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  areaServed: string;
  description: string;
}

export interface SeoConfig {
  siteName: string;
  domainUrl: string;
  ogImageUrl: string;
  kalimantanKeywords: string[];
  pages: {
    home: PageSeoMeta;
    harga: PageSeoMeta;
    berita: PageSeoMeta;
  };
  regions: RegionSeoMeta[];
  businessSchema: BusinessSchemaConfig;
  robotsCustomRules: string;
  updatedAt: string;
}

export interface RegionDetailInfo {
  key: RegionKey;
  badge: string;
  title: string;
  h1: string;
  desc: string;
  modes: string;
  sectors: string;
  coverage: string;
  logistics: string;
}

export interface PublicAppData {
  pricing: FuelPricingData;
  posts: BlogPost[];
  seo: SeoConfig;
}

export interface AdminStatusResponse {
  requiresSetup: boolean;
  envPinConfigured: boolean;
  authenticated: boolean;
}
