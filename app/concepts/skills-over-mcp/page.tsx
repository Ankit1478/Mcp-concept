"use client";

import { useState } from "react";
import ConceptShell from "@/components/ConceptShell";
import CodeBlock from "@/components/CodeBlock";
import ComparePanel from "@/components/ComparePanel";
import MetricBadge from "@/components/MetricBadge";
import Mermaid from "@/components/Mermaid";

type Outcome = {
  steps: { label: string; ok: boolean; detail: string }[];
  success: boolean;
};

const CHART = `flowchart LR
  subgraph Before["Before: model guesses"]
    M1[Model] -. picks blindly .-> T1[refund tool]
    T1 --> R1[wrong endpoint, wrong amount, no receipt]
  end
  subgraph After["After: model has the playbook"]
    M2[Model] --> SK[SKILL.md playbook]
    SK --> T2[refund tool]
    T2 --> R2[right endpoint, right amount, receipt sent]
  end
`;

export default function Page() {
  const [skill, setSkill] = useState<{ markdown: string; title: string } | null>(null);
  const [withoutOutcome, setWithoutOutcome] = useState<Outcome | null>(null);
  const [withOutcome, setWithOutcome] = useState<Outcome | null>(null);
  const [loading, setLoading] = useState(false);

  const loadSkill = async () => {
    setLoading(true);
    const r = await fetch("/api/mcp/skills/refund-handling");
    const data = await r.json();
    setSkill({ markdown: data.markdown, title: data.title });
    setLoading(false);
  };

  const runWithout = () => {
    setWithoutOutcome({
      success: false,
      steps: [
        {
          label: "Search for customer by NAME (Stripe names aren't unique)",
          ok: false,
          detail: "stripe_customer_list({ name: 'Jane Smith' }) returned 3 matches, picked wrong one",
        },
        {
          label: "Try refund on a charge from 4 months ago",
          ok: false,
          detail: "stripe_refund_create returned 400: charge older than 90 days",
        },
        {
          label: "Pass amount in DOLLARS (25, not 2500)",
          ok: false,
          detail: "Would have refunded $0.25 instead of $25.00",
        },
        {
          label: "Skip the receipt email, assume Stripe sends it",
          ok: false,
          detail: "Stripe does not auto-notify. Customer panics and chargebacks.",
        },
      ],
    });
  };

  const runWith = () => {
    setWithOutcome({
      success: true,
      steps: [
        {
          label: "Search by EMAIL (skill step 1)",
          ok: true,
          detail: "stripe_customer_list({ email: 'jane@example.com' }) returned 1 match",
        },
        {
          label: "Validate charge under 90 days old (skill step 3)",
          ok: true,
          detail: "Charge is 12 days old. Proceed.",
        },
        {
          label: "Convert dollars to cents (skill step 4)",
          ok: true,
          detail: "stripe_refund_create({ charge: 'ch_...', amount: 2500 }) returned re_abc",
        },
        {
          label: "Send receipt via gmail_send (skill step 5)",
          ok: true,
          detail: "Customer notified. Refund expected in 5 to 10 business days.",
        },
      ],
    });
  };

  return (
    <ConceptShell
      number={4}
      title="Skills over MCP"
      oneLiner="Ship instructions on how to use the tools alongside the tools themselves."
      analogy="an IKEA box with a manual instead of just a pile of parts."
      plainEnglish="Tools tell the AI what buttons exist. Skills tell it how to use them right. Without a skill the AI guesses, picks the wrong endpoint, sends dollars instead of cents, forgets the receipt. With a skill it follows the playbook the company already wrote for its own staff."
      diagram={<Mermaid chart={CHART} caption="A skill is a markdown playbook the model reads first." />}
    >
      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          <strong>Task:</strong> refund Jane&apos;s last order.
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Tools available: stripe_customer_list, stripe_charge_list, stripe_refund_create, gmail_send.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={loadSkill}
            disabled={loading}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
          >
            {loading ? "Fetching" : "1. Fetch the playbook"}
          </button>
          <button
            onClick={runWithout}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
          >
            2a. Try without playbook
          </button>
          <button
            onClick={runWith}
            disabled={!skill}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            2b. Try with playbook
          </button>
        </div>
      </section>

      {skill ? (
        <section className="rounded-xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Skill loaded. What the model now reads.
            </p>
            <code className="font-mono text-xs text-zinc-500">
              GET /api/mcp/skills/refund-handling
            </code>
          </div>
          <pre className="max-h-72 overflow-y-auto rounded bg-white p-3 font-mono text-[11.5px] leading-relaxed text-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
            {skill.markdown}
          </pre>
        </section>
      ) : null}

      <ComparePanel
        left={{
          label: "Model improvises",
          tone: "bad",
          children: (
            <>
              <p>
                The tool schemas tell the model the parameters but not the
                business rules. It guesses, and gets it wrong four ways.
              </p>
              {withoutOutcome ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    <MetricBadge label="Outcome" value="failed" tone="bad" />
                    <MetricBadge
                      label="Bugs"
                      value={withoutOutcome.steps.filter((s) => !s.ok).length}
                      tone="bad"
                    />
                  </div>
                  <ul className="space-y-2 text-xs">
                    {withoutOutcome.steps.map((s, i) => (
                      <li key={i} className="rounded bg-zinc-100 p-2 dark:bg-zinc-950">
                        <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                          {s.label}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                          {s.detail}
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="text-zinc-500">Click "Try without playbook" above.</p>
              )}
            </>
          ),
        }}
        right={{
          label: "Model has the playbook",
          tone: "good",
          children: (
            <>
              <p>
                Same tools, plus a skill markdown that encodes the business
                rules. The model reads it once, then executes correctly.
              </p>
              {withOutcome ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    <MetricBadge label="Outcome" value="succeeded" tone="good" />
                    <MetricBadge label="Bugs" value="0" tone="good" />
                  </div>
                  <ul className="space-y-2 text-xs">
                    {withOutcome.steps.map((s, i) => (
                      <li key={i} className="rounded bg-zinc-100 p-2 dark:bg-zinc-950">
                        <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                          {s.label}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                          {s.detail}
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="text-zinc-500">Fetch the skill first, then click "Try with playbook".</p>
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
          language="ts"
          caption="MCP server exposes skills as fetchable resources alongside its tools"
          code={`// app/api/mcp/skills/[name]/route.ts
export async function GET(_, { params }) {
  const skill = SKILLS[params.name]; // refund-handling, return-policy, etc.
  return NextResponse.json({
    name: params.name,
    title: skill.title,
    markdown: skill.markdown, // the playbook the model reads
  });
}`}
        />
      </section>
    </ConceptShell>
  );
}
