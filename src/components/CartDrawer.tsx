import { useState } from "react";
import { X, Plus, Minus, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { fmtPrice } from "@/lib/format";

export function CartDrawer() {
  const { items, open, setOpen, setQty, remove, total, clear } = useCart();
  const { user } = useAuth();
  const [checkout, setCheckout] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", address: "", phone: "", email: "" });

  const startCheckout = () => {
    setForm({
      name: (user?.user_metadata?.full_name as string) ?? "",
      address: "",
      phone: (user?.user_metadata?.phone as string) ?? "",
      email: user?.email ?? "",
    });
    setCheckout(true);
  };

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          user_id: user?.id ?? null,
          customer_name: form.name,
          customer_email: form.email,
          customer_phone: form.phone,
          customer_address: form.address,
          total_amount: total,
        })
        .select()
        .single();
      if (error) throw error;

      const { error: itemsErr } = await supabase.from("order_items").insert(
        items.map((i) => ({
          order_id: order.id,
          product_id: i.id,
          product_name: i.name,
          unit_price: i.price,
          quantity: i.quantity,
        })),
      );
      if (itemsErr) throw itemsErr;

      clear();
      setSuccess(true);
    } catch (err) {
      console.error(err);
      toast.error((err as Error).message ?? "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  };

  const close = () => {
    setOpen(false);
    setTimeout(() => {
      setCheckout(false);
      setSuccess(false);
    }, 300);
  };

  return (
    <>
      <div
        onClick={close}
        className={`fixed inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-neutral-950 border-l border-white/10 transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <h2 className="font-bebas text-2xl uppercase tracking-widest text-white">
            {success ? "Order Placed" : checkout ? "Checkout" : "Your Cart"}
          </h2>
          <button onClick={close} aria-label="Close cart" className="text-white/70 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </header>

        {success ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-600/20">
              <ShoppingBag className="h-8 w-8 text-orange-500" />
            </div>
            <h3 className="font-bebas text-3xl uppercase text-white">Thank you!</h3>
            <p className="mt-2 text-sm text-white/60 font-inter">
              Order placed successfully! Awaiting owner confirmation.
            </p>
            <button
              onClick={close}
              className="mt-8 bg-orange-600 px-6 py-3 font-inter text-xs uppercase tracking-widest text-white hover:bg-orange-700"
            >
              Continue
            </button>
          </div>
        ) : checkout ? (
          <form onSubmit={placeOrder} className="flex flex-1 flex-col overflow-y-auto px-6 py-4 gap-4">
            {(["name", "address", "phone", "email"] as const).map((k) => (
              <label key={k} className="block">
                <span className="text-xs uppercase tracking-widest text-white/60 font-inter">
                  {k === "email" ? "Gmail ID" : k}
                </span>
                <input
                  required
                  type={k === "email" ? "email" : "text"}
                  value={form[k]}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  className="mt-1 w-full bg-transparent border border-white/20 px-3 py-2.5 text-sm text-white font-inter focus:border-orange-500 focus:outline-none"
                />
              </label>
            ))}
            <div className="mt-auto pt-4 border-t border-white/10">
              <div className="flex justify-between text-sm text-white font-inter mb-3">
                <span>Total</span>
                <span className="font-semibold">{fmtPrice(total)}</span>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-orange-600 py-3.5 font-inter text-xs uppercase tracking-widest text-white hover:bg-orange-700 disabled:opacity-50"
              >
                {submitting ? "Placing..." : "Place Order"}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <p className="text-center text-sm text-white/50 font-inter mt-16">Your cart is empty.</p>
              ) : (
                <ul className="space-y-4">
                  {items.map((i) => (
                    <li key={i.id} className="flex gap-3 border-b border-white/10 pb-4">
                      {i.image_url && <img src={i.image_url} alt={i.name} className="h-16 w-16 object-cover" />}
                      <div className="flex-1">
                        <div className="font-inter text-sm text-white font-medium">{i.name}</div>
                        <div className="text-xs text-white/60 mt-1">{fmtPrice(i.price)}</div>
                        <div className="mt-2 flex items-center gap-2">
                          <button onClick={() => setQty(i.id, i.quantity - 1)} className="p-1 border border-white/20 text-white/70">
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs text-white w-6 text-center">{i.quantity}</span>
                          <button onClick={() => setQty(i.id, i.quantity + 1)} className="p-1 border border-white/20 text-white/70">
                            <Plus className="h-3 w-3" />
                          </button>
                          <button onClick={() => remove(i.id)} className="ml-auto text-xs text-white/40 hover:text-white uppercase">
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {items.length > 0 && (
              <footer className="border-t border-white/10 px-6 py-5">
                <div className="flex justify-between text-sm text-white font-inter mb-3">
                  <span>Subtotal</span>
                  <span className="font-semibold">{fmtPrice(total)}</span>
                </div>
                <button
                  onClick={startCheckout}
                  className="w-full bg-orange-600 py-3.5 font-inter text-xs uppercase tracking-widest text-white hover:bg-orange-700"
                >
                  Order Now
                </button>
              </footer>
            )}
          </>
        )}
      </aside>
    </>
  );
}
