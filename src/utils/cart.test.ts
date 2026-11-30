import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CATALOG } from '../data/catalog';
import type {
  BrewingGearProduct,
  CafeDrinkProduct,
  CartItem,
  PastryProduct,
  RoasteryBeanProduct,
} from '../types/shop';
import {
  CART_STORAGE_KEY,
  DELIVERY_FEE_IDR,
  FREE_SHIPPING_THRESHOLD_IDR,
  buildCartKey,
  buildSelectedOptions,
  calculateOrderSummary,
  calculateShippingFee,
  calculateUnitPrice,
  getDefaultSelection,
  hasFreshItems,
  loadCart,
  saveCart,
} from './cart';

const acehGayo = CATALOG.find(
  (p): p is RoasteryBeanProduct => p.id === 'bean-aceh-gayo'
)!;
const oatLatte = CATALOG.find(
  (p): p is CafeDrinkProduct => p.id === 'drink-sora-oat-latte'
)!;
const yuzuTonic = CATALOG.find(
  (p): p is CafeDrinkProduct => p.id === 'drink-yuzu-espresso-tonic'
)!;
const v60Hot = CATALOG.find(
  (p): p is CafeDrinkProduct => p.id === 'drink-v60-single-origin'
)!;
const dripper = CATALOG.find(
  (p): p is BrewingGearProduct => p.id === 'gear-ceramic-v60-dripper'
)!;
const morningBun = CATALOG.find(
  (p): p is PastryProduct => p.id === 'pastry-cardamom-morning-bun'
)!;
const canele = CATALOG.find(
  (p): p is PastryProduct => p.id === 'pastry-dark-chocolate-canele'
)!;

describe('calculateUnitPrice', () => {
  it('calculates bean prices across weight tiers', () => {
    expect(
      calculateUnitPrice(acehGayo, { weight: '200g', grind: 'Whole Bean' })
    ).toBe(145000);
    expect(
      calculateUnitPrice(acehGayo, { weight: '500g', grind: 'Pour Over' })
    ).toBe(145000 + 185000);
    expect(
      calculateUnitPrice(acehGayo, { weight: '1kg', grind: 'Espresso' })
    ).toBe(145000 + 360000);
  });

  it('calculates drink prices combining size and milk add-ons', () => {
    expect(
      calculateUnitPrice(oatLatte, {
        temperature: 'Hot',
        size: 'Regular',
        milk: 'Fresh Milk',
      })
    ).toBe(44000);

    expect(
      calculateUnitPrice(oatLatte, {
        temperature: 'Iced',
        size: 'Regular',
        milk: 'Oat Milk',
      })
    ).toBe(44000 + 8000);

    expect(
      calculateUnitPrice(oatLatte, {
        temperature: 'Iced',
        size: 'Large',
        milk: 'Oat Milk',
      })
    ).toBe(44000 + 8000 + 8000);
  });

  it('calculates gear variant and pastry base prices', () => {
    expect(
      calculateUnitPrice(dripper, { variant: 'Size 02 (1–4 Cups)' })
    ).toBe(325000 + 45000);
    expect(calculateUnitPrice(morningBun, { warmUp: 'Warmed at Bar' })).toBe(
      38000
    );
  });
});

