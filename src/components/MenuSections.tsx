import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/context/CartContext";
import { fmtPrice } from "@/lib/format";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image_url: string | null;
  is_available: boolean;
}

export function MenuSections() {
  const { add } = useCart();
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["home-products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_available", true)
        .order("category")
        .order("name");
      if (error) throw error;
      return data as Product[];
    },
  });

  const categories = Array.from(new Set(products.map((p) => p.category)));

  return (
    <section id="menu" className="relative z-10 bg-neutral-950 border-t border-white/10">
      <div className="px-6 sm:px-10 lg:px-16 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12 text-center">
            <span className="font-inter text-xs uppercase tracking-[0.4em] text-orange-500">
              Our Menu
            </span>
            <h2 className="mt-3 font-bebas text-6xl sm:text-7xl uppercase tracking-wider text-white">
              Taste the Alternate
            </h2>
            <p className="mt-3 max-w-xl mx-auto text-sm text-white/60 font-inter">
              Freshly prepared. Boldly seasoned. Every craving covered.
            </p>
          </div>

          {isLoading && (
            <p className="text-center text-white/50 font-inter">Loading menu...</p>
          )}

          <div className="space-y-16">
            {categories.map((cat) => (
              <div key={cat}>
                <h3 className="font-bebas text-4xl uppercase tracking-wider text-orange-500 mb-6">
                  {cat}
                </h3>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {products
                    .filter((p) => p.category === cat)
                    .map((p) => (
                      <article
                        key={p.id}
                        className="group bg-neutral-900 border border-white/5 hover:border-orange-500/50 transition-colors overflow-hidden"
                      >
                        {p.image_url && (
                          <div className="aspect-[4/3] overflow-hidden bg-black">
                            <img
                              src={p.image_url}
                              alt={p.name}
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        )}
                        <div className="p-5">
                          <h4 className="font-bebas text-xl uppercase tracking-wider text-white">
                            {p.name}
                          </h4>
                          {p.description && (
                            <p className="mt-1 text-xs text-white/50 font-inter line-clamp-2">
                              {p.description}
                            </p>
                          )}
                          <div className="mt-4 flex items-center justify-between">
                            <span className="font-inter font-semibold text-orange-500">
                              {fmtPrice(p.price)}
                            </span>
                            <button
                              onClick={() =>
                                add({
                                  id: p.id,
                                  name: p.name,
                                  price: Number(p.price),
                                  image_url: p.image_url,
                                })
                              }
                              className="inline-flex items-center gap-1.5 bg-orange-600 px-3 py-2 text-[10px] uppercase tracking-widest hover:bg-orange-700 font-inter"
                            >
                              <Plus className="h-3 w-3" /> Add
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* About / Hours strip */}
      <div id="about" className="border-t border-white/10 bg-black">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-16 py-16 grid gap-10 md:grid-cols-3">
          <div>
            <span className="font-inter text-xs uppercase tracking-[0.4em] text-orange-500">
              Open Now
            </span>
            <div className="mt-2 font-bebas text-5xl uppercase tracking-wider text-white">
              12 PM – 2 AM
            </div>
            <p className="mt-2 text-sm text-white/60 font-inter">
              Every day, late-night cravings covered.
            </p>
          </div>
          <div>
            <span className="font-inter text-xs uppercase tracking-[0.4em] text-orange-500">
              Find Us
            </span>
            <div className="mt-2 font-bebas text-3xl uppercase tracking-wider text-white">
              Naseerabad, Rawalpindi
            </div>
            <p className="mt-2 text-sm text-white/60 font-inter">
              Peshawar Rd, Koh e Noor Colony.
            </p>
          </div>
          <div>
            <span className="font-inter text-xs uppercase tracking-[0.4em] text-orange-500">
              Order & Chat
            </span>
            <div className="mt-2 font-bebas text-3xl uppercase tracking-wider text-white">
              +92 300 5513345
            </div>
            <p className="mt-2 text-sm text-white/60 font-inter">
              WhatsApp us or order right from this page.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
