import { ReactNode } from "react";

type Side = {
  label: string;
  tone: "bad" | "good";
  children: ReactNode;
};

export default function ComparePanel({
  left,
  right,
}: {
  left: Side;
  right: Side;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Pane side={left} />
      <Pane side={right} />
    </div>
  );
}

function Pane({ side }: { side: Side }) {
  const tag =
    side.tone === "bad"
      ? "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
      : "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900";
  const tagText = side.tone === "bad" ? "Before" : "After";
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 flex items-center gap-2">
        <span
          className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${tag}`}
        >
          {tagText}
        </span>
        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {side.label}
        </span>
      </div>
      <div className="space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
        {side.children}
      </div>
    </div>
  );
}
