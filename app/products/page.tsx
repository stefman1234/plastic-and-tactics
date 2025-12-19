import { supabaseAdmin } from '@/lib/supabase';
import { ProductCard } from './product-card';

async function getProducts(categorySlug?: string) {
  let query = supabaseAdmin
    .from('products')
    .select(`
      *,
      category:categories!products_category_id_fkey(id, name, slug)
    `)
    .eq('is_active', true);

  // Filter by category if provided
  if (categorySlug) {
    // First get the category ID from the slug
    const { data: category } = await supabaseAdmin
      .from('categories')
      .select('id')
      .eq('slug', categorySlug)
      .single();

    if (category) {
      query = query.eq('category_id', category.id);
    }
  }

  const { data: products, error } = await query.order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }

  return products || [];
}

async function getCategories() {
  const { data: categories, error } = await supabaseAdmin
    .from('categories')
    .select('*')
    .order('name');

  if (error) {
    console.error('Error fetching categories:', error);
    return [];
  }

  return categories || [];
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const categorySlug = params.category;
  const [products, categories] = await Promise.all([
    getProducts(categorySlug),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Shop</h1>
          <p className="text-slate-600 mt-2">
            Browse our collection of Warhammer miniatures, paints, and accessories
          </p>
        </div>

        {/* Category Filter */}
        {categories.length > 0 && (
          <div className="mb-8">
            <div className="flex flex-wrap gap-2">
              <a
                href="/products"
                className={`px-4 py-2 rounded-md transition-colors ${
                  !categorySlug
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                }`}
              >
                All Products
              </a>
              {categories.map((category) => (
                <a
                  key={category.id}
                  href={`/products?category=${category.slug}`}
                  className={`px-4 py-2 rounded-md transition-colors ${
                    categorySlug === category.slug
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {category.name}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Products Grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-500 text-lg">No products available at the moment.</p>
            <p className="text-slate-400 mt-2">Check back soon for new items!</p>
          </div>
        )}
      </div>
    </div>
  );
}
