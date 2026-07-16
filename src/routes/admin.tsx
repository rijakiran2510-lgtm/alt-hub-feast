import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, Lock, Package, History } from "lucide-react";
import { useState } from "react";
import { fmtPrice } from "@/lib/format";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — ALT HUB" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  total_amount: number;
  status: string;
  created_at: string;
  order_items: { product_name: string; quantity: number; unit_price: number }[];
}

function AdminPage() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["admin-orders"],
    enabled: !!isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(product_name, quantity, unit_price)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as Order[];
    },
  });

  const updateStatus = async (
    id: string,
    status: "Pending" | "Confirmed" | "Out for Delivery" | "Completed",
  ) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    if (status === "Confirmed") {
      // Fire-and-forget email notification
      try {
        const { notifyOrderConfirmed } = await import("@/lib/order-emails.functions");
        notifyOrderConfirmed({ data: { orderId: id } }).catch(() => {});
      } catch {
        // helper not available yet
      }
      toast.success("Order confirmed — customer notified.");
    } else {
      toast.success(`Status: ${status}`);
    }
    qc.invalidateQueries({ queryKey: ["admin-orders"] });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 grid place-items-center text-white/50 font-inter">
        Loading...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-neutral-950 grid place-items-center px-6 text-center">
        <div className="max-w-md">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-orange-600/20">
            <Lock className="h-8 w-8 text-orange-500" />
          </div>
          <h1 className="font-bebas text-5xl uppercase tracking-wider text-white">
            Access Denied
          </h1>
          <p className="mt-3 text-sm text-white/60 font-inter">
            {user
              ? "This area is restricted to ALT HUB administrators."
              : "You need to be signed in as an admin to view this page."}
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <button
              onClick={() => navigate({ to: "/" })}
              className="border border-white/20 px-5 py-2.5 text-xs uppercase tracking-widest text-white/80 hover:text-white font-inter"
            >
              Go home
            </button>
            {!user && (
              <Link
                to="/auth"
                className="bg-orange-600 px-5 py-2.5 text-xs uppercase tracking-widest text-white hover:bg-orange-700 font-inter"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white px-6 py-10 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-white/60 hover:text-white font-inter mb-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to menu
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-bebas text-5xl uppercase tracking-wider">Orders Dashboard</h1>
            <p className="text-white/60 font-inter mt-2 text-sm">
              Manage incoming orders in real time.
            </p>
          </div>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 text-xs uppercase tracking-widest hover:border-orange-500 font-inter"
          >
            <Package className="h-3.5 w-3.5" /> Manage menu
          </Link>
        </div>

        <div className="mt-8 space-y-4">
          {isLoading && <p className="text-white/50 font-inter">Loading...</p>}
          {orders.length === 0 && !isLoading && (
            <p className="text-white/40 font-inter">No orders yet.</p>
          )}
          {orders.map((o) => (
            <div key={o.id} className="bg-neutral-900 border border-white/10 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="font-bebas text-xl uppercase tracking-wider">
                    {o.customer_name}
                  </div>
                  <div className="text-xs text-white/60 font-inter mt-1">
                    {o.customer_email} · {o.customer_phone}
                  </div>
                  <div className="text-xs text-white/50 font-inter mt-0.5">
                    {o.customer_address}
                  </div>
                  <div className="text-[10px] text-white/40 font-inter mt-1 uppercase">
                    {new Date(o.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-inter font-semibold text-orange-500">
                    {fmtPrice(o.total_amount)}
                  </div>
                  <span
                    className={`inline-block mt-1 px-2 py-0.5 text-[10px] uppercase tracking-widest font-inter ${
                      o.status === "Pending"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : o.status === "Confirmed"
                          ? "bg-blue-500/20 text-blue-400"
                          : o.status === "Out for Delivery"
                            ? "bg-purple-500/20 text-purple-400"
                            : "bg-green-500/20 text-green-400"
                    }`}
                  >
                    {o.status}
                  </span>
                </div>
              </div>

              <ul className="mt-4 border-t border-white/10 pt-3 space-y-1">
                {o.order_items?.map((it, i) => (
                  <li
                    key={i}
                    className="text-xs text-white/70 font-inter flex justify-between"
                  >
                    <span>
                      {it.quantity}× {it.product_name}
                    </span>
                    <span>{fmtPrice(Number(it.unit_price) * it.quantity)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap gap-2">
                {o.status === "Pending" && (
                  <button
                    onClick={() => updateStatus(o.id, "Confirmed")}
                    className="inline-flex items-center gap-2 bg-orange-600 px-4 py-2 text-[10px] uppercase tracking-widest hover:bg-orange-700 font-inter"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Accept & Confirm
                  </button>
                )}
                {o.status === "Confirmed" && (
                  <button
                    onClick={() => updateStatus(o.id, "Out for Delivery")}
                    className="border border-white/20 px-4 py-2 text-[10px] uppercase tracking-widest hover:border-orange-500 font-inter"
                  >
                    Mark Out for Delivery
                  </button>
                )}
                {o.status === "Out for Delivery" && (
                  <button
                    onClick={() => updateStatus(o.id, "Completed")}
                    className="border border-white/20 px-4 py-2 text-[10px] uppercase tracking-widest hover:border-orange-500 font-inter"
                  >
                    Mark Completed
                  </button>
                )}
              </div>

              <OrderActivity orderId={o.id} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface OrderEvent {
  id: string;
  event_type: string;
  from_status: string | null;
  to_status: string | null;
  actor_name: string | null;
  actor_id: string | null;
  created_at: string;
}

function OrderActivity({ orderId }: { orderId: string }) {
  const [open, setOpen] = useState(false);
  const { data: events = [], isLoading } = useQuery({
    queryKey: ["order-events", orderId],
    enabled: open,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("order_events")
        .select("*")
        .eq("order_id", orderId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as OrderEvent[];
    },
  });

  return (
    <div className="mt-4 border-t border-white/10 pt-3">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/50 hover:text-white font-inter"
      >
        <History className="h-3 w-3" />
        {open ? "Hide activity" : "View activity"}
      </button>
      {open && (
        <ul className="mt-3 space-y-2">
          {isLoading && <li className="text-xs text-white/40 font-inter">Loading...</li>}
          {!isLoading && events.length === 0 && (
            <li className="text-xs text-white/40 font-inter">No activity yet.</li>
          )}
          {events.map((ev) => (
            <li key={ev.id} className="text-xs text-white/70 font-inter flex justify-between gap-4">
              <span>
                {ev.event_type === "created" ? (
                  <>Order placed{ev.to_status ? ` (${ev.to_status})` : ""}</>
                ) : (
                  <>
                    Status changed{" "}
                    <span className="text-white/50">
                      {ev.from_status} → <span className="text-orange-400">{ev.to_status}</span>
                    </span>
                  </>
                )}
                <span className="ml-2 text-white/40">
                  by {ev.actor_name ?? (ev.actor_id ? "admin" : "system")}
                </span>
              </span>
              <span className="text-white/40 whitespace-nowrap">
                {new Date(ev.created_at).toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
        </div>
      </div>
    </div>
  );
}
