// Mock catalog of MCP tools across 10 fictional services.
// Designed to mimic what you'd see if you connected ~10 apps:
// roughly 150+ tools, ~35k tokens of schema if all loaded into context.

export type Tool = {
  name: string;
  service: string;
  description: string;
  // Approx tokens this tool's full schema costs in a model's context.
  tokens: number;
};

const make = (service: string, names: [string, string][], baseTokens = 220): Tool[] =>
  names.map(([name, description]) => ({
    name: `${service}_${name}`,
    service,
    description,
    tokens: baseTokens + Math.floor(Math.random() * 80),
  }));

export const TOOLS: Tool[] = [
  ...make("gmail", [
    ["send", "Send an email"],
    ["search", "Search the user's mailbox"],
    ["read", "Read the body of a specific email"],
    ["draft", "Create a draft email"],
    ["reply", "Reply to a specific email"],
    ["forward", "Forward an email"],
    ["delete", "Delete an email"],
    ["archive", "Archive an email"],
    ["label_add", "Apply a label to an email"],
    ["label_remove", "Remove a label from an email"],
    ["label_list", "List all labels"],
    ["mark_read", "Mark an email as read"],
    ["mark_unread", "Mark an email as unread"],
    ["star", "Star an email"],
    ["filter_create", "Create a server-side filter"],
    ["thread_get", "Get a full email thread"],
  ]),
  ...make("github", [
    ["pr_list", "List pull requests in a repo"],
    ["pr_get", "Get a pull request"],
    ["pr_create", "Create a pull request"],
    ["pr_merge", "Merge a pull request"],
    ["pr_close", "Close a pull request"],
    ["pr_review", "Submit a review on a pull request"],
    ["pr_comment", "Comment on a pull request"],
    ["checks_get", "Get CI checks for a ref"],
    ["issue_list", "List issues"],
    ["issue_get", "Get an issue"],
    ["issue_create", "Create an issue"],
    ["issue_close", "Close an issue"],
    ["issue_comment", "Comment on an issue"],
    ["repo_get", "Get repository metadata"],
    ["repo_list", "List repositories"],
    ["branch_list", "List branches"],
    ["branch_create", "Create a branch"],
    ["commit_get", "Get a commit"],
    ["commit_list", "List commits"],
    ["release_list", "List releases"],
    ["release_create", "Create a release"],
  ]),
  ...make("slack", [
    ["message_send", "Send a message to a channel or DM"],
    ["message_search", "Search messages across the workspace"],
    ["message_react", "Add a reaction to a message"],
    ["channel_list", "List channels"],
    ["channel_get", "Get channel info"],
    ["channel_create", "Create a channel"],
    ["channel_join", "Join a channel"],
    ["channel_leave", "Leave a channel"],
    ["channel_archive", "Archive a channel"],
    ["thread_reply", "Reply in a thread"],
    ["user_list", "List users"],
    ["user_get", "Get a user profile"],
    ["status_set", "Set the user's Slack status"],
    ["dm_open", "Open a direct message conversation"],
    ["file_upload", "Upload a file to a channel"],
  ]),
  ...make("calendar", [
    ["event_list", "List events on a calendar"],
    ["event_get", "Get an event"],
    ["event_create", "Create an event"],
    ["event_update", "Update an event"],
    ["event_delete", "Delete an event"],
    ["event_respond", "Respond to an invite"],
    ["calendar_list", "List the user's calendars"],
    ["availability_check", "Check free/busy windows"],
    ["meeting_suggest_time", "Suggest meeting times"],
  ]),
  ...make("drive", [
    ["file_list", "List files"],
    ["file_get", "Get a file's metadata"],
    ["file_download", "Download a file's contents"],
    ["file_upload", "Upload a file"],
    ["file_delete", "Delete a file"],
    ["file_share", "Share a file with someone"],
    ["folder_create", "Create a folder"],
    ["search", "Search files by name or content"],
    ["permission_list", "List a file's permissions"],
  ]),
  ...make("notion", [
    ["page_get", "Get a page"],
    ["page_create", "Create a page"],
    ["page_update", "Update a page"],
    ["page_search", "Search Notion"],
    ["database_query", "Query a database"],
    ["database_insert", "Insert a row into a database"],
    ["block_append", "Append blocks to a page"],
    ["block_get", "Get a block"],
  ]),
  ...make("linear", [
    ["issue_list", "List issues"],
    ["issue_get", "Get an issue"],
    ["issue_create", "Create an issue"],
    ["issue_update", "Update an issue"],
    ["issue_comment", "Comment on an issue"],
    ["project_list", "List projects"],
    ["project_get", "Get a project"],
    ["cycle_list", "List cycles"],
    ["team_list", "List teams"],
  ]),
  ...make("jira", [
    ["issue_get", "Get a Jira issue"],
    ["issue_create", "Create a Jira issue"],
    ["issue_update", "Update a Jira issue"],
    ["issue_transition", "Transition an issue"],
    ["issue_search", "Search issues with JQL"],
    ["sprint_list", "List sprints"],
    ["board_list", "List boards"],
    ["project_list", "List projects"],
    ["worklog_add", "Add a worklog"],
  ]),
  ...make("figma", [
    ["file_get", "Get a Figma file"],
    ["file_comments", "Get comments on a file"],
    ["comment_post", "Post a comment"],
    ["component_list", "List components in a file"],
    ["team_files", "List a team's files"],
    ["project_files", "List files in a project"],
  ]),
  ...make("stripe", [
    ["customer_list", "List customers"],
    ["customer_get", "Get a customer"],
    ["customer_create", "Create a customer"],
    ["charge_list", "List charges"],
    ["charge_get", "Get a charge"],
    ["refund_create", "Issue a refund"],
    ["refund_get", "Get a refund"],
    ["subscription_list", "List subscriptions"],
    ["subscription_cancel", "Cancel a subscription"],
    ["invoice_list", "List invoices"],
    ["invoice_send", "Send an invoice"],
    ["payout_list", "List payouts"],
  ]),
];

export const TOTAL_TOOLS = TOOLS.length;
export const TOTAL_TOKENS = TOOLS.reduce((s, t) => s + t.tokens, 0);

// Cheap keyword-match search. In a real MCP server this would be embedding-based.
export function searchTools(query: string, limit = 5): Tool[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  const tokens = q.split(/\s+/);
  const scored = TOOLS.map((t) => {
    const hay = `${t.name} ${t.service} ${t.description}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (hay.includes(tok)) score += 2;
      if (t.name.toLowerCase().includes(tok)) score += 3;
      if (t.service.toLowerCase() === tok) score += 4;
    }
    return { t, score };
  });
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.t);
}
