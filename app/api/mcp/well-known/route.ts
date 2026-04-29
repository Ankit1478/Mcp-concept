import { NextResponse } from "next/server";

// GET /api/mcp/well-known
// Simulates what an agent would fetch at https://restaurant.com/.well-known/mcp.json
// when the user says "book a table at restaurant.com".
// The agent reads this manifest and now knows where the MCP server lives,
// what tools it exposes, and how to authenticate — no manual config needed.
export async function GET() {
  return NextResponse.json({
    name: "Bistro Demo MCP",
    description: "Reservations, menu, and contact info for Bistro Demo.",
    version: "1.0.0",
    server: {
      url: "https://restaurant.com/mcp",
      transport: "streamable-http",
    },
    auth: {
      type: "oauth2",
      authorizationEndpoint: "https://restaurant.com/oauth/authorize",
      tokenEndpoint: "https://restaurant.com/oauth/token",
      scopes: ["reservations.write", "menu.read"],
    },
    tools: [
      {
        name: "reservation_book",
        description: "Book a table",
        params: { partySize: "number", time: "ISO8601", name: "string" },
      },
      {
        name: "reservation_cancel",
        description: "Cancel a reservation",
        params: { id: "string" },
      },
      {
        name: "menu_get",
        description: "Fetch the current menu",
        params: {},
      },
    ],
  });
}
