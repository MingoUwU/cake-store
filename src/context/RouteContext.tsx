import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type AppRoute = 'storefront' | 'admin' | 'staff' | 'shipper';
export type AppPath = '/' | '/admin' | '/staff' | '/shipper';

function parseRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean === '/admin' || clean.startsWith('/admin/')) return 'admin';
  if (clean === '/staff' || clean.startsWith('/staff/')) return 'staff';
  if (clean === '/shipper' || clean.startsWith('/shipper/')) return 'shipper';
  return 'storefront';
}

interface RouteContextValue {
  route: AppRoute;
  navigate: (path: AppPath) => void;
}

const RouteContext = createContext<RouteContextValue | null>(null);

export function RouteProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseRoute(window.location.pathname) : 'storefront'
  );

  useEffect(() => {
    const onPop = () => {
      setRoute(parseRoute(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((path: AppPath) => {
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(parseRoute(path));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return <RouteContext.Provider value={{ route, navigate }}>{children}</RouteContext.Provider>;
}

export function useAppRoute() {
  const ctx = useContext(RouteContext);
  if (!ctx) throw new Error('useAppRoute must be used inside RouteProvider');
  return ctx;
}
