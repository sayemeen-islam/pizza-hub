import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 dark:focus-visible:ring-offset-coal [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-tomato text-white shadow-warm hover:bg-tomato-dark active:translate-y-px",
        default: "bg-tomato text-white shadow-warm hover:bg-tomato-dark active:translate-y-px",
        flame: "bg-flame text-white shadow-warm hover:bg-tomato active:translate-y-px",
        outline:
          "border border-ink/20 bg-transparent hover:bg-ink/5 dark:border-white/25 dark:hover:bg-white/10",
        ghost: "hover:bg-ink/5 dark:hover:bg-white/10",
        dark: "bg-ink text-cream shadow-warm hover:bg-black dark:bg-cream dark:text-ink",
        secondary: "bg-sand text-ink hover:bg-parchment dark:bg-white/10 dark:text-white",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 rounded-full px-4",
        lg: "h-11 rounded-full px-7",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  }
);

function Button({ className, variant, size, ...props }) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button, buttonVariants };
