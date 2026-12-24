# react-query-ease-docs

![Code example using react-query-ease: creating an API client, fetching todos with useQuery, and adding one with useMutation](public/cover.webp)

The documentation site for [react-query-ease](https://www.npmjs.com/package/react-query-ease), a typed Axios + TanStack Query wrapper. It is built with [Next.js](https://nextjs.org) and [Fumadocs](https://fumadocs.dev).

The site includes the docs, a blog, a changelog, package download stats, full-text search, and an AI chat that answers questions from the docs.

## Getting started

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000 to see the site.

To use the AI chat and AI search, create `.env.local` with an OpenRouter key:

```bash
OPENROUTER_API_KEY=your-key
```

## Scripts

| Command                | What it does                                       |
| ---------------------- | -------------------------------------------------- |
| `npm run dev`          | Start the development server.                      |
| `npm run build`        | Create a production build.                         |
| `npm run start`        | Serve the production build.                        |
| `npm run types:check`  | Generate Next.js types and run `tsc --noEmit`.     |
| `npm run lint`         | Lint with oxlint.                                  |

## Project structure

| Path                        | Description                                                     |
| --------------------------- | --------------------------------------------------------------- |
| `content/docs/`             | Documentation pages (MDX). Order is set in `meta.json`.         |
| `content/blog/`             | Blog posts (MDX).                                               |
| `src/lib/source.ts`         | Content sources for docs and blog, built with Fumadocs MDX.    |
| `src/lib/layout.shared.tsx` | Shared options for layouts.                                     |
| `src/lib/stats.ts`          | Package download and contributor stats.                         |
| `src/lib/changelog.ts`      | Changelog data.                                                 |
| `src/app/(home)/`           | Landing page, blog, and changelog routes.                       |
| `src/app/docs/`             | Docs layout and pages.                                          |
| `src/app/api/search/`      | Route handler for search.                                       |
| `src/app/api/chat/`        | Route handler for the AI chat.                                  |
| `src/app/llms.txt/`, `src/app/llms-full.txt/`, `src/app/llms.mdx/` | Machine-readable versions of the docs for LLMs. |
| `src/components/`          | UI components, including stats, chat, and MDX helpers.          |
| `factory.config.ts`        | Configuration for the Fumadocs Factory docs automation.         |

### Writing docs

Docs are MDX files in `content/docs/`. To add a page, create the `.mdx` file and add its name to `content/docs/meta.json`. Sources are defined with the [Fumadocs MDX Macro API](https://fumadocs.dev/docs/mdx/macro) in `src/lib/source.ts`.

Read the [Fumadocs Markdown guide](https://fumadocs.dev/docs/next/markdown.md) for writing pages, and the [page conventions](https://fumadocs.dev/docs/next/page-conventions.md) for organizing them.

## Automation

The `.github/workflows/docs-factory.yml` workflow runs the Fumadocs Factory on pushes to `main`, on issue and comment events, weekly for Fumadocs upgrades, and on manual dispatch. The factory updates docs for code changes and runs the checks in `factory.config.ts`. Changes that only touch Markdown, lock files, or `package.json` do not trigger a push run.

## Learn more

- [Next.js Documentation](https://nextjs.org/docs)
- [Fumadocs](https://fumadocs.dev)
- [react-query-ease on npm](https://www.npmjs.com/package/react-query-ease)
