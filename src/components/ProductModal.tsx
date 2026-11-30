import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  BrewingGearProduct,
  CafeDrinkProduct,
  PastryProduct,
  Product,
  ProductSelection,
  RoasteryBeanProduct,
} from '../types/shop';
import { useCart } from '../context/CartContext';
import { calculateUnitPrice, getDefaultSelection } from '../utils/cart';
import { formatIDR } from '../utils/currency';
import {
  EASE_EDITORIAL,
  modalBackdropVariants,
  modalPanelVariants,
} from '../utils/motion';

export interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

interface OptionPillProps {
  label: string;
  priceDelta?: number;
  selected: boolean;
  onClick: () => void;
}

function OptionPill({ label, priceDelta, selected, onClick }: OptionPillProps) {
  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
        selected
          ? 'border-[#231915] bg-[#231915] text-[#FAF7F2]'
          : 'border-[#DDD3C5] bg-[#FAF7F2] text-[#231915] hover:border-[#6E5D52]'
      }`}
    >
      <span>{label}</span>
      {typeof priceDelta === 'number' && priceDelta > 0 && (
        <span
          className={`ml-1.5 tabular-nums ${
            selected ? 'text-[#EDE4D5]' : 'text-[#6E5D52]'
          }`}
        >
          +{formatIDR(priceDelta)}
        </span>
      )}
    </motion.button>
  );
}

interface OptionGroupProps {
  label: string;
  children: React.ReactNode;
}

function OptionGroup({ label, children }: OptionGroupProps) {
  return (
    <div role="group" aria-label={label} className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6E5D52]">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function BeanControls({
  product,
  selection,
  onChange,
}: {
  product: RoasteryBeanProduct;
  selection: ProductSelection;
  onChange: (next: Partial<ProductSelection>) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="rounded-md border border-[#DDD3C5] bg-[#F5EFE6] p-3.5">
        <p className="text-xs font-medium text-[#6E5D52]">
          {product.origin} · {product.process} Process · {product.roastLevel}{' '}
          Roast
        </p>
        {product.tastingNotes.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {product.tastingNotes.map((note) => (
              <span
                key={note}
                className="rounded bg-[#EDE4D5] px-2 py-0.5 text-xs font-medium text-[#231915]"
              >
                {note}
              </span>
            ))}
          </div>
        )}
      </div>

      <OptionGroup label="Bag Weight">
        {product.weightOptions.map((option) => (
          <OptionPill
            key={option.label}
            label={option.label}
            priceDelta={option.priceDelta}
            selected={selection.weight === option.label}
            onClick={() => onChange({ weight: option.label })}
          />
        ))}
      </OptionGroup>

      <OptionGroup label="Grind">
        {product.grindOptions.map((grind) => (
          <OptionPill
            key={grind}
            label={grind}
            selected={selection.grind === grind}
            onClick={() => onChange({ grind })}
          />
        ))}
      </OptionGroup>
    </div>
  );
}

function GearControls({
  product,
  selection,
  onChange,
}: {
  product: BrewingGearProduct;
  selection: ProductSelection;
  onChange: (next: Partial<ProductSelection>) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="rounded-md border border-[#DDD3C5] bg-[#F5EFE6] p-3.5">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6E5D52]">
          Material
        </p>
        <p className="mt-1 text-sm text-[#231915]">{product.material}</p>
      </div>

      <OptionGroup label="Variant">
        {product.variants.map((variant) => (
          <OptionPill
            key={variant.label}
            label={variant.label}
            priceDelta={variant.priceDelta}
            selected={selection.variant === variant.label}
            onClick={() => onChange({ variant: variant.label })}
          />
        ))}
      </OptionGroup>
    </div>
  );
}

function DrinkControls({
  product,
  selection,
  onChange,
}: {
  product: CafeDrinkProduct;
  selection: ProductSelection;
  onChange: (next: Partial<ProductSelection>) => void;
}) {
  const isIcedEffective =
    product.serving === 'Iced' ||
    (product.serving === 'Hot / Iced' && selection.temperature === 'Iced');
  const showIceLevels = isIcedEffective && product.iceLevels.length > 0;

  return (
    <div className="space-y-5">
      {product.tastingNotes.length > 0 && (
        <div className="rounded-md border border-[#DDD3C5] bg-[#F5EFE6] p-3.5">
          <p className="text-xs font-medium text-[#6E5D52]">
            {product.serving} · Bar Drink
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {product.tastingNotes.map((note) => (
              <span
                key={note}
                className="rounded bg-[#EDE4D5] px-2 py-0.5 text-xs font-medium text-[#231915]"
              >
                {note}
              </span>
            ))}
          </div>
        </div>
      )}

      {product.serving === 'Hot / Iced' && (
        <OptionGroup label="Temperature">
          {(['Hot', 'Iced'] as const).map((temp) => (
            <OptionPill
              key={temp}
              label={temp}
              selected={selection.temperature === temp}
              onClick={() =>
                onChange({
                  temperature: temp,
                  ice:
                    temp === 'Iced'
                      ? (selection.ice ?? product.iceLevels[0] ?? 'Normal')
                      : undefined,
                })
              }
            />
          ))}
        </OptionGroup>
      )}

      <OptionGroup label="Size">
        {product.sizeOptions.map((option) => (
          <OptionPill
            key={option.label}
            label={option.label}
            priceDelta={option.priceDelta}
            selected={selection.size === option.label}
            onClick={() => onChange({ size: option.label })}
          />
        ))}
      </OptionGroup>

      <OptionGroup label="Milk">
        {product.milkOptions.map((option) => (
          <OptionPill
            key={option.label}
            label={option.label}
            priceDelta={option.priceDelta}
            selected={selection.milk === option.label}
            onClick={() => onChange({ milk: option.label })}
          />
        ))}
      </OptionGroup>

      <OptionGroup label="Sugar Level">
        {product.sugarLevels.map((sugar) => (
          <OptionPill
            key={sugar}
            label={sugar}
            selected={selection.sugar === sugar}
            onClick={() => onChange({ sugar })}
          />
        ))}
      </OptionGroup>

      <AnimatePresence initial={false}>
        {showIceLevels && (
          <motion.div
            key="ice-level"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
            className="overflow-hidden"
          >
            <OptionGroup label="Ice Level">
              {product.iceLevels.map((ice) => (
                <OptionPill
                  key={ice}
                  label={ice}
                  selected={selection.ice === ice}
                  onClick={() => onChange({ ice })}
                />
              ))}
            </OptionGroup>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PastryControls({
  product,
  selection,
  onChange,
}: {
  product: PastryProduct;
  selection: ProductSelection;
  onChange: (next: Partial<ProductSelection>) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="rounded-md border border-[#DDD3C5] bg-[#F5EFE6] p-3.5">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6E5D52]">
          Allergens
        </p>
        <p className="mt-1 text-sm text-[#231915]">
          {product.allergens.length > 0
            ? product.allergens.join(', ')
            : 'No listed allergens'}
        </p>
      </div>

      {product.warmUpAvailable && (
        <OptionGroup label="Preparation">
          {(['Warmed at Bar', 'Room Temperature'] as const).map((prep) => (
            <OptionPill
              key={prep}
              label={prep}
              selected={selection.warmUp === prep}
              onClick={() => onChange({ warmUp: prep })}
            />
          ))}
        </OptionGroup>
      )}
    </div>
  );
}

function ProductModalContent({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { addItem } = useCart();
  const [selection, setSelection] = useState<ProductSelection>(() =>
    getDefaultSelection(product)
  );
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelection(getDefaultSelection(product));
    setQuantity(1);
  }, [product]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const updateSelection = (patch: Partial<ProductSelection>) => {
    setSelection((prev) => ({ ...prev, ...patch }));
  };

  const unitPrice = calculateUnitPrice(product, selection);
  const totalPrice = unitPrice * quantity;

  const handleAddToBag = () => {
    addItem(product, selection, quantity);
    onClose();
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      variants={modalBackdropVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231915]/60 p-4 sm:p-6"
    >
      <motion.div
        variants={modalPanelVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="relative grid max-h-[90vh] w-full max-w-3xl grid-cols-1 overflow-hidden rounded-md border border-[#DDD3C5] bg-[#FAF7F2] md:grid-cols-[5fr_7fr]"
      >
        <button
          type="button"
          aria-label="Close modal"
          onClick={onClose}
          className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-md border border-[#DDD3C5] bg-[#FAF7F2] text-[#231915] transition-colors hover:border-[#231915]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="aspect-[4/5] w-full overflow-hidden bg-[#EDE4D5] md:h-full md:aspect-auto">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex max-h-[70vh] flex-col justify-between overflow-y-auto p-6 md:max-h-[90vh]">
          <div className="space-y-6">
            <div className="pr-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6E5D52]">
                {product.subtitle}
              </p>
              <h2
                id="product-modal-title"
                className="mt-1 font-display text-3xl leading-tight text-[#231915]"
              >
                {product.name}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#6E5D52]">
                {product.description}
              </p>
            </div>

            {product.kind === 'bean' && (
              <BeanControls
                product={product}
                selection={selection}
                onChange={updateSelection}
              />
            )}

            {product.kind === 'gear' && (
              <GearControls
                product={product}
                selection={selection}
                onChange={updateSelection}
              />
            )}

            {product.kind === 'drink' && (
              <DrinkControls
                product={product}
                selection={selection}
                onChange={updateSelection}
              />
            )}

            {product.kind === 'pastry' && (
              <PastryControls
                product={product}
                selection={selection}
                onChange={updateSelection}
              />
            )}
          </div>

          <div className="mt-8 border-t border-[#DDD3C5] pt-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.08em] text-[#6E5D52]">
                  Total
                </p>
                <p
                  data-testid="modal-live-price"
                  className="text-xl font-semibold text-[#231915] tabular-nums"
                >
                  {formatIDR(totalPrice)}
                </p>
              </div>

              <div className="flex items-center rounded-md border border-[#DDD3C5] bg-[#F5EFE6]">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 items-center justify-center text-[#231915] transition-colors hover:bg-[#EDE4D5] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span
                  aria-label="Quantity"
                  className="min-w-[2.25rem] text-center text-sm font-semibold text-[#231915] tabular-nums"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-9 w-9 items-center justify-center text-[#231915] transition-colors hover:bg-[#EDE4D5]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleAddToBag}
              className="mt-4 w-full rounded-md bg-[#B85D3B] px-5 py-3 text-sm font-semibold tracking-wide text-[#FAF7F2] transition-colors hover:bg-[#9A492B]"
            >
              Add to Bag
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  return (
    <AnimatePresence>
      {product && (
        <ProductModalContent
          key={product.id}
          product={product}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}
