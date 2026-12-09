<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Product::query()
            ->search($request->query('search'))
            ->category($request->query('category'));

        match ($request->query('sort')) {
            'price_asc' => $query->orderBy('price')->orderBy('id'),
            'price_desc' => $query->orderByDesc('price')->orderBy('id'),
            'name_asc' => $query->orderBy('name'),
            default => $query->orderByDesc('created_at')->orderByDesc('id'),
        };

        return response()->json([
            'data' => $query->get(),
        ]);
    }

    public function categories(): JsonResponse
    {
        $categories = Product::query()
            ->select('category')
            ->selectRaw('COUNT(*) as count')
            ->groupBy('category')
            ->orderBy('category')
            ->get()
            ->map(fn ($row) => [
                'name' => $row->category,
                'count' => (int) $row->count,
            ])
            ->values();

        return response()->json([
            'data' => $categories,
        ]);
    }

    public function show(Product $product): JsonResponse
    {
        return response()->json([
            'data' => $product,
        ]);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['name'] = trim($data['name']);
        $data['category'] = trim($data['category']);
        $data['description'] = trim($data['description']);
        $data['image_url'] = isset($data['image_url']) && trim($data['image_url']) !== ''
            ? trim($data['image_url'])
            : null;

        $product = Product::create($data);

        return response()->json([
            'message' => 'Produk berhasil ditambahkan.',
            'data' => $product,
        ], 201);
    }

    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $data = $request->validated();
        $data['name'] = trim($data['name']);
        $data['category'] = trim($data['category']);
        $data['description'] = trim($data['description']);
        $data['image_url'] = isset($data['image_url']) && trim($data['image_url']) !== ''
            ? trim($data['image_url'])
            : null;

        $product->update($data);

        return response()->json([
            'message' => 'Produk berhasil diperbarui.',
            'data' => $product->fresh(),
        ]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return response()->json([
            'message' => 'Produk berhasil dihapus.',
        ]);
    }
}
