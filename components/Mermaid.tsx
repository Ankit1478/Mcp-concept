"use client";

import { useEffect, useId, useRef, useState } from "react";

type Props = {
  chart: string;
  caption?: string;
};

export default function Mermaid({ chart, caption }: Props) {
  const id = useId().replace(/:/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const mermaid = (await import("mermaid")).default;
      const dark =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      mermaid.initialize({
        startOnLoad: false,
        theme: dark ? "dark" : "neutral",
        fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui",
        flowchart: { curve: "basis", padding: 16 },
        themeVariables: {
          primaryColor: dark ? "#1e293b" : "#f4f4f5",
          primaryTextColor: dark ? "#f4f4f5" : "#18181b",
          primaryBorderColor: dark ? "#3f3f46" : "#d4d4d8",
          lineColor: dark ? "#71717a" : "#a1a1aa",
          fontSize: "14px",
        },
      });
      try {
        const { svg } = await mermaid.render(`m-${id}`, chart);
        if (!cancelled) setSvg(svg);
      } catch {
        if (!cancelled) setSvg(`<pre>${chart}</pre>`);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [chart, id]);

  return (
    <figure className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div
        ref={ref}
        className="flex justify-center overflow-x-auto [&_svg]:max-w-full [&_svg]:h-auto"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      {caption ? (
        <figcaption className="mt-3 text-center text-xs text-zinc-500">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
