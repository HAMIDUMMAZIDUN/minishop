# MiniShop — Backend (Laravel REST API)

Dokumentasi lengkap aplikasi (overview, tech stack, daftar API, dan known limitations) tersedia di [README utama](../README.md).

## Menjalankan Backend Lokal
```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve
```

Menjalankan automated feature test:
```bash
php artisan test
```
