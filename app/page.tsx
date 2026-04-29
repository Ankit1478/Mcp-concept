import Link from "next/link";

const CONCEPTS = [
  {
    n: 1,
    href: "/concepts/progressive-discovery",
    title: "Progressive Discovery",
    one: "Find tools only when needed",
    bucket: "developer",
    blurb:
      "Don't load every tool into the model on connect. Let it search. Saves around 35k tokens per turn.",
  },
  {
    n: 2,
    href: "/concepts/programmatic-tool-calling",
    title: "Programmatic Tool Calling",
    one: "Run many tools in one script",
    bucket: "developer",
    blurb:
      "Replace 10 sequential turns with one script that runs server-side, in parallel.",
  },
  {
    n: 3,
    href: "/concepts/rest-vs-mcp",
    title: "Stop 1:1 REST to MCP",
    one: "Design tools for agents, not APIs",
    bucket: "developer",
    blurb:
      "Don't mirror your REST endpoints. Ship one tool that does the whole task.",
  },
  {
    n: 4,
    href: "/concepts/skills-over-mcp",
    title: "Skills over MCP",
    one: "Ship the how-to-use guide too",
    bucket: "protocol",
    blurb: "Tools say what is possible. Skills say how to do it correctly.",
  },
  {
    n: 5,
    href: "/concepts/cross-app-access",
    title: "Cross-App Access",
    one: "One login, many apps",
    bucket: "protocol",
    blurb:
      "Sign in once, unlock Gmail plus Calendar plus Drive. Sign-in-with-Google for agents.",
  },
  {
    n: 6,
    href: "/concepts/server-discovery",
    title: "Server Discovery",
    one: "Agents auto-find servers via URLs",
    bucket: "protocol",
    blurb:
      "Websites publish /.well-known/mcp.json. Agents find and connect with no config.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 md:py-16">
      <header>
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
          Live Demo
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl md:text-5xl dark:text-zinc-50">
          The Future of MCP
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
          Six ideas shaping how agents talk to tools, each as a working
          Next.js demo backed by a mock MCP server. Every concept has a
          before-and-after comparison with real round trips.
        </p>

        <Link
          href="/concepts/progressive-discovery"
          className="mt-8 inline-flex items-center justify-center rounded-lg bg-zinc-900 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Start the tour
        </Link>
      </header>

      <section className="mt-12">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Watch the keynote
        </p>
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-black dark:border-zinc-800">
          <div className="relative aspect-video">
            <iframe
              className="absolute inset-0 h-full w-full"
              src="https://www.youtube.com/embed/v3Fr2JR47KA"
              title="The Future of MCP"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="mb-5 text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Developer techniques
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {CONCEPTS.filter((c) => c.bucket === "developer").map((c) => (
            <Card key={c.href} {...c} />
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="mb-5 text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Protocol upgrades
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {CONCEPTS.filter((c) => c.bucket === "protocol").map((c) => (
            <Card key={c.href} {...c} />
          ))}
        </div>
      </section>

      <section className="mt-16 rounded-xl border border-zinc-200 bg-zinc-50 p-6 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-300">
        <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
          How the demo is wired
        </h3>
        <p className="mt-2 leading-relaxed">
          A mock MCP server lives at{" "}
          <code className="rounded bg-zinc-200 px-1 font-mono text-xs dark:bg-zinc-800">
            /api/mcp/*
          </code>
          . Each concept page calls those routes and renders the responses, so
          the before and after columns differ in actual network behavior, not
          just narrative. Open the Network tab while clicking through to see
          the round trips.
        </p>
      </section>
    </div>
  );
}

function Card({
  n,
  href,
  title,
  one,
  blurb,
}: {
  n: number;
  href: string;
  title: string;
  one: string;
  blurb: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-100"
    >
      <span className="font-mono text-xs text-zinc-400">0{n}</span>
      <h3 className="mt-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        {title}
      </h3>
      <p className="mt-1 text-sm font-medium text-zinc-600 dark:text-zinc-400">
        {one}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-zinc-500">{blurb}</p>
    </Link>
  );
}