describe('buildSelectedOptions & getDefaultSelection', () => {
  it('handles Hot / Iced drink temperature and conditional Ice display', () => {
    const hotOptions = buildSelectedOptions(oatLatte, {
      temperature: 'Hot',
      size: 'Regular',
      milk: 'Oat Milk',
      sugar: 'Less Sugar',
      ice: 'Normal',
    });
    expect(hotOptions.Temperature).toBe('Hot');
    expect(hotOptions.Ice).toBeUndefined();

    const icedOptions = buildSelectedOptions(oatLatte, {
      temperature: 'Iced',
      size: 'Large',
      milk: 'Oat Milk',
      sugar: 'No Sugar',
      ice: 'Less Ice',
    });
    expect(icedOptions.Temperature).toBe('Iced');
    expect(icedOptions.Ice).toBe('Less Ice');
  });

  it('omits Ice for Hot-only drinks and includes Ice for Iced-only drinks', () => {
    const v60Defaults = getDefaultSelection(v60Hot);
    const v60Options = buildSelectedOptions(v60Hot, v60Defaults);
    expect(v60Options.Ice).toBeUndefined();

    const yuzuDefaults = getDefaultSelection(yuzuTonic);
    const yuzuOptions = buildSelectedOptions(yuzuTonic, yuzuDefaults);
    expect(yuzuOptions.Ice).toBe('Normal');
  });

  it('includes Preparation for pastries only when warmUpAvailable is true', () => {
    expect(
      buildSelectedOptions(morningBun, { warmUp: 'Warmed at Bar' })
    ).toEqual({ Preparation: 'Warmed at Bar' });

    expect(
      buildSelectedOptions(canele, { warmUp: 'Warmed at Bar' })
    ).toEqual({});
  });
});

describe('buildCartKey', () => {
  it('produces identical keys regardless of option insertion order', () => {
    const keyA = buildCartKey('drink-sora-oat-latte', {
      Temperature: 'Iced',
      Size: 'Large',
      Milk: 'Oat Milk',
      Sugar: 'Less Sugar',
      Ice: 'Normal',
    });

    const keyB = buildCartKey('drink-sora-oat-latte', {
      Ice: 'Normal',
      Sugar: 'Less Sugar',
      Milk: 'Oat Milk',
      Size: 'Large',
      Temperature: 'Iced',
    });

    expect(keyA).toBe(keyB);
  });

  it('distinguishes different option values or products', () => {
    const keyRegular = buildCartKey('drink-sora-oat-latte', {
      Size: 'Regular',
      Milk: 'Oat Milk',
    });
    const keyLarge = buildCartKey('drink-sora-oat-latte', {
      Size: 'Large',
      Milk: 'Oat Milk',
    });
    const keyOtherProduct = buildCartKey('drink-hojicha-dirty-latte', {
      Size: 'Regular',
      Milk: 'Oat Milk',
    });

    expect(keyRegular).not.toBe(keyLarge);
    expect(keyRegular).not.toBe(keyOtherProduct);
  });
});

