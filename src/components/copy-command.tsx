'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { trackEvent } from '@/lib/analytics';

export function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(command);
        trackEvent('install_command_copied');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="flex max-w-full items-center gap-3 rounded-lg border bg-fd-card px-4 py-2 text-start font-mono text-sm"
      aria-label={`Copy command: ${command}`}
    >
      <span className="min-w-0 break-words">{command}</span>
      {copied ? <Check className="size-4 shrink-0" /> : <Copy className="size-4 shrink-0" />}
    </button>
  );
}
