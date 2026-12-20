import Image from 'next/image';
import type { getContributors } from '@/lib/stats';

type Contributor = NonNullable<Awaited<ReturnType<typeof getContributors>>>[number];

export function Contributors({ people }: { people: Contributor[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {people.map((person) => (
        <li key={person.login}>
          <a
            href={person.html_url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-xl border bg-fd-card p-4 transition-colors hover:bg-fd-accent"
          >
            <Image
              src={person.avatar_url}
              alt=""
              width={40}
              height={40}
              unoptimized
              className="rounded-full"
            />
            <span className="min-w-0">
              <span className="block truncate font-medium">{person.login}</span>
              <span className="text-sm text-fd-muted-foreground">
                {person.contributions} commits
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
