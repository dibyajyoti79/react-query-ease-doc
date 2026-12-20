import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/shared';
import { blogSource, source } from '@/lib/source';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', '/blog', '/changelog', ...source.getPages().map((page) => page.url)];

  return [
    ...pages.map((path) => ({ url: new URL(path, siteUrl).href })),
    ...blogSource.getPages().map((post) => ({
      url: new URL(post.url, siteUrl).href,
      lastModified: post.data.date,
    })),
  ];
}
