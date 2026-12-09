<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'price',
        'image_url',
        'category',
        'stock',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'stock' => 'integer',
        ];
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        if (! $term || trim($term) === '') {
            return $query;
        }

        $needle = '%'.mb_strtolower(trim($term)).'%';

        return $query->whereRaw('LOWER(name) LIKE ?', [$needle]);
    }

    public function scopeCategory(Builder $query, ?string $category): Builder
    {
        if (! $category || trim($category) === '' || mb_strtolower(trim($category)) === 'all') {
            return $query;
        }

        return $query->whereRaw('LOWER(category) = ?', [mb_strtolower(trim($category))]);
    }
}
