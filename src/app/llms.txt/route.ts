import { docsLlms } from '@/lib/source';

export const revalidate = false;

export async function GET() {
  const res = (await docsLlms.serve('/llms.txt'))!;
  // the sidebar links to this file, don't list it in its own index
  const index = (await res.text()).replace(/^- \[llms\.txt\]\(\/llms\.txt\).*$\n?/m, '');

  return new Response(index, res);
}
