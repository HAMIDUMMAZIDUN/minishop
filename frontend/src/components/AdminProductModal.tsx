import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, ImageIcon, Loader2, X } from 'lucide-react';
import type { Product, ProductPayload } from '../types';
import { ApiError } from '../services/api';
import { FALLBACK_IMAGE, resolveImageUrl } from '../utils/format';

interface AdminProductModalProps {
  isOpen: boolean;
  editingProduct: Product | null;
  existingCategories: string[];
  onClose: () => void;
  onSubmit: (payload: ProductPayload, editingId?: number) => Promise<void>;
}

const DEFAULT_CATEGORIES = ['Electronics', 'Fashion', 'Home & Living', 'Accessories'];

export function AdminProductModal({
  isOpen,
  editingProduct,
  existingCategories,
  onClose,
  onSubmit,
}: AdminProductModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (editingProduct) {
      setName(editingProduct.name);
      setCategory(editingProduct.category);
      setPrice(String(editingProduct.price));
      setStock(String(editingProduct.stock));
      setImageUrl(editingProduct.image_url ?? '');
      setDescription(editingProduct.description);
    } else {
      setName('');
      setCategory(existingCategories[0] || 'Electronics');
      setPrice('');
      setStock('10');
      setImageUrl('');
      setDescription('');
    }
  }, [isOpen, editingProduct, existingCategories]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const categorySuggestions = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...existingCategories])
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedPrice = Number.parseInt(price, 10);
    const parsedStock = Number.parseInt(stock, 10);

    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Harga harus berupa angka bulat >= 0.');
      return;
    }
    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      setError('Stok harus berupa angka bulat >= 0.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(
        {
          name: name.trim(),
          category: category.trim(),
          price: parsedPrice,
          stock: parsedStock,
          image_url: imageUrl.trim(),
          description: description.trim(),
        },
        editingProduct?.id
      );
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Gagal menyimpan produk. Periksa kembali input Anda.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-product-modal-title"
    >
      <div
        className="fixed inset-0 bg-stone-900/50 backdrop-blur-[2px]"
        onClick={() => !submitting && onClose()}
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <h2
            id="admin-product-modal-title"
            className="font-display text-lg font-bold text-stone-900"
          >
            {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
          </h2>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
            aria-label="Tutup form produk"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label
              htmlFor="prod-name"
              className="mb-1 block text-xs font-semibold text-stone-700"
            >
              Nama Produk <span className="text-rose-600">*</span>
            </label>
            <input
              id="prod-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Minimalist Desk Organizer"
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label
                htmlFor="prod-category"
                className="mb-1 block text-xs font-semibold text-stone-700"
              >
                Kategori <span className="text-rose-600">*</span>
              </label>
              <input
                id="prod-category"
                list="category-suggestions"
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Electronics"
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
              <datalist id="category-suggestions">
                {categorySuggestions.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="prod-price"
                className="mb-1 block text-xs font-semibold text-stone-700"
              >
                Harga (IDR) <span className="text-rose-600">*</span>
              </label>
              <input
                id="prod-price"
                type="number"
                required
                min={0}
                step={1000}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="250000"
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 tabular-nums focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
            </div>

            <div>
              <label
                htmlFor="prod-stock"
                className="mb-1 block text-xs font-semibold text-stone-700"
              >
                Stok <span className="text-rose-600">*</span>
              </label>
              <input
                id="prod-stock"
                type="number"
                required
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="10"
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 tabular-nums focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="prod-image"
              className="mb-1 block text-xs font-semibold text-stone-700"
            >
              URL Gambar{' '}
              <span className="font-normal text-stone-400">
                (opsional — https://... atau /images/products/...)
              </span>
            </label>
            <div className="flex items-center gap-3">
              <input
                id="prod-image"
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="flex-1 rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              />
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
                {imageUrl.trim() ? (
                  <img
                    src={resolveImageUrl(imageUrl)}
                    alt="Preview"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageIcon className="h-5 w-5 text-stone-300" />
                )}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="prod-description"
              className="mb-1 block text-xs font-semibold text-stone-700"
            >
              Deskripsi Singkat <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="prod-description"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan deskripsi singkat mengenai fitur dan keunggulan produk..."
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-stone-100 pt-4">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingProduct ? 'Simpan Perubahan' : 'Tambah Produk'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
