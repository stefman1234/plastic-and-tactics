import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

// GET /api/products - Get all products (public)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const inStock = searchParams.get('in_stock');

    let query = supabaseAdmin
      .from('products')
      .select(`
        *,
        category:categories!products_category_id_fkey(id, name, slug)
      `)
      .order('created_at', { ascending: false });

    if (category) {
      query = query.eq('category_id', category);
    }

    if (inStock === 'true') {
      query = query.gt('stock_quantity', 0);
    }

    const { data: products, error } = await query;

    if (error) {
      console.error('Error fetching products:', error);
      return NextResponse.json(
        { error: 'Failed to fetch products' },
        { status: 500 }
      );
    }

    return NextResponse.json({ products });
  } catch (error) {
    console.error('Products GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/products - Create new product (admin/staff only)
export async function POST(request: NextRequest) {
  try {
    // Require admin or staff role
    await requireRole(['admin', 'staff']);

    const body = await request.json();
    const {
      name,
      description,
      price,
      category_id,
      stock_quantity,
      sku,
      images,
      specifications,
      is_active,
    } = body;

    // Validate required fields
    if (!name || !price || !category_id) {
      return NextResponse.json(
        { error: 'Missing required fields: name, price, category_id' },
        { status: 400 }
      );
    }

    const { data: product, error } = await supabaseAdmin
      .from('products')
      .insert({
        name,
        description,
        price: parseFloat(price),
        category_id,
        stock_quantity: stock_quantity || 0,
        sku,
        images: images || [],
        specifications: specifications || {},
        is_active: is_active ?? true,
      })
      .select(`
        *,
        category:categories!products_category_id_fkey(id, name, slug)
      `)
      .single();

    if (error) {
      console.error('Error creating product:', error);
      return NextResponse.json(
        { error: 'Failed to create product' },
        { status: 500 }
      );
    }

    return NextResponse.json({ product }, { status: 201 });
  } catch (error: any) {
    if (error.message === 'Unauthorized' || error.message?.includes('Forbidden')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.error('Product POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
