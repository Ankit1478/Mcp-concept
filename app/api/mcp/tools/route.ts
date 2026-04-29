import { NextResponse } from "next/server";
import { TOOLS, TOTAL_TOKENS } from "@/lib/mcp/mockTools";

// GET /api/mcp/tools
// Returns the FULL tool catalog — what a naive MCP client would
// dump into the model's context on connect. Shows total token cost.
export async function GET() {
  return NextResponse.json({
    tools: TOOLS,
    count: TOOLS.length,
    totalTokens: TOTAL_TOKENS,
    note:
      "This is what your model sees if you load every tool from every connected server. Most of it is unused on any given turn.",
  });
}
