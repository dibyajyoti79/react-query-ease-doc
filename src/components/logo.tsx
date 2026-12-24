import type { ComponentProps } from 'react';

// Same drawing as src/app/icon.svg, but the tile follows the text color
// so it stays visible in both the light and dark themes.
export function Logo(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 292 292" aria-hidden="true" {...props}>
      <rect width="292" height="292" rx="62" fill="currentColor" />
      <g fill="none" stroke="var(--color-fd-background)">
        <g strokeWidth="16">
          <rect x="178" y="34" width="81" height="81" rx="17" />
          <rect x="34" y="178" width="81" height="81" rx="17" />
        </g>
        <g strokeWidth="13">
          <rect x="77.5" y="78.5" width="39" height="39" rx="9" />
          <rect x="117.5" y="118.5" width="57" height="57" rx="11" />
          <rect x="175.5" y="176.5" width="39" height="39" rx="9" />
        </g>
      </g>
    </svg>
  );
}
