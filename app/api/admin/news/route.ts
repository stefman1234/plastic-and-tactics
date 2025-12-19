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
    console.log('POST /api/admin/news - Starting...');
    const user = await requireRole(['admin', 'staff']);
    console.log('User obtained:', user?.email);
    const authorId = (user as any).id;
    console.log('Author ID:', authorId);

    const body = await request.json();
    const { title, slug, content, excerpt, featured_image, status, tags } = body;
    console.log('Request body:', { title, slug, status });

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

    console.log('Attempting to insert news with data:', newsData);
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
      console.error('Error details:', JSON.stringify(error, null, 2));
      return NextResponse.json(
        { error: 'Failed to create news article', details: error.message },
        { status: 500 }
      );
    }

    console.log('News created successfully:', news.id);
    return NextResponse.json({ news }, { status: 201 });
  } catch (error) {
    console.error('News POST error:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
