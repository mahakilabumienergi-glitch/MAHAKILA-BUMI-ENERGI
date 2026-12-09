import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { BlogPage } from './components/BlogPage.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './components/HomePage.tsx';
import { Navbar } from './components/Navbar.tsx';
import { PricingPage } from './components/PricingPage.tsx';
import { RegionPage } from './components/RegionPage.tsx';
import { DEFAULT_PUBLIC_DATA, REGION_DETAILS } from './data/defaultData.ts';
import type { PublicAppData, RegionKey } from './types.ts';
import { applyRouteSeo } from './utils/seo.ts';

function normalizePath(rawPath: string): string {
  if (!rawPath || rawPath === '/') return '/';
  const clean = rawPath.replace(/\/+$/, '');
  return clean || '/';
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname),
  );
  const [publicData, setPublicData] = useState<PublicAppData>(DEFAULT_PUBLIC_DATA);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [loadingInitial, setLoadingInitial] = useState(true);

  const fetchPublicData = useCallback(async (authToken?: string | null) => {
    try {
      const effectiveToken = authToken !== undefined ? authToken : adminToken;
      const res = await fetch('/api/public/data', {
        headers: effectiveToken
          ? { Authorization: `Bearer ${effectiveToken}` }
          : {},
      });
      if (res.ok) {
        const data = (await res.json()) as PublicAppData;
        setPublicData(data);
      }
    } catch {
      // Retain default fallback data cleanly on transient fetch error
    } finally {
      setLoadingInitial(false);
    }
  }, [adminToken]);

  useEffect(() => {
    void fetchPublicData(adminToken);
  }, [fetchPublicData, adminToken]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((targetPath: string, sectionId?: string) => {
    const normalized = normalizePath(targetPath);
    if (normalizePath(window.location.pathname) !== normalized) {
      window.history.pushState({}, '', normalized);
      setCurrentPath(normalized);
    }

    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const routeInfo = useMemo(() => {
    if (currentPath === '/harga') {
      return { view: 'harga' as const, slug: null, regionKey: null };
    }
    if (currentPath === '/admin') {
      return { view: 'admin' as const, slug: null, regionKey: null };
    }
    if (currentPath === '/berita') {
      return { view: 'berita' as const, slug: null, regionKey: null };
    }
    if (currentPath.startsWith('/berita/')) {
      const slug = decodeURIComponent(currentPath.slice('/berita/'.length));
      return { view: 'berita' as const, slug, regionKey: null };
    }
    if (currentPath.startsWith('/wilayah/')) {
      const key = currentPath.slice('/wilayah/'.length) as RegionKey;
      const validKey = key in REGION_DETAILS ? key : 'kalteng-barat';
      return { view: 'wilayah' as const, slug: null, regionKey: validKey };
    }
    return { view: 'home' as const, slug: null, regionKey: null };
  }, [currentPath]);

  const activePost = useMemo(() => {
    if (routeInfo.view !== 'berita' || !routeInfo.slug) return null;
    return (
      publicData.posts.find(
        (p) => p.slug === routeInfo.slug && p.status === 'published',
      ) ?? null
    );
  }, [publicData.posts, routeInfo]);

  // Synchronize document <title>, meta tags, OpenGraph, Canonical, and JSON-LD Schema.org
  useEffect(() => {
    applyRouteSeo({
      routePath: currentPath,
      seo: publicData.seo,
      pricing: publicData.pricing,
      activePost,
      activeRegionKey: routeInfo.regionKey,
    });
  }, [currentPath, publicData.seo, publicData.pricing, activePost, routeInfo.regionKey]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar currentPath={currentPath} onNavigate={navigate} />

      <main className="flex-1">
        {loadingInitial && currentPath !== '/admin' ? (
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
          </div>
        ) : (
          <>
            {routeInfo.view === 'home' && (
              <HomePage
                pricing={publicData.pricing}
                posts={publicData.posts}
                onNavigate={navigate}
              />
            )}

            {routeInfo.view === 'harga' && (
              <PricingPage pricing={publicData.pricing} onNavigate={navigate} />
            )}

            {routeInfo.view === 'berita' && (
              <BlogPage
                posts={publicData.posts}
                activeSlug={routeInfo.slug}
                onNavigate={navigate}
              />
            )}

            {routeInfo.view === 'wilayah' && routeInfo.regionKey && (
              <RegionPage
                regionKey={routeInfo.regionKey}
                pricing={publicData.pricing}
                onNavigate={navigate}
              />
            )}

            {routeInfo.view === 'admin' && (
              <AdminDashboard
                token={adminToken}
                onTokenChange={setAdminToken}
                publicData={publicData}
                onDataRefresh={fetchPublicData}
                onNavigate={navigate}
              />
            )}
          </>
        )}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
