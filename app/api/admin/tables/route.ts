import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

// GET /api/admin/tables - Get all gaming tables
export async function GET() {
  try {
    await requireRole(['admin', 'staff']);

    const { data: tables, error } = await supabaseAdmin
      .from('gaming_tables')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      console.error('Error fetching tables:', error);
      return NextResponse.json(
        { error: 'Failed to fetch tables' },
        { status: 500 }
      );
    }

    return NextResponse.json({ tables });
  } catch (error) {
    console.error('Tables GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/admin/tables - Create new gaming table
export async function POST(request: NextRequest) {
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
      .insert(tableData)
      .select()
      .single();

    if (error) {
      console.error('Error creating table:', error);
      return NextResponse.json(
        { error: 'Failed to create table', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ table }, { status: 201 });
  } catch (error) {
    console.error('Table POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
