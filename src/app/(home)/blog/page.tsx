import type { Metadata } from 'next';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { blogSource } from '@/lib/source';
import { formatDate } from '@/lib/stats';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'News and guides about react-query-ease.',
  alternates: { canonical: '/blog' },
};

export default function BlogPage() {
  const posts = [...blogSource.getPages()].sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-bold">Blog</h1>
      <Cards className="sm:grid-cols-2">
        {posts.map((post) => (
          <Card key={post.url} href={post.url} title={post.data.title}>
            <p>{post.data.description}</p>
            <p className="mt-2 text-xs">
              {post.data.author} · {formatDate(post.data.date)}
            </p>
          </Card>
        ))}
      </Cards>
    </main>
  );
}
