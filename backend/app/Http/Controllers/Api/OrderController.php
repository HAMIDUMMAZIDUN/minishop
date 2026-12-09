<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Order::query()
            ->withCount('items')
            ->with('items')
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        $search = $request->query('search');
        if (is_string($search) && trim($search) !== '') {
            $needle = '%'.mb_strtolower(trim($search)).'%';
            $query->where(function ($q) use ($needle) {
                $q->whereRaw('LOWER(order_number) LIKE ?', [$needle])
                    ->orWhereRaw('LOWER(customer_name) LIKE ?', [$needle]);
            });
        }

        return response()->json([
            'data' => $query->get(),
        ]);
    }

    public function show(Order $order): JsonResponse
    {
        $order->load('items')->loadCount('items');

        return response()->json([
            'data' => $order,
        ]);
    }

    public function store(StoreOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();

        // Aggregate duplicate product_id entries so stock limits cannot be bypassed.
        $requestedByProduct = [];
        foreach ($validated['items'] as $entry) {
            $productId = (int) $entry['product_id'];
            $qty = (int) $entry['quantity'];
            $requestedByProduct[$productId] = ($requestedByProduct[$productId] ?? 0) + $qty;
        }

        $order = DB::transaction(function () use ($validated, $requestedByProduct) {
            $productIds = array_keys($requestedByProduct);
            sort($productIds);

            $products = Product::query()
                ->whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $stockErrors = [];
            foreach ($requestedByProduct as $productId => $qty) {
                $product = $products->get($productId);
                if (! $product) {
                    $stockErrors["items.{$productId}"] = ["Produk dengan ID {$productId} tidak ditemukan."];
                    continue;
                }

                if ($product->stock < $qty) {
                    $stockErrors["items.{$productId}"] = [
                        "Stok \"{$product->name}\" tidak mencukupi (tersedia: {$product->stock}, diminta: {$qty}).",
                    ];
                }
            }

            if (! empty($stockErrors)) {
                throw ValidationException::withMessages($stockErrors);
            }

            $totalItems = 0;
            $totalAmount = 0;
            $lineItems = [];

            foreach ($requestedByProduct as $productId => $qty) {
                /** @var Product $product */
                $product = $products->get($productId);
                $subtotal = $product->price * $qty;

                $product->decrement('stock', $qty);

                $totalItems += $qty;
                $totalAmount += $subtotal;

                $lineItems[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_category' => $product->category,
                    'product_image' => $product->image_url,
                    'unit_price' => $product->price,
                    'quantity' => $qty,
                    'subtotal' => $subtotal,
                ];
            }

            $order = Order::create([
                'order_number' => Order::generateOrderNumber(),
                'customer_name' => trim($validated['customer_name']),
                'customer_email' => isset($validated['customer_email']) && trim($validated['customer_email']) !== ''
                    ? trim($validated['customer_email'])
                    : null,
                'shipping_address' => isset($validated['shipping_address']) && trim($validated['shipping_address']) !== ''
                    ? trim($validated['shipping_address'])
                    : null,
                'notes' => isset($validated['notes']) && trim($validated['notes']) !== ''
                    ? trim($validated['notes'])
                    : null,
                'total_items' => $totalItems,
                'total_amount' => $totalAmount,
                'status' => 'confirmed',
            ]);

            $order->items()->createMany($lineItems);

            return $order->load('items')->loadCount('items');
        });

        return response()->json([
            'message' => 'Order berhasil dibuat.',
            'data' => $order,
        ], 201);
    }
}
