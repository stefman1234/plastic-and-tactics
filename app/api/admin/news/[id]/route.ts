import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

// GET /api/admin/news/[id] - Get single news article
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(['admin', 'staff']);

    const { id } = await params;

    const { data: news, error } = await supabaseAdmin
      .from('news')
      .select(`
        *,
        author:users(name, email)
      `)
      .eq('id', id)
      .single();

    if (error || !news) {
      return NextResponse.json(
        { error: 'News article not found' },
        { status: 404 }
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

// PUT /api/admin/news/[id] - Update news article
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(['admin', 'staff']);

    const { id } = await params;
    const body = await request.json();
    const { title, slug, content, excerpt, featured_image, status, tags } = body;

    // Validate required fields
    if (!title || !slug || !content) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if slug already exists for a different article
    const { data: existingNews } = await supabaseAdmin
      .from('news')
      .select('id')
      .eq('slug', slug)
      .neq('id', id)
      .single();

    if (existingNews) {
      return NextResponse.json(
        { error: 'A news article with this slug already exists' },
        { status: 409 }
      );
    }

    // Get current article to check status change
    const { data: currentNews } = await supabaseAdmin
      .from('news')
      .select('status, published_at')
      .eq('id', id)
      .single();

    const newsData: any = {
      title,
      slug,
      content,
      excerpt: excerpt || null,
      featured_image: featured_image || null,
      status: status || 'draft',
      tags: tags || [],
    };

    // Set published_at if transitioning from draft/archived to published
    if (status === 'published' && currentNews?.status !== 'published' && !currentNews?.published_at) {
      newsData.published_at = new Date().toISOString();
    }

    // Update the news article
    const { data: news, error } = await supabaseAdmin
      .from('news')
      .update(newsData)
      .eq('id', id)
      .select(`
        *,
        author:users(name, email)
      `)
      .single();

    if (error) {
      console.error('Error updating news:', error);
      return NextResponse.json(
        { error: 'Failed to update news article' },
        { status: 500 }
      );
    }

    return NextResponse.json({ news });
  } catch (error) {
    console.error('News PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/news/[id] - Delete news article
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(['admin', 'staff']);

    const { id } = await params;

    const { error } = await supabaseAdmin
      .from('news')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting news:', error);
      return NextResponse.json(
        { error: 'Failed to delete news article' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('News DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
