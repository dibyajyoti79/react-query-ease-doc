import { RootProvider } from 'fumadocs-ui/provider/next';
import './global.css';
import { ConsentBanner } from '@/components/consent';
import { Inter } from 'next/font/google';
import type { Metadata } from 'next';
import { appDescription, appKeywords, appName, siteUrl } from '@/lib/shared';

const inter = Inter({
  subsets: ['latin'],
});

// served from public/cover.webp; used as the default share image
const coverImage = '/cover.webp';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: appName, template: `%s | ${appName}` },
  description: appDescription,
  applicationName: appName,
  keywords: appKeywords,
  openGraph: {
    type: 'website',
    siteName: appName,
    title: appName,
    description: appDescription,
    locale: 'en_US',
    images: [{ url: coverImage, width: 2560, height: 1664, alt: appName }],
  },
  twitter: {
    card: 'summary_large_image',
    title: appName,
    description: appDescription,
    images: [coverImage],
  },
  robots: { index: true, follow: true },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <RootProvider>{children}</RootProvider>
        <ConsentBanner />
      </body>
    </html>
  );
}
