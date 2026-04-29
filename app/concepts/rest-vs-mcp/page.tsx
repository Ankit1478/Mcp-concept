"use client";

import { useState } from "react";
import ConceptShell from "@/components/ConceptShell";
import CodeBlock from "@/components/CodeBlock";
import ComparePanel from "@/components/ComparePanel";
import MetricBadge from "@/components/MetricBadge";
import Mermaid from "@/components/Mermaid";

type Step = { call: string; latencyMs: number; result: unknown };

const CHART = `flowchart LR
  subgraph Before["Before: REST mirror, four hops"]
    A1[get_user] --> A2[get_user_orders]
    A2 --> A3[get_order]
    A3 --> A4[get_order_items]
  end
  subgraph After["After: one tool, one hop"]
    B1[find_customer_orders name, date]
  end
`;

export default function Page() {
  const [bad, setBad] = useState<{ steps: Step[]; total: number } | null>(null);
  const [good, setGood] = useState<{ steps: Step[]; total: number } | null>(null);
  const [runningBad, setRunningBad] = useState(false);
  const [runningGood, setRunningGood] = useState(false);

  const callTool = async (name: string, args: Record<string, unknown>) => {
    const r = await fetch("/api/mcp/call", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, args }),
    });
    return (await r.json()) as { result: unknown; latencyMs: number };
  };

  const runBad = async () => {
    setRunningBad(true);
    setBad(null);
    const start = Date.now();
    const steps: Step[] = [];
    const u = await callTool("rest_get_user", { name: "John" });
    steps.push({ call: "rest_get_user", latencyMs: u.latencyMs, result: u.result });
    setBad({ steps: [...steps], total: Date.now() - start });

    const o = await callTool("rest_get_user_orders", {
      userId: (u.result as { id: string }).id,
    });
    steps.push({ call: "rest_get_user_orders", latencyMs: o.latencyMs, result: o.result });
    setBad({ steps: [...steps], total: Date.now() - start });

    const orderIds = (o.result as { orderIds: string[] }).orderIds;
    const lastOrder = orderIds[orderIds.length - 1];
    const ord = await callTool("rest_get_order", { orderId: lastOrder });
    steps.push({ call: "rest_get_order", latencyMs: ord.latencyMs, result: ord.result });
    setBad({ steps: [...steps], total: Date.now() - start });

    const items = await callTool("rest_get_order_items", {
      itemIds: (ord.result as { itemIds: string[] }).itemIds,
    });
    steps.push({ call: "rest_get_order_items", latencyMs: items.latencyMs, result: items.result });
    setBad({ steps: [...steps], total: Date.now() - start });
    setRunningBad(false);
  };

  const runGood = async () => {
    setRunningGood(true);
    setGood(null);
    const start = Date.now();
    const r = await callTool("find_customer_orders", { name: "John", date: "2026-04-22" });
    setGood({
      steps: [{ call: "find_customer_orders", latencyMs: r.latencyMs, result: r.result }],
      total: Date.now() - start,
    });
    setRunningGood(false);
  };

  return (
    <ConceptShell
      number={3}
      title="Stop 1:1 REST to MCP"
      oneLiner="Don't mirror your REST API as MCP tools. Redesign for agents. One tool that does the whole task."
      analogy="ordering a burger instead of buying buns, patties, and lettuce separately."
      plainEnglish="If you already have a regular API, the lazy path is to expose every endpoint as a tool. The problem: a question like 'what did John order?' suddenly takes four calls. Build one tool that does the whole job. Same backend, different shape, designed for the agent, not the website."
      diagram={<Mermaid chart={CHART} caption="One coarse tool replaces a chain of REST calls." />}
    >
      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          <strong>Task:</strong> what did John order last week?
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={runBad}
            disabled={runningBad}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
          >
            {runningBad ? "Running" : "Try the REST-mirror way"}
          </button>
          <button
            onClick={runGood}
            disabled={runningGood}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {runningGood ? "Running" : "Try the agent-designed way"}
          </button>
        </div>
      </section>

      <ComparePanel
        left={{
          label: "REST endpoints exposed 1:1",
          tone: "bad",
          children: (
            <>
              <p>
                The server author shipped REST routes as tools. The agent has to
                chain four calls to answer one question.
              </p>
              {bad ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    <MetricBadge label="Round trips" value={bad.steps.length} tone="bad" />
                    <MetricBadge label="Wall time" value={`${bad.total} ms`} tone="bad" />
                    <MetricBadge label="Model turns" value={bad.steps.length} tone="bad" />
                  </div>
                  <ol className="mt-2 space-y-1 rounded bg-zinc-100 p-2 font-mono text-[11px] text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                    {bad.steps.map((s, i) => (
                      <li key={i}>
                        {i + 1}. {s.call}
                        <span className="text-zinc-400"> ({s.latencyMs}ms)</span>
                      </li>
                    ))}
                  </ol>
                </>
              ) : (
                <p className="text-zinc-500">Click "Try the REST-mirror way" above.</p>
              )}
            </>
          ),
        }}
        right={{
          label: "Designed for the agent",
          tone: "good",
          children: (
            <>
              <p>
                One tool wraps the whole workflow.{" "}
                <code className="font-mono">find_customer_orders(name, date)</code>{" "}
                joins user, orders, and items server-side.
              </p>
              {good ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    <MetricBadge label="Round trips" value="1" tone="good" />
                    <MetricBadge label="Wall time" value={`${good.total} ms`} tone="good" />
                    <MetricBadge label="Model turns" value="1" tone="good" />
                  </div>
                  <pre className="mt-2 rounded bg-zinc-100 p-3 font-mono text-[11px] text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                    {JSON.stringify(good.steps[0].result, null, 2)}
                  </pre>
                </>
              ) : (
                <p className="text-zinc-500">Click "Try the agent-designed way" above.</p>
              )}
            </>
          ),
        }}
      />

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Why agents need different tools than apps do
        </h2>
        <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          Frontend apps want fine-grained REST endpoints because they cache,
          paginate, and lazy-load. Agents want coarse-grained capabilities
          because every extra turn costs latency and tokens, and the model has
          to reason about each intermediate result. Same backend, different shape.
        </p>
        <div className="mt-4">
          <CodeBlock
            language="ts"
            caption="The good tool, server-side"
            code={`// app/api/mcp/call/route.ts (excerpt)
find_customer_orders: async ({ name, date }) => {
  const customer = await db.customers.findByName(name);
  const orders = await db.orders.findByCustomer(customer.id, { since: date });
  return { customer, orders }; // join already done
},`}
          />
        </div>
      </section>
    </ConceptShell>
  );
}
