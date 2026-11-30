import { useState } from 'react';
import { CATALOG } from '../data/catalog';
import { HeroSection } from '../components/HeroSection';
import { CatalogSection } from '../components/CatalogSection';
import { StoryBand } from '../components/StoryBand';
import { ProductModal } from '../components/ProductModal';
import type { Product } from '../types/shop';

export function HomePage() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const featuredProducts = CATALOG.filter((product) => product.featured);

  return (
    <>
      <HeroSection
        featuredProducts={featuredProducts}
        onQuickView={setSelectedProduct}
      />
      <CatalogSection
        products={CATALOG}
        onSelectProduct={setSelectedProduct}
      />
      <StoryBand />
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </>
  );
}

export default HomePage;
