import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'react-query-ease';
export const appDescription =
  'Typed Axios + TanStack React Query API clients, with token refresh built in.';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';

export const npmUrl = `https://www.npmjs.com/package/${appName}`;

// the repository of the package
export const packageRepo = {
  user: 'dibyajyoti79',
  repo: 'react-query-ease',
  branch: 'main',
};
export const packageRepoUrl = `https://github.com/${packageRepo.user}/${packageRepo.repo}`;

// the repository of this website, for example 'https://github.com/you/react-query-ease-docs'
// pages link to their source on GitHub once this is set
export const docsRepoUrl: string | undefined = undefined;

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.webp'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
