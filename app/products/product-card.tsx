'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/lib/stores/cart-store';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  images: string[];
  category: {
    name: string;
    slug: string;
  };
}

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const inStock = product.stock_quantity > 0;
  const imageUrl = product.images?.[0] || '/placeholder-product.jpg';
  const [isAdding, setIsAdding] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = async () => {
    setIsAdding(true);
    try {
      await addItem({
        product_id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        image_url: imageUrl,
      });
    } catch (error) {
      console.error('Failed to add to cart:', error);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Card className="flex flex-col h-full">
      <Link href={`/products/${product.id}`}>
        <div className="aspect-square bg-slate-200 rounded-t-lg overflow-hidden">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/placeholder-product.jpg';
            }}
          />
        </div>
      </Link>

      <CardHeader className="flex-grow">
        <div className="text-xs text-slate-500 mb-1">{product.category.name}</div>
        <Link href={`/products/${product.id}`}>
          <CardTitle className="text-lg hover:text-blue-600 transition-colors">
            {product.name}
          </CardTitle>
        </Link>
        <CardDescription className="line-clamp-2">
          {product.description}
        </CardDescription>
      </CardHeader>

      <CardFooter className="flex flex-col gap-2">
        <div className="flex justify-between items-center w-full">
          <span className="text-2xl font-bold text-slate-900">
            £{product.price.toFixed(2)}
          </span>
          {inStock ? (
            <span className="text-sm text-green-600 font-medium">In Stock</span>
          ) : (
            <span className="text-sm text-red-600 font-medium">Out of Stock</span>
          )}
        </div>

        <Button
          className="w-full"
          disabled={!inStock || isAdding}
          onClick={handleAddToCart}
        >
          {isAdding ? 'Adding...' : inStock ? 'Add to Cart' : 'Out of Stock'}
        </Button>
      </CardFooter>
    </Card>
  );
}
