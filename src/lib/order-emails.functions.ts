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

    // Attempt to send via the transactional templates helper (added when the
    // email domain is set up + templates scaffolded).
    try {
      // Dynamic import so this file compiles before the template registry exists.
      const mod: {
        sendTemplateEmail?: (
          name: string,
          to: string,
          opts: { templateData?: Record<string, unknown>; idempotencyKey?: string },
        ) => Promise<{ sent: boolean; reason?: string }>;
      } = await import("@/lib/email-templates/send-email" as string).catch(() => ({}));

      if (!mod.sendTemplateEmail) {
        return { sent: false, reason: "email_not_configured" as const };
      }

      const result = await mod.sendTemplateEmail(
        "order-confirmed",
        order.customer_email,
        {
          templateData: {
            name: order.customer_name,
            orderId: order.id,
            total: Number(order.total_amount),
          },
          idempotencyKey: `order-confirmed-${order.id}`,
        },
      );
      return result;
    } catch (err) {
      console.error("notifyOrderConfirmed failed", err);
      return { sent: false, reason: "error" as const };
    }
  });
