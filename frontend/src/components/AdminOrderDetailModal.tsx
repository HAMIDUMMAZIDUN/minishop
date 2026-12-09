import { useEffect } from 'react';
import { Calendar, Mail, MapPin, Receipt, StickyNote, User, X } from 'lucide-react';
import type { Order } from '../types';
import {
  FALLBACK_IMAGE,
  formatCurrency,
  formatDateTime,
  resolveImageUrl,
} from '../utils/format';

interface AdminOrderDetailModalProps {
  order: Order | null;
  loading?: boolean;
  onClose: () => void;
}

export function AdminOrderDetailModal({
  order,
  loading,
  onClose,
}: AdminOrderDetailModalProps) {
  useEffect(() => {
    if (!order && !loading) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [order, loading, onClose]);

  if (!order && !loading) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-detail-title"
    >
      <div
        className="fixed inset-0 bg-stone-900/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Receipt className="h-5 w-5 text-stone-900" />
            <div>
              <h2
                id="order-detail-title"
                className="font-display text-base font-bold text-stone-900"
              >
                Detail Order
              </h2>
              {order && (
                <p className="text-xs font-semibold text-stone-500 tabular-nums">
                  {order.order_number}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
            aria-label="Tutup detail order"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading || !order ? (
          <div className="space-y-3 p-6">
            <div className="h-16 animate-pulse rounded-xl bg-stone-100" />
            <div className="h-32 animate-pulse rounded-xl bg-stone-100" />
          </div>
        ) : (
          <div className="p-6">
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" />
                <div>
                  <span className="block text-xs text-stone-400">Nama Pemesan</span>
                  <span className="font-semibold text-stone-900">
                    {order.customer_name}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" />
                <div>
                  <span className="block text-xs text-stone-400">Tanggal & Status</span>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-stone-900">
                      {formatDateTime(order.created_at)}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold capitalize text-emerald-800">
                      {order.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" />
                <div>
                  <span className="block text-xs text-stone-400">Email</span>
                  <span className="font-medium text-stone-800">
                    {order.customer_email || '—'}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" />
                <div>
                  <span className="block text-xs text-stone-400">Alamat Pengiriman</span>
                  <span className="font-medium text-stone-800">
                    {order.shipping_address || '—'}
                  </span>
                </div>
              </div>

              {order.notes && (
                <div className="flex items-start gap-2.5 sm:col-span-2">
                  <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" />
                  <div>
                    <span className="block text-xs text-stone-400">Catatan</span>
                    <span className="italic text-stone-700">{order.notes}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                Daftar Produk ({order.total_items} item)
              </h3>
              <div className="mt-3 overflow-hidden rounded-xl border border-stone-200/80">
                <table className="min-w-full divide-y divide-stone-100 text-sm">
                  <thead className="bg-stone-50 text-xs font-semibold text-stone-500">
                    <tr>
                      <th className="px-4 py-2.5 text-left">Produk</th>
                      <th className="px-4 py-2.5 text-right">Harga</th>
                      <th className="px-4 py-2.5 text-center">Qty</th>
                      <th className="px-4 py-2.5 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 bg-white">
                    {(order.items ?? []).map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={resolveImageUrl(item.product_image)}
                              alt={item.product_name}
                              onError={(e) => {
                                e.currentTarget.src = FALLBACK_IMAGE;
                              }}
                              className="h-10 w-10 shrink-0 rounded-lg border border-stone-200/80 bg-stone-100 object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-stone-900">
                                {item.product_name}
                              </p>
                              {item.product_category && (
                                <span className="text-xs text-stone-400">
                                  {item.product_category}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right text-stone-600 tabular-nums">
                          {formatCurrency(item.unit_price)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-center font-semibold text-stone-900 tabular-nums">
                          {item.quantity}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-stone-900 tabular-nums">
                          {formatCurrency(item.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-5 flex items-baseline justify-between rounded-xl bg-stone-900 px-5 py-4 text-white">
              <span className="text-sm font-semibold text-stone-300">
                Grand Total ({order.total_items} pcs)
              </span>
              <span className="font-display text-xl font-extrabold tabular-nums">
                {formatCurrency(order.total_amount)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
