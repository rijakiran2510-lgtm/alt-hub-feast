import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Star, Flame, X, ShoppingBag, User } from "lucide-react";
import heroVideo from "@/assets/hero-food.mp4.asset.json";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { MenuSections } from "@/components/MenuSections";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ALT_HUB" },
      {
        name: "description",
        content:
          "ALT HUB crafts mouth-watering culinary masterpieces that redefine cravings. Explore our signature menu, locations, and reserve your table.",
      },
      { property: "og:title", content: "ALT_HUB" },
      {
        property: "og:description",
        content: "ALT HUB crafts mouth-watering culinary masterpieces that redefine cravings. Explore our signature menu, locations, and reserve your table.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const stats = [
  { value: "50+", label: "Signature Dishes" },
  { value: "100%", label: "Fresh Ingredients" },
  { value: "10k+", label: "Happy Guests" },
];

function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { count, setOpen: openCart } = useCart();
  const { user, isAdmin } = useAuth();

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setMenuOpen(false);
  };

  return (
    <div className="min-h-screen w-full bg-black">
      {/* Hero */}
      <div className="relative min-h-screen w-full overflow-hidden">
        {/* Background video */}
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={heroVideo.url}
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="absolute inset-0 bg-black/55" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-black/80" />

        {/* Navbar */}
        <nav className="relative z-20 flex items-center justify-between px-6 py-5 sm:px-10 lg:px-16 lg:py-7">
          <a
            href="/"
            className="font-bebas text-3xl uppercase tracking-widest text-white sm:text-4xl"
          >
            ALT HUB
          </a>

          <div className="hidden items-center gap-10 md:flex">
            <button
              onClick={() => scrollTo("menu")}
              className="font-inter text-sm uppercase tracking-widest text-white/80 transition-colors hover:text-white"
            >
              Menu
            </button>
            <button
              onClick={() => scrollTo("about")}
              className="font-inter text-sm uppercase tracking-widest text-white/80 transition-colors hover:text-white"
            >
              Location
            </button>
            <button
              onClick={() => scrollTo("about")}
              className="font-inter text-sm uppercase tracking-widest text-white/80 transition-colors hover:text-white"
            >
              Hours
            </button>
            {isAdmin && (
              <Link
                to="/admin"
                className="font-inter text-sm uppercase tracking-widest text-orange-500 hover:text-orange-400"
              >
                Admin
              </Link>
            )}
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to={user ? "/menu" : "/auth"}
              className="flex items-center gap-2 text-xs uppercase tracking-widest text-white/70 hover:text-white font-inter"
            >
              <User className="h-3.5 w-3.5" />
              {user ? "Account" : "Sign in"}
            </Link>
            <button
              onClick={() => openCart(true)}
              className="relative flex items-center gap-2 border border-white/30 px-3 py-2.5 text-xs uppercase tracking-widest text-white hover:border-white/60 hover:bg-white/10 font-inter"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Cart
              {count > 0 && (
                <span className="absolute -top-2 -right-2 bg-orange-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {count}
                </span>
              )}
            </button>
            <button
              onClick={() => scrollTo("menu")}
              className="group inline-flex items-center gap-2 bg-orange-600 px-5 py-3 font-inter text-xs uppercase tracking-widest text-white transition-colors hover:bg-orange-700"
            >
              Order Now
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
            className="flex flex-col space-y-1.5 md:hidden"
          >
            <div className="h-0.5 w-6 bg-white" />
            <div className="h-0.5 w-6 bg-white" />
            <div className="h-0.5 w-4 bg-white" />
          </button>
        </nav>

        {/* Hero Content */}
        <main className="relative z-10 flex min-h-[calc(100vh-6rem)] items-center px-6 sm:px-10 lg:px-16">
          <div className="w-full max-w-5xl">
            <div className="mb-6 flex items-center gap-3 opacity-0 animate-fade-up lg:mb-8">
              <Flame className="h-4 w-4 text-orange-500" />
              <span className="font-inter text-xs uppercase tracking-[0.3em] text-white/80 sm:text-sm">
                Unrivaled Culinary Experience
              </span>
            </div>

            <h1 className="font-bebas uppercase text-white opacity-0 animate-fade-up-delay-1">
              <span className="block text-[clamp(3.5rem,10vw,8.5rem)] leading-[0.85]">
                Savor.
              </span>
              <span className="block text-[clamp(3.5rem,10vw,8.5rem)] leading-[0.85]">
                Indulge.
              </span>
              <span className="block text-[clamp(3.5rem,10vw,8.5rem)] leading-[0.85]">
                Repeat.
              </span>
            </h1>

            <p className="mt-6 max-w-md font-inter text-sm leading-relaxed text-white/70 opacity-0 animate-fade-up-delay-2 sm:text-base lg:mt-8">
              We craft mouth-watering culinary masterpieces
              <br />
              that don't just satisfy cravings —{" "}
              <span className="font-semibold text-white">they redefine them.</span>
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4 opacity-0 animate-fade-up-delay-3 sm:gap-6 lg:mt-10">
              <button
                onClick={() => scrollTo("menu")}
                className="group inline-flex items-center gap-2 bg-orange-600 px-5 py-3 font-inter text-[11px] uppercase tracking-widest text-white transition-colors hover:bg-orange-700 sm:px-7 sm:py-4 sm:text-xs"
              >
                Explore Menu
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </button>

              <div className="hidden items-center gap-3 sm:flex">
                <Star className="h-8 w-8 fill-yellow-500/40 text-yellow-500/80" />
                <div className="flex flex-col">
                  <span className="font-inter text-xs uppercase tracking-wider text-white/60">
                    Top-Rated
                  </span>
                  <span className="font-inter text-xs uppercase tracking-wider text-white/60">
                    Gastronomy Hub
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-6 opacity-0 animate-fade-up-delay-4 sm:mt-10 sm:gap-12 lg:mt-14 lg:gap-16">
              {stats.map((s) => (
                <div key={s.label}>
                  <div className="font-inter text-2xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                    {s.value}
                  </div>
                  <div className="mt-1 font-inter text-[9px] uppercase tracking-widest text-white/50 sm:text-xs">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-50 bg-black/95 backdrop-blur-sm transition-all duration-500 md:hidden ${
          menuOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-5 sm:px-10">
          <span className="font-bebas text-3xl uppercase tracking-widest text-white sm:text-4xl">
            ALT HUB
          </span>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="text-white"
          >
            <X className="h-7 w-7" />
          </button>
        </div>

        <div className="flex flex-col items-start gap-6 px-6 pt-16 sm:px-10">
          {[
            { label: "Menu", action: () => scrollTo("menu") },
            { label: "Location", action: () => scrollTo("about") },
            { label: "Hours", action: () => scrollTo("about") },
          ].map((item, i) => (
            <button
              key={item.label}
              onClick={item.action}
              className="font-bebas text-5xl uppercase text-white transition-all duration-500 sm:text-6xl text-left"
              style={{
                transitionDelay: `${i * 80 + 100}ms`,
                opacity: menuOpen ? 1 : 0,
                transform: menuOpen ? "translateY(0)" : "translateY(20px)",
              }}
            >
              {item.label}
            </button>
          ))}
          <Link
            to={user ? "/menu" : "/auth"}
            onClick={() => setMenuOpen(false)}
            className="font-bebas text-5xl uppercase text-white/80 sm:text-6xl"
          >
            {user ? "Account" : "Sign in"}
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="font-bebas text-5xl uppercase text-orange-500 sm:text-6xl"
            >
              Admin
            </Link>
          )}

          <button
            onClick={() => scrollTo("menu")}
            className="mt-6 inline-flex items-center gap-2 border border-white/30 px-6 py-3 font-inter text-xs uppercase tracking-widest text-white hover:border-white/60 hover:bg-white/10"
          >
            Order Now
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Scroll sections */}
      <MenuSections />
      <Footer />
      <CartDrawer />
    </div>
  );
}
