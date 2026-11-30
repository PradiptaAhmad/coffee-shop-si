import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, Product, ProductSelection } from '../types/shop';
import {
  CART_STORAGE_KEY,
  buildCartKey,
  buildSelectedOptions,
  calculateUnitPrice,
  loadCart,
  saveCart,
} from '../utils/cart';

export interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (
    product: Product,
    selection: ProductSelection,
    quantity?: number
  ) => void;
  updateQuantity: (cartKey: string, quantity: number) => void;
  removeItem: (cartKey: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() =>
    loadCart(CART_STORAGE_KEY)
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    saveCart(items, CART_STORAGE_KEY);
  }, [items]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(
    () => setIsDrawerOpen((prev) => !prev),
    []
  );

  const addItem = useCallback(
    (product: Product, selection: ProductSelection, quantity = 1) => {
      const safeQuantity = Math.floor(quantity);
      if (!Number.isFinite(safeQuantity) || safeQuantity <= 0) {
        return;
      }

      const selectedOptions = buildSelectedOptions(product, selection);
      const cartKey = buildCartKey(product.id, selectedOptions);
      const unitPrice = calculateUnitPrice(product, selection);

      setItems((prevItems) => {
        const existingIndex = prevItems.findIndex(
          (item) => item.cartKey === cartKey
        );

        if (existingIndex >= 0) {
          return prevItems.map((item, idx) =>
            idx === existingIndex
              ? { ...item, quantity: item.quantity + safeQuantity }
              : item
          );
        }

        const newItem: CartItem = {
          cartKey,
          productId: product.id,
          kind: product.kind,
          name: product.name,
          image: product.image,
          unitPrice,
          quantity: safeQuantity,
          selectedOptions,
        };

        return [...prevItems, newItem];
      });

      setIsDrawerOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((cartKey: string, quantity: number) => {
    setItems((prevItems) => {
      if (!Number.isFinite(quantity) || quantity <= 0) {
        return prevItems.filter((item) => item.cartKey !== cartKey);
      }

      const nextQty = Math.floor(quantity);
      return prevItems.map((item) =>
        item.cartKey === cartKey ? { ...item, quantity: nextQty } : item
      );
    });
  }, []);

  const removeItem = useCallback((cartKey: string) => {
    setItems((prevItems) =>
      prevItems.filter((item) => item.cartKey !== cartKey)
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalCount,
      subtotal,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      totalCount,
      subtotal,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
