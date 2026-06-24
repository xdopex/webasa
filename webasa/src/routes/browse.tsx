import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, MapPin, Clock, Wallet, Sparkles, BellPlus } from "lucide-react";
import { toast } from "sonner";
import { listOpenGigs, listCategories, type BrowseGig, type BrowseCategory } from "@/lib/gigs.functions";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Search = { q: string; category: string };

export const Route = createFileRoute("/browse")({
  validateSearch: (raw: Record<string, unknown>): Search => ({
    q: typeof raw.q === "string" ? raw.q.slice(0, 100) : "",
    category: typeof raw.category === "string" ? raw.category.slice(0, 60) : "",
  }),
  loaderDeps: ({ search: { q, category } }) => ({ q, category }),
  loader: async ({ deps }) => {
    const [gigs, categories] = await Promise.all([
      listOpenGigs({ data: { q: deps.q, category: deps.category } }),
      listCategories(),
    ]);
    return { gigs, categories };
  },
  head: () => ({
    meta: [
      { title: "Browse gigs — Webasa" },
      { name: "description", content: "Find small jobs near you or remote. Search and filter by category, location and budget." },
      { property: "og:title", content: "Browse gigs — Webasa" },
      { property: "og:description", content: "Find small jobs near you or remote." },
    ],
  }),
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="font-display text-4xl">Couldn't load gigs</h1>
      <p className="mt-3 text-muted-foreground">{error.message}</p>
    </div>
  ),
  component: Browse,
});

function Browse() {
  const { gigs, categories } = Route.useLoaderData() as { gigs: BrowseGig[]; categories: BrowseCategory[] };
  const { q, category } = Route.useSearch();
  const navigate = useNavigate({ from: "/browse" });
  const [qInput, setQInput] = useState(q);
  const { user } = useAuth();
  const [savingSearch, setSavingSearch] = useState(false);

  useEffect(() => setQInput(q), [q]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ search: (prev: Search) => ({ ...prev, q: qInput.trim() }) });
  };

  const setCategory = (slug: string) =>
    navigate({ search: (prev: Search) => ({ ...prev, category: slug === prev.category ? "" : slug }) });

  const clearAll = () => navigate({ search: () => ({ q: "", category: "" }) });

  const categoryName = (slug: string) =>
    categories.find((c) => c.slug === slug)?.name ?? slug;

  const saveCurrentSearch = async () => {
    if (!user) return;
    const defaultName =
      q && category ? `${q} in ${categoryName(category)}` :
      q ? `"${q}"` :
      category ? categoryName(category) :
      "All gigs";
    const name = window.prompt("Name this saved search", defaultName)?.trim();
    if (!name) return;
    setSavingSearch(true);
    const { error } = await supabase.from("saved_searches").insert({
      user_id: user.id,
      name,
      q,
      category_slug: category || null,
    });
    setSavingSearch(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Search saved. You'll get alerts for new matches.");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl">Browse gigs</h1>
          <p className="mt-2 text-muted-foreground max-w-xl">
            Real jobs from real people. Find one that fits your skills and time.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/post">Need help? Post a gig</Link>
        </Button>
      </header>

      <form onSubmit={submitSearch} className="mt-8 flex flex-wrap gap-2 rounded-3xl glass-subtle p-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            placeholder="Search by title, description or location"
            className="pl-9 h-11 rounded-full bg-background/60"
          />
        </div>
        <Button type="submit" className="rounded-full h-11 px-6 bg-gradient-to-br from-primary to-accent shadow-md shadow-primary/20">Search</Button>
        {user && (
          <Button
            type="button"
            variant="outline"
            className="rounded-full h-11 glass-subtle"
            onClick={saveCurrentSearch}
            disabled={savingSearch}
          >
            <BellPlus className="mr-2 h-4 w-4" />
            Save search
          </Button>
        )}
        {(q || category) && (
          <Button type="button" variant="ghost" className="rounded-full h-11" onClick={clearAll}>
            Clear
          </Button>
        )}
      </form>

      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((c) => {
          const active = c.slug === category;
          return (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCategory(c.slug)}
              className={`rounded-full border px-4 py-1.5 text-sm transition ${
                active
                  ? "border-primary bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-md shadow-primary/20 ring-1 ring-white/30"
                  : "glass-subtle hover:border-primary/40"
              }`}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      <div className="mt-10">
        <p className="text-sm text-muted-foreground">
          {gigs.length} gig{gigs.length === 1 ? "" : "s"}
          {category ? ` in ${categoryName(category)}` : ""}
          {q ? ` matching "${q}"` : ""}
        </p>

        {gigs.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed glass p-12 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-3 font-display text-2xl">No gigs match yet</p>
            <p className="mt-1 text-muted-foreground">Try a different category or broader search.</p>
          </div>
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gigs.map((g) => (
              <li key={g.id} className="group rounded-3xl glass p-5 transition hover:-translate-y-0.5 hover:shadow-xl">
                <div className="flex items-start justify-between gap-3">
                  <Badge variant="secondary" className="capitalize">{categoryName(g.category_slug)}</Badge>
                  {g.budget_amount != null && (
                    <span className="inline-flex items-center gap-1 text-sm font-medium">
                      <Wallet className="h-3.5 w-3.5" />
                      {g.budget_currency} {Number(g.budget_amount).toFixed(0)}
                    </span>
                  )}
                </div>
                <h2 className="mt-3 font-display text-2xl leading-tight line-clamp-2">{g.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{g.description}</p>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {g.is_remote ? "Remote" : g.location}
                  </span>
                  {g.deadline && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      by {new Date(g.deadline).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
