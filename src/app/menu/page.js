"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { apiFetch, CATEGORIES } from "@/lib/api";
import MenuCard from "@/components/MenuCard";
import { Button, Card, EmptyState, Input, Select, Skeleton } from "@/components/ui";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name A–Z" },
];

function BrowseMenu() {
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [category, setCategory] = useState(params.get("category") || "");
  const [location, setLocation] = useState(params.get("location") || "");
  const [sort, setSort] = useState("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const query = useMemo(() => {
    const q = new URLSearchParams();
    if (debouncedSearch) q.set("search", debouncedSearch);
    if (category) q.set("category", category);
    if (location) q.set("location", location);
    if (minPrice) q.set("minPrice", minPrice);
    if (maxPrice) q.set("maxPrice", maxPrice);
    if (sort === "price-asc") { q.set("sortBy", "price"); q.set("order", "asc"); }
    else if (sort === "price-desc") { q.set("sortBy", "price"); q.set("order", "desc"); }
    else if (sort === "name") q.set("sortBy", "name");
    else q.set("sortBy", "newest");
    q.set("page", String(page));
    q.set("limit", "12");
    return q.toString();
  }, [debouncedSearch, category, location, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- refetch on filter change; show loading skeleton
    setLoading(true);
    setError("");
    apiFetch(`/api/menu-items?${query}`, { auth: false })
      .then((r) => {
        if (cancelled) return;
        setItems(r.data);
        setPagination(r.pagination);
      })
      .catch((e) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    const url = new URLSearchParams({ search: debouncedSearch, category, location });
    const clean = [...url.entries()].filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
    window.history.replaceState(null, "", clean ? `/menu?${clean}` : "/menu");
    return () => { cancelled = true; };
  }, [query, debouncedSearch, category, location]);

  const resetPage = (fn) => (v) => { fn(v); setPage(1); };
  const locations = useMemo(() => [...new Set(items.map((i) => i.location).filter(Boolean))], [items]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-black tracking-tight sm:text-5xl">Browse the <em className="font-light italic text-tomato">board</em></h1>
      <p className="mt-2 max-w-xl text-ink/60 dark:text-white/60">Approved pizzas and sides from kitchens near you. Sign in to see details and place an order.</p>

      <Card className="mt-6 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-9 h-4 w-4 text-ink/40" />
            <Input label="Search by name" value={search} onChange={(e) => resetPage(setSearch)(e.target.value)} placeholder="Margherita…" className="pl-9" />
          </div>
          <Select label="Category" value={category} onChange={(e) => resetPage(setCategory)(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Input label="Location" list="loc-list" value={location} onChange={(e) => resetPage(setLocation)(e.target.value)} placeholder="Dhaka, Mirpur…" />
          <datalist id="loc-list">{locations.map((l) => <option key={l} value={l} />)}</datalist>
          <Select label="Sort by" value={sort} onChange={(e) => resetPage(setSort)(e.target.value)}>
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-2">
            <Input label="Min $" type="number" min="0" value={minPrice} onChange={(e) => resetPage(setMinPrice)(e.target.value)} />
            <Input label="Max $" type="number" min="0" value={maxPrice} onChange={(e) => resetPage(setMaxPrice)(e.target.value)} />
          </div>
        </div>
      </Card>

      <p className="mt-5 text-sm text-ink/60 dark:text-white/60">
        {loading ? "Loading…" : `${pagination.total} item${pagination.total === 1 ? "" : "s"} found`}
      </p>

      {error ? (
        <div className="mt-4">
          <EmptyState title="Could not load the menu" message={error} action={<Button onClick={() => window.location.reload()}>Try again</Button>} />
        </div>
      ) : loading ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-80" />)}
        </div>
      ) : items.length ? (
        <>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => <MenuCard key={item._id} item={item} />)}
          </div>
          {pagination.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <Button variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="h-4 w-4" /> Prev</Button>
              <span className="text-sm">Page {page} of {pagination.totalPages}</span>
              <Button variant="outline" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next <ChevronRight className="h-4 w-4" /></Button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-4">
          <EmptyState
            title="No pizzas match those filters"
            message="Try a different name, category or area — or clear the price range."
            action={<Button onClick={() => { setSearch(""); setCategory(""); setLocation(""); setMinPrice(""); setMaxPrice(""); setPage(1); }}>Clear filters</Button>}
          />
        </div>
      )}
    </div>
  );
}

export default function BrowseMenuPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><Skeleton className="h-96" /></div>}>
      <BrowseMenu />
    </Suspense>
  );
}
