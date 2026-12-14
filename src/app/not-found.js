import Link from "next/link";
import { Button, EmptyState } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20">
      <EmptyState
        title="404 — this slice is missing"
        message="The page you asked for was eaten, removed, or never baked. Head back to the menu for something fresh."
        action={
          <div className="flex gap-2">
            <Link href="/"><Button>Home</Button></Link>
            <Link href="/menu"><Button variant="outline">Browse Menu</Button></Link>
          </div>
        }
      />
    </div>
  );
}
