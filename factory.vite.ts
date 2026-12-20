import { fumadocsMdx } from 'fumadocs-mdx/vite';
import { defineConfig } from 'vite';

// loads `factory.config.ts`, add the plugins that `src/lib/source.ts` needs
export default defineConfig({
  plugins: [fumadocsMdx()],
  resolve: { tsconfigPaths: true },
});
