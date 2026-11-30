import type {
  CartItem,
  FulfillmentMethod,
  OrderSummary,
  Product,
  ProductSelection,
  SelectedOptions,
} from '../types/shop';

export const DELIVERY_FEE_IDR = 15000;
export const FREE_SHIPPING_THRESHOLD_IDR = 300000;
export const CART_STORAGE_KEY = 'sora_cart_v1';

const VALID_KINDS = new Set(['bean', 'gear', 'drink', 'pastry']);

/**
 * Returns sensible initial option selections for a given product.
 */
export function getDefaultSelection(product: Product): ProductSelection {
  switch (product.kind) {
    case 'bean':
      return {
        weight: product.weightOptions[0]?.label,
        grind: product.grindOptions[0],
      };
    case 'gear':
      return {
        variant: product.variants[0]?.label,
      };
    case 'drink': {
      const temperature: 'Hot' | 'Iced' =
        product.serving === 'Iced' ? 'Iced' : 'Hot';
      return {
        temperature,
        size: product.sizeOptions[0]?.label,
        milk: product.milkOptions[0]?.label,
        sugar: product.sugarLevels[0],
        ice: product.serving === 'Hot' ? undefined : product.iceLevels[0],
      };
    }
    case 'pastry':
      return {
        warmUp: product.warmUpAvailable ? 'Warmed at Bar' : undefined,
      };
  }
}

/**
 * Converts a Product + ProductSelection into clean display key-value pairs.
 */
export function buildSelectedOptions(
  product: Product,
  selection: ProductSelection
): SelectedOptions {
  const options: SelectedOptions = {};

  switch (product.kind) {
    case 'bean': {
      const weight = selection.weight ?? product.weightOptions[0]?.label;
      const grind = selection.grind ?? product.grindOptions[0];
      if (weight) options.Weight = weight;
      if (grind) options.Grind = grind;
      return options;
    }
    case 'gear': {
      const variant = selection.variant ?? product.variants[0]?.label;
      if (variant) options.Variant = variant;
      return options;
    }
    case 'drink': {
      const effectiveTemp: 'Hot' | 'Iced' =
        product.serving === 'Hot / Iced'
          ? (selection.temperature ?? 'Hot')
          : product.serving;

      if (product.serving === 'Hot / Iced') {
        options.Temperature = effectiveTemp;
      }

      const size = selection.size ?? product.sizeOptions[0]?.label;
      const milk = selection.milk ?? product.milkOptions[0]?.label;
      const sugar = selection.sugar ?? product.sugarLevels[0];

      if (size) options.Size = size;
      if (milk) options.Milk = milk;
      if (sugar) options.Sugar = sugar;

      if (effectiveTemp === 'Iced') {
        const ice = selection.ice ?? product.iceLevels[0];
        if (ice) options.Ice = ice;
      }

      return options;
    }
    case 'pastry': {
      if (product.warmUpAvailable) {
        options.Preparation = selection.warmUp ?? 'Warmed at Bar';
      }
      return options;
    }
  }
}

/**
 * Produces a deterministic cart item key regardless of selectedOptions key insertion order.
 */
export function buildCartKey(
  productId: string,
  selectedOptions: SelectedOptions
): string {
  const sortedEntries = Object.entries(selectedOptions)
    .filter(([, value]) => value !== undefined && value !== '')
    .sort(([a], [b]) => a.localeCompare(b));

  if (sortedEntries.length === 0) {
    return productId;
  }

  const serialized = sortedEntries
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');

  return `${productId}::${serialized}`;
}

/**
 * Calculates unit price from product.basePrice plus matching option price deltas.
 */
