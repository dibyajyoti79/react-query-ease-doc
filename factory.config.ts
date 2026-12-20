import { defineConfig } from '@fumadocs/factory';
import { source } from './src/lib/source';

export default defineConfig({
  // the pages of your docs
  source,
  model: 'nvidia/nemotron-3.5-lightning-free',
  // what the agent can edit, relative to the root of the repository
  include: ['content/docs', 'src/components', 'public'],
  // commands that have to pass
  checks: ['npm run types:check'],
});
