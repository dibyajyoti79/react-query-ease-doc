// Microsoft Clarity, loaded by `components/consent.tsx` once the visitor accepts

// the Clarity project that receives the site's analytics
export const clarityId = 'zy4adwn3pz';

declare global {
  interface Window {
    clarity?: (...args: unknown[]) => void;
  }
}

/**
 * records a custom event, does nothing unless Clarity is loaded
 *
 * `tags` can be used to filter sessions, they belong to the whole session rather than one event
 */
export function trackEvent(name: string, tags: Record<string, string> = {}) {
  window.clarity?.('event', name);
  for (const [key, value] of Object.entries(tags)) window.clarity?.('set', key, value);
}
