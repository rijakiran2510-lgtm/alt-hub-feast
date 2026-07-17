import { createClient } from "@supabase/supabase-js";
import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";
import { z } from "zod";

function supabaseForUser(ctx: ToolContext) {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    global: { headers: { Authorization: `Bearer ${ctx.getToken()}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const CANCELLABLE = new Set(["Pending", "Confirmed"]);

export default defineTool({
  name: "cancel_order",
  title: "Cancel order",
  description:
    "Admin-only: cancel an order that has not yet been delivered or completed. A reason is recorded in the order activity log.",
  inputSchema: {
    order_id: z.string().uuid().describe("The order UUID to cancel."),
    reason: z
      .string()
      .min(1)
      .max(500)
      .describe("Reason for cancellation, recorded in the activity log."),
  },
  annotations: { readOnlyHint: false, idempotentHint: false, destructiveHint: true, openWorldHint: false },
  handler: async ({ order_id, reason }, ctx) => {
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
    if (!CANCELLABLE.has(current.status)) {
      return {
        content: [
          {
            type: "text",
            text: `Order is ${current.status}; only Pending or Confirmed orders can be cancelled.`,
          },
        ],
        isError: true,
      };
    }

    const { data: updated, error: updateErr } = await client
      .from("orders")
      .update({ status: "Cancelled" })
      .eq("id", order_id)
      .select("id,status,updated_at")
      .maybeSingle();
    if (updateErr) return { content: [{ type: "text", text: updateErr.message }], isError: true };

    await client.from("order_events").insert({
      order_id,
      actor_id: ctx.getUserId(),
      event_type: "note",
      note: `Cancelled: ${reason.trim()}`,
      from_status: current.status,
      to_status: "Cancelled",
    });

    return {
      content: [{ type: "text", text: `Order ${order_id} cancelled.` }],
      structuredContent: { order: updated },
    };
  },
});
