import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { CATALOG } from '../data/catalog';
import type { Product } from '../types/shop';
import { formatIDR } from '../utils/currency';
import { EASE_EDITORIAL, fadeUpItem, staggerContainer } from '../utils/motion';

export interface HeroSectionProps {
  featuredProducts?: Product[];
  onQuickView?: (product: Product) => void;
}

function getSpotlightBadge(product: Product): string {
  switch (product.kind) {
    case 'bean':
      return `${product.origin} · ${product.roastLevel}`;
    case 'drink':
      return `Cafe Bar · ${product.serving}`;
    case 'pastry':
      return 'Daily Bake';
    case 'gear':
      return `Gear · ${product.material}`;
  }
}

function scrollToSection(sectionId: string) {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
}

/**
 * Asymmetric editorial hero showcasing Sora's Kemang roastery philosophy and featured spotlights.
 */
export function HeroSection({
  featuredProducts,
  onQuickView,
}: HeroSectionProps) {
  const spotlights = (
    featuredProducts && featuredProducts.length > 0
      ? featuredProducts
      : CATALOG.filter((item) => item.featured)
  ).slice(0, 3);

  const primarySpotlight = spotlights[0];
  const secondarySpotlights = spotlights.slice(1, 3);

  const handleCardSelect = (product: Product) => {
    if (onQuickView) {
      onQuickView(product);
      return;
    }
    scrollToSection('catalog');
  };

  return (
    <section className="border-b border-[#DDD3C5] bg-[#F5EFE6]">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-20">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer(0.08)}
          className="lg:col-span-6"
        >
          <motion.p
            variants={fadeUpItem}
            className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]"
          >
            KEMANG · ROASTERY &amp; DAILY BAR
          </motion.p>

          <motion.h1
            variants={fadeUpItem}
            className="mt-4 font-display text-4xl leading-[1.06] tracking-tight text-[#231915] sm:text-5xl lg:text-[3.5rem]"
          >
            Small-batch single origins &amp; deliberate daily pours.
          </motion.h1>

          <motion.p
            variants={fadeUpItem}
            className="mt-5 max-w-xl text-base leading-relaxed text-[#6E5D52] sm:text-[17px]"
          >
            Roasted weekly in South Jakarta to highlight terroir and sweetness,
            paired with hand-pulled espresso, signature bar drinks, and warm
            morning pastries ready for counter pickup or Jabodetabek dispatch.
          </motion.p>

          <motion.div
            variants={fadeUpItem}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <a
              href="#catalog"
              onClick={(event) => {
                event.preventDefault();
                scrollToSection('catalog');
              }}
              className="inline-flex items-center justify-center rounded-md bg-[#B85D3B] px-5 py-3 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#9A492B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EFE6]"
            >
              Explore Roasts &amp; Menu
            </a>
            <a
              href="#story"
              onClick={(event) => {
                event.preventDefault();
                scrollToSection('story');
              }}
              className="inline-flex items-center justify-center rounded-md border border-[#DDD3C5] bg-[#FAF7F2] px-5 py-3 text-sm font-medium text-[#231915] transition-colors hover:border-[#231915]/30 hover:bg-[#EDE4D5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EFE6]"
            >
              Pickup &amp; Delivery Info
            </a>
          </motion.div>

          <motion.dl
            variants={fadeUpItem}
            className="mt-10 grid grid-cols-3 gap-4 border-t border-[#DDD3C5] pt-6 text-xs"
          >
            <div>
              <dt className="uppercase tracking-[0.14em] text-[#6E5D52]">
                Roast Schedule
              </dt>
              <dd className="mt-1 font-medium text-[#231915]">
                Every Tuesday &amp; Friday
              </dd>
            </div>
            <div>
              <dt className="uppercase tracking-[0.14em] text-[#6E5D52]">
                Bar Pickup
              </dt>
              <dd className="mt-1 font-medium text-[#231915]">
                Ready in 15 mins
              </dd>
            </div>
            <div>
              <dt className="uppercase tracking-[0.14em] text-[#6E5D52]">
                Courier
              </dt>
              <dd className="mt-1 font-medium text-[#231915]">
                Free &ge; Rp 300.000
              </dd>
            </div>
          </motion.dl>
        </motion.div>

        {primarySpotlight && (
          <div className="lg:col-span-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <motion.button
                type="button"
                onClick={() => handleCardSelect(primarySpotlight)}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.44,
                  delay: 0.12,
                  ease: EASE_EDITORIAL,
                }}
                whileHover={{
                  y: -3,
                  transition: { duration: 0.22, ease: EASE_EDITORIAL },
                }}
                whileTap={{
                  scale: 0.99,
                  transition: { duration: 0.12, ease: EASE_EDITORIAL },
                }}
                className={`group flex flex-col overflow-hidden rounded-md border border-[#DDD3C5] bg-[#FAF7F2] text-left transition-colors hover:border-[#B85D3B]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D3B] ${
                  secondarySpotlights.length > 0
                    ? 'sm:col-span-7'
                    : 'sm:col-span-12'
                }`}
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-[#DDD3C5] bg-[#EDE4D5]">
                  <img
                    src={primarySpotlight.image}
                    alt={primarySpotlight.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-3 top-3 rounded-md border border-[#DDD3C5] bg-[#FAF7F2]/95 px-2.5 py-1 text-[11px] font-medium tracking-wide text-[#231915]">
                    {getSpotlightBadge(primarySpotlight)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display text-xl leading-snug text-[#231915]">
                        {primarySpotlight.name}
                      </h2>
                      <ArrowUpRight
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#6E5D52] transition-colors group-hover:text-[#B85D3B]"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6E5D52]">
                      {primarySpotlight.subtitle}
                    </p>
                  </div>

                  <p className="mt-3 text-sm font-semibold text-[#231915] tabular-nums">
                    {formatIDR(primarySpotlight.basePrice)}
                  </p>
                </div>
              </motion.button>

              {secondarySpotlights.length > 0 && (
                <div className="grid grid-cols-2 gap-4 sm:col-span-5 sm:grid-cols-1">
                  {secondarySpotlights.map((product, index) => (
                    <motion.button
                      key={product.id}
                      type="button"
                      onClick={() => handleCardSelect(product)}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.44,
                        delay: index === 0 ? 0.2 : 0.26,
                        ease: EASE_EDITORIAL,
                      }}
                      whileHover={{
                        y: -3,
                        transition: { duration: 0.22, ease: EASE_EDITORIAL },
                      }}
                      whileTap={{
                        scale: 0.99,
                        transition: { duration: 0.12, ease: EASE_EDITORIAL },
                      }}
                      className="group flex flex-col overflow-hidden rounded-md border border-[#DDD3C5] bg-[#FAF7F2] text-left transition-colors hover:border-[#B85D3B]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D3B]"
                    >
                      <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-[#DDD3C5] bg-[#EDE4D5] sm:aspect-[5/4]">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        <span className="absolute left-2.5 top-2.5 rounded-md border border-[#DDD3C5] bg-[#FAF7F2]/95 px-2 py-0.5 text-[10px] font-medium tracking-wide text-[#231915]">
                          {getSpotlightBadge(product)}
                        </span>
                      </div>

                      <div className="p-3">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-lg leading-tight text-[#231915]">
                            {product.name}
                          </h3>
                          <ArrowUpRight
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6E5D52] transition-colors group-hover:text-[#B85D3B]"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-1.5 text-xs font-semibold text-[#231915] tabular-nums">
                          {formatIDR(product.basePrice)}
                        </p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default HeroSection;
