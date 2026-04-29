"use client";

import { useState } from "react";
import ConceptShell from "@/components/ConceptShell";
import CodeBlock from "@/components/CodeBlock";
import ComparePanel from "@/components/ComparePanel";
import MetricBadge from "@/components/MetricBadge";
import Mermaid from "@/components/Mermaid";

type SequentialResult = {
  perCall: { number: number; status: string; latencyMs: number }[];
  totalMs: number;
};

type ProgrammaticResult = {
  summary: { total: number; failingCount: number; failing: number[] };
  latencyMs: number;
  turns: number;
};

const PR_NUMBERS = [101, 102, 103, 104, 105, 106, 107, 108, 109, 110];

const CHART = `flowchart LR
  subgraph Before["Before: 10 sequential turns"]
    M1[Model] --> S1[Server: PR 101]
    S1 --> M1
    M1 --> S2[Server: PR 102]
    S2 --> M1
    M1 -.-> Sn[and 8 more, one at a time]
  end
  subgraph After["After: 1 script, parallel"]
    M2[Model] -- one script --> SS[Server runs 10 in parallel]
    SS -- summary only --> M2
  end
`;

export default function Page() {
  const [seq, setSeq] = useState<SequentialResult | null>(null);
  const [prog, setProg] = useState<ProgrammaticResult | null>(null);
  const [runningSeq, setRunningSeq] = useState(false);
  const [runningProg, setRunningProg] = useState(false);

  const runSequential = async () => {
    setRunningSeq(true);
    setSeq(null);
    const start = Date.now();
    const perCall: SequentialResult["perCall"] = [];
    for (const number of PR_NUMBERS) {
      const r = await fetch("/api/mcp/call", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "github_pr_get_checks", args: { number } }),
      });
      const data = await r.json();
      perCall.push({ number, status: data.result.status, latencyMs: data.latencyMs });
      setSeq({ perCall: [...perCall], totalMs: Date.now() - start });
    }
    setRunningSeq(false);
  };

  const runProgrammatic = async () => {
    setRunningProg(true);
    setProg(null);
    const r = await fetch("/api/mcp/programmatic", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ script: "checkPRs" }),
    });
    setProg(await r.json());
    setRunningProg(false);
  };

  return (
    <ConceptShell
      number={2}
      title="Programmatic Tool Calling"
      oneLiner="Instead of calling tools one by one, the model writes one small script that runs many tools in parallel."
      analogy="sending a friend one to-do list instead of 20 separate texts."
      plainEnglish="Today, an AI checking 10 things asks 10 separate questions and waits for 10 separate answers. Programmatic calling lets it send the whole to-do list at once. The server runs everything in parallel and sends back just the answer."
      diagram={<Mermaid chart={CHART} caption="One script replaces ten round trips." />}
    >
      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          <strong>Task:</strong> check 10 PRs (#{PR_NUMBERS[0]} through #
          {PR_NUMBERS[PR_NUMBERS.length - 1]}) and report which have failing tests.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={runSequential}
            disabled={runningSeq}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
          >
            {runningSeq ? "Running" : "Run the slow way"}
          </button>
          <button
            onClick={runProgrammatic}
            disabled={runningProg}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {runningProg ? "Running" : "Run the fast way"}
          </button>
        </div>
      </section>

      <ComparePanel
        left={{
          label: "Ten separate tool calls",
          tone: "bad",
          children: (
            <>
              <p>
                Every call is a model turn. Every result inflates context. They
                run sequentially because the model has to see each result before
                deciding whether to call the next one.
              </p>
              {seq ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    <MetricBadge label="Round trips" value={seq.perCall.length} tone="bad" />
                    <MetricBadge label="Model turns" value={seq.perCall.length} tone="bad" />
                    <MetricBadge label="Wall time" value={`${seq.totalMs} ms`} tone="bad" />
                  </div>
                  <ul className="mt-2 max-h-48 overflow-y-auto rounded bg-zinc-100 p-2 font-mono text-[11px] dark:bg-zinc-950">
                    {seq.perCall.map((c) => (
                      <li
                        key={c.number}
                        className={
                          c.status === "failed"
                            ? "text-zinc-900 dark:text-zinc-100"
                            : "text-zinc-500"
                        }
                      >
                        PR #{c.number} {c.status} ({c.latencyMs}ms)
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="text-zinc-500">Click "Run the slow way" above.</p>
              )}
            </>
          ),
        }}
        right={{
          label: "One script, parallel execution",
          tone: "good",
          children: (
            <>
              <p>
                Model emits one programmatic call. Server runs all 10 fetches via{" "}
                <code className="font-mono">Promise.all</code> and returns the
                summary only. Intermediate results never enter context.
              </p>
              {prog ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    <MetricBadge label="Round trips" value="1" tone="good" />
                    <MetricBadge label="Model turns" value={prog.turns} tone="good" />
                    <MetricBadge label="Wall time" value={`${prog.latencyMs} ms`} tone="good" />
                  </div>
                  <pre className="mt-2 rounded bg-zinc-100 p-3 font-mono text-[11px] text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                    {JSON.stringify(prog.summary, null, 2)}
                  </pre>
                </>
              ) : (
                <p className="text-zinc-500">Click "Run the fast way" above.</p>
              )}
            </>
          ),
        }}
      />

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-500">
          The script the model emits
        </h2>
        <CodeBlock
          language="js"
          caption="Runs server-side. Only the final filter result returns to the model."
          code={`const prs = [101, 102, 103, 104, 105, 106, 107, 108, 109, 110];
const checks = await Promise.all(
  prs.map(n => github.getChecks(n))
);
return {
  total: prs.length,
  failing: checks.filter(c => c.status === "failed").map(c => c.number),
};`}
        />
      </section>
    </ConceptShell>
  );
}
