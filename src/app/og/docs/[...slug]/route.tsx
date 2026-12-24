import type { CSSProperties } from 'react';
import { source } from '@/lib/source';
import { notFound } from 'next/navigation';
import { generateOGImage } from 'fumadocs-ui/og/takumi';
import { Logo } from '@/components/logo';
import { appName } from '@/lib/shared';

export const revalidate = false;

export async function GET(_req: Request, { params }: RouteContext<'/og/docs/[...slug]'>) {
  const { slug } = await params;
  const page = source.getPage(slug.slice(0, -1));
  if (!page) notFound();

  return generateOGImage({
    title: page.data.title,
    description: page.data.description,
    site: appName,
    // the share image is always dark, so the tile is white
    icon: <Logo width="64" height="64" style={{ color: '#fff', '--color-fd-background': '#000' } as CSSProperties} />,
    format: 'webp',
  });
}

export function generateStaticParams() {
  return source.generateParams().map((item) => ({
    ...item,
    slug: [...item.slug, 'image.webp'],
  }));
}
