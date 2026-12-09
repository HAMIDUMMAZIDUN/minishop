import { Eye, Plus, ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { FALLBACK_IMAGE, formatCurrency, resolveImageUrl } from '../utils/format';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { addToCart, getItemQuantity } = useCart();
  const { showToast } = useToast();

  const inCartQty = getItemQuantity(product.id);
  const isOutOfStock = product.stock <= 0;
  const isMaxReached = !isOutOfStock && inCartQty >= product.stock;

  const handleAdd = () => {
    const res = addToCart(product, 1);
    if (res.message) {
      showToast(res.message, res.ok ? 'success' : 'error');
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-lg hover:shadow-stone-900/5">
      <div
        onClick={() => onQuickView(product)}
        className="relative aspect-square cursor-pointer overflow-hidden bg-stone-100"
      >
        <img
          src={resolveImageUrl(product.image_url)}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
            isOutOfStock ? 'opacity-60 grayscale-[35%]' : ''
          }`}
        />

        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-stone-700 shadow-xs backdrop-blur-xs">
          {product.category}
        </span>

        {isOutOfStock ? (
          <span className="absolute right-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
            Stok Habis
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute right-3 top-3 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800 shadow-xs">
            Sisa {product.stock}
          </span>
        ) : null}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickView(product);
          }}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-stone-800 opacity-0 shadow-md backdrop-blur-xs transition group-hover:opacity-100 focus:opacity-100"
        >
          <Eye className="h-3.5 w-3.5" />
          Detail
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="text-left"
        >
          <h3 className="font-display line-clamp-1 text-base font-bold text-stone-900 transition group-hover:text-stone-700">
            {product.name}
          </h3>
        </button>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-500">
          {product.description}
        </p>

        <div className="mt-4 flex items-baseline justify-between gap-2 pt-1">
          <span className="font-display text-lg font-extrabold text-stone-900 tabular-nums">
            {formatCurrency(product.price)}
          </span>
          <span
            className={`text-xs font-medium tabular-nums ${
              isOutOfStock
                ? 'text-rose-600'
                : product.stock <= 5
                  ? 'text-amber-700'
                  : 'text-stone-500'
            }`}
          >
            {isOutOfStock ? 'Habis' : `Stok: ${product.stock}`}
          </span>
        </div>

        <div className="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            disabled={isOutOfStock || isMaxReached}
            onClick={handleAdd}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500"
          >
            {isOutOfStock ? (
              'Stok Habis'
            ) : isMaxReached ? (
              `Maks. di Keranjang (${inCartQty})`
            ) : inCartQty > 0 ? (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                Tambah Lagi ({inCartQty})
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Tambah ke Cart
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
