import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Box,
  ClipboardList,
  Edit3,
  Eye,
  Loader2,
  Package,
  Plus,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import { api } from '../services/api';
import type { Order, Product, ProductPayload } from '../types';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import {
  FALLBACK_IMAGE,
  formatCurrency,
  formatDateTime,
  resolveImageUrl,
} from '../utils/format';
import { AdminProductModal } from '../components/AdminProductModal';
import { AdminOrderDetailModal } from '../components/AdminOrderDetailModal';

type AdminTab = 'products' | 'orders';

export function AdminPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab: AdminTab =
    searchParams.get('tab') === 'orders' ? 'orders' : 'products';

  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [productSearch, setProductSearch] = useState('');
  const [productCategory, setProductCategory] = useState('All');
  const [orderSearch, setOrderSearch] = useState('');

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loadingOrderDetail, setLoadingOrderDetail] = useState(false);

  const { syncProducts } = useCart();
  const { showToast } = useToast();

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'orders' || tabParam === 'products') {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const switchTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const data = await api.getProducts();
      setProducts(data);
      syncProducts(data);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Gagal memuat daftar produk.',
        'error'
      );
    } finally {
      setLoadingProducts(false);
    }
  }, [showToast, syncProducts]);

  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Gagal memuat daftar order.',
        'error'
      );
    } finally {
      setLoadingOrders(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, [fetchProducts, fetchOrders]);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))).sort(),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory =
        productCategory === 'All' || p.category === productCategory;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, productSearch, productCategory]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q)
    );
  }, [orders, orderSearch]);

  const metrics = useMemo(() => {
    const lowOrEmpty = products.filter((p) => p.stock <= 5).length;
    const totalRevenue = orders.reduce((sum, o) => sum + o.total_amount, 0);
    return {
      totalProducts: products.length,
      lowOrEmpty,
      totalOrders: orders.length,
      totalRevenue,
    };
  }, [products, orders]);

  const handleSaveProduct = async (payload: ProductPayload, editingId?: number) => {
    if (editingId) {
      await api.updateProduct(editingId, payload);
      showToast('Produk berhasil diperbarui.', 'success');
    } else {
      await api.createProduct(payload);
      showToast('Produk baru berhasil ditambahkan.', 'success');
    }
    await fetchProducts();
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    setDeletingBusy(true);
    try {
      await api.deleteProduct(deletingProduct.id);
      showToast(`Produk "${deletingProduct.name}" berhasil dihapus.`, 'success');
      setDeletingProduct(null);
      await fetchProducts();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Gagal menghapus produk.',
        'error'
      );
    } finally {
      setDeletingBusy(false);
    }
  };

  const handleOpenOrderDetail = async (orderId: number) => {
    setLoadingOrderDetail(true);
    setSelectedOrder(null);
    try {
      const detail = await api.getOrder(orderId);
      setSelectedOrder(detail);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Gagal memuat detail order.',
        'error'
      );
    } finally {
      setLoadingOrderDetail(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Kelola katalog produk (CRUD) serta pantau daftar dan detail order pelanggan.
          </p>
        </div>

        {activeTab === 'products' && (
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setIsProductModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-stone-800"
          >
            <Plus className="h-4 w-4" />
            Tambah Produk
          </button>
        )}
      </div>

      {/* KPI Metrics */}
      <div className="mb-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">Total Produk</span>
            <Box className="h-4 w-4 text-stone-400" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold text-stone-900 tabular-nums">
            {metrics.totalProducts}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">
              Stok Menipis / Habis
            </span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold text-stone-900 tabular-nums">
            {metrics.lowOrEmpty}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">Total Order</span>
            <ClipboardList className="h-4 w-4 text-stone-400" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold text-stone-900 tabular-nums">
            {metrics.totalOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">
              Total Pendapatan
            </span>
            <Wallet className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="font-display mt-2 text-xl font-extrabold text-stone-900 tabular-nums sm:text-2xl">
            {formatCurrency(metrics.totalRevenue)}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex items-center gap-2 border-b border-stone-200">
        <button
          type="button"
          onClick={() => switchTab('products')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === 'products'
              ? 'border-stone-900 text-stone-900'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Package className="h-4 w-4" />
          Kelola Produk
          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs tabular-nums text-stone-700">
            {products.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => switchTab('orders')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === 'orders'
              ? 'border-stone-900 text-stone-900'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          Daftar Order
          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs tabular-nums text-stone-700">
            {orders.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Products CRUD */}
      {activeTab === 'products' ? (
        <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs">
          <div className="flex flex-col gap-3 border-b border-stone-100 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Cari nama produk atau kategori..."
                className="w-full rounded-xl border border-stone-200 py-2 pl-9 pr-3 text-sm focus:border-stone-900 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
                aria-label="Filter kategori admin"
                className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-700 focus:border-stone-900 focus:outline-none"
              >
                <option value="All">Semua Kategori</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loadingProducts ? (
            <div className="flex items-center justify-center py-16 text-sm text-stone-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Memuat produk...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-14 text-center text-sm text-stone-500">
              Tidak ada produk yang cocok.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-stone-100 text-sm">
                <thead className="bg-stone-50/80 text-xs font-semibold uppercase tracking-wide text-stone-500">
                  <tr>
                    <th className="px-5 py-3 text-left">Produk</th>
                    <th className="px-4 py-3 text-left">Kategori</th>
                    <th className="px-4 py-3 text-right">Harga</th>
                    <th className="px-4 py-3 text-center">Stok</th>
                    <th className="px-5 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="transition hover:bg-stone-50/70"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={resolveImageUrl(product.image_url)}
                            alt={product.name}
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_IMAGE;
                            }}
                            className="h-12 w-12 shrink-0 rounded-xl border border-stone-200/80 bg-stone-100 object-cover"
                          />
                          <div className="min-w-0 max-w-xs">
                            <p className="truncate font-semibold text-stone-900">
                              {product.name}
                            </p>
                            <p className="line-clamp-1 text-xs text-stone-500">
                              {product.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700">
                          {product.category}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-stone-900 tabular-nums">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
                            product.stock <= 0
                              ? 'bg-rose-50 text-rose-700'
                              : product.stock <= 5
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {product.stock <= 0 ? 'Habis (0)' : product.stock}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(product);
                              setIsProductModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingProduct(product)}
                            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:border-rose-200 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Tab 2: Orders List & Detail */
        <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs">
          <div className="flex flex-col gap-3 border-b border-stone-100 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Cari nomor order atau nama pemesan..."
                className="w-full rounded-xl border border-stone-200 py-2 pl-9 pr-3 text-sm focus:border-stone-900 focus:outline-none"
              />
            </div>
            <span className="text-xs text-stone-500">
              Klik tombol <strong>Detail</strong> untuk melihat ringkasan item order
            </span>
          </div>

          {loadingOrders ? (
            <div className="flex items-center justify-center py-16 text-sm text-stone-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Memuat daftar order...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-14 text-center text-sm text-stone-500">
              Belum ada order yang sesuai.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-stone-100 text-sm">
                <thead className="bg-stone-50/80 text-xs font-semibold uppercase tracking-wide text-stone-500">
                  <tr>
                    <th className="px-5 py-3 text-left">No. Order</th>
                    <th className="px-4 py-3 text-left">Pemesan</th>
                    <th className="px-4 py-3 text-left">Waktu</th>
                    <th className="px-4 py-3 text-center">Qty Item</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-5 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      onClick={() => handleOpenOrderDetail(order.id)}
                      className="cursor-pointer transition hover:bg-stone-50/70"
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-bold text-stone-900">
                        {order.order_number}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-stone-900">
                          {order.customer_name}
                        </p>
                        {order.customer_email && (
                          <p className="text-xs text-stone-500">
                            {order.customer_email}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-stone-600">
                        {formatDateTime(order.created_at)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-center font-semibold text-stone-800 tabular-nums">
                        {order.total_items} pcs
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-bold text-stone-900 tabular-nums">
                        {formatCurrency(order.total_amount)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-center">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold capitalize text-emerald-700">
                          {order.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenOrderDetail(order.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Product Modal */}
      <AdminProductModal
        isOpen={isProductModalOpen}
        editingProduct={editingProduct}
        existingCategories={categories}
        onClose={() => {
          setIsProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSubmit={handleSaveProduct}
      />

      {/* Order Detail Modal */}
      <AdminOrderDetailModal
        order={selectedOrder}
        loading={loadingOrderDetail}
        onClose={() => {
          setSelectedOrder(null);
          setLoadingOrderDetail(false);
        }}
      />

      {/* Delete Confirmation Modal */}
      {deletingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-stone-900/50 backdrop-blur-[2px]"
            onClick={() => !deletingBusy && setDeletingProduct(null)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-stone-900">
              Hapus Produk?
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Produk <strong>"{deletingProduct.name}"</strong> akan dihapus dari katalog.
              Riwayat order sebelumnya yang berisi produk ini tetap aman tersimpan.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => setDeletingProduct(null)}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deletingBusy}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
              >
                {deletingBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
