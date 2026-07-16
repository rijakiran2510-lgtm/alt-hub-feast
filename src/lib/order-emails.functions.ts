import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Sends the order-confirmation email to the customer.
 *
 * This ships as a no-op until an email domain is configured. Once the domain
 * is verified and the transactional templates are scaffolded, this handler
 * renders and sends the `order-confirmed` template via Lovable's email API.
 */
export const notifyOrderConfirmed = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { orderId: string }) => d)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    // Only admins can trigger notifications
    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");

    const { data: order, error } = await supabase
      .from("orders")
      .select("id, customer_name, customer_email, total_amount, status")
      .eq("id", data.orderId)
      .single();
    if (error || !order) throw new Error(error?.message ?? "Order not found");

    // Email sending is a no-op until the email domain is configured and the
    // transactional templates are scaffolded. Reference `order` so TS/lint
    // treat the fetch as intentional.
    void order;
    return { sent: false, reason: "email_not_configured" as const };
  });
