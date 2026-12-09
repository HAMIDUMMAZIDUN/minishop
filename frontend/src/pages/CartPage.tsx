import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { api, ApiError } from '../services/api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { FALLBACK_IMAGE, formatCurrency, resolveImageUrl } from '../utils/format';

export function CartPage() {
  const navigate = useNavigate();
  const {
    items,
    totalItems,
    subtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
    syncProducts,
  } = useCart();
  const { showToast } = useToast();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Sync latest stock & price from backend when entering cart page
  useEffect(() => {
    api
      .getProducts()
      .then((freshProducts) => syncProducts(freshProducts))
      .catch(() => {
        // Ignore transient sync failure; checkout endpoint validates authoritatively
      });
  }, [syncProducts]);

  const handleQtyChange = (productId: number, nextQty: number) => {
    const res = updateQuantity(productId, nextQty);
    if (!res.ok && res.message) {
      showToast(res.message, 'error');
    }
  };

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    if (items.length === 0) {
      setCheckoutError('Keranjang belanja Anda masih kosong.');
      return;
    }

    if (customerName.trim().length < 2) {
      setCheckoutError('Mohon masukkan nama pemesan minimal 2 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await api.checkout({
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim() || undefined,
        shipping_address: shippingAddress.trim() || undefined,
        notes: notes.trim() || undefined,
        items: items.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
      });

      clearCart();
      showToast(`Order ${order.order_number} berhasil dibuat!`, 'success');
      navigate(`/orders/success/${order.id}`, { state: { order } });
    } catch (err) {
      if (err instanceof ApiError) {
        setCheckoutError(err.message);
        // Refresh stock in case another transaction changed availability
        api
          .getProducts()
          .then((freshProducts) => syncProducts(freshProducts))
          .catch(() => {});
      } else {
        setCheckoutError('Terjadi kesalahan saat memproses checkout. Coba lagi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 transition hover:text-stone-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Lanjut Belanja
          </Link>
          <h1 className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
            Keranjang & Checkout
          </h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => {
              clearCart();
              showToast('Keranjang dikosongkan.', 'info');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Kosongkan Keranjang
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-stone-200/80 bg-white px-6 py-16 text-center shadow-xs">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-100 text-stone-400">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="font-display text-xl font-bold text-stone-900">
            Keranjang Belanja Masih Kosong
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
            Tambahkan produk dari katalog MiniShop untuk mulai menghitung subtotal dan
            melakukan checkout.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
          >
            Jelajahi Katalog Produk
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Cart Items List */}
          <section className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs">
              <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
                <h2 className="font-display text-base font-bold text-stone-900">
                  Item di Keranjang ({totalItems})
                </h2>
                <span className="text-xs text-stone-500">
                  Quantity otomatis divalidasi terhadap stok
                </span>
              </div>

              <ul className="divide-y divide-stone-100">
                {items.map(({ product, quantity }) => {
                  const isAtMax = quantity >= product.stock;
                  return (
                    <li
                      key={product.id}
                      className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <Link
                        to={`/products/${product.id}`}
                        className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-stone-200/80 bg-stone-100"
                      >
                        <img
                          src={resolveImageUrl(product.image_url)}
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                          className="h-full w-full object-cover"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                              {product.category}
                            </span>
                            <Link
                              to={`/products/${product.id}`}
                              className="font-display block text-base font-bold text-stone-900 hover:underline"
                            >
                              {product.name}
                            </Link>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              removeFromCart(product.id);
                              showToast(`"${product.name}" dihapus dari keranjang.`, 'info');
                            }}
                            className="rounded-lg p-1.5 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Hapus ${product.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <p className="mt-1 text-xs text-stone-500 tabular-nums">
                          Harga satuan: {formatCurrency(product.price)} • Tersedia:{' '}
                          <strong className="text-stone-700">{product.stock}</strong>
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50">
                              <button
                                type="button"
                                onClick={() => handleQtyChange(product.id, quantity - 1)}
                                className="flex h-9 w-9 items-center justify-center text-stone-700 transition hover:bg-stone-200/70"
                                aria-label="Kurangi jumlah"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <input
                                type="number"
                                min={1}
                                max={product.stock}
                                value={quantity}
                                onChange={(e) => {
                                  const val = Number.parseInt(e.target.value, 10);
                                  if (Number.isNaN(val)) return;
                                  handleQtyChange(product.id, val);
                                }}
                                aria-label={`Jumlah untuk ${product.name}`}
                                className="w-12 bg-transparent text-center text-sm font-bold text-stone-900 tabular-nums focus:outline-none"
                              />
                              <button
                                type="button"
                                disabled={isAtMax}
                                onClick={() => handleQtyChange(product.id, quantity + 1)}
                                className="flex h-9 w-9 items-center justify-center text-stone-700 transition hover:bg-stone-200/70 disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label="Tambah jumlah"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            {isAtMax && (
                              <p className="mt-1 text-[11px] font-medium text-amber-700">
                                Maksimal stok tersedia ({product.stock})
                              </p>
                            )}
                          </div>

                          <div className="text-right">
                            <span className="block text-[11px] text-stone-400">
                              Subtotal
                            </span>
                            <span className="font-display text-base font-extrabold text-stone-900 tabular-nums">
                              {formatCurrency(product.price * quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {/* Right: Order Summary & Checkout Form */}
          <section className="lg:col-span-5">
            <form
              onSubmit={handleCheckout}
              className="sticky top-24 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs"
            >
              <h2 className="font-display text-lg font-bold text-stone-900">
                Ringkasan & Informasi Pemesan
              </h2>

              <div className="mt-4 space-y-2.5 border-b border-stone-100 pb-4 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Total Item</span>
                  <span className="font-semibold text-stone-900 tabular-nums">
                    {totalItems} pcs
                  </span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal Produk</span>
                  <span className="font-semibold text-stone-900 tabular-nums">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Pengiriman</span>
                  <span className="font-semibold text-emerald-700">Gratis</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-stone-100 pt-3">
                  <span className="font-display text-base font-bold text-stone-900">
                    Total Pembayaran
                  </span>
                  <span className="font-display text-2xl font-extrabold text-stone-900 tabular-nums">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-3.5">
                <div>
                  <label
                    htmlFor="customer_name"
                    className="mb-1 block text-xs font-semibold text-stone-700"
                  >
                    Nama Pemesan <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="customer_name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: Andi Wijaya"
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="customer_email"
                    className="mb-1 block text-xs font-semibold text-stone-700"
                  >
                    Email <span className="font-normal text-stone-400">(opsional)</span>
                  </label>
                  <input
                    id="customer_email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="andi@example.com"
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="shipping_address"
                    className="mb-1 block text-xs font-semibold text-stone-700"
                  >
                    Alamat Pengiriman{' '}
                    <span className="font-normal text-stone-400">(opsional)</span>
                  </label>
                  <textarea
                    id="shipping_address"
                    rows={2}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Jl. Sudirman No. 12, Jakarta"
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="notes"
                    className="mb-1 block text-xs font-semibold text-stone-700"
                  >
                    Catatan{' '}
                    <span className="font-normal text-stone-400">(opsional)</span>
                  </label>
                  <input
                    id="notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Packing rapi / kirim sore"
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                  />
                </div>
              </div>

              {checkoutError && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{checkoutError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memproses Checkout...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Checkout Sekarang
                  </>
                )}
              </button>

              <p className="mt-3 text-center text-[11px] text-stone-400">
                Tanpa payment gateway — order langsung tercatat di database dan stok
                produk berkurang otomatis.
              </p>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
