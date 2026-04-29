"use client";

import { useState } from "react";
import ConceptShell from "@/components/ConceptShell";
import CodeBlock from "@/components/CodeBlock";
import ComparePanel from "@/components/ComparePanel";
import MetricBadge from "@/components/MetricBadge";
import Mermaid from "@/components/Mermaid";
import type { Tool } from "@/lib/mcp/mockTools";

type FullCatalog = { count: number; totalTokens: number; tools: Tool[] };
type SearchResult = { count: number; tokens: number; tools: Tool[]; note: string };

const CHART = `flowchart LR
  subgraph Before["Before: load everything"]
    A1[User asks something] --> A2[Server sends 158 tools]
    A2 --> A3[Model context: 35,000 tokens]
    A3 --> A4[Model picks one tool]
  end
  subgraph After["After: search on demand"]
    B1[User asks something] --> B2[Model calls tool_search]
    B2 --> B3[Server returns 3 matching tools]
    B3 --> B4[Model context: 700 tokens]
  end
`;

export default function Page() {
  const [query, setQuery] = useState("send an email to John");
  const [full, setFull] = useState<FullCatalog | null>(null);
  const [search, setSearch] = useState<SearchResult | null>(null);
  const [loadingFull, setLoadingFull] = useState(false);
  const [loadingSearch, setLoadingSearch] = useState(false);

  const loadFull = async () => {
    setLoadingFull(true);
    const r = await fetch("/api/mcp/tools");
    setFull(await r.json());
    setLoadingFull(false);
  };

  const runSearch = async () => {
    setLoadingSearch(true);
    const keywords = query
      .toLowerCase()
      .match(/email|send|pr|channel|message|refund|order|file|event/g);
    const q = keywords ? keywords.join(" ") : query;
    const r = await fetch(`/api/mcp/tools/search?q=${encodeURIComponent(q)}&limit=3`);
    setSearch(await r.json());
    setLoadingSearch(false);
  };

  return (
    <ConceptShell
      number={1}
      title="Progressive Discovery"
      oneLiner="Don't load every tool into the model on connect. Let it search for tools when needed."
      analogy="a waiter who asks what you're in the mood for instead of handing you a 500-page menu."
      plainEnglish="Connect 10 apps to your AI and the naive approach is to read out the entire instruction manual for every app on every turn. Progressive discovery lets the AI ask what tools exist for a task and only learn about those. Faster, cheaper, smarter."
      diagram={<Mermaid chart={CHART} caption="The model only loads tools it actually needs." />}
    >
      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Try it. What do you want the agent to do?
        </label>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-2 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          placeholder="e.g. send an email to John"
        />
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={loadFull}
            disabled={loadingFull}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
          >
            {loadingFull ? "Loading" : "Run the slow way"}
          </button>
          <button
            onClick={runSearch}
            disabled={loadingSearch}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {loadingSearch ? "Searching" : "Run the smart way"}
          </button>
        </div>
      </section>

      <ComparePanel
        left={{
          label: "Load every tool on connect",
          tone: "bad",
          children: (
            <>
              <p>
                The model sees the full schema of every tool from every connected
                server, before the user has even said anything.
              </p>
              {full ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    <MetricBadge label="Tools loaded" value={full.count} tone="bad" />
                    <MetricBadge
                      label="Tokens burned"
                      value={`~${full.totalTokens.toLocaleString()}`}
                      tone="bad"
                      hint="every turn"
                    />
                    <MetricBadge
                      label="Tools used"
                      value="1 or fewer"
                      tone="bad"
                      hint="for this request"
                    />
                  </div>
                  <details className="text-xs">
                    <summary className="cursor-pointer text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
                      Peek at the catalog ({full.count} tools)
                    </summary>
                    <ul className="mt-2 max-h-56 overflow-y-auto rounded bg-zinc-100 p-2 font-mono text-[11px] dark:bg-zinc-950">
                      {full.tools.map((t) => (
                        <li key={t.name} className="text-zinc-600 dark:text-zinc-400">
                          {t.name}
                        </li>
                      ))}
                    </ul>
                  </details>
                </>
              ) : (
                <p className="text-zinc-500">Click "Run the slow way" above.</p>
              )}
            </>
          ),
        }}
        right={{
          label: "Discover tools on demand",
          tone: "good",
          children: (
            <>
              <p>
                The model first calls a meta-tool{" "}
                <code className="font-mono">tool_search(query)</code>. The server
                returns only the tools relevant to the request.
              </p>
              {search ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    <MetricBadge label="Tools loaded" value={search.count} tone="good" />
                    <MetricBadge
                      label="Tokens burned"
                      value={`~${search.tokens.toLocaleString()}`}
                      tone="good"
                    />
                    <MetricBadge
                      label="Savings"
                      value={
                        full
                          ? `${Math.round((1 - search.tokens / full.totalTokens) * 100)}%`
                          : "-"
                      }
                      tone="good"
                      hint="vs full load"
                    />
                  </div>
                  <ul className="mt-2 rounded bg-zinc-100 p-2 font-mono text-[11px] dark:bg-zinc-950">
                    {search.tools.map((t) => (
                      <li key={t.name} className="text-zinc-700 dark:text-zinc-300">
                        {t.name}{" "}
                        <span className="text-zinc-400">- {t.description}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="text-zinc-500">Click "Run the smart way" above.</p>
              )}
            </>
          ),
        }}
      />

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-500">
          The protocol move
        </h2>
        <CodeBlock
          caption="MCP server exposes a discovery tool. Catalog stays server-side."
          language="ts"
          code={`// app/api/mcp/tools/search/route.ts
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const results = searchTools(q, 5);
  return NextResponse.json({
    tools: results,
    tokens: results.reduce((s, t) => s + t.tokens, 0),
  });
}

// Client-side: model emits tool_search("email") FIRST,
// then a follow-up call_tool("gmail_send", { ... }).
// Two round trips beats loading 158 tools every turn.`}
        />
      </section>
    </ConceptShell>
  );
}
