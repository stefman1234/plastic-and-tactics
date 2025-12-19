import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';
import { NewsForm } from '../news-form';

async function getNews(id: string) {
  const { data: news, error } = await supabaseAdmin
    .from('news')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !news) {
    return null;
  }

  return news;
}

export default async function AdminNewsEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(['admin', 'staff']);

  const { id } = await params;
  const news = await getNews(id);

  if (!news) {
    notFound();
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
          <Link href="/admin/news" className="hover:text-slate-700">
            News
          </Link>
          <span>/</span>
          <span className="text-slate-900">Edit Article</span>
        </div>
        <h1 className="text-3xl font-bold text-slate-900">Edit News Article</h1>
        <p className="text-slate-500 mt-1">Update article details and content</p>
      </div>

      <NewsForm news={news} mode="edit" />
    </div>
  );
}
