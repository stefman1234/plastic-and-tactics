import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

// GET /api/tables - Get all gaming tables
export async function GET() {
  try {
    const { data: tables, error } = await supabaseAdmin
      .from('gaming_tables')
      .select('*')
      .eq('status', 'available')
      .order('name');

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
