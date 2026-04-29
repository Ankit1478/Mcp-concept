"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/concepts/progressive-discovery", label: "1. Progressive Discovery" },
  { href: "/concepts/programmatic-tool-calling", label: "2. Programmatic Calling" },
  { href: "/concepts/rest-vs-mcp", label: "3. Stop 1:1 REST to MCP" },
  { href: "/concepts/skills-over-mcp", label: "4. Skills over MCP" },
  { href: "/concepts/cross-app-access", label: "5. Cross-App Access" },
  { href: "/concepts/server-discovery", label: "6. Server Discovery" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  const current = NAV.find((n) => isActive(n.href)) ?? NAV[0];

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-zinc-200 bg-white/80 px-4 py-3 backdrop-blur md:hidden dark:border-zinc-800 dark:bg-zinc-950/80">
        <Link
          href="/"
          className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          MCP Concepts
        </Link>
        <button
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          <span className="max-w-[140px] truncate">{current.label}</span>
          <span aria-hidden className="font-mono">
            {open ? "x" : "="}
          </span>
        </button>
      </div>

      {/* Mobile drawer */}
      {open ? (
        <div className="border-b border-zinc-200 bg-white px-4 py-3 md:hidden dark:border-zinc-800 dark:bg-zinc-950">
          <nav className="flex flex-col gap-0.5">
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-md px-2 py-2 text-sm transition-colors ${
                    active
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                      : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      ) : null}

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-zinc-200 bg-zinc-50/60 px-4 py-8 dark:border-zinc-800 dark:bg-zinc-950 md:block">
        <Link
          href="/"
          className="block px-2 text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          MCP Concepts
        </Link>
        <p className="mt-1 px-2 text-[11px] text-zinc-500">
          Six ideas, one walkthrough
        </p>
        <nav className="mt-6 flex flex-col gap-0.5">
          {NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-2 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "text-zinc-700 hover:bg-zinc-200/60 dark:text-zinc-300 dark:hover:bg-zinc-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
