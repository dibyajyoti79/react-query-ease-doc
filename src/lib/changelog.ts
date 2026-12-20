import { packageRepo, packageRepoUrl } from './shared';

export const changelogUrl = `${packageRepoUrl}/blob/${packageRepo.branch}/CHANGELOG.md`;

const rawUrl = `https://raw.githubusercontent.com/${packageRepo.user}/${packageRepo.repo}/${packageRepo.branch}/CHANGELOG.md`;

/** the package's CHANGELOG.md, one entry for each `## x.y.z` heading */
export async function getChangelog() {
  try {
    const res = await fetch(rawUrl, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];

    const text = await res.text();
    return text
      .split(/^## /m)
      .slice(1)
      .map((section) => {
        const [title, ...body] = section.split('\n');
        return { version: title.trim(), body: body.join('\n').trim() };
      });
  } catch {
    return [];
  }
}
