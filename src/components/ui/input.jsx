import { cn } from "@/lib/utils";

function Input({ className, type, ...props }) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-sm shadow-sm transition placeholder:text-ink/35 focus-visible:border-flame focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/25 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-white/5 dark:placeholder:text-white/35",
        className
      )}
      {...props}
    />
  );
}

export { Input };
