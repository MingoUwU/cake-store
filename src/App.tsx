import { useCallback, useState } from 'react';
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

export function App() {
  const [heroReady, setHeroReady] = useState(false);

  const handlePreloaderDone = useCallback(() => {
    setHeroReady(true);
  }, []);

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
        <MobileBottomDock />
      </SmoothScrollProvider>
    </AtelierProvider>
  );
}

export default App;
