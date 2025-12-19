import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

// PUT /api/admin/tables/[id] - Update gaming table
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole(['admin', 'staff']);

    const body = await request.json();
    const { name, size, game_types, max_players, status, zone } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    const tableData = {
      name,
      size: size || null,
      game_types: game_types || [],
      max_players: max_players || 2,
      status: status || 'available',
      zone: zone || null,
    };

    const { data: table, error } = await supabaseAdmin
      .from('gaming_tables')
      .update(tableData)
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating table:', error);
      return NextResponse.json(
        { error: 'Failed to update table', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ table });
  } catch (error) {
    console.error('Table PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/tables/[id] - Delete gaming table
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole(['admin', 'staff']);

    // Check if table has any bookings
    const { data: bookings } = await supabaseAdmin
      .from('bookings')
      .select('id')
      .eq('table_id', params.id)
      .limit(1);

    if (bookings && bookings.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete table with existing bookings' },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin
      .from('gaming_tables')
      .delete()
      .eq('id', params.id);

    if (error) {
      console.error('Error deleting table:', error);
      return NextResponse.json(
        { error: 'Failed to delete table', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Table DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
