# Design Specification: Sora Roastery & Bar (Hybrid Coffee Shop E-Commerce)

**Date:** 2026-11-30  
**Stack:** React, TypeScript, Vite, Tailwind CSS, React Router, Vitest + React Testing Library  
**Language & Currency:** Specialty Coffee English UI copy with Indonesian Rupiah (`Rp`) formatting  

---

## 1. Overview & Goals

**Sora Roastery & Bar** is a frontend interactive e-commerce storefront for a hybrid coffee shop that sells both **roastery products** (single-origin beans, brewing gear) and **daily cafe bar items** (espresso/signature drinks, pastries).

The primary aesthetic goal is an **editorial, tactile, and authentic brand experience** that avoids generic "AI-generated" tropes (no neon gradients, glowing blobs, dark-mode SaaS cards, pure `#000`/`#FFF` sterility, or heavy glassmorphism).

---

## 2. Visual Design System

### 2.1 Color Palette (Warm Linen & Roasted Espresso)
| Token | Hex | Usage |
|-------|-----|-------|
| `--bg-canvas` | `#F5EFE6` | Primary page background (Warm Linen) |
| `--bg-surface` | `#FAF7F2` | Cards, modals, drawer surfaces (Unbleached Paper) |
| `--bg-band` | `#EDE4D5` | Secondary editorial bands & subtle chips (Oat Sand) |
| `--bg-espresso` | `#231915` | Story/Philosophy contrast band & footer (Deep Espresso) |
| `--border-hairline` | `#DDD3C5` | 1px structural borders (replaces drop shadows) |
| `--text-primary` | `#231915` | Primary headings & body text |
| `--text-muted` | `#6E5D52` | Tasting notes, metadata, subtitles |
| `--accent-primary` | `#B85D3B` | Primary CTAs, active tabs, badges (Terracotta/Caramel) |
| `--accent-hover` | `#9A492B` | Hover state for primary CTA |
| `--status-error` | `#A63A2B` | Form validation & conflict alerts |

### 2.2 Typography & Surface Rules
- **Display Font:** `Instrument Serif` (fallback `Georgia, serif`) for hero headlines, section titles, and editorial callouts.
- **UI & Body Font:** `Plus Jakarta Sans` (fallback `system-ui, sans-serif`) with `tabular-nums` for prices, quantities, and order totals.
- **Tactile Paper Grain:** Subtle CSS SVG noise overlay at `opacity: 0.025` (`pointer-events: none`) on the canvas so surfaces feel like unbleached packaging paper.
- **Card Discipline:** Restrained corner radius (`rounded-md` / `6px` max for cards, inputs, and buttons), `1px solid #DDD3C5` borders, `4:5` portrait aspect ratio for product photography stored locally in `public/images/`.

---

## 3. Architecture & Module Boundaries

```text
src/
├── types/
│   └── shop.ts              # Discriminated union product types, options, cart & order types
├── data/
│   └── catalog.ts           # Curated catalog (14 products: 4 beans, 4 drinks, 3 gear, 3 pastries)
├── utils/
│   ├── currency.ts          # formatIDR() helper
│   └── cart.ts              # Pure unit-price, cart-key deduplication, shipping & pickup rules
├── context/
│   └── CartContext.tsx      # Cart state, localStorage persistence ('sora_cart_v1'), drawer toggle
├── components/
│   ├── Navbar.tsx           # Sticky warm-linen header, section links, cart badge trigger
│   ├── HeroSection.tsx      # Asymmetric editorial hero + featured roasts/drinks preview
│   ├── StoryBand.tsx        # Deep espresso (#231915) roast philosophy & cafe info strip
│   ├── CatalogSection.tsx   # Category tabs, roast-level filter, live keyword search, product grid
│   ├── ProductCard.tsx      # 4:5 image, metadata badge, tasting notes, IDR price, quick-view trigger
│   ├── ProductModal.tsx     # Dynamic customizer per product.kind + live price calculation
│   ├── CartDrawer.tsx       # Slide-over shopping bag, qty +/- controls, subtotal & delivery hint
│   └── Footer.tsx           # Store hours, location, brand colophon
├── pages/
│   ├── HomePage.tsx         # Storefront composition (Hero + Catalog + StoryBand)
│   └── CheckoutPage.tsx     # Pickup vs Delivery flow, validation, order confirmation receipt
├── App.tsx                  # BrowserRouter + CartProvider + shared Navbar/CartDrawer/Footer
└── main.tsx                 # Entry point + global Tailwind & font styles
```

---

## 4. Data Model (`src/types/shop.ts`)

Products use a discriminated union on `kind`:

