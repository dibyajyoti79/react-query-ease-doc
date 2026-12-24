import { trackEvent } from './clarity';

function onClick(e: MouseEvent) {
  if (!(e.target instanceof Element)) return;

  // the copy button of a code block, most of them are rendered by Fumadocs
  const copy = e.target.closest('figure.shiki button[aria-live]');
  if (copy) {
    const title = copy.closest('figure')?.querySelector('figcaption')?.textContent;
    trackEvent('code_copied', {
      copied_code: title ? `${location.pathname}: ${title}` : location.pathname,
    });
  }

  // elements marked with `data-event="name"`, for server components
  const name = e.target.closest<HTMLElement>('[data-event]')?.dataset.event;
  if (name) trackEvent(name);
}

/** tracks clicks across the site, returns a function to stop */
export function trackClicks() {
  // capture, so a handler which stops propagation does not hide the click
  document.addEventListener('click', onClick, true);
  return () => document.removeEventListener('click', onClick, true);
}
