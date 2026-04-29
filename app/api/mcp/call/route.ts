import { NextRequest, NextResponse } from "next/server";

// POST /api/mcp/call
// Body: { name: string, args: Record<string, unknown> }
// Mock execution of a tool. Returns a fake-but-shaped result and a latency.
// Used by several concept demos to make round trips visible.

type Handler = (args: Record<string, unknown>) => Promise<unknown>;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const handlers: Record<string, Handler> = {
  // Concept 3: REST-mirror version (4 chained calls).
  rest_get_user: async ({ name }) => {
    await sleep(110);
    return { id: "u_42", name, email: `${(name as string).toLowerCase()}@example.com` };
  },
  rest_get_user_orders: async ({ userId }) => {
    await sleep(120);
    return {
      userId,
      orderIds: ["o_1001", "o_1002", "o_1003"],
    };
  },
  rest_get_order: async ({ orderId }) => {
    await sleep(115);
    return {
      orderId,
      placedAt: "2026-04-22",
      total: 84.5,
      itemIds: ["i_a", "i_b"],
    };
  },
  rest_get_order_items: async ({ itemIds }) => {
    await sleep(130);
    const items = (itemIds as string[]).map((id) => ({
      id,
      name: id === "i_a" ? "Burger" : "Fries",
      price: id === "i_a" ? 12.5 : 4.0,
    }));
    return { items };
  },

  // Concept 3: agent-designed single tool.
  find_customer_orders: async ({ name, date }) => {
    await sleep(160);
    return {
      customer: { name, email: `${(name as string).toLowerCase()}@example.com` },
      orders: [
        {
          orderId: "o_1003",
          placedAt: date,
          total: 84.5,
          items: [
            { name: "Burger", price: 12.5 },
            { name: "Fries", price: 4.0 },
          ],
        },
      ],
    };
  },

  // Concept 1 sample.
  gmail_send: async ({ to, subject }) => {
    await sleep(140);
    return { id: "msg_" + Math.random().toString(36).slice(2, 8), to, subject, sent: true };
  },

  // Concept 2: per-PR check (used in the "without programmatic" path).
  github_pr_get_checks: async ({ number }) => {
    await sleep(80 + Math.random() * 60);
    // Pseudorandom but stable per PR number.
    const failed = Number(number) % 3 === 0;
    return { number, status: failed ? "failed" : "passed" };
  },

  // Concept 4: refund tool — used twice, once with skill, once without.
  stripe_refund_create: async ({ charge, amount }) => {
    await sleep(150);
    if (typeof amount !== "number" || amount > 100_000) {
      // amount in cents max ~$1000 in our demo. If a "without skill" path
      // passes dollars (e.g. 25 instead of 2500), that's still valid here —
      // we surface the bug in the demo's narrative, not as a 500.
    }
    return {
      id: "re_" + Math.random().toString(36).slice(2, 8),
      charge,
      amount,
      status: "succeeded",
    };
  },
};

export async function POST(req: NextRequest) {
  const start = Date.now();
  const body = (await req.json()) as { name: string; args: Record<string, unknown> };
  const handler = handlers[body.name];
  if (!handler) {
    return NextResponse.json(
      { error: `unknown tool: ${body.name}` },
      { status: 404 }
    );
  }
  const result = await handler(body.args ?? {});
  return NextResponse.json({
    name: body.name,
    args: body.args,
    result,
    latencyMs: Date.now() - start,
  });
}
