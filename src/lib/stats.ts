export { formatDate } from './date';
import { QueryClient } from '@tanstack/react-query';
import { createApiClient } from 'react-query-ease';
import { appName, packageRepo } from './shared';

// every value is read on the server. the pages that use them set `revalidate` to refresh once an hour
// a function returns `undefined` when its request fails, so the page can hide that part

const npmDownloads = 'https://api.npmjs.org/downloads';
const npmRegistry = `https://registry.npmjs.org/${appName}`;
const githubApi = `https://api.github.com/repos/${packageRepo.user}/${packageRepo.repo}`;

const api = createApiClient({ timeout: 5000 });

async function getJson<T>(url: string) {
  try {
    // a new client each time, so the server never keeps an old answer
    return await new QueryClient().fetchQuery(api.queryOptions<T>({ url, key: [url] }));
  } catch {
    // the request failed or was too slow
  }
}

export async function getDownloads(period: 'last-week' | 'last-month') {
  const data = await getJson<{ downloads: number }>(`${npmDownloads}/point/${period}/${appName}`);
  return data?.downloads;
}

export async function getDailyDownloads() {
  const data = await getJson<{ downloads: { day: string; downloads: number }[] }>(
    `${npmDownloads}/range/last-month/${appName}`,
  );
  return data?.downloads;
}

export function getLatestRelease() {
  return getJson<{
    version: string;
    license: string;
    peerDependencies: Record<string, string>;
  }>(`${npmRegistry}/latest`);
}

/** publish date of each version */
export async function getReleaseDates() {
  const data = await getJson<{ time: Record<string, string> }>(npmRegistry);
  return data?.time;
}

export function getRepo() {
  return getJson<{ stargazers_count: number; forks_count: number; open_issues_count: number }>(
    githubApi,
  );
}

export async function getContributors() {
  const data = await getJson<
    { login: string; avatar_url: string; html_url: string; contributions: number; type: string }[]
  >(`${githubApi}/contributors`);
  return data?.filter((user) => user.type !== 'Bot');
}
