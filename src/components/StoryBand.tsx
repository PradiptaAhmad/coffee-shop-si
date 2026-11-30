import { motion } from 'motion/react';
import { Clock, MapPin, Truck } from 'lucide-react';
import {
  EASE_EDITORIAL,
  VIEWPORT_ONCE,
  fadeUpItem,
  staggerContainer,
} from '../utils/motion';

/**
 * Deep espresso editorial band detailing Sora's roast philosophy and hybrid pickup/delivery rules.
 */
export function StoryBand() {
  return (
    <section
      id="story"
      className="bg-[#231915] text-[#F5EFE6]"
      aria-labelledby="story-heading"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          variants={staggerContainer(0.08)}
          className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12"
        >
          <motion.div variants={fadeUpItem} className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D3B]">
              ROAST PHILOSOPHY &amp; DAILY BAR
            </p>
            <h2
              id="story-heading"
              className="mt-3 font-display text-3xl leading-[1.12] tracking-tight text-[#F5EFE6] sm:text-4xl"
            >
              Roasted for clarity, brewed for the morning table.
            </h2>
          </motion.div>

          <motion.div
            variants={fadeUpItem}
            className="grid grid-cols-1 gap-6 text-sm leading-relaxed text-[#DDD3C5] sm:grid-cols-2 lg:col-span-7"
          >
            <p>
              Every lot at Sora is profiled in small batches on our Loring and
              Probat roasters, leaning light-to-medium so clean acidity,
              natural sweetness, and regional character stay intact. We publish
              harvest origins, varietals, and roast dates on every bag.
            </p>
            <p>
              Alongside whole beans and ceramic brewing gear, our Kemang bar
              pulls seasonal single-origin espresso, slow-steeped cold brews,
              and hand-laminated pastries baked before doors open at seven.
            </p>
          </motion.div>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          variants={staggerContainer(0.09)}
          className="mt-12 grid grid-cols-1 gap-4 border-t border-[#3A2B24] pt-10 md:grid-cols-3"
        >
          <motion.div
            variants={fadeUpItem}
            whileHover={{ y: -2, transition: { duration: 0.2, ease: EASE_EDITORIAL } }}
            className="rounded-md border border-[#3A2B24] bg-[#2B1F1A] p-5 transition-colors hover:border-[#B85D3B]/50"
          >
            <div className="flex items-center gap-2.5 text-[#F5EFE6]">
              <Clock className="h-4 w-4 shrink-0 text-[#B85D3B]" aria-hidden="true" />
              <h3 className="text-sm font-semibold tracking-wide">
                Bar Pickup in 15 mins
              </h3>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#DDD3C5]">
              Order roastery beans, freshly pulled bar drinks, warm pastries,
              and brewing gear together for express counter pickup.
            </p>
          </motion.div>

          <motion.div
            variants={fadeUpItem}
            whileHover={{ y: -2, transition: { duration: 0.2, ease: EASE_EDITORIAL } }}
            className="rounded-md border border-[#3A2B24] bg-[#2B1F1A] p-5 transition-colors hover:border-[#B85D3B]/50"
          >
            <div className="flex items-center gap-2.5 text-[#F5EFE6]">
              <Truck className="h-4 w-4 shrink-0 text-[#B85D3B]" aria-hidden="true" />
              <h3 className="text-sm font-semibold tracking-wide">
                Courier Dispatch
              </h3>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#DDD3C5]">
              Shelf-stable beans and brewing gear ship across Jabodetabek for
              Rp 15.000 flat, free on orders over Rp 300.000.
            </p>
          </motion.div>

          <motion.div
            variants={fadeUpItem}
            whileHover={{ y: -2, transition: { duration: 0.2, ease: EASE_EDITORIAL } }}
            className="rounded-md border border-[#3A2B24] bg-[#2B1F1A] p-5 transition-colors hover:border-[#B85D3B]/50"
          >
            <div className="flex items-center gap-2.5 text-[#F5EFE6]">
              <MapPin className="h-4 w-4 shrink-0 text-[#B85D3B]" aria-hidden="true" />
              <h3 className="text-sm font-semibold tracking-wide">
                Kemang Roastery &amp; Bar
              </h3>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#DDD3C5]">
              Jl. Kemang Selatan VIII No. 14, Jakarta &middot; Daily 07:00
              &ndash; 21:00
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default StoryBand;
