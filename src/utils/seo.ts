import type { BlogPost, FuelPricingData, RegionKey, SeoConfig } from '../types.ts';
import { BRAND_LOGO_URL, REGION_DETAILS } from '../data/defaultData.ts';

function setMetaTag(attrName: 'name' | 'property', attrValue: string, content: string): void {
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setCanonicalLink(href: string): void {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = href;
}

function setStructuredData(schemaObj: Record<string, unknown>): void {
  let script = document.getElementById('dynamic-schema') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'dynamic-schema';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schemaObj, null, 2);
}

export function buildLocalBusinessSchema(seo: SeoConfig, pricing?: FuelPricingData): Record<string, unknown> {
  const b = seo.businessSchema;
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: b.companyName,
    url: b.legalUrl || seo.domainUrl,
    logo: seo.ogImageUrl || BRAND_LOGO_URL,
    image: seo.ogImageUrl || BRAND_LOGO_URL,
    telephone: b.telephone,
    email: b.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: b.streetAddress,
      addressLocality: b.addressLocality,
      addressRegion: b.addressRegion,
      postalCode: b.postalCode,
      addressCountry: 'ID',
    },
    areaServed: b.areaServed.split(',').map((s) => s.trim()).filter(Boolean),
    description: b.description,
  };

  if (pricing) {
    schema.makesOffer = pricing.products
      .filter((p) => p.isActive)
      .map((p) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Product',
          name: p.name,
          description: p.specSummary,
          sku: p.code,
        },
        priceCurrency: 'IDR',
        price: Math.round(p.basePrice * (1 + pricing.ppnRate)),
      }));
  }

  return schema;
}

export interface RouteSeoInput {
  routePath: string;
  seo: SeoConfig;
  pricing: FuelPricingData;
  activePost?: BlogPost | null;
  activeRegionKey?: RegionKey | null;
}

export function applyRouteSeo({
  routePath,
  seo,
  pricing,
  activePost,
  activeRegionKey,
}: RouteSeoInput): void {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : seo.domainUrl;
  const canonicalUrl = `${origin}${routePath === '/' ? '/' : routePath}`;

  let title = seo.pages.home.title;
  let description = seo.pages.home.description;
  let keywords = seo.pages.home.keywords || seo.kalimantanKeywords.join(', ');
  let ogType = 'website';
  let ogImage = seo.ogImageUrl || BRAND_LOGO_URL;
  let schema: Record<string, unknown> = buildLocalBusinessSchema(seo);

  if (routePath === '/harga') {
    title = seo.pages.harga.title;
    description = seo.pages.harga.description;
    keywords = seo.pages.harga.keywords || seo.kalimantanKeywords.join(', ');
    schema = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url: canonicalUrl,
      mainEntity: buildLocalBusinessSchema(seo, pricing),
    };
  } else if (routePath === '/berita') {
    title = seo.pages.berita.title;
    description = seo.pages.berita.description;
    keywords = seo.pages.berita.keywords || seo.kalimantanKeywords.join(', ');
  } else if (activePost) {
    title = activePost.seoTitle || `${activePost.title} | ${seo.siteName}`;
    description = activePost.seoDescription || activePost.excerpt;
    keywords = activePost.focusKeywords || seo.kalimantanKeywords.join(', ');
    ogType = 'article';
    if (activePost.coverImageUrl) {
      ogImage = activePost.coverImageUrl;
    }
    schema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: activePost.title,
      description,
      datePublished: activePost.publishedAt,
      dateModified: activePost.updatedAt,
      author: {
        '@type': 'Organization',
        name: activePost.author || seo.siteName,
      },
      publisher: {
        '@type': 'Organization',
        name: seo.siteName,
        logo: {
          '@type': 'ImageObject',
          url: seo.ogImageUrl || BRAND_LOGO_URL,
        },
      },
      mainEntityOfPage: canonicalUrl,
      keywords,
    };
  } else if (activeRegionKey) {
    const regionMeta = seo.regions.find((r) => r.regionKey === activeRegionKey);
    const regionDetail = REGION_DETAILS[activeRegionKey];
    if (regionMeta) {
      title = regionMeta.title;
      description = regionMeta.description;
      keywords = regionMeta.keywords;
    } else if (regionDetail) {
      title = `${regionDetail.title} | ${seo.siteName}`;
      description = regionDetail.desc;
    }
    schema = {
      ...buildLocalBusinessSchema(seo, pricing),
      areaServed: regionDetail ? regionDetail.coverage : seo.businessSchema.areaServed,
    };
  } else if (routePath === '/admin') {
    title = `Dashboard Admin | ${seo.siteName}`;
    description = 'Panel kendali harga BBM, artikel blog, berita terbaru, dan SEO Kalimantan.';
    setMetaTag('name', 'robots', 'noindex, nofollow');
  }

  if (routePath !== '/admin') {
    setMetaTag('name', 'robots', 'index, follow');
  }

  document.title = title;
  setMetaTag('name', 'description', description);
  setMetaTag('name', 'keywords', keywords);
  setMetaTag('property', 'og:type', ogType);
  setMetaTag('property', 'og:title', title);
  setMetaTag('property', 'og:description', description);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('property', 'og:image', ogImage);
  setMetaTag('name', 'twitter:title', title);
  setMetaTag('name', 'twitter:description', description);
  setCanonicalLink(canonicalUrl);
  setStructuredData(schema);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateSitemapXmlPreview(
  seo: SeoConfig,
  pricing: FuelPricingData,
  posts: BlogPost[],
): string {
  const baseUrl = (seo.domainUrl || 'https://jualsolarindustri.com').replace(/\/+$/, '');
  const today = new Date().toISOString().slice(0, 10);

  const entries: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [
    { loc: `${baseUrl}/`, lastmod: seo.updatedAt.slice(0, 10) || today, changefreq: 'weekly', priority: '1.0' },
    { loc: `${baseUrl}/harga`, lastmod: pricing.updatedAt.slice(0, 10) || today, changefreq: 'daily', priority: '0.95' },
    { loc: `${baseUrl}/berita`, lastmod: today, changefreq: 'daily', priority: '0.9' },
  ];

  (Object.keys(REGION_DETAILS) as RegionKey[]).forEach((regionKey) => {
    entries.push({
      loc: `${baseUrl}/wilayah/${regionKey}`,
      lastmod: seo.updatedAt.slice(0, 10) || today,
      changefreq: 'weekly',
      priority: '0.85',
    });
  });

  posts
    .filter((p) => p.status === 'published')
    .forEach((post) => {
      entries.push({
        loc: `${baseUrl}/berita/${encodeURIComponent(post.slug)}`,
        lastmod: post.updatedAt.slice(0, 10) || post.publishedAt || today,
        changefreq: 'monthly',
        priority: '0.8',
      });
    });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
    )
    .join('\n')}\n</urlset>`;
}
