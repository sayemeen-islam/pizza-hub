import Link from "next/link";
import { MapPin, Crown, Store } from "lucide-react";
import { formatPrice } from "@/lib/api";
import { Badge } from "./ui";

export default function MenuCard({ item }) {
  const premium = item.vendorSubscriptionPlan === "premium";
  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-warm dark:border-white/10 dark:bg-white/5">
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        {item.images?.[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.images[0]} alt={item.itemName} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-2xl font-bold italic text-ink/30">PizzaHub</div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <Badge tone="sand" className="shadow-sm">{item.category}</Badge>
          {premium && <Badge tone="amber" className="-rotate-2 shadow-sm"><Crown /> Premium kitchen</Badge>}
        </div>
      </div>

      {/* price sticker overlapping the photo edge */}
      <div className="relative z-10 -mt-6 flex justify-end pr-4">
        <span className="flex h-14 w-14 -rotate-6 items-center justify-center rounded-full bg-cheese font-display text-[15px] font-black leading-none text-ink shadow-warm ring-4 ring-white dark:ring-coal">
          {formatPrice(item.price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-1">
        <h3 className="font-display text-[22px] font-extrabold leading-tight tracking-tight">{item.itemName}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink/60 dark:text-white/60">{item.description}</p>
        <div className="mt-3 space-y-1.5 text-xs font-medium text-ink/60 dark:text-white/60">
          <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 shrink-0 text-tomato" /> {item.location}</p>
          <p className="flex items-center gap-1.5"><Store className="h-3.5 w-3.5 shrink-0 text-tomato" /> {item.businessName || item.vendorName || "Local vendor"}</p>
        </div>
        <div className="mt-auto border-t border-dashed border-ink/15 pt-4 dark:border-white/15 [margin-top:auto]">
          <Link href={`/menu/${item._id}`} className="flex items-center justify-center rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-tomato dark:bg-cream dark:text-ink dark:hover:bg-flame dark:hover:text-white">
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
