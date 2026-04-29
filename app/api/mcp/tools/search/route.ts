import { NextRequest, NextResponse } from "next/server";
import { searchTools } from "@/lib/mcp/mockTools";

// GET /api/mcp/tools/search?q=email&limit=5
// Progressive discovery: model calls THIS instead of loading the full catalog.
// Returns only the tools relevant to the query, plus the token cost of just those.
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const limit = Number(req.nextUrl.searchParams.get("limit") ?? "5");

  const results = searchTools(q, limit);
  const tokens = results.reduce((s, t) => s + t.tokens, 0);

  return NextResponse.json({
    query: q,
    tools: results,
    count: results.length,
    tokens,
    note:
      results.length === 0
        ? "No matches. Try keywords like 'email', 'pr', 'channel', or a service name."
        : `Loaded only the ${results.length} tool(s) the model actually needs.`,
  });
}