1. **`bean`** (`RoasteryBeanProduct`):
   - `origin`: string (e.g., `"Aceh Gayo"`, `"Ethiopia Yirgacheffe"`)
   - `process`: `"Washed" | "Natural" | "Honey" | "Anaerobic"`
   - `roastLevel`: `"Light" | "Medium" | "Dark"`
   - `tastingNotes`: string[]
   - `weightOptions`: `{ label: "200g" | "500g" | "1kg"; priceDelta: number }[]`
   - `grindOptions`: `("Whole Bean" | "Pour Over" | "Espresso" | "French Press")[]`

2. **`gear`** (`BrewingGearProduct`):
   - `material`: string
   - `variants`: `{ label: string; priceDelta: number }[]`

3. **`drink`** (`CafeDrinkProduct`):
   - `serving`: `"Hot" | "Iced" | "Hot / Iced"` (if `"Hot / Iced"`, modal lets user pick temperature; `iceLevels` renders only for iced servings)
   - `tastingNotes`: string[]
   - `sizeOptions`: `{ label: "Regular" | "Large"; priceDelta: number }[]`
   - `milkOptions`: `{ label: "Fresh Milk" | "Oat Milk" | "No Milk"; priceDelta: number }[]`
   - `sugarLevels`: `("Normal" | "Less Sugar" | "No Sugar")[]`
   - `iceLevels`: `("Normal" | "Less Ice" | "No Ice")[]`

4. **`pastry`** (`PastryProduct`):
   - `allergens`: string[]
   - `warmUpAvailable`: boolean

### Cart Item Identity & Pricing (`src/utils/cart.ts`)
- Each cart item stores `cartKey`, `productId`, `kind`, `name`, `image`, `unitPrice`, `quantity`, and `selectedOptions` (display key-value pairs).
- `buildCartKey(productId, selectedOptions)` creates a deterministic sorted string so identical customizations increment `quantity`, while different customizations become distinct line items.
- `calculateUnitPrice(product, selection)` sums `product.basePrice` and any option `priceDelta` values cleanly.

---

## 5. User Flow, Business Rules & Edge Cases

### 5.1 Browsing & Customization Flow
1. **Storefront (`/`):** User browses `HeroSection` and scrolls to `CatalogSection`.
2. **Filtering:** Category tabs (`All`, `Roastery Beans`, `Cafe Drinks`, `Brewing Gear`, `Pastry`), conditional `Roast Level` pills (`All Roasts`, `Light`, `Medium`, `Dark` shown when `All` or `Roastery Beans` is active), and live keyword search matching name, origin, or tasting notes.
3. **Product Modal:** Clicking any card opens `ProductModal` with controls matching `product.kind` and live price calculation. Clicking **Add to Bag** adds/merges the item and opens `CartDrawer`.

### 5.2 Hybrid Checkout Rules
- **Pickup at Bar:** Valid for **all** product kinds (`bean`, `gear`, `drink`, `pastry`). Shipping fee is `Rp 0`. Customer selects a pickup window (`In 15 mins`, `In 30 mins`, `In 1 hour`).
- **Courier Delivery:** Valid **only** for shelf-stable items (`bean`, `gear`). Flat delivery fee is `Rp 15.000`, waived (`Rp 0`) when merchandise subtotal `>= Rp 300.000`.
- **Fresh-Item Conflict Guard:** If the cart contains any `drink` or `pastry` and the user selects **Courier Delivery**, checkout blocks submission with a clear inline banner explaining that bar drinks and pastries are pickup-only, offering a one-click **"Switch to Pickup at Bar"** button.

### 5.3 Error Handling & Resilience
- **Corrupted `localStorage`:** `loadCart()` wraps `JSON.parse` in `try/catch` and validates array item shape, falling back to `[]`.
- **Empty Catalog Results:** Displays an editorial empty state with a **Reset Filters** action.
- **Empty Checkout Guard:** Navigating to `/checkout` with an empty bag renders a friendly empty-bag view linking back to `/`.
- **Form Validation:** Inline error messages for missing customer name, invalid phone number, or empty street address (when delivery is selected).

---

## 6. Verification & Testing Plan

- **Unit Tests (Vitest):**
  - `currency.ts`: IDR formatting (`Rp 145.000`).
  - `cart.ts`: Unit price calculation across bean weights and drink milk/size add-ons; deterministic `cartKey` deduplication; delivery eligibility (`hasFreshItems`); free-shipping threshold (`>= Rp 300.000`).
- **Component & Flow Tests (React Testing Library):**
  - Catalog filtering by category tab, roast level, and search query (including empty state reset).
  - Opening `ProductModal`, changing options, verifying updated price, and adding to cart.
  - Adjusting quantities and removing items in `CartDrawer`.
  - `CheckoutPage` fresh-item delivery conflict guard, form validation, and successful order confirmation receipt.
- **Build & Browser Verification:**
  - `npx tsc --noEmit` and `npm run build` pass cleanly.
  - Visual inspection in headless/live browser on desktop (`1280px`) and mobile (`390px`) viewports.
