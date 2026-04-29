"use client";

import { useState } from "react";
import ConceptShell from "@/components/ConceptShell";
import CodeBlock from "@/components/CodeBlock";
import ComparePanel from "@/components/ComparePanel";
import MetricBadge from "@/components/MetricBadge";
import Mermaid from "@/components/Mermaid";

type Manifest = {
  name: string;
  description: string;
  version: string;
  server: { url: string; transport: string };
  auth: { type: string; scopes: string[] };
  tools: { name: string; description: string }[];
};

const CHART = `flowchart LR
  subgraph Before["Before: manual config"]
    U1[User] --> P1[Find server URL]
    P1 --> P2[Paste into client]
    P2 --> P3[Configure auth]
    P3 --> P4[Set scopes]
  end
  subgraph After["After: one fetch"]
    U2[User says: book at restaurant.com]
    U2 --> A1[Agent fetches /.well-known/mcp.json]
    A1 --> A2[Server URL, auth, tools all known]
  end
`;

export default function Page() {
  const [domain, setDomain] = useState("restaurant.com");
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [loading, setLoading] = useState(false);
  const [showManual, setShowManual] = useState(false);

  const discover = async () => {
    setLoading(true);
    setManifest(null);
    const r = await fetch("/api/mcp/well-known");
    const data = await r.json();
    await new Promise((r) => setTimeout(r, 350));
    setManifest(data);
    setLoading(false);
  };

  return (
    <ConceptShell
      number={6}
      title="Server Discovery"
      oneLiner="Agents auto-find MCP servers via standard URLs on websites. Same pattern as robots.txt."
      analogy="a known address everyone checks, like robots.txt for search engines."
      plainEnglish="Right now, hooking an agent up to a service means finding its server URL, pasting it in, then configuring auth by hand. With discovery, websites publish a manifest at a known path. The agent reads it, learns where to connect and how to auth, and just works."
      diagram={<Mermaid chart={CHART} caption="A standard URL replaces manual setup." />}
    >
      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          <strong>Task:</strong> book a table at restaurant.com for 7pm.
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-2">
          <div className="flex-1 min-w-[200px]">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Domain
            </label>
            <input
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <button
            onClick={discover}
            disabled={loading}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {loading ? "Fetching" : `Fetch ${domain}/.well-known/mcp.json`}
          </button>
          <button
            onClick={() => setShowManual(!showManual)}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
          >
            {showManual ? "Hide" : "Show"} manual setup
          </button>
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          The demo fetches <code className="font-mono">/api/mcp/well-known</code>{" "}
          locally - same JSON shape a real{" "}
          <code className="font-mono">.well-known/mcp.json</code> would serve.
        </p>
      </section>

      <ComparePanel
        left={{
          label: "Manual config",
          tone: "bad",
          children: (
            <>
              <p>
                User has to find the MCP server URL, paste it into their client,
                figure out auth, and configure scopes by hand.
              </p>
              <div className="flex flex-wrap gap-2">
                <MetricBadge label="User steps" value="6 or so" tone="bad" />
                <MetricBadge label="Copy-pastes" value="3 or more" tone="bad" />
              </div>
              {showManual ? (
                <CodeBlock
                  language="json"
                  caption="What users have to assemble themselves today"
                  code={`{
  "mcpServers": {
    "restaurant": {
      "url": "https://api.restaurant.com/v2/mcp",
      "transport": "streamable-http",
      "auth": {
        "clientId": "PASTE_FROM_DEVELOPER_PORTAL",
        "clientSecret": "PASTE_FROM_DEVELOPER_PORTAL",
        "scopes": ["reservations.write"]
      }
    }
  }
}`}
                />
              ) : null}
            </>
          ),
        }}
        right={{
          label: "Discovery via /.well-known",
          tone: "good",
          children: (
            <>
              <p>
                Agent sees the domain in the user&apos;s message, fetches the
                manifest, learns where to connect and how to auth.
              </p>
              <div className="flex flex-wrap gap-2">
                <MetricBadge
                  label="User steps"
                  value="1"
                  tone="good"
                  hint="just say the domain"
                />
                <MetricBadge
                  label="Round trips"
                  value={manifest ? "1" : "-"}
                  tone="good"
                />
              </div>
              {manifest ? (
                <div className="space-y-2 text-xs">
                  <div className="rounded bg-zinc-100 p-2 dark:bg-zinc-950">
                    <div className="font-semibold">{manifest.name}</div>
                    <div className="text-zinc-500">{manifest.description}</div>
                  </div>
                  <div className="rounded bg-zinc-100 p-2 font-mono text-[11px] dark:bg-zinc-950">
                    <div>
                      <span className="text-zinc-500">server: </span>
                      {manifest.server.url}
                    </div>
                    <div>
                      <span className="text-zinc-500">transport: </span>
                      {manifest.server.transport}
                    </div>
                    <div>
                      <span className="text-zinc-500">auth: </span>
                      {manifest.auth.type}, {manifest.auth.scopes.join(", ")}
                    </div>
                  </div>
                  <div className="rounded bg-zinc-100 p-2 dark:bg-zinc-950">
                    <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                      Discovered tools
                    </div>
                    <ul className="space-y-1 font-mono text-[11px]">
                      {manifest.tools.map((t) => (
                        <li key={t.name}>
                          {t.name}{" "}
                          <span className="text-zinc-500">- {t.description}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <p className="text-zinc-500">Click "Fetch" to discover.</p>
              )}
            </>
          ),
        }}
      />

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-500">
          The standard
        </h2>
        <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          The agent looks for a manifest at a well-known path on the domain.
          The manifest tells it where the MCP server lives, how to auth, and
          what tools are available. No setup. No copy-paste. Internet-scale.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <CodeBlock
            language="bash"
            caption="The convention"
            code={`curl https://restaurant.com/.well-known/mcp.json`}
          />
          <CodeBlock
            language="ts"
            caption="Pseudo-flow on the agent side"
            code={`async function autoConnect(domain) {
  const manifest = await fetch(
    \`https://\${domain}/.well-known/mcp.json\`
  ).then(r => r.json());
  const token = await oauth(manifest.auth);
  return mcp.connect(manifest.server.url, { token });
}`}
          />
        </div>
      </section>
    </ConceptShell>
  );
}
