<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Database\Seeder;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        if (Order::exists()) {
            return;
        }

        $headphones = Product::where('name', 'AeroSound Pro Wireless Headphones')->first();
        $cardholder = Product::where('name', 'Orbit Minimalist Leather Cardholder')->first();
        $coffeeSet = Product::where('name', 'Kanso Ceramic Pour-Over Coffee Set')->first();
        $tumbler = Product::where('name', 'Vela Insulated Stainless Tumbler 600ml')->first();

        if ($headphones && $cardholder) {
            $order1 = Order::create([
                'order_number' => 'ORD-20261208-A1042',
                'customer_name' => 'Raka Pratama',
                'customer_email' => 'raka.pratama@example.com',
                'shipping_address' => 'Jl. Kemang Raya No. 18, Jakarta Selatan',
                'notes' => 'Mohon dipacking dengan bubble wrap ekstra.',
                'total_items' => 2,
                'total_amount' => $headphones->price + $cardholder->price,
                'status' => 'confirmed',
                'created_at' => now()->subDay(),
                'updated_at' => now()->subDay(),
            ]);

            $order1->items()->createMany([
                [
                    'product_id' => $headphones->id,
                    'product_name' => $headphones->name,
                    'product_category' => $headphones->category,
                    'product_image' => $headphones->image_url,
                    'unit_price' => $headphones->price,
                    'quantity' => 1,
                    'subtotal' => $headphones->price,
                ],
                [
                    'product_id' => $cardholder->id,
                    'product_name' => $cardholder->name,
                    'product_category' => $cardholder->category,
                    'product_image' => $cardholder->image_url,
                    'unit_price' => $cardholder->price,
                    'quantity' => 1,
                    'subtotal' => $cardholder->price,
                ],
            ]);
        }

        if ($coffeeSet && $tumbler) {
            $order2 = Order::create([
                'order_number' => 'ORD-20261209-B2089',
                'customer_name' => 'Nadia Putri',
                'customer_email' => 'nadia.putri@example.com',
                'shipping_address' => 'Jl. Dago Asri No. 7, Bandung',
                'notes' => null,
                'total_items' => 3,
                'total_amount' => $coffeeSet->price + ($tumbler->price * 2),
                'status' => 'confirmed',
                'created_at' => now()->subHours(4),
                'updated_at' => now()->subHours(4),
            ]);

            $order2->items()->createMany([
                [
                    'product_id' => $coffeeSet->id,
                    'product_name' => $coffeeSet->name,
                    'product_category' => $coffeeSet->category,
                    'product_image' => $coffeeSet->image_url,
                    'unit_price' => $coffeeSet->price,
                    'quantity' => 1,
                    'subtotal' => $coffeeSet->price,
                ],
                [
                    'product_id' => $tumbler->id,
                    'product_name' => $tumbler->name,
                    'product_category' => $tumbler->category,
                    'product_image' => $tumbler->image_url,
                    'unit_price' => $tumbler->price,
                    'quantity' => 2,
                    'subtotal' => $tumbler->price * 2,
                ],
            ]);
        }
    }
}
