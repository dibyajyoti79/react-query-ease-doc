import type { Metadata } from 'next';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import { toJsx } from 'fumadocs-core/utils/hast-to-jsx';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { changelogUrl, getChangelog } from '@/lib/changelog';
import { formatDate, getReleaseDates } from '@/lib/stats';

export const metadata: Metadata = {
  title: 'Changelog',
  description: 'What changed in each version of react-query-ease.',
  alternates: { canonical: '/changelog' },
};

// load the release dates again once an hour
export const revalidate = 3600;

const processor = unified().use(remarkParse).use(remarkGfm).use(remarkRehype);

export default async function ChangelogPage() {
  const [entries, dates] = await Promise.all([getChangelog(), getReleaseDates()]);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold">Changelog</h1>
      <p className="mt-2 text-fd-muted-foreground">
        What changed in each version.{' '}
        <a href={changelogUrl} target="_blank" rel="noreferrer" className="underline">
          View on GitHub
        </a>
      </p>

      {entries.length === 0 && (
        <p className="mt-8">
          The changelog could not be loaded right now. You can read it on GitHub.
        </p>
      )}

      {entries.map(({ version, body }) => (
        <section key={version} id={version} className="mt-10 scroll-mt-20 border-t pt-6">
          <h2 className="text-2xl font-semibold">
            <a href={`#${version}`}>v{version}</a>
          </h2>
          {dates?.[version] && (
            <p className="text-sm text-fd-muted-foreground">{formatDate(dates[version])}</p>
          )}
          <div className="prose mt-4">
            {toJsx(processor.runSync(processor.parse(body)), { components: defaultMdxComponents })}
          </div>
        </section>
      ))}
    </main>
  );
}
