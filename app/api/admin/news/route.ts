import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

// GET /api/admin/news - Get all news (admin only)
export async function GET() {
  try {
    await requireRole(['admin', 'staff']);

    const { data: news, error } = await supabaseAdmin
      .from('news')
      .select(`
        *,
        author:users(name)
      `)
      .order('created_at', { ascending: false });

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

// POST /api/admin/news - Create news article
export async function POST(request: NextRequest) {
  try {
    const session = await requireRole(['admin', 'staff']);
    const authorId = (session.user as any).id;

    const body = await request.json();
    const { title, slug, content, excerpt, featured_image, status, tags } = body;

    // Validate required fields
    if (!title || !slug || !content) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if slug already exists
    const { data: existingNews } = await supabaseAdmin
      .from('news')
      .select('id')
      .eq('slug', slug)
      .single();

    if (existingNews) {
      return NextResponse.json(
        { error: 'A news article with this slug already exists' },
        { status: 409 }
      );
    }

    // Create the news article
    const newsData: any = {
      title,
      slug,
      content,
      excerpt: excerpt || null,
      author_id: authorId,
      featured_image: featured_image || null,
      status: status || 'draft',
      tags: tags || [],
    };

    // Set published_at if status is published
    if (status === 'published') {
      newsData.published_at = new Date().toISOString();
    }

    const { data: news, error } = await supabaseAdmin
      .from('news')
      .insert(newsData)
      .select(`
        *,
        author:users(name)
      `)
      .single();

    if (error) {
      console.error('Error creating news:', error);
      return NextResponse.json(
        { error: 'Failed to create news article' },
        { status: 500 }
      );
    }

    return NextResponse.json({ news }, { status: 201 });
  } catch (error) {
    console.error('News POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
