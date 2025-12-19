import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabaseAdmin } from '@/lib/supabase';
import { requireRole } from '@/lib/auth';

async function getAllNews() {
  const { data: news, error } = await supabaseAdmin
    .from('news')
    .select(`
      *,
      author:users(name)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching news:', error);
    return [];
  }

  return news || [];
}

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    published: 'bg-green-100 text-green-800',
    draft: 'bg-yellow-100 text-yellow-800',
    archived: 'bg-gray-100 text-gray-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

export default async function AdminNewsPage() {
  await requireRole(['admin', 'staff']);

  const news = await getAllNews();

  const stats = {
    total: news.length,
    published: news.filter((n: any) => n.status === 'published').length,
    draft: news.filter((n: any) => n.status === 'draft').length,
    archived: news.filter((n: any) => n.status === 'archived').length,
  };

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">News & Announcements</h1>
            <p className="text-slate-500 mt-1">Manage news articles and announcements</p>
          </div>
          <Link href="/admin/news/new">
            <Button>Create New Article</Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-slate-900">{stats.total}</div>
            <div className="text-sm text-slate-500">Total Articles</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600">{stats.published}</div>
            <div className="text-sm text-slate-500">Published</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-yellow-600">{stats.draft}</div>
            <div className="text-sm text-slate-500">Drafts</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-gray-600">{stats.archived}</div>
            <div className="text-sm text-slate-500">Archived</div>
          </CardContent>
        </Card>
      </div>

      {/* News List */}
      <Card>
        <CardHeader>
          <CardTitle>All Articles</CardTitle>
          <CardDescription>
            {news.length} article{news.length !== 1 ? 's' : ''} in total
          </CardDescription>
        </CardHeader>
        <CardContent>
          {news.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500 mb-4">No news articles yet</p>
              <Link href="/admin/news/new">
                <Button>Create Your First Article</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Title</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Author</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Published</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Created</th>
                    <th className="text-right py-3 px-4 font-medium text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {news.map((article: any) => {
                    const publishedDate = article.published_at
                      ? new Date(article.published_at).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '-';

                    const createdDate = new Date(article.created_at).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    });

                    return (
                      <tr key={article.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900">{article.title}</div>
                          <div className="text-xs text-slate-500">/{article.slug}</div>
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-600">
                          {article.author?.name || 'Unknown'}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                              article.status
                            )}`}
                          >
                            {article.status.charAt(0).toUpperCase() + article.status.slice(1)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-600">{publishedDate}</td>
                        <td className="py-3 px-4 text-sm text-slate-600">{createdDate}</td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            href={`/admin/news/${article.id}`}
                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                          >
                            Edit
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
