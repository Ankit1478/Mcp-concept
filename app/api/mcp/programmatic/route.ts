import { NextRequest, NextResponse } from "next/server";

// POST /api/mcp/programmatic
// Body: { script: "checkPRs" }
//
// Demonstrates concept #2: instead of the model making 10 sequential
// tool calls (10 turns, 10 round trips, all results in context), it
// emits ONE script that runs server-side. Tools execute in parallel,
// only the final answer comes back.

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const fakeGetChecks = async (prNumber: number) => {
  await sleep(80 + Math.random() * 60);
  // PR numbers divisible by 3 fail.
  return { number: prNumber, status: prNumber % 3 === 0 ? "failed" : "passed" };
};

export async function POST(req: NextRequest) {
  const start = Date.now();
  const body = (await req.json()) as { script: string };

  if (body.script === "checkPRs") {
    const prs = [101, 102, 103, 104, 105, 106, 107, 108, 109, 110];
    // Parallel — the whole point of programmatic calling.
    const checks = await Promise.all(prs.map(fakeGetChecks));
    const failing = checks.filter((c) => c.status === "failed");
    return NextResponse.json({
      script: body.script,
      // The model only sees this — not the 10 intermediate results.
      summary: {
        total: prs.length,
        failingCount: failing.length,
        failing: failing.map((c) => c.number),
      },
      latencyMs: Date.now() - start,
      turns: 1,
    });
  }

  return NextResponse.json({ error: "unknown script" }, { status: 404 });
}
