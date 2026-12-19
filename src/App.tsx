import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { RouteProvider, useAppRoute } from './context/RouteContext';
import { OperationsProvider, useOperations } from './context/OperationsContext';
import { AtelierProvider } from './context/AtelierContext';
import { SmoothScrollProvider } from './context/SmoothScrollContext';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { CakeDetailModal } from './components/CakeDetailModal';
import { CustomCakeModal } from './components/CustomCakeModal';
import { AccountModal } from './components/AccountModal';
import { PolicyModal } from './components/PolicyModal';
import { ToastNotification } from './components/ToastNotification';
import { MobileBottomDock } from './components/MobileBottomDock';
import { CinematicHero } from './components/Hero/CinematicHero';
import { BrandIntroduction } from './components/Sections/BrandIntroduction';
import { SignatureCollection } from './components/Sections/SignatureCollection';
import { ArtisanBakerySection } from './components/Sections/ArtisanBakerySection';
import { Interactive3DShowcase } from './components/Sections/Interactive3DShowcase';
import { CustomizationPromo } from './components/Sections/CustomizationPromo';
import { BestSellers } from './components/Sections/BestSellers';
import { BrandStorytelling } from './components/Sections/BrandStorytelling';
import { Testimonials } from './components/Sections/Testimonials';
import { FinalCTA } from './components/Sections/FinalCTA';
import { Footer } from './components/Sections/Footer';
import { PortalLoginGate } from './components/Portal/PortalLoginGate';
import { MaintenanceScreen } from './components/Portal/MaintenanceScreen';
import { LegacySessionBanner } from './components/Portal/LegacySessionBanner';

// Lazy-loaded internal dashboards so public visitors download 0 bytes of admin/staff/shipper bundles
const AdminDashboard = lazy(() => import('./components/Portal/AdminDashboard'));
const StaffDashboard = lazy(() => import('./components/Portal/StaffDashboard'));
const ShipperDashboard = lazy(() => import('./components/Portal/ShipperDashboard'));

function PortalLoadingFallback() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#060811] text-[#E6CFA3]">
      <span className="h-10 w-10 animate-spin rounded-full border-2 border-[#C8A464]/30 border-t-[#E6CFA3]" />
      <p className="mt-4 text-[10px] tracking-[0.24em] uppercase">Đang tải không gian nội bộ...</p>
    </div>
  );
}

function StorefrontExperience() {
  const { publicReady, isBlockedByMaintenance, ensureCustomerSessionPinned } = useOperations();
  const [heroReady, setHeroReady] = useState(false);

  useEffect(() => {
    if (publicReady) {
      ensureCustomerSessionPinned();
    }
  }, [publicReady, ensureCustomerSessionPinned]);

  const handlePreloaderDone = useCallback(() => {
    setHeroReady(true);
  }, []);

  // Wait ~150ms for initial server maintenance check so blocked visitors never flash storefront/WebGL
  if (!publicReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060811] text-[#E6CFA3]">
        <span className="h-9 w-9 animate-spin rounded-full border-2 border-[#C8A464]/25 border-t-[#E6CFA3]" />
      </div>
    );
  }

  if (isBlockedByMaintenance) {
    return <MaintenanceScreen />;
  }

  return (
    <AtelierProvider>
      <SmoothScrollProvider ready={heroReady}>
        <Preloader onComplete={handlePreloaderDone} />
        <CustomCursor />
        <Navbar />

        <main>
          <CinematicHero ready={heroReady} />
          <BrandIntroduction />
          <SignatureCollection />
          <ArtisanBakerySection />
          <Interactive3DShowcase />
          <CustomizationPromo />
          <BestSellers />
          <BrandStorytelling />
          <Testimonials />
          <FinalCTA />
        </main>

        <Footer />

        <CartDrawer />
        <CakeDetailModal />
        <CustomCakeModal />
        <AccountModal />
        <PolicyModal />
        <ToastNotification />
        <LegacySessionBanner />
        <MobileBottomDock />
      </SmoothScrollProvider>
    </AtelierProvider>
  );
}

function AppRouterShell() {
  const { route } = useAppRoute();
  const { portalUser, authChecking } = useOperations();

  if (route === 'admin') {
    if (authChecking) return <PortalLoadingFallback />;
    if (portalUser?.role !== 'admin') {
      return <PortalLoginGate requiredRole="admin" />;
    }
    return (
      <Suspense fallback={<PortalLoadingFallback />}>
        <AdminDashboard />
      </Suspense>
    );
  }

  if (route === 'staff') {
    if (authChecking) return <PortalLoadingFallback />;
    if (!portalUser || (portalUser.role !== 'staff' && portalUser.role !== 'admin')) {
      return <PortalLoginGate requiredRole="staff" />;
    }
    return (
      <Suspense fallback={<PortalLoadingFallback />}>
        <StaffDashboard />
      </Suspense>
    );
  }

  if (route === 'shipper') {
    if (authChecking) return <PortalLoadingFallback />;
    if (!portalUser) {
      return <PortalLoginGate requiredRole="shipper" />;
    }
    return (
      <Suspense fallback={<PortalLoadingFallback />}>
        <ShipperDashboard />
      </Suspense>
    );
  }

  return <StorefrontExperience />;
}

export function App() {
  return (
    <RouteProvider>
      <OperationsProvider>
        <AppRouterShell />
      </OperationsProvider>
    </RouteProvider>
  );
}

export default App;
