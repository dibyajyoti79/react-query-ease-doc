'use client';

import { useState } from 'react';
import { HairlineFigure } from '@/components/hairline/figure';

/** The hero's ropeway of requests, with the one under the pointer written below it. */
export function HeroFigure() {
  // "GET /users · pending", or "rest" when no cabin is picked
  const [request, setRequest] = useState<string | null>(null);
  const [call, status] = request?.split(' · ') ?? [];

  return (
    <figure className="relative w-full">
      <HairlineFigure
        name="ropeway"
        label="A ropeway between a client station and a server station up the slope. Each cabin is a request: it rides up to the server and comes back down as a response. Pointing at the line slows it."
        intensity={0.5}
        play
        onRead={(text) => setRequest(text === 'rest' ? null : text)}
        className="w-full"
      />
      <figcaption
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-5 text-center font-mono text-xs text-fd-muted-foreground"
      >
        {call && (
          <>
            <span className="text-fd-foreground">{call}</span> · {status}
          </>
        )}
      </figcaption>
    </figure>
  );
}
