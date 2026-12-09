import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpDown,
  PackageX,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import type { CategorySummary, Product } from '../types';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailModal } from '../components/ProductDetailModal';

export function CatalogPage() {
  const { syncProducts } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadCategories = useCallback(async () => {
    try {
      const data = await api.getCategories();
      setCategories(data);
    } catch {
      // Non-blocking; catalog error handler handles API connectivity
    }
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getProducts({
        search: debouncedSearch,
        category: selectedCategory,
        sort: sortBy,
      });
      setProducts(data);
      if (!debouncedSearch && selectedCategory === 'All') {
        syncProducts(data);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat katalog produk. Pastikan server API berjalan.'
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, selectedCategory, sortBy, syncProducts]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const totalCategoryProducts = categories.reduce((sum, c) => sum + c.count, 0);
  const hasActiveFilters =
    searchInput.trim() !== '' || selectedCategory !== 'All' || sortBy !== 'newest';

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedCategory('All');
    setSortBy('newest');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Compact Editorial Header */}
      <section className="mb-8 rounded-3xl border border-stone-200/80 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
              <Sparkles className="h-3.5 w-3.5 text-amber-700" />
              Koleksi Pilihan MiniShop
            </span>
            <h1 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
              Produk Esensial Modern untuk Keseharian Anda
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 sm:text-base">
              Temukan perangkat kerja, fashion minimalis, perlengkapan rumah, dan
              aksesori pilihan dengan stok real-time serta proses checkout cepat.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-stone-600">
            <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5">
              <span className="block text-[11px] font-medium text-stone-500">
                Total Katalog
              </span>
              <span className="font-display text-base font-extrabold text-stone-900 tabular-nums">
                {totalCategoryProducts || products.length} Produk
              </span>
            </div>
            <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5">
              <span className="block text-[11px] font-medium text-stone-500">
                Kategori
              </span>
              <span className="font-display text-base font-extrabold text-stone-900 tabular-nums">
                {categories.length} Kategori
              </span>
            </div>
            <Link
              to="/admin"
              className="rounded-xl border border-stone-900 bg-stone-900 px-4 py-3 text-xs font-semibold text-white transition hover:bg-stone-800"
            >
              Kelola di Admin →
            </Link>
          </div>
        </div>
      </section>

      {/* Search, Sort & Category Filters */}
      <section className="mb-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nama produk (mis. headphones, hoodie, coffee)..."
              aria-label="Cari produk berdasarkan nama"
              className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-10 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                aria-label="Hapus pencarian"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3 h-4 w-4 text-stone-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Urutkan produk"
                className="appearance-none rounded-xl border border-stone-200 bg-white py-2.5 pl-9 pr-8 text-sm font-medium text-stone-700 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
              >
                <option value="newest">Terbaru</option>
                <option value="price_asc">Harga: Terendah</option>
                <option value="price_desc">Harga: Tertinggi</option>
                <option value="name_asc">Nama: A – Z</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-stone-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Kategori:
          </span>
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedCategory === 'All'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'border border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-stone-900'
            }`}
          >
            Semua ({totalCategoryProducts || products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === cat.name
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'border border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-stone-900'
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>
      </section>

      {/* Catalog Content */}
      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
          <p className="font-display text-base font-bold text-rose-700">
            Gagal Terhubung ke API
          </p>
          <p className="mt-1 text-sm text-stone-600">{error}</p>
          <button
            type="button"
            onClick={() => {
              loadCategories();
              loadProducts();
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
          >
            <RefreshCw className="h-4 w-4" />
            Coba Lagi
          </button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white"
            >
              <div className="aspect-square animate-pulse bg-stone-200/70" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-3/4 animate-pulse rounded bg-stone-200/70" />
                <div className="h-3 w-full animate-pulse rounded bg-stone-100" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-stone-100" />
                <div className="h-9 w-full animate-pulse rounded-xl bg-stone-200/70" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white px-6 py-14 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-400">
            <PackageX className="h-6 w-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-stone-900">
            Produk tidak ditemukan
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Tidak ada produk yang cocok dengan filter atau kata kunci pencarian saat ini.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
            >
              Tampilkan Semua Produk
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between text-xs text-stone-500">
            <span>
              Menampilkan <strong className="text-stone-800">{products.length}</strong>{' '}
              produk
              {selectedCategory !== 'All' ? ` di kategori ${selectedCategory}` : ''}
              {debouncedSearch ? ` untuk "${debouncedSearch}"` : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setSelectedProduct}
              />
            ))}
          </div>
        </>
      )}

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
