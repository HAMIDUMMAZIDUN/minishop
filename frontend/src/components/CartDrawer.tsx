import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { FALLBACK_IMAGE, formatCurrency, resolveImageUrl } from '../utils/format';

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
    totalItems,
    subtotal,
  } = useCart();
  const { showToast } = useToast();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const handleStep = (productId: number, nextQty: number) => {
    const result = updateQuantity(productId, nextQty);
    if (!result.ok && result.message) {
      showToast(result.message, 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-stone-900/40 backdrop-blur-[2px] transition-opacity"
        onClick={closeDrawer}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-stone-900" />
            <h2 className="font-display text-base font-bold text-stone-900">
              Keranjang Belanja
            </h2>
            <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600 tabular-nums">
              {totalItems} item
            </span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
            aria-label="Tutup keranjang"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 text-stone-400">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="font-display text-base font-semibold text-stone-900">
                Keranjang masih kosong
              </p>
              <p className="mt-1 max-w-xs text-sm text-stone-500">
                Jelajahi katalog produk dan tambahkan item favoritmu ke keranjang.
              </p>
              <button
                type="button"
                onClick={closeDrawer}
                className="mt-5 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
              >
                Mulai Belanja
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {items.map(({ product, quantity }) => {
                const isAtMax = quantity >= product.stock;
                return (
                  <li key={product.id} className="flex gap-3.5 py-4 first:pt-0">
                    <img
                      src={resolveImageUrl(product.image_url)}
                      alt={product.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                      className="h-20 w-20 shrink-0 rounded-xl border border-stone-200/80 bg-stone-100 object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/products/${product.id}`}
                          onClick={closeDrawer}
                          className="line-clamp-2 text-sm font-semibold text-stone-900 hover:underline"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="rounded-md p-1 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Hapus ${product.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-0.5 text-xs text-stone-500 tabular-nums">
                        {formatCurrency(product.price)} • Stok: {product.stock}
                      </p>

                      <div className="mt-auto flex items-center justify-between pt-2.5">
                        <div className="inline-flex items-center rounded-lg border border-stone-200 bg-stone-50">
                          <button
                            type="button"
                            onClick={() => handleStep(product.id, quantity - 1)}
                            className="flex h-7 w-7 items-center justify-center text-stone-600 transition hover:bg-stone-200/70 hover:text-stone-900"
                            aria-label="Kurangi jumlah"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold text-stone-900 tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            disabled={isAtMax}
                            onClick={() => handleStep(product.id, quantity + 1)}
                            className="flex h-7 w-7 items-center justify-center text-stone-600 transition hover:bg-stone-200/70 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Tambah jumlah"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-stone-900 tabular-nums">
                          {formatCurrency(product.price * quantity)}
                        </span>
                      </div>
                      {isAtMax && (
                        <p className="mt-1 text-[11px] font-medium text-amber-700">
                          Mencapai batas stok tersedia ({product.stock})
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-stone-200 bg-stone-50/80 px-5 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-600">Subtotal ({totalItems} item)</span>
              <span className="font-display text-lg font-extrabold text-stone-900 tabular-nums">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <p className="mt-1 text-xs text-stone-500">
              Keranjang tersimpan otomatis di browser Anda.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
              >
                Lanjut ke Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
