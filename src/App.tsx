import { useCallback, useEffect, useState } from 'react';
import { AboutContactSection } from './components/AboutContactSection';
import { CatalogSection } from './components/CatalogSection';
import { Footer } from './components/Footer';
import { HeroBanner } from './components/HeroBanner';
import { type ActiveCategoryFilter, Navbar } from './components/Navbar';
import { ServicePillars } from './components/ServicePillars';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { fetchCatalogoProductos } from './services/api';
import type { CatalogoProducto } from './types/catalog';

export default function App() {
  const [productos, setProductos] = useState<CatalogoProducto[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [activeCategory, setActiveCategory] = useState<ActiveCategoryFilter>('todos');
  const [searchQuery, setSearchQuery] = useState('');

  const loadCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    setCatalogError(null);
    try {
      const data = await fetchCatalogoProductos();
      setProductos(data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'No pudimos cargar el catálogo de productos. Intenta nuevamente.';
      setCatalogError(message);
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />

      <main className="flex-1">
        <HeroBanner
          onExploreCatalog={() => scrollToSection('catalogo')}
          onContactSales={() => scrollToSection('contacto')}
        />

        <ServicePillars />

        <CatalogSection
          productos={productos}
          loading={loadingCatalog}
          error={catalogError}
          onRetry={loadCatalog}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <AboutContactSection />
      </main>

      <Footer onSelectCategory={setActiveCategory} />

      <WhatsAppFloat />
    </div>
  );
}
