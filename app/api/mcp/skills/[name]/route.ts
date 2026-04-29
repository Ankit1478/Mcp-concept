import { NextRequest, NextResponse } from "next/server";
import { SKILLS } from "@/lib/mcp/skills";

// GET /api/mcp/skills/refund-handling
// Returns the skill markdown the model should read BEFORE invoking the tools.
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  const skill = SKILLS[name];
  if (!skill) {
    return NextResponse.json({ error: "skill not found" }, { status: 404 });
  }
  return NextResponse.json({
    name,
    title: skill.title,
    markdown: skill.markdown,
  });
}
