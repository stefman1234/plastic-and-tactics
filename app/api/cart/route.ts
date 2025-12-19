import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

// GET /api/cart - Get user's cart items
export async function GET() {
  try {
    const session = await getSession();

    if (!session?.user) {
      return NextResponse.json({ items: [] });
    }

    const userId = (session.user as any).id;

    const { data: items, error } = await supabaseAdmin
      .from('cart_items')
      .select(`
        id,
        product_id,
        quantity,
        product:products(
          name,
          price,
          images
        )
      `)
      .eq('user_id', userId);

    if (error) {
      console.error('Error fetching cart:', error);
      return NextResponse.json(
        { error: 'Failed to fetch cart' },
        { status: 500 }
      );
    }

    // Transform the data
    const cartItems = (items || []).map((item: any) => ({
      id: item.id,
      product_id: item.product_id,
      name: item.product?.name || 'Unknown Product',
      price: item.product?.price || 0,
      quantity: item.quantity,
      image_url: item.product?.images?.[0],
    }));

    return NextResponse.json({ items: cartItems });
  } catch (error) {
    console.error('Cart GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/cart - Add item to cart
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const userId = (session.user as any).id;
    const body = await request.json();
    const { product_id, quantity = 1 } = body;

    if (!product_id) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    // Check if item already exists in cart
    const { data: existingItem } = await supabaseAdmin
      .from('cart_items')
      .select('*')
      .eq('user_id', userId)
      .eq('product_id', product_id)
      .single();

    if (existingItem) {
      // Update quantity
      const { data: updatedItem, error } = await supabaseAdmin
        .from('cart_items')
        .update({ quantity: existingItem.quantity + quantity })
        .eq('id', existingItem.id)
        .select(`
          id,
          product_id,
          quantity,
          product:products(
            name,
            price,
            images
          )
        `)
        .single();

      if (error) {
        console.error('Error updating cart item:', error);
        return NextResponse.json(
          { error: 'Failed to update cart' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        item: {
          id: updatedItem.id,
          product_id: updatedItem.product_id,
          name: (updatedItem as any).product?.name || 'Unknown Product',
          price: (updatedItem as any).product?.price || 0,
          quantity: updatedItem.quantity,
          image_url: (updatedItem as any).product?.images?.[0],
        },
      });
    }

    // Add new item
    const { data: newItem, error } = await supabaseAdmin
      .from('cart_items')
      .insert({
        user_id: userId,
        product_id,
        quantity,
      })
      .select(`
        id,
        product_id,
        quantity,
        product:products(
          name,
          price,
          images
        )
      `)
      .single();

    if (error) {
      console.error('Error adding to cart:', error);
      return NextResponse.json(
        { error: 'Failed to add to cart' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      item: {
        id: newItem.id,
        product_id: newItem.product_id,
        name: (newItem as any).product?.name || 'Unknown Product',
        price: (newItem as any).product?.price || 0,
        quantity: newItem.quantity,
        image_url: (newItem as any).product?.images?.[0],
      },
    });
  } catch (error) {
    console.error('Cart POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
