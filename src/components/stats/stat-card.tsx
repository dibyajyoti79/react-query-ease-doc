export function StatCard({ label, value }: { label: string; value?: string | number }) {
  if (value === undefined) return null;

  return (
    <div className="rounded-xl border bg-fd-card p-4">
      <p className="text-2xl font-semibold tabular-nums">{value.toLocaleString('en-US')}</p>
      <p className="text-sm text-fd-muted-foreground">{label}</p>
    </div>
  );
}
