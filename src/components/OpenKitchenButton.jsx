"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";

export default function OpenKitchenButton() {
  const { data: session, isPending } = useSession();

  if (isPending || session?.user) return null;

  return (
    <Link
      href="/sign-up"
      className="inline-flex items-center gap-2 rounded-full border border-cream/35 px-6 py-3 font-semibold transition hover:bg-white/10"
    >
      Open your kitchen
    </Link>
  );
}