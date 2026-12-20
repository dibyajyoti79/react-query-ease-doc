import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { InlineTOC } from 'fumadocs-ui/components/inline-toc';
import { getMDXComponents } from '@/components/mdx';
import { blogSource } from '@/lib/source';
import { formatDate } from '@/lib/stats';

export default async function Page(props: PageProps<'/blog/[slug]'>) {
  const { slug } = await props.params;
  const post = blogSource.getPage([slug]);
  if (!post) notFound();

  const { body: MDX, toc } = await post.data.load();

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <Link href="/blog" className="text-sm text-fd-muted-foreground underline">
        All posts
      </Link>
      <h1 className="mt-4 text-3xl font-bold text-balance">{post.data.title}</h1>
      <p className="mt-2 text-sm text-fd-muted-foreground">
        {post.data.author} · {formatDate(post.data.date)}
      </p>
      <InlineTOC items={toc} className="mt-6" />
      <div className="prose mt-8">
        <MDX components={getMDXComponents()} />
      </div>
    </main>
  );
}

export function generateStaticParams() {
  return blogSource.getPages().map((post) => ({ slug: post.slugs[0] }));
}

export async function generateMetadata(props: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const { slug } = await props.params;
  const post = blogSource.getPage([slug]);
  if (!post) notFound();

  return { title: post.data.title, description: post.data.description };
}