export function calculateUnitPrice(
  product: Product,
  selection: ProductSelection
): number {
  switch (product.kind) {
    case 'bean': {
      const weightLabel = selection.weight ?? product.weightOptions[0]?.label;
      const weightOption = product.weightOptions.find(
        (opt) => opt.label === weightLabel
      );
      return product.basePrice + (weightOption?.priceDelta ?? 0);
    }
    case 'gear': {
      const variantLabel = selection.variant ?? product.variants[0]?.label;
      const variantOption = product.variants.find(
        (opt) => opt.label === variantLabel
      );
      return product.basePrice + (variantOption?.priceDelta ?? 0);
    }
    case 'drink': {
      const sizeLabel = selection.size ?? product.sizeOptions[0]?.label;
      const milkLabel = selection.milk ?? product.milkOptions[0]?.label;
      const sizeOption = product.sizeOptions.find((opt) => opt.label === sizeLabel);
      const milkOption = product.milkOptions.find((opt) => opt.label === milkLabel);
      return (
        product.basePrice +
        (sizeOption?.priceDelta ?? 0) +
        (milkOption?.priceDelta ?? 0)
      );
    }
    case 'pastry':
      return product.basePrice;
  }
}

/**
 * Returns true if any item in the cart is a fresh cafe bar item (drink or pastry).
 */
export function hasFreshItems(items: CartItem[]): boolean {
  return items.some((item) => item.kind === 'drink' || item.kind === 'pastry');
}

function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

/**
 * Calculates shipping fee based on fulfillment method and free-shipping threshold.
 */
export function calculateShippingFee(
  items: CartItem[],
  fulfillment: FulfillmentMethod
): number {
  if (fulfillment === 'pickup' || items.length === 0) {
    return 0;
  }

  const subtotal = calculateSubtotal(items);
  return subtotal >= FREE_SHIPPING_THRESHOLD_IDR ? 0 : DELIVERY_FEE_IDR;
}

/**
 * Computes complete order totals, shipping fee, and free-shipping progress.
 */
export function calculateOrderSummary(
  items: CartItem[],
  fulfillment: FulfillmentMethod
): OrderSummary {
  const subtotal = calculateSubtotal(items);
  const shippingFee = calculateShippingFee(items, fulfillment);

  return {
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    hasFreshItems: hasFreshItems(items),
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD_IDR,
    amountToFreeShipping: Math.max(0, FREE_SHIPPING_THRESHOLD_IDR - subtotal),
  };
}

function isValidCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const item = value as Record<string, unknown>;

  if (
    typeof item.cartKey !== 'string' ||
    item.cartKey.length === 0 ||
    typeof item.productId !== 'string' ||
    item.productId.length === 0 ||
    typeof item.kind !== 'string' ||
    !VALID_KINDS.has(item.kind) ||
    typeof item.name !== 'string' ||
    typeof item.image !== 'string' ||
    typeof item.unitPrice !== 'number' ||
    !Number.isFinite(item.unitPrice) ||
    item.unitPrice < 0 ||
    typeof item.quantity !== 'number' ||
    !Number.isInteger(item.quantity) ||
    item.quantity <= 0
  ) {
    return false;
  }

  if (
    typeof item.selectedOptions !== 'object' ||
    item.selectedOptions === null ||
    Array.isArray(item.selectedOptions)
  ) {
    return false;
  }

  return Object.values(item.selectedOptions as Record<string, unknown>).every(
    (optValue) => typeof optValue === 'string'
  );
}

/**
 * Safely loads and validates cart items from localStorage.
 */
export function loadCart(storageKey: string = CART_STORAGE_KEY): CartItem[] {
  if (
    typeof localStorage === 'undefined' ||
    typeof localStorage.getItem !== 'function'
  ) {
    return [];
  }

  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isValidCartItem);
  } catch {
    return [];
  }
}

/**
 * Persists cart items to localStorage safely.
 */
export function saveCart(
  items: CartItem[],
  storageKey: string = CART_STORAGE_KEY
): void {
  if (
    typeof localStorage === 'undefined' ||
    typeof localStorage.setItem !== 'function'
  ) {
    return;
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private-browsing write errors
  }
}
