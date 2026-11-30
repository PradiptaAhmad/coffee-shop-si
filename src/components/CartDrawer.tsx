import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Coffee, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCart } from '../context/CartContext';
import { FREE_SHIPPING_THRESHOLD_IDR, hasFreshItems } from '../utils/cart';
import { formatIDR } from '../utils/currency';
import {
  EASE_EDITORIAL,
  drawerPanelVariants,
  modalBackdropVariants,
} from '../utils/motion';

export function CartDrawer() {
  const {
    items,
    totalCount,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  const containsFreshItems = hasFreshItems(items);
  const amountRemainingForFreeDelivery = Math.max(0, FREE_SHIPPING_THRESHOLD_IDR - subtotal);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div
          key="cart-drawer-dialog"
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
        >
          <motion.div
            variants={modalBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 bg-[#231915]/45"
            onClick={closeDrawer}
            aria-hidden="true"
          />

          <motion.aside
            variants={drawerPanelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#DDD3C5] bg-[#FAF7F2] text-[#231915]"
          >
        <header className="flex items-center justify-between border-b border-[#DDD3C5] px-6 py-5">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-display text-3xl leading-none tracking-tight text-[#231915]">
              Shopping Bag
            </h2>
            <span className="tabular-nums text-xs font-medium uppercase tracking-wider text-[#6E5D52]">
              ({totalCount} {totalCount === 1 ? 'item' : 'items'})
            </span>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DDD3C5] bg-[#F5EFE6] text-[#231915] transition-colors hover:border-[#B85D3B] hover:text-[#B85D3B]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 py-12 text-center">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-md border border-[#DDD3C5] bg-[#EDE4D5] text-[#6E5D52]">
              <ShoppingBag className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="font-display text-2xl text-[#231915]">Your bag is currently empty</h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#6E5D52]">
              Explore freshly roasted single-origin beans, daily espresso pours, or small-batch pastries.
            </p>
            <button
              type="button"
              onClick={closeDrawer}
              className="mt-6 inline-flex items-center justify-center rounded-md bg-[#B85D3B] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#9A492B]"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <>
            <div className="border-b border-[#DDD3C5] bg-[#EDE4D5]/70 px-6 py-3">
              {containsFreshItems ? (
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#231915]">
                  <Coffee className="mt-0.5 h-4 w-4 shrink-0 text-[#B85D3B]" aria-hidden="true" />
                  <p>
                    Bar drinks and pastries are crafted fresh and available for{' '}
                    <span className="font-semibold">Pickup at Bar only</span>.
                  </p>
                </div>
              ) : subtotal < FREE_SHIPPING_THRESHOLD_IDR ? (
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#231915]">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#B85D3B]" aria-hidden="true" />
                  <p>
                    Add{' '}
                    <span className="tabular-nums font-semibold">
                      {formatIDR(amountRemainingForFreeDelivery)}
                    </span>{' '}
                    more for complimentary Jabodetabek courier delivery.
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#231915]">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#B85D3B]" aria-hidden="true" />
                  <p className="font-medium">
                    Eligible for complimentary Jabodetabek courier delivery.
                  </p>
                </div>
              )}
            </div>

            <ul className="flex-1 divide-y divide-[#DDD3C5] overflow-y-auto px-6">
              <AnimatePresence initial={false}>
                {items.map((item) => {
                  const optionEntries = Object.entries(item.selectedOptions).filter(
                    ([, value]) => Boolean(value)
                  );
                  const lineTotal = item.unitPrice * item.quantity;

                  return (
                    <motion.li
                      key={item.cartKey}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 24 }}
                      transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                      className="flex gap-4 py-5"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-24 w-20 shrink-0 rounded-md border border-[#DDD3C5] bg-[#EDE4D5] object-cover"
                      />

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold leading-snug text-[#231915]">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => removeItem(item.cartKey)}
                              aria-label={`Remove ${item.name}`}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#6E5D52] transition-colors hover:bg-[#EDE4D5] hover:text-[#A63A2B]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>

                          <p className="tabular-nums mt-0.5 text-xs text-[#6E5D52]">
                            {formatIDR(item.unitPrice)} each
                          </p>

                          {optionEntries.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {optionEntries.map(([key, value]) => (
                                <span
                                  key={key}
                                  className="rounded-md border border-[#DDD3C5] bg-[#EDE4D5] px-2 py-0.5 text-[11px] text-[#6E5D52]"
                                >
                                  {key}: {value}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="inline-flex items-center rounded-md border border-[#DDD3C5] bg-[#F5EFE6]">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="inline-flex h-7 w-7 items-center justify-center text-[#231915] transition-colors hover:bg-[#EDE4D5]"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span
                              className="tabular-nums min-w-[2rem] text-center text-xs font-semibold text-[#231915]"
                              aria-label={`Quantity of ${item.name}`}
                            >
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="inline-flex h-7 w-7 items-center justify-center text-[#231915] transition-colors hover:bg-[#EDE4D5]"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <span className="tabular-nums text-sm font-semibold text-[#231915]">
                            {formatIDR(lineTotal)}
                          </span>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>

            <footer className="border-t border-[#DDD3C5] bg-[#F5EFE6] px-6 py-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#6E5D52]">Subtotal</span>
                <span className="tabular-nums text-lg font-semibold text-[#231915]">
                  {formatIDR(subtotal)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#6E5D52]">
                Shipping and pickup timing confirmed at checkout.
              </p>

              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#B85D3B] px-5 py-3 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#9A492B]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </footer>
          </>
        )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export default CartDrawer;
