type Props = {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "neutral" | "bad" | "good";
};

export default function MetricBadge({ label, value, hint, tone = "neutral" }: Props) {
  const valueClass =
    tone === "bad"
      ? "text-zinc-900 dark:text-zinc-100"
      : tone === "good"
      ? "text-zinc-900 dark:text-zinc-100"
      : "text-zinc-900 dark:text-zinc-100";
  return (
    <div className="inline-flex flex-col rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
        {label}
      </span>
      <span className={`font-mono text-lg font-semibold tabular-nums ${valueClass}`}>
        {value}
      </span>
      {hint ? <span className="text-[11px] text-zinc-500">{hint}</span> : null}
    </div>
  );
}
