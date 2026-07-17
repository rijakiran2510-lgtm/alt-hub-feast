import { createClient } from "@supabase/supabase-js";
import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";
import { z } from "zod";

function supabaseForUser(ctx: ToolContext) {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    global: { headers: { Authorization: `Bearer ${ctx.getToken()}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export default defineTool({
  name: "confirm_order",
  title: "Confirm order",
  description:
    "Admin-only: mark a Pending order as Confirmed. The status change is recorded in the order activity log automatically.",
  inputSchema: {
    order_id: z.string().uuid().describe("The order UUID to confirm."),
    note: z.string().max(500).optional().describe("Optional note recorded in the activity log."),
  },
  annotations: { readOnlyHint: false, idempotentHint: false, openWorldHint: false },
  handler: async ({ order_id, note }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const client = supabaseForUser(ctx);

    const { data: isAdmin, error: roleErr } = await client.rpc("has_role", {
      _user_id: ctx.getUserId(),
      _role: "admin",
    });
    if (roleErr) return { content: [{ type: "text", text: roleErr.message }], isError: true };
    if (!isAdmin) {
      return {
        content: [{ type: "text", text: "Forbidden: admin role required" }],
        isError: true,
      };
    }

    const { data: current, error: fetchErr } = await client
      .from("orders")
      .select("id,status")
      .eq("id", order_id)
      .maybeSingle();
    if (fetchErr) return { content: [{ type: "text", text: fetchErr.message }], isError: true };
    if (!current) return { content: [{ type: "text", text: "Order not found" }], isError: true };
    if (current.status !== "Pending") {
      return {
        content: [
          { type: "text", text: `Order is ${current.status}; only Pending orders can be confirmed.` },
        ],
        isError: true,
      };
    }

    const { data: updated, error: updateErr } = await client
      .from("orders")
      .update({ status: "Confirmed" })
      .eq("id", order_id)
      .select("id,status,updated_at")
      .maybeSingle();
    if (updateErr) return { content: [{ type: "text", text: updateErr.message }], isError: true };

    if (note && note.trim()) {
      await client.from("order_events").insert({
        order_id,
        actor_id: ctx.getUserId(),
        event_type: "note",
        note: note.trim(),
        to_status: "Confirmed",
      });
    }

    return {
      content: [{ type: "text", text: `Order ${order_id} confirmed.` }],
      structuredContent: { order: updated },
    };
  },
});
