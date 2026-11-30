import type { MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { SPRING_PILL } from '../utils/motion';

/**
 * Sticky editorial header with brand colophon, section links, and shopping bag trigger.
 */
export function Navbar() {
  const { totalCount, openDrawer } = useCart();
  const location = useLocation();

  const handleSectionLink =
    (sectionId: string) => (event: MouseEvent<HTMLAnchorElement>) => {
      if (location.pathname === '/') {
        const target = document.getElementById(sectionId);
        if (target) {
          event.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

  const bagAriaLabel = `Open shopping bag, ${totalCount} ${totalCount === 1 ? 'item' : 'items'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#DDD3C5] bg-[#F5EFE6]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex items-baseline gap-2.5 text-[#231915] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EFE6] rounded-md"
        >
          <span className="font-display text-2xl leading-none tracking-tight text-[#231915]">
            Sora
          </span>
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E5D52] transition-colors group-hover:text-[#231915]">
            Roastery &amp; Bar
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 text-sm font-medium text-[#6E5D52] md:flex"
        >
          <Link
            to="/#catalog"
            onClick={handleSectionLink('catalog')}
            className="relative rounded-md px-1 py-0.5 transition-colors hover:text-[#231915] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D3B]"
          >
            Menu &amp; Beans
            {location.pathname !== '/checkout' && (
              <motion.span
                layoutId="navbar-active-underline"
                transition={SPRING_PILL}
                className="absolute inset-x-1 -bottom-1 h-[1.5px] bg-[#B85D3B]"
                aria-hidden="true"
              />
            )}
          </Link>
          <Link
            to="/#story"
            onClick={handleSectionLink('story')}
            className="transition-colors hover:text-[#231915] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D3B] rounded-md px-1 py-0.5"
          >
            Our Philosophy
          </Link>
          <Link
            to="/checkout"
            className={`relative rounded-md px-1 py-0.5 transition-colors hover:text-[#231915] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D3B] ${
              location.pathname === '/checkout' ? 'text-[#231915]' : ''
            }`}
          >
            Checkout
            {location.pathname === '/checkout' && (
              <motion.span
                layoutId="navbar-active-underline"
                transition={SPRING_PILL}
                className="absolute inset-x-1 -bottom-1 h-[1.5px] bg-[#B85D3B]"
                aria-hidden="true"
              />
            )}
          </Link>
        </nav>

        <motion.button
          type="button"
          onClick={openDrawer}
          aria-label={bagAriaLabel}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center gap-2.5 rounded-md border border-[#DDD3C5] bg-[#FAF7F2] px-3.5 py-2 text-sm font-medium text-[#231915] transition-colors hover:border-[#231915]/30 hover:bg-[#EDE4D5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EFE6]"
        >
          <ShoppingBag className="h-4 w-4 text-[#231915]" aria-hidden="true" />
          <span>Bag</span>
          <motion.span
            key={totalCount}
            initial={{ scale: 0.75, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 24 }}
            className="inline-flex min-w-[1.35rem] items-center justify-center rounded-md bg-[#B85D3B] px-1.5 py-0.5 text-xs font-semibold text-[#FAF7F2] tabular-nums"
          >
            {totalCount}
          </motion.span>
        </motion.button>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-center gap-6 border-t border-[#DDD3C5]/80 px-4 py-2 text-xs font-medium text-[#6E5D52] md:hidden"
      >
        <Link
          to="/#catalog"
          onClick={handleSectionLink('catalog')}
          className="transition-colors hover:text-[#231915]"
        >
          Menu &amp; Beans
        </Link>
        <Link
          to="/#story"
          onClick={handleSectionLink('story')}
          className="transition-colors hover:text-[#231915]"
        >
          Our Philosophy
        </Link>
        <Link
          to="/checkout"
          className={`transition-colors hover:text-[#231915] ${
            location.pathname === '/checkout' ? 'text-[#231915]' : ''
          }`}
        >
          Checkout
        </Link>
      </nav>
    </header>
  );
}

export default Navbar;
