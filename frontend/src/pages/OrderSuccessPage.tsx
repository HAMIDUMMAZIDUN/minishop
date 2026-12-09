import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardList,
  MapPin,
  Receipt,
  User,
} from 'lucide-react';
import { api } from '../services/api';
import type { Order } from '../types';
import {
  FALLBACK_IMAGE,
  formatCurrency,
  formatDateTime,
  resolveImageUrl,
} from '../utils/format';

export function OrderSuccessPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const stateOrder = (location.state as { order?: Order } | null)?.order ?? null;

  const [order, setOrder] = useState<Order | null>(stateOrder);
  const [loading, setLoading] = useState(!stateOrder);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (stateOrder || !id) return;
    let active = true;
    setLoading(true);
    api
      .getOrder(id)
      .then((data) => {
        if (active) setOrder(data);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Order tidak ditemukan.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, stateOrder]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="h-72 animate-pulse rounded-3xl bg-stone-200/70" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-stone-900">
          Ringkasan Order Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-stone-500">{error}</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-sm">
        {/* Confirmation Banner */}
        <div className="border-b border-emerald-100 bg-emerald-50/70 px-6 py-8 text-center sm:px-8">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-stone-900 sm:text-3xl">
            Order Berhasil!
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            Terima kasih, <strong>{order.customer_name}</strong>. Pesanan Anda telah
            tercatat dan stok produk telah diperbarui.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-1.5 text-xs font-bold text-stone-800 tabular-nums">
            <Receipt className="h-3.5 w-3.5 text-emerald-600" />
            {order.order_number}
          </div>
        </div>

        {/* Order Metadata */}
        <div className="grid grid-cols-1 gap-4 border-b border-stone-100 px-6 py-5 text-sm sm:grid-cols-3 sm:px-8">
          <div className="flex items-start gap-2.5">
            <User className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" />
            <div>
              <span className="block text-xs text-stone-400">Pemesan</span>
              <span className="font-semibold text-stone-900">{order.customer_name}</span>
              {order.customer_email && (
                <span className="block text-xs text-stone-500">
                  {order.customer_email}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" />
            <div>
              <span className="block text-xs text-stone-400">Waktu Order</span>
              <span className="font-semibold text-stone-900">
                {formatDateTime(order.created_at)}
              </span>
              <span className="mt-0.5 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold capitalize text-emerald-800">
                {order.status}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" />
            <div>
              <span className="block text-xs text-stone-400">Alamat / Catatan</span>
              <span className="font-medium text-stone-800">
                {order.shipping_address || '—'}
              </span>
              {order.notes && (
                <span className="mt-0.5 block text-xs italic text-stone-500">
                  "{order.notes}"
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Itemized Summary */}
        <div className="px-6 py-6 sm:px-8">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-stone-400">
            Ringkasan Item ({order.total_items} pcs)
          </h2>

          <ul className="mt-4 divide-y divide-stone-100">
            {(order.items ?? []).map((item) => (
              <li key={item.id} className="flex items-center gap-3.5 py-3.5 first:pt-0">
                <img
                  src={resolveImageUrl(item.product_image)}
                  alt={item.product_name}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                  className="h-14 w-14 shrink-0 rounded-xl border border-stone-200/80 bg-stone-100 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-stone-900">
                    {item.product_name}
                  </p>
                  <p className="text-xs text-stone-500 tabular-nums">
                    {formatCurrency(item.unit_price)} × {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-bold text-stone-900 tabular-nums">
                  {formatCurrency(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex items-baseline justify-between rounded-2xl bg-stone-50 px-5 py-4">
            <span className="font-display text-base font-bold text-stone-900">
              Total Order
            </span>
            <span className="font-display text-2xl font-extrabold text-stone-900 tabular-nums">
              {formatCurrency(order.total_amount)}
            </span>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Lanjut Belanja
            </Link>
            <Link
              to="/admin?tab=orders"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:bg-stone-50"
            >
              <ClipboardList className="h-4 w-4" />
              Lihat di Admin Orders
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
