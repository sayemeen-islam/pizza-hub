"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { apiFetch, dashboardPath } from "@/lib/api";
import { Skeleton } from "./ui";

/** Guards a dashboard subtree: unauthenticated -> sign-in (with return path), wrong role -> own dashboard. */
export default function RoleGuard({ role, children }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
      return;
    }
    apiFetch("/api/users/me")
      .then((r) => {
        setMe(r.data);
        if (r.data.role !== role) router.replace(dashboardPath(r.data.role));
        else setChecked(true);
      })
      .catch(() => router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`));
  }, [isPending, session, role, pathname, router]);

  if (!checked) {
    return (
      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-8 sm:px-6 md:grid-cols-[240px_1fr]">
        <Skeleton className="h-64 hidden md:block" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      </div>
    );
  }
  return children;
}
