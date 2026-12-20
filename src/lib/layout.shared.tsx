import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, npmUrl, packageRepoUrl } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: appName,
    },
    links: [
      { text: 'Docs', url: '/docs', active: 'nested-url' },
      { text: 'Blog', url: '/blog', active: 'nested-url' },
      { text: 'Changelog', url: '/changelog' },
      { text: 'npm', url: npmUrl, external: true },
    ],
    githubUrl: packageRepoUrl,
  };
}
