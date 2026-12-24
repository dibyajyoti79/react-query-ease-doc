import type { CSSProperties } from 'react';
import { blogSource } from '@/lib/source';
import { notFound } from 'next/navigation';
import { generateOGImage } from 'fumadocs-ui/og/takumi';
import { Logo } from '@/components/logo';
import { appName } from '@/lib/shared';

export const revalidate = false;

export async function GET(_req: Request, { params }: RouteContext<'/og/blog/[...slug]'>) {
  const { slug } = await params;
  const post = blogSource.getPage(slug.slice(0, -1));
  if (!post) notFound();

  return generateOGImage({
    title: post.data.title,
    description: post.data.description,
    site: appName,
    // the share image is always dark, so the tile is white
    icon: <Logo width="64" height="64" style={{ color: '#fff', '--color-fd-background': '#000' } as CSSProperties} />,
    format: 'webp',
  });
}

export function generateStaticParams() {
  return blogSource.getPages().map((post) => ({ slug: [...post.slugs, 'image.webp'] }));
}
