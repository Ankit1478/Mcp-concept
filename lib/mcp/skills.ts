// Skill markdown bundled with the MCP server.
// Demonstrates concept #4: skills ship the "how to use" guide alongside the tools.

export const REFUND_SKILL = `# How to issue a refund

## When to use
Use this skill any time the user asks to refund, reverse, or return a charge.

## Steps
1. **Search by EMAIL, not ID.** \`stripe_customer_list\` accepts an \`email\` filter — use it. Searching by \`id\` requires the user to know their internal Stripe customer ID, which they almost never do.
2. **Fetch the latest charge** with \`stripe_charge_list({ customer, limit: 5 })\` and pick the one matching the user's description (amount + date).
3. **Validate the charge is refundable.** Charges older than 90 days cannot be refunded via the API — surface a clear error to the user instead of trying.
4. **Amount must be in CENTS.** \`stripe_refund_create({ charge, amount: 2500 })\` refunds $25.00, not $2,500. This is the single most common bug — multiply dollars by 100.
5. **Always send a receipt.** Stripe does NOT auto-notify the customer on refund. Follow up with \`gmail_send\` to the customer's email confirming the refund and expected settle time (5–10 business days).

## Common mistakes
- Refunding the wrong charge because you searched by name (Stripe customer names are not unique).
- Passing the dollar amount instead of cents.
- Forgetting the receipt email — the customer panics when they don't see anything in their inbox.
- Trying to refund a charge older than 90 days and failing without a clear message.

## Output format
Return a confirmation including:
- Refund ID
- Amount refunded (in dollars, formatted)
- Customer email
- Whether the receipt email was sent
`;

export const SKILLS: Record<string, { title: string; markdown: string }> = {
  "refund-handling": {
    title: "Refund handling",
    markdown: REFUND_SKILL,
  },
};
