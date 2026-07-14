import { MapPin, Phone, Mail, Instagram, Facebook, Linkedin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-black border-t border-white/10 px-6 py-16 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-6xl grid gap-12 md:grid-cols-3">
        <div>
          <div className="font-bebas text-3xl uppercase tracking-widest text-white">ALT HUB</div>
          <p className="mt-4 text-sm text-white/60 font-inter leading-relaxed">
            Crafting mouth-watering culinary masterpieces that redefine cravings.
          </p>
        </div>

        <div className="space-y-4 font-inter text-sm text-white/70">
          <h3 className="font-bebas text-xl uppercase tracking-widest text-white">Contact</h3>
          <a href="https://maps.google.com" target="_blank" rel="noreferrer" className="flex items-start gap-3 hover:text-white transition-colors">
            <MapPin className="h-4 w-4 mt-0.5 text-orange-500 shrink-0" />
            <span>Peshawar Rd, Koh e Noor Colony, Rawalpindi, Pakistan</span>
          </a>
          <a href="https://wa.me/923005513345" target="_blank" rel="noreferrer" className="flex items-center gap-3 hover:text-white transition-colors">
            <Phone className="h-4 w-4 text-orange-500 shrink-0" />
            <span>+92 300 5513345</span>
          </a>
          <a href="mailto:contact@althubofficials.com" className="flex items-center gap-3 hover:text-white transition-colors">
            <Mail className="h-4 w-4 text-orange-500 shrink-0" />
            <span>contact@althubofficials.com</span>
          </a>
        </div>

        <div className="space-y-4">
          <h3 className="font-bebas text-xl uppercase tracking-widest text-white">Follow</h3>
          <div className="flex gap-3">
            <a href="https://www.instagram.com/althubofficials/" target="_blank" rel="noreferrer"
              className="p-2.5 border border-white/20 hover:border-orange-500 hover:text-orange-500 text-white/70 transition-colors">
              <Instagram className="h-4 w-4" />
            </a>
            <a href="#" className="p-2.5 border border-white/20 hover:border-orange-500 hover:text-orange-500 text-white/70 transition-colors">
              <Facebook className="h-4 w-4" />
            </a>
            <a href="#" className="p-2.5 border border-white/20 hover:border-orange-500 hover:text-orange-500 text-white/70 transition-colors">
              <Linkedin className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-12 max-w-6xl border-t border-white/10 pt-6 text-center text-xs font-inter text-white/40">
        © {new Date().getFullYear()} ALT HUB. All rights reserved.
      </div>
    </footer>
  );
}
