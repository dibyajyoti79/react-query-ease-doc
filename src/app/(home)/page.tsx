import type { Metadata } from 'next';
import Link from 'next/link';
import { ServerCodeBlock } from 'fumadocs-ui/components/codeblock.rsc';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { buttonVariants } from '@/components/ui/button';
import { CopyCommand } from '@/components/copy-command';
import { Contributors } from '@/components/stats/contributors';
import { DownloadChart } from '@/components/stats/download-chart';
import { HeroFigure } from '@/components/hero-figure';
import { StatCard } from '@/components/stats/stat-card';
import { cn } from '@/lib/cn';
import { appDescription, appName, npmUrl, packageRepoUrl, siteUrl } from '@/lib/shared';
import {
  formatDate,
  getContributors,
  getDailyDownloads,
  getDownloads,
  getLatestRelease,
  getReleaseDates,
  getRepo,
} from '@/lib/stats';

// load the package stats again once an hour
export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: `${appName}: typed Axios + React Query API clients` },
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: appName,
    title: appName,
    description: appDescription,
    url: '/',
    locale: 'en_US',
    images: [{ url: '/cover.webp', width: 2560, height: 1664, alt: appName }],
  },
  twitter: {
    card: 'summary_large_image',
    title: appName,
    description: appDescription,
    images: ['/cover.webp'],
  },
};

const example = [
  {
    title: 'lib/api.ts',
    lang: 'ts',
    code: `import { createApiClient } from "react-query-ease";

export const api = createApiClient({
  baseURL: "https://jsonplaceholder.typicode.com",
});`,
  },
  {
    title: 'hooks/users.ts',
    lang: 'ts',
    code: `import { api } from "@/lib/api";

type User = {
  id: number;
  name: string;
  email: string
};

export const useUsers = () => {
  const query = api.useQuery<User[]>({
    url: "/users",
    key: ["users"],
  });

  return {
    users: query.data ?? [],
    isLoadingUsers: query.isLoading,
    ...query,
  };
};`,
  },
  {
    title: 'components/user-list.tsx',
    lang: 'tsx',
    code: `import { useUsers } from "@/hooks/users";

const { users, isLoadingUsers } = useUsers();`,
  },
];

const features = [
  ['Less code', 'No fetch function for each endpoint.', '/docs/queries'],
  ['Auto refetch', 'Lists load again after you save.', '/docs/mutations'],
  ['Token refresh', 'One refresh, even when many requests fail.', '/docs/authentication'],
  ['Streaming', 'Show AI replies as they arrive.', '/docs/streaming'],
  ['SSR ready', 'Load data on the server.', '/docs/ssr'],
  ['TypeScript', 'Types for your data and errors.', '/docs/error-handling'],
];

export default async function HomePage() {
  const [week, month, days, release, dates, repo, contributors] = await Promise.all([
    getDownloads('last-week'),
    getDownloads('last-month'),
    getDailyDownloads(),
    getLatestRelease(),
    getReleaseDates(),
    getRepo(),
    getContributors(),
  ]);
  const published = release && dates?.[release.version];
  const facts = [
    release && `${release.license} license`,
    published && `Last release ${formatDate(published)}`,
    repo && `Open issues and pull requests: ${repo.open_issues_count}`,
    repo && `Forks: ${repo.forks_count}`,
    release && `React ${release.peerDependencies.react}`,
    release && `TanStack Query ${release.peerDependencies['@tanstack/react-query']}`,
    'Types included',
  ].filter(Boolean);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: appName,
    description: appDescription,
    url: siteUrl,
    codeRepository: packageRepoUrl,
    programmingLanguage: 'TypeScript',
    runtimePlatform: 'React',
    sameAs: [npmUrl, packageRepoUrl],
    ...(release && { version: release.version, license: release.license }),
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-16 px-4 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      {/* From md up: text left, figure right; on wide screens the hero is wider than the column below it. */}
      <section className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:w-5xl lg:max-w-[calc(100vw-2rem)] lg:self-center lg:gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <div className="flex flex-col items-center gap-5 text-center md:items-start md:text-left">
          <h1 className="text-4xl font-bold tracking-tight text-balance lg:text-5xl">
            API calls in React, with less code
          </h1>
          <p className="max-w-xl text-fd-muted-foreground text-pretty">
            Create one client for your API. Then read data with <code>useQuery</code> and change it
            with <code>useMutation</code>. Built on Axios and TanStack Query.
          </p>
          <Link
            href="/docs/quick-start"
            data-event="get_started_clicked"
            className={cn(buttonVariants({ variant: 'primary' }), 'px-5 py-2')}>
            Get started
          </Link>
          <CopyCommand command="npm install react-query-ease axios @tanstack/react-query" />
        </div>
        <div className="mx-auto w-full max-w-sm md:max-w-none">
          <HeroFigure />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        {example.map(({ title, lang, code }) => (
          <ServerCodeBlock key={title} lang={lang} code={code} codeblock={{ title }} />
        ))}
      </section>

      <Cards className="sm:grid-cols-2">
        {features.map(([title, description, href]) => (
          <Card key={title} title={title} description={description} href={href} />
        ))}
      </Cards>

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold">Package stats</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Downloads last week" value={week} />
          <StatCard label="Downloads last month" value={month} />
          <StatCard label="Latest version" value={release && `v${release.version}`} />
          <StatCard label="GitHub stars" value={repo?.stargazers_count} />
        </div>
        {days && days.length > 0 && <DownloadChart days={days} />}
        <p className="text-sm text-fd-muted-foreground">{facts.join(' · ')}</p>
        {release && (
          <Link href={`/changelog#${release.version}`} className="text-sm font-medium underline">
            See what is new in v{release.version}
          </Link>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold">Built by</h2>
        {contributors && <Contributors people={contributors} />}
        <a
          href={packageRepoUrl}
          target="_blank"
          rel="noreferrer"
          className={cn(buttonVariants({ variant: 'outline' }), 'self-start px-4 py-2')}
        >
          Contribute on GitHub
        </a>
      </section>
    </main>
  );
}
