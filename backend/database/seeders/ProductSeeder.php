<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'name' => 'AeroSound Pro Wireless Headphones',
                'description' => 'Active noise-cancelling over-ear headphones dengan daya tahan baterai hingga 40 jam, driver 40mm jernih, dan bantalan memory foam yang nyaman dipakai seharian.',
                'price' => 899000,
                'image_url' => '/images/products/headphones.jpg',
                'category' => 'Electronics',
                'stock' => 14,
            ],
            [
                'name' => 'KeyCraft 75% Mechanical Keyboard',
                'description' => 'Keyboard mekanikal compact layout 75% dengan casing aluminium CNC, hot-swappable PCB, tactile switch yang halus, serta koneksi tri-mode (Bluetooth, 2.4GHz, USB-C).',
                'price' => 1150000,
                'image_url' => '/images/products/keyboard.jpg',
                'category' => 'Electronics',
                'stock' => 8,
            ],
            [
                'name' => 'Lumina Smart Desk Lamp',
                'description' => 'Lampu meja LED bergaya minimalis dengan pengaturan suhu warna stepless (2700K–6500K), indeks CRI 95+, dan bantalan wireless charging 15W di bagian alas.',
                'price' => 425000,
                'image_url' => '/images/products/desklamp.jpg',
                'category' => 'Electronics',
                'stock' => 18,
            ],
            [
                'name' => 'Nordic Heavyweight Pullover Hoodie',
                'description' => 'Hoodie oversized berbahan 420gsm combed cotton French terry yang lembut dan terstruktur, dilengkapi potongan drop-shoulder rileks serta jahitan ganda yang awet.',
                'price' => 389000,
                'image_url' => '/images/products/hoodie.jpg',
                'category' => 'Fashion',
                'stock' => 22,
            ],
            [
                'name' => 'UrbanStride Knit Sneakers',
                'description' => 'Sneakers harian berbahan engineered knit yang ringan dan breathable, dipadukan dengan midsole EVA responsif serta outsole karet anti-slip untuk mobilitas tinggi.',
                'price' => 675000,
                'image_url' => '/images/products/sneakers.jpg',
                'category' => 'Fashion',
                'stock' => 3,
            ],
            [
                'name' => 'Solis Matte Polarized Sunglasses',
                'description' => 'Kacamata hitam ringan berbahan bio-acetate dengan lensa polarized UV400 yang meredam silau secara optimal untuk aktivitas luar ruangan.',
                'price' => 295000,
                'image_url' => '/images/products/sunglasses.jpg',
                'category' => 'Fashion',
                'stock' => 0,
            ],
            [
                'name' => 'Kanso Ceramic Pour-Over Coffee Set',
                'description' => 'Set dripper V60 dan server keramik buatan tangan dengan glasir matte natural, dirancang untuk menjaga stabilitas suhu seduhan kopi single-origin.',
                'price' => 349000,
                'image_url' => '/images/products/coffee-set.jpg',
                'category' => 'Home & Living',
                'stock' => 11,
            ],
            [
                'name' => 'Vela Insulated Stainless Tumbler 600ml',
                'description' => 'Tumbler stainless steel 304 double-wall vacuum insulated yang mampu menjaga minuman dingin hingga 24 jam dan panas hingga 12 jam tanpa embun di permukaan luar.',
                'price' => 219000,
                'image_url' => '/images/products/tumbler.jpg',
                'category' => 'Home & Living',
                'stock' => 30,
            ],
            [
                'name' => 'Nomad Water-Resistant Tech Backpack',
                'description' => 'Ransel komuter 20L tahan percikan air dengan kompartemen laptop 16 inci berlapis busa, saku tersembunyi untuk paspor, serta ritsleting tahan cuaca.',
                'price' => 590000,
                'image_url' => '/images/products/backpack.jpg',
                'category' => 'Accessories',
                'stock' => 9,
            ],
            [
                'name' => 'Orbit Minimalist Leather Cardholder',
                'description' => 'Dompet kartu ramping berbahan kulit full-grain vegetable-tanned dengan proteksi RFID dan slot tarik cepat untuk menyimpan hingga 6 kartu esensial.',
                'price' => 185000,
                'image_url' => '/images/products/cardholder.jpg',
                'category' => 'Accessories',
                'stock' => 25,
            ],
        ];

        foreach ($products as $product) {
            Product::updateOrCreate(
                ['name' => $product['name']],
                $product
            );
        }
    }
}
