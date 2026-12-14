import Link from "next/link";
import { ArrowRight, ArrowUpRight, Flame, Leaf, Beef, Sparkles, Drumstick, CakeSlice, Bike, ChefHat, Clock3, ShieldCheck, Star } from "lucide-react";
import MenuCard from "@/components/MenuCard";
import Reveal from "@/components/Reveal";
import { CATEGORIES } from "@/lib/api";

const SERVER_URL = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000").replace(/\/$/, "");

async function getFeatured() {
  try {
    const res = await fetch(`${SERVER_URL}/api/menu-items?featured=1&limit=6`, { next: { revalidate: 30 } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data || [];
  } catch {
    return [];
  }
}

const CATEGORY_META = [
  { name: CATEGORIES[0], icon: Flame, blurb: "Margherita, pepperoni & the timeless pies" },
  { name: CATEGORIES[1], icon: Leaf, blurb: "Garden-fresh toppings, zero compromise" },
  { name: CATEGORIES[2], icon: Beef, blurb: "Loaded chicken, beef & smoky meats" },
  { name: CATEGORIES[3], icon: Sparkles, blurb: "Chef specials worth dressing up for" },
  { name: CATEGORIES[4], icon: Drumstick, blurb: "Wings, garlic bread & cheesy starts" },
  { name: CATEGORIES[5], icon: CakeSlice, blurb: "Brownies, tiramisu & cold drinks" },
];

function Stamp() {
  return (
    <div className="absolute -left-6 -top-6 z-20 hidden h-28 w-28 motion-safe:animate-spin-slow sm:block" aria-hidden="true">
      <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-lg">
        <circle cx="50" cy="50" r="48" fill="#b93a1e" />
        <circle cx="50" cy="50" r="37" fill="none" stroke="#fff7ea" strokeWidth="1.5" strokeDasharray="3 3" />
        <defs>
          <path id="stamp-circle" d="M 50,50 m -30,0 a 30,30 0 1,1 60,0 a 30,30 0 1,1 -60,0" />
        </defs>
        <text fill="#fff7ea" fontSize="10.5" fontWeight="700" letterSpacing="2.5">
          <textPath href="#stamp-circle">WOOD FIRED · PIZZAHUB · EST. TODAY ·</textPath>
        </text>
        <text x="50" y="56" textAnchor="middle" fill="#f5b544" fontSize="15" fontWeight="800" fontFamily="Georgia, serif" fontStyle="italic">
          fresh
        </text>
      </svg>
    </div>
  );
}

export default async function Home() {
  const featured = await getFeatured();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-12 lg:pb-24 lg:pt-20">
          <Reveal className="lg:col-span-7">
            <p className="flex items-center gap-3 text-sm font-medium text-cream/70">
              <span className="h-px w-10 bg-ember" />
              Dhaka&apos;s neighborhood ovens, one marketplace
            </p>
            <h1 className="mt-5 font-display text-5xl font-black leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              Pizza, pulled from the <em className="font-light italic text-ember">fire</em> to your front door.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-cream/75 sm:text-lg">
              Blistered Neapolitan crusts, loaded meat-lovers, cheesy sides — cooked by local kitchens you can actually name, ordered in minutes and tracked until the box lands.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/menu" className="inline-flex items-center gap-2 rounded-full bg-tomato px-6 py-3 font-semibold text-white shadow-warm transition hover:bg-flame">
                Explore Pizza Menu <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/sign-up" className="inline-flex items-center gap-2 rounded-full border border-cream/35 px-6 py-3 font-semibold transition hover:bg-white/10">
                Open your kitchen
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-2 text-sm text-cream/75">
              <span className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-cheese" /> 30–45 min average delivery</span>
              <span className="flex items-center gap-2"><ChefHat className="h-4 w-4 text-cheese" /> Approved local vendors only</span>
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-cheese" /> Status tracked oven to door</span>
            </div>
          </Reveal>

          <div className="relative lg:col-span-5">
            <Stamp />
            <div className="relative rotate-2 rounded-3xl bg-cream p-3 shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1100&q=80"
                alt="Wood-fired pizza with blistered crust"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <p className="flex items-center justify-between px-2 pb-1 pt-3 font-display text-ink">
                <span className="font-bold italic">tonight&apos;s bake</span>
                <span className="text-sm font-semibold text-tomato">from neighborhood ovens</span>
              </p>
            </div>
            <div className="absolute -bottom-8 -left-4 hidden w-44 -rotate-6 rounded-2xl bg-cream p-2 shadow-2xl sm:block lg:-left-10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80"
                alt="Pizza baking in a hot oven"
                className="aspect-square w-full rounded-xl object-cover"
              />
            </div>
          </div>
        </div>
        <div className="checker-strip" aria-hidden="true" />
      </section>

      {/* Categories — menu board */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-4xl font-black tracking-tight sm:text-5xl">
              What are you <em className="font-light italic text-tomato">craving</em>?
            </h2>
            <p className="max-w-xs text-sm leading-relaxed text-ink/60 dark:text-white/60">Six boards, one oven. Pick a craving and we&apos;ll open the menu already filtered.</p>
          </div>
        </Reveal>
        <div className="mt-8 border-t border-ink/15 dark:border-white/15">
          {CATEGORY_META.map((c, i) => (
            <Reveal key={c.name} delay={Math.min(i * 0.05, 0.25)}>
              <Link
                href={`/menu?category=${encodeURIComponent(c.name)}`}
                className="group flex items-center gap-4 border-b border-ink/15 py-5 transition-colors hover:bg-parchment/60 dark:border-white/15 dark:hover:bg-white/5 sm:gap-6 sm:px-4"
              >
                <span className="flex h-12 w-12 shrink-0 -rotate-3 items-center justify-center rounded-2xl bg-parchment text-tomato transition group-hover:rotate-3 group-hover:bg-tomato group-hover:text-white dark:bg-white/10">
                  <c.icon className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{c.name}</span>
                  <span className="mt-0.5 block truncate text-sm text-ink/60 dark:text-white/60">{c.blurb}</span>
                </span>
                <span className="dot-leader hidden h-0.5 flex-1 md:block" aria-hidden="true" />
                <ArrowUpRight className="h-6 w-6 shrink-0 text-tomato transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="bg-parchment/70 py-16 dark:bg-white/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-4xl font-black tracking-tight sm:text-5xl">
                Fresh from the <em className="font-light italic text-tomato">ovens</em>
              </h2>
              <p className="mt-2 text-ink/60 dark:text-white/60">Approved pies only — Premium kitchens ride up front.</p>
            </div>
            <Link href="/menu" className="inline-flex items-center gap-1 font-semibold text-tomato hover:text-flame">See the full menu <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {featured.length ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((item, i) => (
                <Reveal key={item._id} delay={Math.min(i * 0.06, 0.3)}>
                  <MenuCard item={item} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-dashed border-ink/25 bg-white/50 px-6 py-14 text-center dark:border-white/20 dark:bg-white/5">
              <p className="font-display text-2xl font-extrabold">The ovens are warming up</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink/60 dark:text-white/60">Approved menu items will appear here as soon as vendors publish them.</p>
              <Link href="/menu" className="mt-5 inline-block rounded-full bg-tomato px-5 py-2.5 text-sm font-semibold text-white shadow-warm">Browse the menu</Link>
            </div>
          )}
        </div>
      </section>

      {/* Why PizzaHub + How it works + Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Reveal>
          <h2 className="text-center font-display text-4xl font-black tracking-tight sm:text-5xl">
            Why choose <em className="font-light italic text-tomato">PizzaHub</em>?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center leading-relaxed text-ink/60 dark:text-white/60">
            Neighborhood warmth, platform reliability: vetted kitchens, honest menus, and orders you can follow from flame to doorstep.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { icon: ShieldCheck, title: "Approved before it reaches you", text: "Every item is reviewed before it goes public, so the photo, price and description you see are the real thing — no bait slices." },
            { icon: Bike, title: "Baked to your delivery time", text: "Vendors accept your order in their dashboard and fire it when it counts, instead of parking slices under a heat lamp." },
            { icon: Star, title: "Local kitchens, kitchen prices", text: "No dark-store markup. You order straight from the restaurant's oven at the restaurant's price, toppings and all." },
          ].map((f, i) => (
            <Reveal key={f.title} delay={i * 0.08}>
              <div className="h-full rounded-3xl border border-ink/10 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-warm dark:border-white/10 dark:bg-white/5">
                <span className="inline-flex -rotate-3 rounded-2xl bg-tomato/10 p-3 text-tomato">
                  <f.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-extrabold tracking-tight">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/65 dark:text-white/65">{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <h2 className="mt-20 text-center font-display text-4xl font-black tracking-tight sm:text-5xl">How PizzaHub works</h2>
        </Reveal>
        <div className="relative mx-auto mt-10 grid max-w-4xl gap-8 text-center sm:grid-cols-3">
          <div className="absolute left-[16%] right-[16%] top-6 hidden border-t-2 border-dashed border-tomato/40 sm:block" aria-hidden="true" />
          {[
            { step: "Pick your pie", text: "Search the menu, filter by craving and neighborhood, open the details and photos." },
            { step: "Tell us when & where", text: "Sign in, choose a delivery date and address, add a note for the oven." },
            { step: "The vendor fires it up", text: "The kitchen accepts, bakes and hands it off — you watch the status change live." },
          ].map((s, i) => (
            <Reveal key={s.step} delay={i * 0.1}>
              <div className="relative">
                <span className="relative z-10 mx-auto flex h-12 w-12 -rotate-3 items-center justify-center rounded-full bg-tomato font-display text-lg font-black text-white shadow-warm">{i + 1}</span>
                <h3 className="mt-4 font-display text-xl font-extrabold">{s.step}</h3>
                <p className="mx-auto mt-1.5 max-w-60 text-sm leading-relaxed text-ink/60 dark:text-white/60">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <h2 className="mt-20 text-center font-display text-4xl font-black tracking-tight sm:text-5xl">
            Notes from <em className="font-light italic text-tomato">pizza lovers</em>
          </h2>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { quote: "The margherita from Slice & Smoke tastes like a Naples street corner — blistered crust, basil still green. I order Fridays without thinking.", name: "Tanvir H.", meta: "12 orders · Dhanmondi" },
            { quote: "Filter by my area, see the real price, watch the vendor accept. No mystery charges and the box arrives actually hot.", name: "Priya S.", meta: "8 orders · Uttara" },
            { quote: "Accepting orders from my phone between bakes is painless. Premium's featured placement paid for itself in a week.", name: "Arif R.", meta: "Vendor · Mirpur" },
          ].map((t, i) => (
            <Reveal key={t.name} delay={i * 0.08}>
              <figure className="h-full rounded-2xl border border-ink/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
                <div className="border-b border-dashed border-ink/20 pb-3 dark:border-white/20">
                  <div className="flex gap-0.5 text-ember">{[0, 1, 2, 3, 4].map((j) => <Star key={j} className="h-4 w-4 fill-current" />)}</div>
                </div>
                <blockquote className="mt-4 font-display text-[17px] italic leading-relaxed text-ink/80 dark:text-white/80">“{t.quote}”</blockquote>
                <figcaption className="mt-5 flex items-center justify-between text-sm">
                  <span className="font-bold">{t.name}</span>
                  <span className="text-xs text-ink/50 dark:text-white/50">{t.meta}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <Reveal>
          <div className="overflow-hidden rounded-[2rem] bg-tomato text-white shadow-warm">
            <div className="checker-strip" aria-hidden="true" />
            <div className="px-6 py-14 text-center sm:px-12">
              <h2 className="font-display text-4xl font-black tracking-tight sm:text-5xl">Run a kitchen? Get it on the board.</h2>
              <p className="mx-auto mt-3 max-w-xl leading-relaxed text-white/85">
                List your first three items free, manage orders from one dashboard, and go Premium when you want unlimited items and featured placement.
              </p>
              <Link href="/sign-up?role=vendor" className="mt-7 inline-block rounded-full bg-cream px-7 py-3 font-semibold text-tomato shadow-lg transition hover:bg-white">Start selling — it&apos;s free</Link>
            </div>
            <div className="checker-strip" aria-hidden="true" />
          </div>
        </Reveal>
      </section>
    </div>
  );
}
