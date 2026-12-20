'use client';

import { type CSSProperties, useEffect, useRef } from 'react';

/*
 * Hosts a Hairline figure from public/hairline. The kernel there is the
 * hairline-create skill's kernel.js, unchanged, and each figure is one file
 * that calls the global hairline() once. This does for the site what the
 * skill's bench page does: make the svg, mount the figure, play its tour.
 */

type Stop = [number, number] | null;

type Handle = {
  set: (value: number) => void;
  destroy: () => void;
};

type Read = {
  textContent: string | null;
};

type Figure = {
  name: string;
  means: string;
  range: [number, number, number];
  tour: Stop[] | null;
  mount: (host: { stage: HTMLElement; svg: SVGSVGElement; read: Read }, value: number) => Handle;
};

type Kernel = {
  inject: (root: Document) => void;
  mk: (tag: 'svg', attrs: Record<string, string>, parent: Element) => SVGSVGElement;
  tour: (stage: HTMLElement, stops: Stop[], onStop: (i: number) => void) => { stop: () => void };
  LAP: Stop[];
};

declare global {
  interface Window {
    HL?: Kernel;
    hairline?: (figure: Figure) => void;
  }
}

function script(src: string, module = false) {
  return new Promise<void>((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    if (module) el.type = 'module';
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`hairline: could not load ${src}`));
    document.head.append(el);
  });
}

let kernel: Promise<void> | undefined;
const figures = new Map<string, Promise<Figure>>();

/** Loads the kernel once, then the figure once; the figure hands itself to window.hairline. */
function load(name: string) {
  let figure = figures.get(name);
  if (!figure) {
    kernel ??= script('/hairline/kernel.js');
    figure = kernel.then(
      () =>
        new Promise<Figure>((resolve, reject) => {
          window.hairline = resolve;
          script(`/hairline/${name}.js`, true).catch(reject);
        }),
    );
    figures.set(name, figure);
  }
  return figure;
}

/** Intensity, 0 to 1, to the figure's own number: two straight lines that meet at 0.5. */
function valueAt([lo, mid, hi]: Figure['range'], i: number) {
  return i <= 0.5 ? lo + (i / 0.5) * (mid - lo) : mid + ((i - 0.5) / 0.5) * (hi - mid);
}

export type HairlineFigureProps = {
  /** The file name in public/hairline, without .js. */
  name: string;
  /** The accessible name of the drawing. */
  label: string;
  /** From 0 (subtle) to 1 (strong). Default 0.5. */
  intensity?: number;
  /** Walks the figure through its tour until a pointer arrives. Rests under reduced motion. */
  play?: boolean;
  /** The figure's read-out each time it changes: "rest" when nothing is picked. */
  onRead?: (text: string) => void;
  className?: string;
};

export function HairlineFigure({ name, label, intensity = 0.5, play = false, onRead, className }: HairlineFigureProps) {
  const ref = useRef<HTMLDivElement>(null);
  const onReadRef = useRef(onRead);
  useEffect(() => {
    onReadRef.current = onRead;
  }, [onRead]);

  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;
    let cancelled = false;
    let cleanup = () => {};

    load(name)
      .then((figure) => {
        const HL = window.HL;
        if (cancelled || !HL) return;
        HL.inject(document);
        const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);
        let text: string | null = null;
        const read: Read = {
          get textContent() {
            return text;
          },
          set textContent(value) {
            text = value == null ? '' : String(value);
            onReadRef.current?.(text);
          },
        };
        const handle = figure.mount({ stage, svg, read }, valueAt(figure.range, intensity));
        if (text === null) read.textContent = 'rest';
        const lap = play ? HL.tour(stage, figure.tour ?? HL.LAP, () => {}) : null;
        cleanup = () => {
          lap?.stop();
          handle.destroy();
          svg.remove();
        };
      })
      // the figure is decoration: if it cannot load, the box stays empty
      .catch(() => {});

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [name, intensity, play]);

  return (
    <div
      ref={ref}
      data-hairline={name}
      role="img"
      aria-label={label}
      className={className}
      // plates are filled with the page's own background, so they sit on it seamlessly
      style={{ aspectRatio: '5 / 4', '--hairline-plate': 'var(--color-fd-background)' } as CSSProperties}
    />
  );
}
