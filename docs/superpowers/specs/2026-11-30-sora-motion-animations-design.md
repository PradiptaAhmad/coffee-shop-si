# Design Specification: Editorial & Tactile Motion System for Sora Roastery & Bar

**Date:** 2026-11-30  
**Parent Spec:** `docs/superpowers/specs/2026-11-30-coffee-shop-ecommerce-design.md`  
**Library:** `motion` (`motion/react`)  
**Aesthetic Direction:** Editorial & Tactile — deliberate, paper-like deceleration without exaggerated bounce or neon/SaaS gimmicks.

---

## 1. Goals & Motion Language

Enhance **Sora Roastery & Bar** with cohesive `motion/react` animations that reinforce the brand's tactile specialty-coffee editorial feel:

- **Primary Easing (`EASE_EDITORIAL`):** `[0.22, 1, 0.36, 1]` (quick, responsive start with a calm, unhurried landing).
- **Duration Scale:**
  - Micro-interactions (hover, tap, badge pop, pill indicator): `0.18s – 0.28s`
  - Entrance reveals & route transitions: `0.28s – 0.48s`
  - Overlays (`ProductModal`, `CartDrawer`): crisp spring (`stiffness: 340, damping: 34, mass: 0.9`) for physical drawer/sheet weight without overshoot bounce.
- **Global Accessibility:** Wrap the application in `<MotionConfig reducedMotion="user">` so OS-level *Reduce Motion* preferences automatically disable transform motion while preserving opacity/state clarity.
- **Brand Discipline:** No glowing effects, no continuous looping floats, and no layout shifts that hurt readability (`tabular-nums` and `1px solid #DDD3C5` hairlines stay crisp).

---

## 2. Architecture & Shared Motion Module

### `src/utils/motion.ts`
Centralizes reusable animation constants and variants so timing stays uniform across all components:

- `EASE_EDITORIAL`: `readonly [number, number, number, number] = [0.22, 1, 0.36, 1]`
- `SPRING_OVERLAY`: `{ type: 'spring', stiffness: 340, damping: 34, mass: 0.9 }`
- `SPRING_PILL`: `{ type: 'spring', stiffness: 420, damping: 36 }`
- `VIEWPORT_ONCE`: `{ once: true, amount: 0.2 }`
- Variant presets:
  - `fadeUpItem`: `{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0, transition: { duration: 0.42, ease: EASE_EDITORIAL } } }`
  - `staggerContainer(staggerDelay = 0.07)`: parent container orchestrating sequential `fadeUpItem` children.
  - `pageTransitionVariants`: `{ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -6 } }` with `duration: 0.24`, `ease: EASE_EDITORIAL`.
  - `modalBackdropVariants` & `modalPanelVariants`: subtle opacity fade (`0 -> 1`) paired with gentle scale/elevation (`opacity: 0, scale: 0.97, y: 12 -> opacity: 1, scale: 1, y: 0`).
  - `drawerPanelVariants`: slide-over (`x: '100%' -> 0 -> '100%'`) using `SPRING_OVERLAY`.

---

## 3. Component-by-Component Animation Design

### 3.1 App Shell & Page Transitions (`src/App.tsx`)
- Wrap `CartProvider` contents with `<MotionConfig reducedMotion="user">`.
- Extract an inner `AnimatedRoutes` component using `useLocation()` and `<AnimatePresence mode="wait" initial={false}>`:
  - Key `<Routes location={location} key={location.pathname}>` inside a `motion.div` using `pageTransitionVariants` so navigating between `/` and `/checkout` crossfades and settles smoothly.
  - Note: Keep `Navbar`, `Footer`, and `CartDrawer` outside the route transition wrapper so the header remains stable and the drawer stays persistent across navigation.

### 3.2 Sticky Navbar & Bag Badge (`src/components/Navbar.tsx`)
- **Active Nav Indicator:** On desktop navigation, render a subtle `motion.span` underline (`layoutId="navbar-active-underline"`, `transition={SPRING_PILL}`) on `Menu & Beans` when on `/` and glide it smoothly to `Checkout` when on `/checkout`.
- **Bag Trigger & Count Badge:** Subtle tap feedback (`whileTap={{ scale: 0.97 }}`) on the bag button. Animate the terracotta count badge (`key={totalCount}`, `initial={{ scale: 0.75, opacity: 0.6 }}`, `animate={{ scale: 1, opacity: 1 }}`, `transition={{ type: 'spring', stiffness: 500, damping: 24 }}`) whenever `totalCount` changes.

### 3.3 Hero Section (`src/components/HeroSection.tsx`)
- On initial mount, orchestrate a crisp editorial entrance (`initial="hidden"`, `animate="visible"`, `staggerContainer(0.08)`):
  - Left column: sequential `fadeUpItem` entrance for eyebrow, `Instrument Serif` H1, subtitle paragraph, CTA button row, and the 3-column roast/pickup/courier metadata strip.
  - Right column: staggered entrance for the primary `4:5` spotlight card (`delay: 0.12`) and the two secondary spotlight cards (`delay: 0.2` and `0.26`).
