import { notFound } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';

async function getProduct(id: string) {
  const { data: product, error } = await supabaseAdmin
    .from('products')
    .select(`
      *,
      category:categories(id, name, slug)
    `)
    .eq('id', id)
    .eq('is_active', true)
    .single();

  if (error || !product) {
    return null;
  }

  return product;
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const inStock = product.stock_quantity > 0;
  const imageUrl = product.images?.[0] || '/placeholder-product.jpg';

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm">
          <Link href="/products" className="text-blue-600 hover:text-blue-700">
            Products
          </Link>
          <span className="mx-2 text-slate-400">/</span>
          <Link
            href={`/products?category=${product.category.slug}`}
            className="text-blue-600 hover:text-blue-700"
          >
            {product.category.name}
          </Link>
          <span className="mx-2 text-slate-400">/</span>
          <span className="text-slate-600">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Product Images */}
          <div>
            <Card>
              <CardContent className="p-6">
                <div className="aspect-square bg-slate-200 rounded-lg overflow-hidden">
                  <img
                    src={imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/placeholder-product.jpg';
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Product Info */}
          <div>
            <div className="mb-2">
              <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                {product.category.name}
              </span>
            </div>

            <h1 className="text-4xl font-bold text-slate-900 mb-4">{product.name}</h1>

            <div className="mb-6">
              <span className="text-4xl font-bold text-slate-900">
                £{product.price.toFixed(2)}
              </span>
            </div>

            <div className="mb-6">
              {inStock ? (
                <div className="flex items-center text-green-600">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="font-medium">
                    In Stock ({product.stock_quantity} available)
                  </span>
                </div>
              ) : (
                <div className="flex items-center text-red-600">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="font-medium">Out of Stock</span>
                </div>
              )}
            </div>

            {product.sku && (
              <div className="mb-6 text-sm text-slate-500">SKU: {product.sku}</div>
            )}

            <div className="mb-8">
              <Button
                size="lg"
                className="w-full sm:w-auto px-8"
                disabled={!inStock}
                onClick={() => {
                  // Add to cart functionality will be implemented later
                  console.log('Add to cart:', product.id);
                }}
              >
                {inStock ? 'Add to Cart' : 'Out of Stock'}
              </Button>
            </div>

            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-slate-900 mb-4">Description</h2>
                <div className="prose prose-slate max-w-none">
                  <p className="text-slate-600 whitespace-pre-line">
                    {product.description || 'No description available.'}
                  </p>
                </div>

                {product.specifications && Object.keys(product.specifications).length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold text-slate-900 mb-3">
                      Specifications
                    </h3>
                    <dl className="space-y-2">
                      {Object.entries(product.specifications).map(([key, value]) => (
                        <div key={key} className="flex">
                          <dt className="font-medium text-slate-700 w-1/3">{key}:</dt>
                          <dd className="text-slate-600 w-2/3">{String(value)}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
