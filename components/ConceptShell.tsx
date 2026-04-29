import Link from "next/link";
import { ReactNode } from "react";

const ORDER = [
  { num: 1, slug: "progressive-discovery", title: "Progressive Discovery" },
  { num: 2, slug: "programmatic-tool-calling", title: "Programmatic Calling" },
  { num: 3, slug: "rest-vs-mcp", title: "Stop 1:1 REST to MCP" },
  { num: 4, slug: "skills-over-mcp", title: "Skills over MCP" },
  { num: 5, slug: "cross-app-access", title: "Cross-App Access" },
  { num: 6, slug: "server-discovery", title: "Server Discovery" },
];

type Props = {
  number: number;
  title: string;
  oneLiner: string;
  analogy: string;
  plainEnglish: string;
  diagram?: ReactNode;
  children: ReactNode;
};

export default function ConceptShell({
  number,
  title,
  oneLiner,
  analogy,
  plainEnglish,
  diagram,
  children,
}: Props) {
  const idx = ORDER.findIndex((c) => c.num === number);
  const prev = idx > 0 ? ORDER[idx - 1] : null;
  const next = idx >= 0 && idx < ORDER.length - 1 ? ORDER[idx + 1] : null;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 md:py-12">
      <Link
        href="/"
        className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        Back to overview
      </Link>

      <header className="mt-6">
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
          Concept {number} of {ORDER.length}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl md:text-4xl dark:text-zinc-50">
          {title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-700 sm:text-lg dark:text-zinc-300">
          {oneLiner}
        </p>
      </header>
      
      <section className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
        <p className="mt-2 text-base leading-relaxed text-zinc-800 dark:text-zinc-200">
          {plainEnglish}
        </p>
        <p className="mt-3 text-sm text-zinc-500">
          Think of it like: {analogy}
        </p>
      </section>

      {diagram ? <div className="mt-8">{diagram}</div> : null}

      <div className="mt-10 space-y-10">{children}</div>

      <nav className="mt-12 flex flex-col items-stretch gap-3 border-t border-zinc-200 pt-6 sm:mt-16 sm:flex-row sm:justify-between dark:border-zinc-800">
        {prev ? (
          <Link
            href={`/concepts/${prev.slug}`}
            className="flex flex-1 flex-col rounded-lg border border-zinc-200 px-4 py-3 hover:border-zinc-900 dark:border-zinc-800 dark:hover:border-zinc-100"
          >
            <span className="text-xs text-zinc-500">Previous</span>
            <span className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              {prev.num}. {prev.title}
            </span>
          </Link>
        ) : (
          <Link
            href="/"
            className="flex flex-1 flex-col rounded-lg border border-zinc-200 px-4 py-3 hover:border-zinc-900 dark:border-zinc-800 dark:hover:border-zinc-100"
          >
            <span className="text-xs text-zinc-500">Back</span>
            <span className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Overview
            </span>
          </Link>
        )}
        {next ? (
          <Link
            href={`/concepts/${next.slug}`}
            className="flex flex-1 flex-col items-end rounded-lg border border-zinc-900 bg-zinc-900 px-4 py-3 text-white hover:bg-zinc-800 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <span className="text-xs opacity-70">Next</span>
            <span className="mt-1 text-sm font-semibold">
              {next.num}. {next.title}
            </span>
          </Link>
        ) : (
          <Link
            href="/"
            className="flex flex-1 flex-col items-end rounded-lg border border-zinc-900 bg-zinc-900 px-4 py-3 text-white hover:bg-zinc-800 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <span className="text-xs opacity-70">Done</span>
            <span className="mt-1 text-sm font-semibold">Back to overview</span>
          </Link>
        )}
      </nav>
    </div>
  );
}
