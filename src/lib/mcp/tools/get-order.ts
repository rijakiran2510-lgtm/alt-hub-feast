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
  name: "get_order",
  title: "Get order",
  description: "Fetch a single order (with its status history) belonging to the signed-in user.",
  inputSchema: { order_id: z.string().uuid().describe("The order UUID.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ order_id }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const client = supabaseForUser(ctx);
    const { data: order, error } = await client
      .from("orders")
      .select("id,status,total,customer_name,phone,address,items,created_at,user_id")
      .eq("id", order_id)
      .maybeSingle();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!order || order.user_id !== ctx.getUserId()) {
      return { content: [{ type: "text", text: "Order not found" }], isError: true };
    }
    const { data: events } = await client
      .from("order_events")
      .select("event_type,new_status,actor_name,created_at")
      .eq("order_id", order_id)
      .order("created_at");
    const payload = { order, events: events ?? [] };
    return {
      content: [{ type: "text", text: JSON.stringify(payload) }],
      structuredContent: payload,
    };
  },
});
