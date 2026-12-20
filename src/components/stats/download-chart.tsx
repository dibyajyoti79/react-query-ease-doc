'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { formatDate } from '@/lib/date';

const config = {
  downloads: { label: 'Downloads', color: 'var(--color-fd-primary)' },
} satisfies ChartConfig;

export function DownloadChart({ days }: { days: { day: string; downloads: number }[] }) {
  const total = days.reduce((sum, d) => sum + d.downloads, 0);

  return (
    <figure className="rounded-xl border bg-fd-card p-4">
      <figcaption className="mb-3 flex justify-between gap-2 text-sm text-fd-muted-foreground">
        <span>Downloads per day</span>
        <span className="tabular-nums">
          {total.toLocaleString('en-US')} in {days.length} days
        </span>
      </figcaption>
      <ChartContainer config={config} className="aspect-auto h-48 w-full">
        <BarChart accessibilityLayer data={days} margin={{ left: 0, right: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={24}
            tickFormatter={(day: string) => formatDate(day).replace(/,.*/, '')}
          />
          <YAxis width={32} tickLine={false} axisLine={false} allowDecimals={false} />
          <ChartTooltip
            content={<ChartTooltipContent labelFormatter={(_, items) => formatDate(items[0].payload.day)} />}
          />
          <Bar dataKey="downloads" fill="var(--color-downloads)" radius={3} />
        </BarChart>
      </ChartContainer>
    </figure>
  );
}