describe('hasFreshItems, calculateShippingFee, and calculateOrderSummary', () => {
  const beanItem: CartItem = {
    cartKey: 'bean-aceh-gayo::Grind=Whole%20Bean&Weight=200g',
    productId: 'bean-aceh-gayo',
    kind: 'bean',
    name: 'Aceh Gayo Pantan Musara',
    image: '/images/bean-aceh-gayo.jpg',
    unitPrice: 145000,
    quantity: 1,
    selectedOptions: { Weight: '200g', Grind: 'Whole Bean' },
  };

  const gearItem: CartItem = {
    cartKey: 'gear-ceramic-v60-dripper::Variant=Size%2001%20(1%E2%80%932%20Cups)',
    productId: 'gear-ceramic-v60-dripper',
    kind: 'gear',
    name: 'Arita Ceramic V60 Dripper',
    image: '/images/gear-ceramic-v60-dripper.jpg',
    unitPrice: 325000,
    quantity: 1,
    selectedOptions: { Variant: 'Size 01 (1–2 Cups)' },
  };

  const drinkItem: CartItem = {
    cartKey: 'drink-sora-oat-latte::Size=Regular',
    productId: 'drink-sora-oat-latte',
    kind: 'drink',
    name: 'Sora Signature Oat Latte',
    image: '/images/drink-sora-oat-latte.jpg',
    unitPrice: 52000,
    quantity: 1,
    selectedOptions: { Size: 'Regular' },
  };

  const pastryItem: CartItem = {
    cartKey: 'pastry-cardamom-morning-bun::Preparation=Warmed%20at%20Bar',
    productId: 'pastry-cardamom-morning-bun',
    kind: 'pastry',
    name: 'Cardamom Morning Bun',
    image: '/images/pastry-cardamom-morning-bun.jpg',
    unitPrice: 38000,
    quantity: 1,
    selectedOptions: { Preparation: 'Warmed at Bar' },
  };

  it('detects fresh cafe bar items correctly', () => {
    expect(hasFreshItems([])).toBe(false);
    expect(hasFreshItems([beanItem, gearItem])).toBe(false);
    expect(hasFreshItems([beanItem, drinkItem])).toBe(true);
    expect(hasFreshItems([gearItem, pastryItem])).toBe(true);
  });

  it('applies pickup free shipping and delivery threshold at Rp 300.000', () => {
    expect(calculateShippingFee([], 'delivery')).toBe(0);
    expect(calculateShippingFee([beanItem], 'pickup')).toBe(0);
    expect(calculateShippingFee([beanItem], 'delivery')).toBe(DELIVERY_FEE_IDR);

    // 2 * 145000 = 290000 (< 300000) -> still charges delivery fee
    expect(
      calculateShippingFee([{ ...beanItem, quantity: 2 }], 'delivery')
    ).toBe(DELIVERY_FEE_IDR);

    // Exactly 300000 -> free shipping
    expect(
      calculateShippingFee([{ ...beanItem, unitPrice: 150000, quantity: 2 }], 'delivery')
    ).toBe(0);

    // Above 300000 -> free shipping
    expect(calculateShippingFee([gearItem], 'delivery')).toBe(0);
  });

  it('computes accurate order summaries for below and above free shipping', () => {
    const belowSummary = calculateOrderSummary([beanItem], 'delivery');
    expect(belowSummary).toEqual({
      subtotal: 145000,
      shippingFee: DELIVERY_FEE_IDR,
      total: 160000,
      hasFreshItems: false,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD_IDR,
      amountToFreeShipping: 155000,
    });

    const aboveSummary = calculateOrderSummary([gearItem, drinkItem], 'delivery');
    expect(aboveSummary).toEqual({
      subtotal: 377000,
      shippingFee: 0,
      total: 377000,
      hasFreshItems: true,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD_IDR,
      amountToFreeShipping: 0,
    });
  });
});

describe('loadCart and saveCart', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    const memoryStorage: Storage = {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (key: string) => store.get(key) ?? null,
      key: (index: number) => Array.from(store.keys())[index] ?? null,
      removeItem: (key: string) => {
        store.delete(key);
      },
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    };
    vi.stubGlobal('localStorage', memoryStorage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('falls back to [] on missing, corrupted JSON, non-array, or invalid shape', () => {
    expect(loadCart(CART_STORAGE_KEY)).toEqual([]);

    localStorage.setItem(CART_STORAGE_KEY, '{corrupted json');
    expect(loadCart(CART_STORAGE_KEY)).toEqual([]);

    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ not: 'an array' }));
    expect(loadCart(CART_STORAGE_KEY)).toEqual([]);

    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([
        { cartKey: 'bad', productId: 'x', kind: 'unknown', quantity: -1 },
      ])
    );
    expect(loadCart(CART_STORAGE_KEY)).toEqual([]);
  });

  it('round-trips valid cart items via localStorage', () => {
    const sampleItems: CartItem[] = [
      {
        cartKey: 'bean-aceh-gayo::Grind=Whole%20Bean&Weight=200g',
        productId: 'bean-aceh-gayo',
        kind: 'bean',
        name: 'Aceh Gayo Pantan Musara',
        image: '/images/bean-aceh-gayo.jpg',
        unitPrice: 145000,
        quantity: 2,
        selectedOptions: { Weight: '200g', Grind: 'Whole Bean' },
      },
    ];

    saveCart(sampleItems, CART_STORAGE_KEY);
    expect(loadCart(CART_STORAGE_KEY)).toEqual(sampleItems);
  });
});
