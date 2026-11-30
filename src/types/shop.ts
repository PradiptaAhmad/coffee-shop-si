export type ProductKind = 'bean' | 'gear' | 'drink' | 'pastry';

export type RoastLevel = 'Light' | 'Medium' | 'Dark';
export type BeanProcess = 'Washed' | 'Natural' | 'Honey' | 'Anaerobic';
export type WeightLabel = '200g' | '500g' | '1kg';
export type GrindOption = 'Whole Bean' | 'Pour Over' | 'Espresso' | 'French Press';

export type DrinkServing = 'Hot' | 'Iced' | 'Hot / Iced';
export type DrinkSizeLabel = 'Regular' | 'Large';
export type MilkOptionLabel = 'Fresh Milk' | 'Oat Milk' | 'No Milk';
export type SugarLevel = 'Normal' | 'Less Sugar' | 'No Sugar';
export type IceLevel = 'Normal' | 'Less Ice' | 'No Ice';

export interface PricedOption<T extends string = string> {
  label: T;
  priceDelta: number;
}

interface BaseProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  basePrice: number;
  image: string;
  featured?: boolean;
}

export interface RoasteryBeanProduct extends BaseProduct {
  kind: 'bean';
  origin: string;
  process: BeanProcess;
  roastLevel: RoastLevel;
  tastingNotes: string[];
  weightOptions: PricedOption<WeightLabel>[];
  grindOptions: GrindOption[];
}

export interface BrewingGearProduct extends BaseProduct {
  kind: 'gear';
  material: string;
  variants: PricedOption[];
}

export interface CafeDrinkProduct extends BaseProduct {
  kind: 'drink';
  serving: DrinkServing;
  tastingNotes: string[];
  sizeOptions: PricedOption<DrinkSizeLabel>[];
  milkOptions: PricedOption<MilkOptionLabel>[];
  sugarLevels: SugarLevel[];
  iceLevels: IceLevel[];
}

export interface PastryProduct extends BaseProduct {
  kind: 'pastry';
  allergens: string[];
  warmUpAvailable: boolean;
}

export type Product =
  | RoasteryBeanProduct
  | BrewingGearProduct
  | CafeDrinkProduct
  | PastryProduct;

export type CategoryFilter = 'all' | ProductKind;
export type RoastFilter = 'all' | RoastLevel;

export type SelectedOptions = Record<string, string>;

export interface ProductSelection {
  weight?: WeightLabel;
  grind?: GrindOption;
  variant?: string;
  temperature?: 'Hot' | 'Iced';
  size?: DrinkSizeLabel;
  milk?: MilkOptionLabel;
  sugar?: SugarLevel;
  ice?: IceLevel;
  warmUp?: 'Warmed at Bar' | 'Room Temperature';
}

export interface CartItem {
  cartKey: string;
  productId: string;
  kind: ProductKind;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  selectedOptions: SelectedOptions;
}

export type FulfillmentMethod = 'pickup' | 'delivery';
export type PickupWindow = 'In 15 mins' | 'In 30 mins' | 'In 1 hour';

export interface OrderSummary {
  subtotal: number;
  shippingFee: number;
  total: number;
  hasFreshItems: boolean;
  freeShippingThreshold: number;
  amountToFreeShipping: number;
}

export interface OrderReceipt {
  orderId: string;
  createdAt: string;
  fulfillment: FulfillmentMethod;
  pickupWindow?: PickupWindow;
  customerName: string;
  customerPhone: string;
  deliveryAddress?: string;
  notes?: string;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
}
