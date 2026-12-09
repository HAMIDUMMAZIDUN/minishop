# AI Usage Documentation

## Tools AI yang Digunakan
- **AI Coding Assistant (Gemini / Antigravity)** — digunakan sebagai pendamping referensi untuk mempercepat validasi edge-case pada logic transaksi backend dan state management frontend.

## Contoh Prompt yang Digunakan

### 1. Validasi & Pengurangan Stok Atomik saat Checkout (Laravel)
> "Buatkan contoh logic `OrderController::store` di Laravel menggunakan `DB::transaction` dan `lockForUpdate` untuk memvalidasi array `items` (termasuk menggabungkan `product_id` duplikat), menolak request dengan HTTP 422 jika stok salah satu produk kurang, lalu mengurangi stok dan menyimpan snapshot harga di `order_items`."

### 2. State Cart, Kalkulasi Subtotal & Validasi Stok (React)
> "Bantu review hook `CartContext` di React TypeScript untuk menyimpan cart ke `localStorage`, menghitung `subtotal` dan `totalItems` otomatis dengan `useMemo`, serta memastikan `addToCart` dan `updateQuantity` tidak bisa melebihi `product.stock`."

## Catatan
Struktur proyek, integrasi antar-layer, penyesuaian UI, serta pengujian fungsional (PHPUnit feature test & pengujian manual di browser) tetap direview dan diverifikasi langsung sebelum finalisasi.
