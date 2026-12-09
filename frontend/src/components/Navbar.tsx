import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Menu,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Store,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';

export function Navbar() {
  const { totalItems, openDrawer } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-stone-900 text-white'
        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-stone-900 transition hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white shadow-sm">
            <ShoppingBag className="h-4.5 w-4.5" />
          </span>
          <div className="leading-none">
            <span className="font-display text-lg font-extrabold tracking-tight">
              MiniShop
            </span>
            <span className="hidden text-[11px] font-medium text-stone-400 sm:block">
              Curated Essentials
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            <Store className="h-4 w-4" />
            Katalog
          </NavLink>
          <NavLink to="/cart" className={navLinkClass}>
            <ShoppingCart className="h-4 w-4" />
            Keranjang
          </NavLink>
          <NavLink to="/admin" className={navLinkClass}>
            <ShieldCheck className="h-4 w-4" />
            Admin Panel
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openDrawer}
            className="relative inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-semibold text-stone-900 shadow-xs transition hover:border-stone-300 hover:bg-stone-50"
            aria-label="Buka keranjang belanja"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span
              className={`tabular-nums inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold ${
                totalItems > 0
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-500'
              }`}
            >
              {totalItems}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 text-stone-700 transition hover:bg-stone-100 md:hidden"
            aria-label="Toggle menu navigasi"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            <NavLink
              to="/"
              end
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              <Store className="h-4 w-4" />
              Katalog Produk
            </NavLink>
            <NavLink
              to="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              <ShoppingCart className="h-4 w-4" />
              Keranjang ({totalItems})
            </NavLink>
            <NavLink
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Panel
            </NavLink>
          </nav>
        </div>
      )}
    </header>
  );
}
