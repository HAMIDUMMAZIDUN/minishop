<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:150'],
            'description' => ['required', 'string', 'max:2000'],
            'price' => ['required', 'integer', 'min:0'],
            'image_url' => [
                'nullable',
                'string',
                'max:500',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if ($value === null || trim((string) $value) === '') {
                        return;
                    }
                    $trimmed = trim((string) $value);
                    $isHttpUrl = filter_var($trimmed, FILTER_VALIDATE_URL) !== false
                        && preg_match('/^https?:\/\//i', $trimmed) === 1;
                    $isLocalImage = str_starts_with($trimmed, '/images/');

                    if (! $isHttpUrl && ! $isLocalImage) {
                        $fail('URL gambar harus berupa URL http/https yang valid atau path /images/...');
                    }
                },
            ],
            'category' => ['required', 'string', 'min:2', 'max:80'],
            'stock' => ['required', 'integer', 'min:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama produk wajib diisi.',
            'description.required' => 'Deskripsi produk wajib diisi.',
            'price.required' => 'Harga produk wajib diisi.',
            'price.integer' => 'Harga produk harus berupa angka bulat.',
            'price.min' => 'Harga produk tidak boleh negatif.',
            'category.required' => 'Kategori produk wajib diisi.',
            'stock.required' => 'Stok produk wajib diisi.',
            'stock.integer' => 'Stok produk harus berupa angka bulat.',
            'stock.min' => 'Stok produk tidak boleh negatif.',
        ];
    }
}
