<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MiniShopApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_list_search_filter_and_sort_products(): void
    {
        Product::create([
            'name' => 'Wireless Headphones',
            'description' => 'Noise cancelling audio.',
            'price' => 899000,
            'image_url' => '/images/products/headphones.jpg',
            'category' => 'Electronics',
            'stock' => 10,
        ]);

        Product::create([
            'name' => 'Leather Cardholder',
            'description' => 'Slim leather wallet.',
            'price' => 185000,
            'image_url' => '/images/products/cardholder.jpg',
            'category' => 'Accessories',
            'stock' => 5,
        ]);

        $this->getJson('/api/products?search=headphone')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Wireless Headphones');

        $this->getJson('/api/products?category=Accessories')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Leather Cardholder');

        $this->getJson('/api/products?sort=price_asc')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Leather Cardholder')
            ->assertJsonPath('data.1.name', 'Wireless Headphones');

        $this->getJson('/api/categories')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Accessories')
            ->assertJsonPath('data.0.count', 1);
    }

    public function test_admin_can_create_update_and_delete_product(): void
    {
        $createRes = $this->postJson('/api/products', [
            'name' => 'Mechanical Keyboard',
            'description' => 'Tactile switches 75%.',
            'price' => 1150000,
            'image_url' => 'https://example.com/keyboard.jpg',
            'category' => 'Electronics',
            'stock' => 12,
        ]);

        $createRes->assertCreated()
            ->assertJsonPath('data.name', 'Mechanical Keyboard')
            ->assertJsonPath('data.stock', 12);

        $productId = $createRes->json('data.id');

        $this->putJson("/api/products/{$productId}", [
            'name' => 'Mechanical Keyboard Pro',
            'description' => 'Updated description.',
            'price' => 1250000,
            'image_url' => '/images/products/keyboard.jpg',
            'category' => 'Electronics',
            'stock' => 9,
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Mechanical Keyboard Pro')
            ->assertJsonPath('data.price', 1250000)
            ->assertJsonPath('data.stock', 9);

        $this->deleteJson("/api/products/{$productId}")
            ->assertOk();

        $this->assertDatabaseMissing('products', ['id' => $productId]);

        $this->getJson("/api/products/{$productId}")
            ->assertNotFound();
    }

    public function test_product_validation_rejects_invalid_inputs(): void
    {
        $this->postJson('/api/products', [
            'name' => '',
            'description' => '',
            'price' => -500,
            'image_url' => 'not-a-valid-url',
            'category' => '',
            'stock' => -1,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'description', 'price', 'image_url', 'category', 'stock']);
    }

    public function test_checkout_creates_order_and_decrements_stock_atomically(): void
    {
        $p1 = Product::create([
            'name' => 'Smart Desk Lamp',
            'description' => 'LED lamp.',
            'price' => 425000,
            'image_url' => '/images/products/desklamp.jpg',
            'category' => 'Electronics',
            'stock' => 10,
        ]);

        $p2 = Product::create([
            'name' => 'Stainless Tumbler',
            'description' => '600ml tumbler.',
            'price' => 219000,
            'image_url' => '/images/products/tumbler.jpg',
            'category' => 'Home & Living',
            'stock' => 5,
        ]);

        $response = $this->postJson('/api/orders', [
            'customer_name' => 'Budi Santoso',
            'customer_email' => 'budi@example.com',
            'shipping_address' => 'Jl. Sudirman No. 10, Jakarta',
            'items' => [
                ['product_id' => $p1->id, 'quantity' => 2],
                ['product_id' => $p2->id, 'quantity' => 3],
            ],
        ]);

        $expectedTotal = (425000 * 2) + (219000 * 3);

        $response->assertCreated()
            ->assertJsonPath('data.customer_name', 'Budi Santoso')
            ->assertJsonPath('data.total_items', 5)
            ->assertJsonPath('data.total_amount', $expectedTotal)
            ->assertJsonCount(2, 'data.items');

        $this->assertSame(8, $p1->fresh()->stock);
        $this->assertSame(2, $p2->fresh()->stock);

        $orderId = $response->json('data.id');
        $orderNumber = $response->json('data.order_number');

        // Historical order remains intact even if a product is deleted later.
        $this->deleteJson("/api/products/{$p1->id}")->assertOk();

        $this->getJson("/api/orders/{$orderId}")
            ->assertOk()
            ->assertJsonPath('data.order_number', $orderNumber)
            ->assertJsonCount(2, 'data.items');

        $this->getJson('/api/orders?search=Budi')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    public function test_checkout_fails_when_stock_insufficient_and_rolls_back_all_changes(): void
    {
        $p1 = Product::create([
            'name' => 'Knit Sneakers',
            'description' => 'Running shoes.',
            'price' => 675000,
            'image_url' => '/images/products/sneakers.jpg',
            'category' => 'Fashion',
            'stock' => 3,
        ]);

        $p2 = Product::create([
            'name' => 'Tech Backpack',
            'description' => '20L backpack.',
            'price' => 590000,
            'image_url' => '/images/products/backpack.jpg',
            'category' => 'Accessories',
            'stock' => 5,
        ]);

        // Request valid qty for p2, excessive qty for p1.
        $this->postJson('/api/orders', [
            'customer_name' => 'Siti Aminah',
            'items' => [
                ['product_id' => $p2->id, 'quantity' => 2],
                ['product_id' => $p1->id, 'quantity' => 4],
            ],
        ])->assertUnprocessable();

        // Duplicate product_id entries summing beyond stock must also fail.
        $this->postJson('/api/orders', [
            'customer_name' => 'Siti Aminah',
            'items' => [
                ['product_id' => $p1->id, 'quantity' => 2],
                ['product_id' => $p1->id, 'quantity' => 2],
            ],
        ])->assertUnprocessable();

        // Neither product stock should have changed, and no order should exist.
        $this->assertSame(3, $p1->fresh()->stock);
        $this->assertSame(5, $p2->fresh()->stock);
        $this->assertSame(0, Order::count());
    }
}
