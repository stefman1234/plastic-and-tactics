import { requireRole } from '@/lib/auth';
import { NewsForm } from '../news-form';
import Link from 'next/link';

export default async function AdminNewsNewPage() {
  await requireRole(['admin', 'staff']);

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
          <Link href="/admin/news" className="hover:text-slate-700">
            News
          </Link>
          <span>/</span>
          <span className="text-slate-900">New Article</span>
        </div>
        <h1 className="text-3xl font-bold text-slate-900">Create News Article</h1>
        <p className="text-slate-500 mt-1">Write and publish a new article</p>
      </div>

      <NewsForm mode="create" />
    </div>
  );
}
