<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'app' => 'MiniShop REST API',
        'status' => 'ok',
        'endpoints' => [
            'GET /api/health',
            'GET /api/products',
            'GET /api/categories',
            'GET /api/products/{id}',
            'POST /api/products',
            'PUT /api/products/{id}',
            'DELETE /api/products/{id}',
            'GET /api/orders',
            'GET /api/orders/{id}',
            'POST /api/orders',
        ],
    ]);
});
