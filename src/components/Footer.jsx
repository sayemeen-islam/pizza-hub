import Link from "next/link";
import { Pizza, MapPin, Phone, Mail } from "lucide-react";

function FacebookIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.5-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.57v1.88h2.78l-.45 2.9h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94z" />
    </svg>
  );
}

function InstagramIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}

function XLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="mt-auto bg-ink text-cream dark:bg-black">
      <div className="checker-strip" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 -rotate-3 items-center justify-center rounded-xl bg-tomato text-white"><Pizza className="h-5 w-5" /></span>
            <span className="font-display text-[22px] font-black">Pizza<span className="italic text-ember">Hub</span></span>
          </div>
          <p className="mt-3 text-sm text-cream/70">
            Wood-fired flavor from Dhaka&apos;s best local kitchens, delivered hot to your door. Order from neighborhood pizzaiolos in minutes.
          </p>
          <div className="mt-4 flex gap-3">
            <a href="#" aria-label="Facebook" className="rounded-full bg-white/10 p-2 hover:bg-tomato"><FacebookIcon /></a>
            <a href="#" aria-label="Instagram" className="rounded-full bg-white/10 p-2 hover:bg-tomato"><InstagramIcon /></a>
            <a href="#" aria-label="X" className="rounded-full bg-white/10 p-2 hover:bg-tomato"><XLogo /></a>
            <a href="#" aria-label="YouTube" className="rounded-full bg-white/10 p-2 hover:bg-tomato"><YoutubeIcon /></a>
          </div>
        </div>
        <div>
          <h4 className="font-display font-bold">Explore</h4>
          <ul className="mt-3 space-y-2 text-sm text-cream/70">
            <li><Link href="/" className="hover:text-ember">Home</Link></li>
            <li><Link href="/menu" className="hover:text-ember">Browse Menu</Link></li>
            <li><Link href="/menu?category=Classic%20Pizzas" className="hover:text-ember">Classic Pizzas</Link></li>
            <li><Link href="/sign-up" className="hover:text-ember">Become a Vendor</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-bold">Account</h4>
          <ul className="mt-3 space-y-2 text-sm text-cream/70">
            <li><Link href="/sign-in" className="hover:text-ember">Sign In</Link></li>
            <li><Link href="/sign-up" className="hover:text-ember">Sign Up</Link></li>
            <li><Link href="/dashboard/customer" className="hover:text-ember">Customer Dashboard</Link></li>
            <li><Link href="/dashboard/vendor" className="hover:text-ember">Vendor Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-bold">Contact</h4>
          <ul className="mt-3 space-y-2 text-sm text-cream/70">
            <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0" /> House 12, Road 5, Dhanmondi, Dhaka 1205</li>
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0" /> +880 1700-000000</li>
            <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0" /> hello@pizzahub.example</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-cream/50">
        © {new Date().getFullYear()} PizzaHub. All rights reserved.
      </div>
    </footer>
  );
}
