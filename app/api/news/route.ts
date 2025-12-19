import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

// GET /api/news - Get all published news articles (public)
export async function GET() {
  try {
    const { data: news, error } = await supabaseAdmin
      .from('news')
      .select(`
        id,
        title,
        slug,
        excerpt,
        featured_image,
        published_at,
        tags
      `)
      .eq('status', 'published')
      .not('published_at', 'is', null)
      .order('published_at', { ascending: false });

    if (error) {
      console.error('Error fetching news:', error);
      return NextResponse.json(
        { error: 'Failed to fetch news' },
        { status: 500 }
      );
    }

    return NextResponse.json({ news });
  } catch (error) {
    console.error('News GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
