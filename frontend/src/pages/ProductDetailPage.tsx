import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { api } from '../services/api';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { FALLBACK_IMAGE, formatCurrency, resolveImageUrl } from '../utils/format';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, getItemQuantity, openDrawer } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError(null);

    api
      .getProduct(id)
      .then((data) => {
        if (!active) return;
        setProduct(data);
        setQuantity(1);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Produk tidak ditemukan.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-3xl bg-stone-200/70" />
          <div className="space-y-4 py-4">
            <div className="h-6 w-28 animate-pulse rounded-full bg-stone-200/70" />
            <div className="h-9 w-3/4 animate-pulse rounded bg-stone-200/70" />
            <div className="h-8 w-44 animate-pulse rounded bg-stone-200/70" />
            <div className="h-24 w-full animate-pulse rounded bg-stone-100" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-stone-900">
          Produk Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-stone-500">
          {error || 'Produk yang Anda cari mungkin sudah dihapus.'}
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const inCartQty = getItemQuantity(product.id);
  const remainingStock = Math.max(0, product.stock - inCartQty);
  const isOutOfStock = product.stock <= 0;

  const handleAdd = (goToCart: boolean) => {
    const res = addToCart(product, quantity);
    if (res.message) {
      showToast(res.message, res.ok ? 'success' : 'error');
    }
    if (res.ok) {
      if (goToCart) {
        navigate('/cart');
      } else {
        openDrawer();
      }
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 transition hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog
        </Link>
        <span className="text-xs font-medium text-stone-400">
          Katalog / {product.category}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-stone-200/80 bg-white p-5 shadow-xs sm:p-8 lg:grid-cols-2 lg:gap-12">
        <div className="aspect-square overflow-hidden rounded-2xl bg-stone-100">
          <img
            src={resolveImageUrl(product.image_url)}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
              {product.category}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                isOutOfStock
                  ? 'bg-rose-50 text-rose-700'
                  : product.stock <= 5
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              {isOutOfStock ? 'Stok Habis' : `Tersedia ${product.stock} unit`}
            </span>
          </div>

          <h1 className="font-display mt-4 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
            {product.name}
          </h1>

          <p className="font-display mt-3 text-3xl font-extrabold text-stone-900 tabular-nums">
            {formatCurrency(product.price)}
          </p>

          <div className="mt-6 border-t border-stone-100 pt-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Deskripsi Produk
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 sm:text-base">
              {product.description}
            </p>
          </div>

          {inCartQty > 0 && (
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-stone-100 px-3.5 py-2.5 text-xs font-medium text-stone-700">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>
                Anda sudah memiliki <strong className="tabular-nums">{inCartQty}</strong>{' '}
                unit di keranjang (maks. tambah lagi:{' '}
                <strong className="tabular-nums">{remainingStock}</strong>).
              </span>
            </div>
          )}

          <div className="mt-6 space-y-3">
            {!isOutOfStock && remainingStock > 0 ? (
              <>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold text-stone-700">Jumlah</span>
                  <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50">
                    <button
                      type="button"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="flex h-10 w-10 items-center justify-center text-stone-700 transition hover:bg-stone-200/70 disabled:opacity-40"
                      aria-label="Kurangi jumlah"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-12 text-center text-sm font-bold text-stone-900 tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={quantity >= remainingStock}
                      onClick={() => setQuantity((q) => Math.min(remainingStock, q + 1))}
                      className="flex h-10 w-10 items-center justify-center text-stone-700 transition hover:bg-stone-200/70 disabled:opacity-40"
                      aria-label="Tambah jumlah"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="text-xs text-stone-500 tabular-nums">
                    Subtotal: <strong className="text-stone-900">{formatCurrency(product.price * quantity)}</strong>
                  </span>
                </div>

                <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => handleAdd(false)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-stone-800"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Tambah ke Keranjang
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdd(true)}
                    className="inline-flex items-center justify-center rounded-xl border border-stone-900 bg-white px-5 py-3.5 text-sm font-semibold text-stone-900 transition hover:bg-stone-100"
                  >
                    Beli Sekarang
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                disabled
                className="w-full cursor-not-allowed rounded-xl bg-stone-200 px-5 py-3.5 text-sm font-semibold text-stone-500"
              >
                {isOutOfStock
                  ? 'Stok Habis'
                  : 'Seluruh Stok Sudah Ada di Keranjang Anda'}
              </button>
            )}
          </div>

          <div className="mt-auto grid grid-cols-2 gap-3 border-t border-stone-100 pt-6">
            <div className="flex items-center gap-2.5 text-xs text-stone-600">
              <Truck className="h-4 w-4 shrink-0 text-stone-400" />
              <span>Pengiriman cepat & aman</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-stone-600">
              <ShieldCheck className="h-4 w-4 shrink-0 text-stone-400" />
              <span>Validasi stok real-time</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
