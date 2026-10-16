import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ShoppingBag, Plus, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { fmtPrice } from "@/lib/format";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";

export const Route = createFileRoute("/menu")({
  head: () => ({
    meta: [
      { title: "Menu — ALT HUB" },
      { name: "description", content: "Explore ALT HUB's signature burgers, wraps, loaded fries, and shakes." },
      { property: "og:title", content: "Menu — ALT HUB" },
      { property: "og:description", content: "Signature burgers, wraps, loaded fries, and shakes." },
    ],
  }),
  component: MenuPage,
});

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image_url: string | null;
  is_available: boolean;
}

function MenuPage() {
  const { add, count, setOpen } = useCart();
  const { user, isAdmin, signOut } = useAuth();
  const [activeCat, setActiveCat] = useState<string>("");
  const catRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_available", true)
        .order("category");
      if (error) throw error;
      return data as Product[];
    },
  });

  const categories = Array.from(new Set(products.map((p) => p.category)));

  useEffect(() => {
    if (categories.length && !activeCat) setActiveCat(categories[0]);
  }, [categories, activeCat]);

  const scrollTo = (cat: string) => {
    setActiveCat(cat);
    catRefs.current[cat]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      {/* Top nav */}
      <nav className="sticky top-0 z-30 bg-black/95 backdrop-blur border-b border-white/10">
        <div className="flex items-center justify-between px-6 py-4 sm:px-10">
          <Link to="/" className="font-bebas text-2xl uppercase tracking-widest">ALT HUB</Link>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link to="/admin" className="hidden sm:inline text-xs uppercase tracking-widest text-orange-500 hover:text-orange-400 font-inter">
                Admin
              </Link>
            )}
            {user ? (
              <button onClick={() => signOut()} className="hidden sm:flex items-center gap-2 text-xs uppercase tracking-widest text-white/70 hover:text-white font-inter">
                <User className="h-3.5 w-3.5" /> Sign out
              </button>
            ) : (
              <Link to="/auth" search={{ next: "" }} className="flex items-center gap-2 text-xs uppercase tracking-widest text-white/70 hover:text-white font-inter">
                <User className="h-3.5 w-3.5" /> Sign in
              </Link>
            )}
            <button
              onClick={() => setOpen(true)}
              className="relative flex items-center gap-2 border border-white/20 px-3 py-2 text-xs uppercase tracking-widest hover:border-orange-500 font-inter"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              {count > 0 && (
                <span className="absolute -top-2 -right-2 bg-orange-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Sticky category bar */}
        <div className="border-t border-white/5 overflow-x-auto">
          <div className="flex gap-1 px-6 sm:px-10 py-2 min-w-max">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => scrollTo(c)}
                className={`px-4 py-2 text-xs uppercase tracking-widest font-inter transition-colors ${
                  activeCat === c ? "text-orange-500 border-b-2 border-orange-500" : "text-white/60 hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header className="px-6 sm:px-10 py-14 border-b border-white/10">
        <h1 className="font-bebas text-6xl sm:text-8xl uppercase tracking-wider">The Menu</h1>
        <p className="mt-3 text-white/60 font-inter max-w-xl">
          Freshly prepared. Boldly seasoned. Chosen for cravings.
        </p>
      </header>

      {/* Products */}
      <main className="px-6 sm:px-10 py-12 space-y-16">
        {isLoading && <p className="text-white/50 font-inter">Loading...</p>}
        {categories.map((cat) => (
          <section
            key={cat}
            ref={(el: HTMLDivElement | null) => {
              catRefs.current[cat] = el;
            }}
            className="scroll-mt-32"
          >
            <h2 className="font-bebas text-4xl uppercase tracking-wider mb-6 text-orange-500">{cat}</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.filter((p) => p.category === cat).map((p) => (
                <article key={p.id} className="group bg-neutral-900 border border-white/5 hover:border-orange-500/50 transition-colors overflow-hidden">
                  {p.image_url && (
                    <div className="aspect-[4/3] overflow-hidden bg-black">
                      <img src={p.image_url} alt={p.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  )}
                  <div className="p-5">
                    <h3 className="font-bebas text-xl uppercase tracking-wider">{p.name}</h3>
                    {p.description && <p className="mt-1 text-xs text-white/50 font-inter line-clamp-2">{p.description}</p>}
                    <div className="mt-4 flex items-center justify-between">
                      <span className="font-inter font-semibold text-orange-500">{fmtPrice(p.price)}</span>
                      <button
                        onClick={() => add({ id: p.id, name: p.name, price: Number(p.price), image_url: p.image_url })}
                        className="inline-flex items-center gap-1.5 bg-orange-600 px-3 py-2 text-[10px] uppercase tracking-widest hover:bg-orange-700 font-inter"
                      >
                        <Plus className="h-3 w-3" /> Add
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}
