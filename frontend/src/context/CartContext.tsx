import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, Product } from '../types';

const CART_STORAGE_KEY = 'minishop_cart_v1';

interface ActionResult {
  ok: boolean;
  message?: string;
}

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (product: Product, quantity?: number) => ActionResult;
  updateQuantity: (productId: number, quantity: number) => ActionResult;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  syncProducts: (latestProducts: Product[]) => void;
  getItemQuantity: (productId: number) => number;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function loadPersistedCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartItem =>
        entry &&
        typeof entry === 'object' &&
        entry.product &&
        typeof entry.product.id === 'number' &&
        typeof entry.quantity === 'number' &&
        entry.quantity > 0
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadPersistedCart);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [items]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addToCart = useCallback(
    (product: Product, quantity = 1): ActionResult => {
      if (product.stock <= 0) {
        return { ok: false, message: `Stok "${product.name}" sedang habis.` };
      }
      if (quantity <= 0) {
        return { ok: false, message: 'Jumlah minimal 1.' };
      }

      const existing = items.find((item) => item.product.id === product.id);
      const nextQty = (existing?.quantity ?? 0) + quantity;

      if (nextQty > product.stock) {
        return {
          ok: false,
          message: `Jumlah melebihi stok tersedia (maks. ${product.stock} item).`,
        };
      }

      setItems((prev) => {
        const idx = prev.findIndex((item) => item.product.id === product.id);
        if (idx === -1) {
          return [...prev, { product, quantity }];
        }
        return prev.map((item, i) =>
          i === idx
            ? {
                product,
                quantity: Math.min(item.quantity + quantity, product.stock),
              }
            : item
        );
      });

      return {
        ok: true,
        message: `${product.name} ditambahkan ke keranjang.`,
      };
    },
    [items]
  );

  const updateQuantity = useCallback(
    (productId: number, quantity: number): ActionResult => {
      const target = items.find((item) => item.product.id === productId);
      if (!target) {
        return { ok: false, message: 'Produk tidak ditemukan di keranjang.' };
      }

      if (quantity <= 0) {
        setItems((prev) => prev.filter((item) => item.product.id !== productId));
        return { ok: true, message: 'Item dihapus dari keranjang.' };
      }

      if (quantity > target.product.stock) {
        return {
          ok: false,
          message: `Stok "${target.product.name}" hanya tersisa ${target.product.stock}.`,
        };
      }

      setItems((prev) =>
        prev.map((item) =>
          item.product.id === productId ? { ...item, quantity } : item
        )
      );

      return { ok: true };
    },
    [items]
  );

  const removeFromCart = useCallback((productId: number) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const syncProducts = useCallback((latestProducts: Product[]) => {
    if (latestProducts.length === 0) return;
    const productMap = new Map(latestProducts.map((p) => [p.id, p]));
    setItems((prev) =>
      prev
        .map((item) => {
          const fresh = productMap.get(item.product.id);
          if (!fresh) return null;
          if (fresh.stock <= 0) return null;
          return {
            product: fresh,
            quantity: Math.min(item.quantity, fresh.stock),
          };
        })
        .filter((item): item is CartItem => item !== null)
    );
  }, []);

  const getItemQuantity = useCallback(
    (productId: number) => {
      return items.find((item) => item.product.id === productId)?.quantity ?? 0;
    },
    [items]
  );

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      syncProducts,
      getItemQuantity,
      totalItems,
      subtotal,
    }),
    [
      items,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      syncProducts,
      getItemQuantity,
      totalItems,
      subtotal,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
