'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface NewsFormProps {
  news?: {
    id: string;
    title: string;
    slug: string;
    content: string;
    excerpt?: string;
    featured_image?: string;
    status: string;
    tags?: string[];
  };
  mode: 'create' | 'edit';
}

export function NewsForm({ news, mode }: NewsFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: news?.title || '',
    slug: news?.slug || '',
    content: news?.content || '',
    excerpt: news?.excerpt || '',
    featured_image: news?.featured_image || '',
    status: news?.status || 'draft',
    tags: news?.tags?.join(', ') || '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Auto-generate slug from title
    if (name === 'title' && mode === 'create') {
      const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      setFormData((prev) => ({ ...prev, slug }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const url = mode === 'create' ? '/api/admin/news' : `/api/admin/news/${news?.id}`;
      const method = mode === 'create' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          tags: formData.tags
            .split(',')
            .map((tag) => tag.trim())
            .filter((tag) => tag.length > 0),
        }),
      });

      if (response.ok) {
        router.push('/admin/news');
        router.refresh();
      } else {
        const data = await response.json();
        setError(data.error || `Failed to ${mode} news article`);
      }
    } catch (err) {
      console.error('News form error:', err);
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!news?.id || mode === 'create') return;

    if (!confirm('Are you sure you want to delete this article? This action cannot be undone.')) {
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/admin/news/${news.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.push('/admin/news');
        router.refresh();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to delete news article');
      }
    } catch (err) {
      console.error('Delete error:', err);
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === 'create' ? 'Create New Article' : 'Edit Article'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="Enter article title"
            />
          </div>

          {/* Slug */}
          <div className="space-y-2">
            <Label htmlFor="slug">URL Slug *</Label>
            <Input
              id="slug"
              name="slug"
              value={formData.slug}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="article-url-slug"
              pattern="[a-z0-9\-]+"
              title="Only lowercase letters, numbers, and hyphens"
            />
            <p className="text-xs text-slate-500">
              Will be shown as: /news/{formData.slug || 'article-url-slug'}
            </p>
          </div>

          {/* Excerpt */}
          <div className="space-y-2">
            <Label htmlFor="excerpt">Excerpt</Label>
            <textarea
              id="excerpt"
              name="excerpt"
              value={formData.excerpt}
              onChange={handleChange}
              disabled={isLoading}
              placeholder="Brief summary of the article (optional)"
              maxLength={500}
              className="w-full min-h-[80px] px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-slate-500">
              {formData.excerpt.length}/500 characters
            </p>
          </div>

          {/* Content */}
          <div className="space-y-2">
            <Label htmlFor="content">Content *</Label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleChange}
              required
              disabled={isLoading}
              placeholder="Write your article content here..."
              className="w-full min-h-[300px] px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            />
          </div>

          {/* Featured Image */}
          <div className="space-y-2">
            <Label htmlFor="featured_image">Featured Image URL</Label>
            <Input
              id="featured_image"
              name="featured_image"
              type="url"
              value={formData.featured_image}
              onChange={handleChange}
              disabled={isLoading}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label htmlFor="tags">Tags</Label>
            <Input
              id="tags"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              disabled={isLoading}
              placeholder="warhammer, 40k, announcement (comma-separated)"
            />
            <p className="text-xs text-slate-500">
              Enter tags separated by commas
            </p>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label htmlFor="status">Status *</Label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/admin/news')}
              disabled={isLoading}
            >
              Cancel
            </Button>
            {mode === 'edit' && (
              <Button
                type="button"
                variant="outline"
                onClick={handleDelete}
                disabled={isLoading}
                className="text-red-600 hover:text-red-700 border-red-300 hover:border-red-400"
              >
                Delete
              </Button>
            )}
            <Button type="submit" disabled={isLoading} className="ml-auto">
              {isLoading ? 'Saving...' : mode === 'create' ? 'Create Article' : 'Update Article'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
