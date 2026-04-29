"use client";

import { useState } from "react";
import ConceptShell from "@/components/ConceptShell";
import CodeBlock from "@/components/CodeBlock";
import ComparePanel from "@/components/ComparePanel";
import MetricBadge from "@/components/MetricBadge";
import Mermaid from "@/components/Mermaid";

type Step = { app: string; status: "pending" | "consenting" | "done" };

const APPS = ["Gmail", "Calendar", "Drive"];

const CHART = `flowchart LR
  subgraph Before["Before: three logins"]
    U1[User] --> C1[Consent: Gmail]
    U1 --> C2[Consent: Calendar]
    U1 --> C3[Consent: Drive]
  end
  subgraph After["After: one login"]
    U2[User] --> G[Sign in with Google]
    G --> S1[Gmail server]
    G --> S2[Calendar server]
    G --> S3[Drive server]
  end
`;

export default function Page() {
  const [withoutSteps, setWithoutSteps] = useState<Step[]>(
    APPS.map((a) => ({ app: a, status: "pending" }))
  );
  const [crossDone, setCrossDone] = useState(false);
  const [runningWithout, setRunningWithout] = useState(false);
  const [runningCross, setRunningCross] = useState(false);

  const runWithout = async () => {
    setRunningWithout(true);
    setWithoutSteps(APPS.map((a) => ({ app: a, status: "pending" })));
    for (let i = 0; i < APPS.length; i++) {
      setWithoutSteps((prev) =>
        prev.map((s, idx) => (idx === i ? { ...s, status: "consenting" } : s))
      );
      await new Promise((r) => setTimeout(r, 700));
      setWithoutSteps((prev) =>
        prev.map((s, idx) => (idx === i ? { ...s, status: "done" } : s))
      );
    }
    setRunningWithout(false);
  };

  const runCross = async () => {
    setRunningCross(true);
    setCrossDone(false);
    await new Promise((r) => setTimeout(r, 800));
    setCrossDone(true);
    setRunningCross(false);
  };

  return (
    <ConceptShell
      number={5}
      title="Cross-App Access"
      oneLiner="One login unlocks multiple apps for the agent. Sign-in-with-Google, but for AI."
      analogy="a master keycard that opens every floor in the office."
      plainEnglish="Today, connecting an agent to Gmail, Calendar, and Drive means three separate consent screens and three token stores. Cross-app access lets one identity provider hand out a single token that works across many MCP servers under that provider."
      diagram={<Mermaid chart={CHART} caption="One identity provider, many MCP servers." />}
    >
      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          <strong>Task:</strong> connect the agent to your Google workspace - Gmail, Calendar, and Drive.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={runWithout}
            disabled={runningWithout}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
          >
            {runningWithout ? "Walking through" : "Three separate consents"}
          </button>
          <button
            onClick={runCross}
            disabled={runningCross}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {runningCross ? "One consent" : "One Google consent"}
          </button>
        </div>
      </section>

      <ComparePanel
        left={{
          label: "Log in to each app",
          tone: "bad",
          children: (
            <>
              <p>
                Each MCP server has its own auth flow. Three consent screens,
                three token stores, three places where the user can drop off.
              </p>
              <div className="flex flex-wrap gap-2">
                <MetricBadge label="Consent prompts" value={3} tone="bad" />
                <MetricBadge label="Tokens stored" value={3} tone="bad" />
              </div>
              <ul className="space-y-2 text-xs">
                {withoutSteps.map((s) => (
                  <li
                    key={s.app}
                    className="flex items-center justify-between rounded bg-zinc-100 p-2 font-mono dark:bg-zinc-950"
                  >
                    <span>{s.app}</span>
                    <span className="text-zinc-500">
                      {s.status === "pending"
                        ? "waiting"
                        : s.status === "consenting"
                        ? "consent prompt"
                        : "token stored"}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ),
        }}
        right={{
          label: "One identity, many apps",
          tone: "good",
          children: (
            <>
              <p>
                One Google consent. The token returned is scoped for{" "}
                <code className="font-mono">gmail.send</code>,{" "}
                <code className="font-mono">calendar.events</code>, and{" "}
                <code className="font-mono">drive.file</code>. The agent connects
                to three MCP servers using the same token.
              </p>
              <div className="flex flex-wrap gap-2">
                <MetricBadge label="Consent prompts" value={1} tone="good" />
                <MetricBadge label="Tokens stored" value={1} tone="good" hint="one identity" />
              </div>
              {crossDone ? (
                <ul className="space-y-2 text-xs">
                  {APPS.map((app) => (
                    <li
                      key={app}
                      className="flex items-center justify-between rounded bg-zinc-100 p-2 font-mono dark:bg-zinc-950"
                    >
                      <span>{app}</span>
                      <span className="text-zinc-500">unlocked</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-zinc-500">Click "One Google consent" to simulate.</p>
              )}
            </>
          ),
        }}
      />

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-500">
          What changes at the protocol level
        </h2>
        <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          Cross-app access lets one identity provider issue a single token
          accepted by multiple MCP servers under that provider. The protocol
          piece is the trust relationship - servers under the same provider
          declare which scopes they accept and delegate verification, instead
          of each running its own OAuth dance.
        </p>
        <div className="mt-4">
          <CodeBlock
            language="json"
            caption="One token, multiple server endpoints, declared in /.well-known"
            code={`{
  "identity_provider": "https://accounts.google.com",
  "token_audience": "google",
  "scopes_required": [
    "https://www.googleapis.com/auth/gmail.send",
    "https://www.googleapis.com/auth/calendar.events",
    "https://www.googleapis.com/auth/drive.file"
  ],
  "servers": [
    "https://gmail.googleapis.com/mcp",
    "https://calendar.googleapis.com/mcp",
    "https://drive.googleapis.com/mcp"
  ]
}`}
          />
        </div>
      </section>
    </ConceptShell>
  );
}
