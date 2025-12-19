import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

// Health check endpoint for Docker/Cloud Run
export async function GET() {
  try {
    // Check database connectivity
    const { error } = await supabaseAdmin
      .from('users')
      .select('count')
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      // PGRST116 is "no rows returned" which is OK for health check
      return NextResponse.json(
        { status: 'unhealthy', error: 'Database connection failed' },
        { status: 503 }
      );
    }

    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'plastic-and-tactics',
    });
  } catch (error) {
    return NextResponse.json(
      { status: 'unhealthy', error: 'Health check failed' },
      { status: 503 }
    );
  }
}
