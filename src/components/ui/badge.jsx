import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold [&_svg]:size-3.5",
  {
    variants: {
      tone: {
        sand: "bg-sand text-ink dark:bg-white/10 dark:text-white/90",
        red: "bg-tomato/10 text-tomato dark:text-red-300",
        green: "bg-basil/15 text-basil dark:text-emerald-300",
        amber: "bg-cheese/30 text-amber-900 dark:text-amber-200",
        gray: "bg-ink/10 text-ink/70 dark:bg-white/10 dark:text-white/70",
      },
    },
    defaultVariants: { tone: "sand" },
  }
);

function Badge({ className, tone, ...props }) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export { Badge, badgeVariants };
