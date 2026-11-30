import type { Ref } from 'react';
import { motion } from 'motion/react';
import type { Product } from '../types/shop';
import { formatIDR } from '../utils/currency';
import { EASE_EDITORIAL } from '../utils/motion';

export interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  ref?: Ref<HTMLElement>;
}

function getProductEyebrow(product: Product): string {
  switch (product.kind) {
    case 'bean':
      return `${product.origin} · ${product.roastLevel} Roast`;
    case 'drink':
      return `${product.serving} · Bar Drink`;
    case 'gear':
      return product.material;
    case 'pastry':
      return 'Daily Bake';
  }
}

export function ProductCard({ product, onSelect, ref }: ProductCardProps) {
  const eyebrow = getProductEyebrow(product);

  return (
    <motion.article
      ref={ref}
      layout="position"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.99 }}
      onClick={() => onSelect(product)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-md border border-[#DDD3C5] bg-[#FAF7F2] transition-colors duration-200 hover:border-[#B85D3B]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#EDE4D5]">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6E5D52]">
            {eyebrow}
          </p>

          <h3 className="mt-1.5 font-display text-2xl leading-snug text-[#231915]">
            {product.name}
          </h3>

          <p className="mt-1 text-sm leading-relaxed text-[#6E5D52]">
            {product.subtitle}
          </p>

          {(product.kind === 'bean' || product.kind === 'drink') &&
            product.tastingNotes.length > 0 && (
              <ul
                aria-label="Tasting notes"
                className="mt-3 flex flex-wrap gap-1.5"
              >
                {product.tastingNotes.map((note) => (
                  <li
                    key={note}
                    className="rounded bg-[#EDE4D5] px-2 py-0.5 text-xs font-medium text-[#231915]"
                  >
                    {note}
                  </li>
                ))}
              </ul>
            )}

          {product.kind === 'pastry' && (
            <p className="mt-3 text-xs text-[#6E5D52]">
              {product.allergens.length > 0
                ? `Allergens: ${product.allergens.join(', ')}`
                : 'Made fresh daily at the bar'}
            </p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#DDD3C5] pt-4">
          <span className="text-base font-semibold text-[#231915] tabular-nums">
            {formatIDR(product.basePrice)}
          </span>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={(event) => {
              event.stopPropagation();
              onSelect(product);
            }}
            className="rounded-md border border-[#DDD3C5] bg-[#F5EFE6] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#231915] transition-colors hover:border-[#B85D3B] hover:bg-[#B85D3B] hover:text-[#FAF7F2]"
          >
            Customize &amp; Add
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
