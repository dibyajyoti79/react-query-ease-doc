import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { InlineTOC } from 'fumadocs-ui/components/inline-toc';
import { getMDXComponents } from '@/components/mdx';
import { blogSource } from '@/lib/source';
import { appName, siteUrl } from '@/lib/shared';
import { formatDate } from '@/lib/stats';

export default async function Page(props: PageProps<'/blog/[slug]'>) {
  const { slug } = await props.params;
  const post = blogSource.getPage([slug]);
  if (!post) notFound();

  const { body: MDX, toc } = await post.data.load();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.data.title,
    description: post.data.description,
    datePublished: post.data.date.toISOString(),
    author: { '@type': 'Person', name: post.data.author, url: post.data.authorUrl },
    image: new URL(`/og/blog/${post.slugs[0]}/image.webp`, siteUrl).href,
    mainEntityOfPage: new URL(post.url, siteUrl).href,
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Link href="/blog" className="text-sm text-fd-muted-foreground underline">
        All posts
      </Link>
      <h1 className="mt-4 text-3xl font-bold text-balance">{post.data.title}</h1>
      <p className="mt-2 text-sm text-fd-muted-foreground">
        <a href={post.data.authorUrl} rel="author" className="underline">
          {post.data.author}
        </a>{' '}
        · {formatDate(post.data.date)}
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

  const { title, description, author, authorUrl, date } = post.data;

  const images = `/og/blog/${slug}/image.webp`;

  return {
    title,
    description,
    authors: [{ name: author, url: authorUrl }],
    alternates: { canonical: post.url },
    openGraph: {
      type: 'article',
      siteName: appName,
      title,
      description,
      publishedTime: date.toISOString(),
      authors: [authorUrl],
      url: post.url,
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
