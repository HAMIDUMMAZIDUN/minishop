import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Minus, Package, Plus, ShoppingBag, X } from 'lucide-react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { FALLBACK_IMAGE, formatCurrency, resolveImageUrl } from '../utils/format';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  const { addToCart, getItemQuantity, openDrawer } = useCart();
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const inCartQty = getItemQuantity(product.id);
  const remainingStock = Math.max(0, product.stock - inCartQty);
  const isOutOfStock = product.stock <= 0;

  const handleAddToCart = () => {
    const res = addToCart(product, quantity);
    if (res.message) {
      showToast(res.message, res.ok ? 'success' : 'error');
    }
    if (res.ok) {
      onClose();
      openDrawer();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div
        className="fixed inset-0 bg-stone-900/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 grid max-h-[90vh] w-full max-w-3xl grid-cols-1 overflow-y-auto rounded-2xl bg-white shadow-2xl md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 z-10 rounded-full bg-white/90 p-2 text-stone-500 shadow-xs transition hover:bg-stone-100 hover:text-stone-900"
          aria-label="Tutup detail produk"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        <div className="aspect-square bg-stone-100">
          <img
            src={resolveImageUrl(product.image_url)}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col p-6">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700">
              {product.category}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                isOutOfStock
                  ? 'bg-rose-50 text-rose-700'
                  : product.stock <= 5
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              <Package className="h-3 w-3" />
              {isOutOfStock ? 'Stok Habis' : `Stok: ${product.stock}`}
            </span>
          </div>

          <h2
            id="product-modal-title"
            className="font-display mt-3 text-xl font-extrabold text-stone-900"
          >
            {product.name}
          </h2>

          <p className="font-display mt-2 text-2xl font-extrabold text-stone-900 tabular-nums">
            {formatCurrency(product.price)}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-stone-600">
            {product.description}
          </p>

          {inCartQty > 0 && (
            <p className="mt-3 rounded-lg bg-stone-100 px-3 py-2 text-xs font-medium text-stone-700">
              Sudah ada <strong className="tabular-nums">{inCartQty}</strong> item di
              keranjang Anda (sisa bisa ditambah:{' '}
              <strong className="tabular-nums">{remainingStock}</strong>).
            </p>
          )}

          <div className="mt-auto pt-6">
            {!isOutOfStock && remainingStock > 0 ? (
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50">
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-11 w-10 items-center justify-center text-stone-700 transition hover:bg-stone-200/70 disabled:opacity-40"
                    aria-label="Kurangi jumlah"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-stone-900 tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={quantity >= remainingStock}
                    onClick={() => setQuantity((q) => Math.min(remainingStock, q + 1))}
                    className="flex h-11 w-10 items-center justify-center text-stone-700 transition hover:bg-stone-200/70 disabled:opacity-40"
                    aria-label="Tambah jumlah"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Tambah ke Keranjang
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled
                className="w-full cursor-not-allowed rounded-xl bg-stone-200 px-4 py-3 text-sm font-semibold text-stone-500"
              >
                {isOutOfStock
                  ? 'Produk Sedang Habis'
                  : 'Semua Stok Sudah di Keranjang'}
              </button>
            )}

            <div className="mt-3 flex justify-end">
              <Link
                to={`/products/${product.id}`}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 transition hover:text-stone-900"
              >
                Buka Halaman Detail Lengkap
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
