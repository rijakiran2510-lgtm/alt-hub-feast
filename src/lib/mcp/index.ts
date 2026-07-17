import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listMenu from "./tools/list-menu";
import listMyOrders from "./tools/list-my-orders";
import getOrder from "./tools/get-order";
import confirmOrder from "./tools/confirm-order";
import cancelOrder from "./tools/cancel-order";

// OAuth issuer must be the direct Supabase host — publish rewrites SUPABASE_URL
// to the .lovable.cloud proxy, which mcp-js rejects on issuer mismatch.
const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "alt-hub-mcp",
  title: "ALT HUB",
  version: "0.1.0",
  instructions:
    "Tools for ALT HUB, a Rawalpindi restaurant. Use `list_menu` to browse available items, `list_my_orders` for the signed-in user's order history, and `get_order` for a single order plus its status timeline. Admin agents can also `confirm_order` (Pending → Confirmed) and `cancel_order` (Pending/Confirmed → Cancelled, with a reason). All status changes are recorded in the order activity log.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [listMenu, listMyOrders, getOrder, confirmOrder, cancelOrder],
});
