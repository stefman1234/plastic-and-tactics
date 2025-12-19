import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

// PUT /api/cart/[id] - Update cart item quantity
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const userId = (session.user as any).id;
    const body = await request.json();
    const { quantity } = body;

    if (quantity === undefined || quantity < 0) {
      return NextResponse.json(
        { error: 'Valid quantity is required' },
        { status: 400 }
      );
    }

    // Verify the cart item belongs to the user
    const { data: existingItem } = await supabaseAdmin
      .from('cart_items')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (!existingItem) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    if (quantity === 0) {
      // Delete if quantity is 0
      const { error } = await supabaseAdmin
        .from('cart_items')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting cart item:', error);
        return NextResponse.json(
          { error: 'Failed to remove item' },
          { status: 500 }
        );
      }

      return NextResponse.json({ message: 'Item removed' });
    }

    // Update quantity
    const { data: updatedItem, error } = await supabaseAdmin
      .from('cart_items')
      .update({ quantity })
      .eq('id', id)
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
  } catch (error) {
    console.error('Cart PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/cart/[id] - Remove item from cart
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const userId = (session.user as any).id;

    // Verify the cart item belongs to the user
    const { data: existingItem } = await supabaseAdmin
      .from('cart_items')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (!existingItem) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    const { error } = await supabaseAdmin
      .from('cart_items')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting cart item:', error);
      return NextResponse.json(
        { error: 'Failed to remove item' },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: 'Item removed successfully' });
  } catch (error) {
    console.error('Cart DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
