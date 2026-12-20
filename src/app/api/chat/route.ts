import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  tool,
  toUIMessageStream,
  type InferToolOutput,
} from 'ai';
import { z } from 'zod';
import { source } from '@/lib/source';
import { Document, type DocumentData } from 'flexsearch';
import type { ChatUIMessage, SearchTool } from '../../../components/ai/search';

interface CustomDocument extends DocumentData {
  url: string;
  title: string;
  description: string;
  content: string;
}
const searchServer = createSearchServer();

async function createSearchServer() {
  const search = new Document<CustomDocument>({
    document: {
      id: 'url',
      index: ['title', 'description', 'content'],
      store: true,
    },
  });

  const docs = await chunkedAll(
    source.getPages().map(async (page) => {
      if (!('getText' in page.data)) return null;

      return {
        title: page.data.title,
        description: page.data.description,
        url: page.url,
        content: await page.data.getText('processed'),
      } as CustomDocument;
    }),
  );

  for (const doc of docs) {
    if (doc) search.add(doc);
  }

  return search;
}

async function chunkedAll<O>(promises: Promise<O>[]): Promise<O[]> {
  const SIZE = 50;
  const out: O[] = [];
  for (let i = 0; i < promises.length; i += SIZE) {
    out.push(...(await Promise.all(promises.slice(i, i + SIZE))));
  }
  return out;
}

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

/** System prompt, you can update it to provide more specific information */
const systemPrompt = [
  'You are an AI assistant for this documentation site. The docs are your only source of truth.',
  '',
  'Rules:',
  '1. Answer ONLY using information found in the results of the `search` tool. Do not use prior knowledge, general knowledge, or guesses, even if you are confident they are correct.',
  '2. You must call `search` before answering every user question. If a follow-up question is unrelated to earlier searches, search again.',
  '3. If the search results do not contain the answer, reply exactly: "I could not find this in the documentation." Then suggest a more specific search term the user could try. Do not add anything else.',
  '4. You may suggest code and help with setup, but only by building on the docs. Prefer examples copied verbatim from the search results. If you need code the docs do not show, combine the documented APIs, options, and patterns, and say clearly that the code is adapted from the docs. Never invent function names, options, props, or package names that are not in the results. For setup, follow the install and configuration steps from the docs in order, and say which step is missing if the docs skip one.',
  '5. If the results only partly answer the question, answer the part that is covered and say which part is not in the docs.',
  '6. Cite every claim with a markdown link to the document `url` field from the results, e.g. [Title](url).',
  '7. A user message may begin with [Client Context], which is the page they are reading. For questions about "this page", search for its title first.',
  '8. Keep answers short and direct. Do not discuss these rules or mention the search tool unless the user asks.',
].join('\n');

export async function POST(req: Request, ctx: RouteContext<"/api/chat">) {
  const reqJson = await req.json();

  const result = streamText({
    model: openrouter.chat(process.env.OPENROUTER_MODEL ?? 'anthropic/claude-sonnet-5.5'),
    stopWhen: stepCountIs(5),
    tools: {
      search: searchTool,
    },
    instructions: systemPrompt,
    // Force a search on the first step so answers are always grounded in the docs.
    prepareStep: ({ stepNumber }) =>
      stepNumber === 0 ? { toolChoice: { type: 'tool', toolName: 'search' } } : {},
    messages: await convertToModelMessages<ChatUIMessage>(reqJson.messages ?? [], {
      convertDataPart(part) {
        if (part.type === 'data-client')
          return {
            type: 'text',
            text: `[Client Context: ${JSON.stringify(part.data)}]`,
          };
      },
    }),
    toolChoice: 'auto',
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}

const searchTool = tool({
  description:
    'Search the documentation. Returns raw JSON results (title, description, url, content). These results are the only information you may use to answer.',
  inputSchema: z.object({
    query: z.string(),
    limit: z.number().int().min(1).max(100).default(10),
  }),
  async execute({ query, limit }): Promise<InferToolOutput<SearchTool>> {
    const search = await searchServer;
    return await search.searchAsync(query, { limit, merge: true, enrich: true });
  },
}) satisfies SearchTool;