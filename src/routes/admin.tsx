import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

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

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) navigate({ to: "/" });
  }, [user, isAdmin, loading, navigate]);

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

  const confirm = async (id: string) => {
    const { error } = await supabase.from("orders").update({ status: "Confirmed" }).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Order confirmed — customer notified.");
    qc.invalidateQueries({ queryKey: ["admin-orders"] });
  };

  const updateStatus = async (id: string, status: "Pending" | "Confirmed" | "Out for Delivery" | "Completed") => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(`Status: ${status}`);
    qc.invalidateQueries({ queryKey: ["admin-orders"] });
  };

  if (loading || !isAdmin) return null;

  return (
    <div className="min-h-screen bg-neutral-950 text-white px-6 py-10 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <Link to="/menu" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-white/60 hover:text-white font-inter mb-6">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to menu
        </Link>
        <h1 className="font-bebas text-5xl uppercase tracking-wider">Orders Dashboard</h1>
        <p className="text-white/60 font-inter mt-2 text-sm">Manage incoming orders in real time.</p>

        <div className="mt-8 space-y-4">
          {isLoading && <p className="text-white/50 font-inter">Loading...</p>}
          {orders.length === 0 && !isLoading && <p className="text-white/40 font-inter">No orders yet.</p>}
          {orders.map((o) => (
            <div key={o.id} className="bg-neutral-900 border border-white/10 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="font-bebas text-xl uppercase tracking-wider">{o.customer_name}</div>
                  <div className="text-xs text-white/60 font-inter mt-1">
                    {o.customer_email} · {o.customer_phone}
                  </div>
                  <div className="text-xs text-white/50 font-inter mt-0.5">{o.customer_address}</div>
                  <div className="text-[10px] text-white/40 font-inter mt-1 uppercase">
                    {new Date(o.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-inter font-semibold text-orange-500">${Number(o.total_amount).toFixed(2)}</div>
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
                  <li key={i} className="text-xs text-white/70 font-inter flex justify-between">
                    <span>{it.quantity}× {it.product_name}</span>
                    <span>${(Number(it.unit_price) * it.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap gap-2">
                {o.status === "Pending" && (
                  <button
                    onClick={() => confirm(o.id)}
                    className="inline-flex items-center gap-2 bg-orange-600 px-4 py-2 text-[10px] uppercase tracking-widest hover:bg-orange-700 font-inter"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Accept & Confirm
                  </button>
                )}
                {o.status === "Confirmed" && (
                  <button onClick={() => updateStatus(o.id, "Out for Delivery")} className="border border-white/20 px-4 py-2 text-[10px] uppercase tracking-widest hover:border-orange-500 font-inter">
                    Mark Out for Delivery
                  </button>
                )}
                {o.status === "Out for Delivery" && (
                  <button onClick={() => updateStatus(o.id, "Completed")} className="border border-white/20 px-4 py-2 text-[10px] uppercase tracking-widest hover:border-orange-500 font-inter">
                    Mark Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