- Spotlight cards gain tactile press feedback (`whileHover={{ y: -3 }}`, `whileTap={{ scale: 0.99 }}`, `transition={{ duration: 0.22, ease: EASE_EDITORIAL }}`).

### 3.4 Catalog Section & Product Cards (`src/components/CatalogSection.tsx`, `src/components/ProductCard.tsx`)
- **Category Tabs:** Use a shared `motion.span` background highlight (`layoutId="catalog-active-tab"`, `transition={SPRING_PILL}`) behind the active tab text (`#B85D3B` fill) while keeping `role="tab"` and `aria-selected` semantics intact.
- **Roast Level Filter Row:** Wrap the conditional roast-level pills block in `<AnimatePresence initial={false}>` so switching between `All` / `Roastery Beans` and `Cafe Drinks` smoothly expands/collapses the row (`opacity` + `height: 'auto'`).
- **Product Grid & Empty State:**
  - Use `<AnimatePresence mode="popLayout">` on product cards with `layout="position"` (`transition={{ duration: 0.25, ease: EASE_EDITORIAL }}`) so cards reposition cleanly without distorting `4:5` image aspect ratios as category, roast level, or search query changes.
  - `ProductCard` adds subtle hover lift (`whileHover={{ y: -3 }}`) and tap compression (`whileTap={{ scale: 0.99 }}`) without shadow bloat.
  - Empty state panel animates in smoothly (`opacity: 0, y: 8 -> opacity: 1, y: 0`).

### 3.5 Product Customizer Modal (`src/components/ProductModal.tsx`)
- Always mount `<AnimatePresence>` inside `ProductModal` and conditionally render the dialog wrapper when `product !== null`:
  - Backdrop fades smoothly (`opacity: 0 -> 1 -> 0`).
  - Modal panel animates with `modalPanelVariants` (`scale: 0.97, y: 12 -> scale: 1, y: 0`).
  - Inside `DrinkControls`, the conditional **Ice Level** option group (when `Hot / Iced` switches between `Hot` and `Iced`) animates smoothly via `<AnimatePresence initial={false}>`.
  - Option pills and primary `"Add to Bag"` button get subtle `whileTap={{ scale: 0.97 }}` tactile response.

### 3.6 Shopping Bag Drawer (`src/components/CartDrawer.tsx`)
- Wrap drawer dialog in `<AnimatePresence>`:
  - Backdrop fades (`opacity: 0 -> 0.45 -> 0`).
  - Drawer `<aside>` slides from right edge (`x: '100%' -> 0 -> '100%'`) using `SPRING_OVERLAY`.
  - Line items inside `<ul>` use `<AnimatePresence initial={false}>` with `layout` so removing an item smoothly collapses its row and remaining items glide into place.

### 3.7 Story Band (`src/components/StoryBand.tsx`)
- Use `whileInView="visible"` with `initial="hidden"` and `viewport={VIEWPORT_ONCE}`:
  - Header and two-column narrative reveal softly (`fadeUpItem`).
  - Three fulfillment/location cards stagger sequentially (`staggerContainer(0.09)`), with subtle hover border accent.

### 3.8 Checkout & Order Confirmation Receipt (`src/pages/CheckoutPage.tsx`)
- **Fulfillment Toggle:** Shared-layout active border/surface indicator (`layoutId="checkout-fulfillment-pill"`, `SPRING_PILL`) between `Pickup at Bar` and `Courier Delivery`.
- **Pickup Window / Delivery Address Section:** Smooth `<AnimatePresence mode="wait">` transition when switching between pickup windows and delivery address fields.
- **Fresh-Item Conflict Guard Banner:** `<AnimatePresence>` reveal (`opacity: 0, y: -6, height: 0 -> opacity: 1, y: 0, height: 'auto'`) when `hasFreshDeliveryConflict` becomes true, ensuring `role="alert"` stands out clearly.
- **Inline Validation Errors:** Subtle fade-slide entrance on error messages (`#A63A2B`).
- **Order Confirmation Receipt:** Staggered editorial reveal (`scale: 0.98, y: 14 -> scale: 1, y: 0`) for the receipt header, checkmark icon pop, itemized summary, and total paid.

---

## 4. Testing & Verification Strategy

- **Vitest / jsdom Compatibility (`src/test/setup.ts`):**
  - Provide a lightweight `IntersectionObserver` mock in `src/test/setup.ts` so `whileInView` components (`StoryBand`) never throw in `jsdom`.
  - Set `MotionGlobalConfig.skipAnimations = true` in `src/test/setup.ts` (from `motion/react`) so `AnimatePresence` exit transitions complete synchronously during React Testing Library assertions (keeping all 29 existing tests fast and deterministic).
- **New Motion-Specific Tests:**
  - Verify `src/utils/motion.ts` exports valid easing/spring/variant configurations.
  - Verify `App.tsx` wraps routes with `MotionConfig` (`reducedMotion="user"`) and renders `/` and `/checkout` transitions cleanly without regressions.
- **Full Verification:**
  - `npx tsc --noEmit`
  - `npx vitest run`
  - `npm run build`
