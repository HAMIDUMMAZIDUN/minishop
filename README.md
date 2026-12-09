# MiniShop — Product Catalog & Cart

Aplikasi web e-commerce ringan untuk katalog produk, keranjang belanja, checkout dengan pengurangan stok otomatis, serta panel admin untuk mengelola produk dan memantau order.

### Live Demo (Vercel)
- **Frontend (Web App)**: https://minishop-tau-peach.vercel.app
- **Admin Panel**: https://minishop-tau-peach.vercel.app/admin
- **Backend REST API**: https://minishop-api.vercel.app/api/products

## 1. Overview Aplikasi

Fitur utama yang tersedia:
- **Product Catalog**: Daftar produk lengkap (gambar, nama, harga, kategori, deskripsi singkat, stok), pencarian berdasarkan nama, filter kategori, pengurutan harga/nama, serta modal & halaman detail produk.
- **Shopping Cart**: Tambah/kurangi item, kalkulasi subtotal & total otomatis, validasi quantity agar tidak melebihi stok tersedia, serta persistensi otomatis di `localStorage` (bonus).
- **Checkout**: Pembuatan order langsung ke database secara transaksional, pengurangan stok produk otomatis, dan halaman konfirmasi **"Order Berhasil"** beserta ringkasan order.
- **Admin Panel (`/admin`)**:
  - CRUD Produk (tambah, edit, hapus dengan validasi input).
  - Daftar Order & Modal Detail Order (riwayat item tetap terjaga meskipun produk dihapus di kemudian hari).

---

## 2. Tech Stack & Alasan Pemilihan

| Layer | Teknologi | Alasan Singkat |
| --- | --- | --- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router | Build cepat, responsif di mobile & desktop, type-safe, dan state management cart berbasis React Context + `localStorage` lebih ringan tanpa kompleksitas SSR hydration. |
| **Backend** | Laravel 12 (PHP 8.2+) — REST API | Struktur MVC & FormRequest validation yang rapi, Eloquent ORM, serta dukungan transaksi atomik (`DB::transaction` + `lockForUpdate`) untuk menjaga konsistensi stok saat checkout. |
| **Database** | SQLite (default lokal), kompatibel PostgreSQL/MySQL | Zero-config sehingga reviewer dapat langsung menjalankan migrasi & seeder tanpa setup server database tambahan; migration tetap menggunakan Schema Builder standar Laravel. |

---

## 3. Cara Menjalankan Project Lokal

### Prasyarat
- PHP >= 8.2 (ekstensi `pdo_sqlite`, `mbstring`, `openssl`, `curl`, `fileinfo`)
- Composer
- Node.js >= 18 & npm

### A. Setup Backend (Laravel API)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Pastikan file database SQLite tersedia (Windows PowerShell):
```powershell
New-Item -ItemType File -Path database\database.sqlite -Force
```
*(macOS/Linux: `touch database/database.sqlite`)*

Jalankan migrasi & seeder (mengisi **10 produk dummy** di 4 kategori + **2 contoh order**):
```bash
php artisan migrate:fresh --seed
```

Jalankan server API (default `http://127.0.0.1:8000`):
```bash
php artisan serve
```

Menjalankan automated feature test:
```bash
php artisan test
```

### B. Setup Frontend (React + Vite)
Buka terminal baru:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Aplikasi dapat diakses melalui `http://localhost:5173`.
- Storefront / Katalog: `http://localhost:5173/`
- Keranjang & Checkout: `http://localhost:5173/cart`
- Admin Panel (Produk & Order): `http://localhost:5173/admin`

> **Konfigurasi Env Frontend (`frontend/.env`)**:
> `VITE_API_BASE_URL=http://127.0.0.1:8000/api`

---

## 4. Daftar Endpoint API

Base URL lokal: `http://127.0.0.1:8000/api`

| Method | Endpoint | Deskripsi |
| --- | --- | --- |
| `GET` | `/products` | Ambil daftar produk. Mendukung query `?search=`, `?category=`, `?sort=` (`newest`, `price_asc`, `price_desc`, `name_asc`). |
| `GET` | `/categories` | Ambil daftar kategori beserta jumlah produk per kategori. |
| `GET` | `/products/{id}` | Ambil detail satu produk. |
| `POST` | `/products` | Tambah produk baru (Admin). |
| `PUT` | `/products/{id}` | Perbarui data produk (Admin). |
| `DELETE` | `/products/{id}` | Hapus produk (Admin). |
| `GET` | `/orders` | Ambil daftar semua order (Admin). Mendukung `?search=` (nomor order / nama pemesan). |
| `GET` | `/orders/{id}` | Ambil detail satu order beserta daftar item. |
| `POST` | `/orders` | Proses checkout: validasi stok, kurangi stok atomik, dan buat order baru. |

### Contoh Request & Response Singkat

**1. Tambah Produk — `POST /api/products`**
```json
// Request
{
  "name": "Minimalist Desk Mat",
  "description": "Alas meja bahan wool felt anti-slip ukuran 80x40cm.",
  "price": 175000,
  "image_url": "https://example.com/desk-mat.jpg",
  "category": "Accessories",
  "stock": 15
}

// Response (201 Created)
{
  "message": "Produk berhasil ditambahkan.",
  "data": {
    "id": 11,
    "name": "Minimalist Desk Mat",
    "price": 175000,
    "category": "Accessories",
    "stock": 15
  }
}
```

**2. Checkout — `POST /api/orders`**
```json
// Request
{
  "customer_name": "Budi Santoso",
  "customer_email": "budi@example.com",
  "shipping_address": "Jl. Sudirman No. 10, Jakarta",
  "items": [
    { "product_id": 1, "quantity": 2 }
  ]
}

// Response (201 Created)
{
  "message": "Order berhasil dibuat.",
  "data": {
    "id": 3,
    "order_number": "ORD-20261209-X9K2A",
    "customer_name": "Budi Santoso",
    "total_items": 2,
    "total_amount": 1798000,
    "status": "confirmed",
    "items": [
      {
        "product_id": 1,
        "product_name": "AeroSound Pro Wireless Headphones",
        "unit_price": 899000,
        "quantity": 2,
        "subtotal": 1798000
      }
    ]
  }
}
```

Jika stok tidak mencukupi, API mengembalikan status `422 Unprocessable Entity` dan seluruh perubahan di-rollback.

---

## 5. Known Limitations

- **Belum ada autentikasi & otorisasi Admin**: Rute `/admin` dan endpoint CRUD produk dapat diakses langsung tanpa login agar mudah dievaluasi, namun untuk produksi perlu middleware autentikasi (mis. Laravel Sanctum) dan role guard.
- **Belum ada integrasi payment gateway & ongkir**: Checkout langsung mencatat order dengan status `confirmed` sesuai ruang lingkup study case.
- **Gambar produk berbasis URL/path**: Admin memasukkan URL gambar (belum menyediakan upload file multipart ke cloud/local storage).
- **Belum ada server-side pagination**: Daftar produk dan order masih dimuat langsung untuk skala katalog kecil; untuk data besar perlu pagination dan caching.
- **Database demo di Vercel menggunakan SQLite serverless (`/tmp/database.sqlite`)**: Perubahan data pada demo Vercel bersifat sementara saat *cold start*; untuk persistensi permanen di production tinggal mengarahkan variabel `DB_CONNECTION` ke PostgreSQL/MySQL terkelola.
