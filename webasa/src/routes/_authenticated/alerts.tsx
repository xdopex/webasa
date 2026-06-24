import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Bell, BellOff, Trash2, Search, Tag, CheckCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authenticated/alerts")({
  head: () => ({
    meta: [
      { title: "My alerts · Webasa" },
      { name: "description", content: "See new gigs that match your saved searches." },
    ],
  }),
  component: AlertsPage,
});

type Alert = {
  id: string;
  gig_id: string;
  saved_search_name: string | null;
  created_at: string;
  read_at: string | null;
  gigs: {
    id: string;
    title: string;
    category_slug: string;
    location: string;
    is_remote: boolean;
    budget_amount: number | null;
    budget_currency: string;
    status: string;
  } | null;
};

type SavedSearch = {
  id: string;
  name: string;
  q: string;
  category_slug: string | null;
  notify: boolean;
  created_at: string;
};

function AlertsPage() {
  const { user, loading: authLoading } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    if (!user) return;
    const [{ data: a }, { data: s }] = await Promise.all([
      supabase
        .from("gig_alerts")
        .select(
          "id,gig_id,saved_search_name,created_at,read_at,gigs(id,title,category_slug,location,is_remote,budget_amount,budget_currency,status)",
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("saved_searches")
        .select("id,name,q,category_slug,notify,created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
    ]);
    setAlerts((a ?? []) as unknown as Alert[]);
    setSearches((s ?? []) as SavedSearch[]);
    setLoading(false);
  };

  useEffect(() => {
    if (!user) return;
    reload();
    const ch = supabase
      .channel(`alerts-${user.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "gig_alerts", filter: `user_id=eq.${user.id}` },
        () => reload(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const markRead = async (id: string) => {
    await supabase.from("gig_alerts").update({ read_at: new Date().toISOString() }).eq("id", id);
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read_at: new Date().toISOString() } : a)));
  };

  const markAllRead = async () => {
    if (!user) return;
    const now = new Date().toISOString();
    const { error } = await supabase
      .from("gig_alerts")
      .update({ read_at: now })
      .eq("user_id", user.id)
      .is("read_at", null);
    if (error) {
      toast.error(error.message);
      return;
    }
    setAlerts((prev) => prev.map((a) => (a.read_at ? a : { ...a, read_at: now })));
  };

  const dismissAlert = async (id: string) => {
    await supabase.from("gig_alerts").delete().eq("id", id);
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const toggleNotify = async (s: SavedSearch) => {
    const next = !s.notify;
    setSearches((prev) => prev.map((x) => (x.id === s.id ? { ...x, notify: next } : x)));
    const { error } = await supabase.from("saved_searches").update({ notify: next }).eq("id", s.id);
    if (error) {
      toast.error(error.message);
      setSearches((prev) => prev.map((x) => (x.id === s.id ? { ...x, notify: s.notify } : x)));
    }
  };

  const deleteSearch = async (id: string) => {
    if (!confirm("Delete this saved search?")) return;
    const { error } = await supabase.from("saved_searches").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setSearches((prev) => prev.filter((s) => s.id !== id));
    toast.success("Saved search deleted.");
  };

  if (authLoading || loading) {
    return <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16 text-muted-foreground">Loading…</div>;
  }

  const unread = alerts.filter((a) => !a.read_at).length;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-4xl">My alerts</h1>
            <p className="mt-2 text-muted-foreground">
              {unread > 0 ? `${unread} new ${unread === 1 ? "match" : "matches"}` : "You're all caught up."}
            </p>
          </div>
          {unread > 0 && (
            <Button variant="outline" className="rounded-full" onClick={markAllRead}>
              <CheckCheck className="mr-2 h-4 w-4" /> Mark all read
            </Button>
          )}
        </div>

        {alerts.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed glass p-12 text-center">
            <Bell className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-3 font-display text-2xl">No alerts yet</p>
            <p className="mt-1 text-muted-foreground">Save a search below to get notified when matching gigs are posted.</p>
            <Button asChild className="mt-5 rounded-full bg-gradient-to-br from-primary to-accent shadow-md shadow-primary/20">
              <Link to="/browse">Browse gigs</Link>
            </Button>
          </div>
        ) : (
          <ul className="mt-6 space-y-3">
            {alerts.map((a) => (
              <li
                key={a.id}
                className={`flex flex-wrap items-start justify-between gap-3 rounded-2xl p-4 transition ${
                  a.read_at ? "glass-subtle" : "glass-strong ring-1 ring-primary/30"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {!a.read_at && <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />}
                    {a.saved_search_name && (
                      <Badge variant="secondary" className="text-xs">{a.saved_search_name}</Badge>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {new Date(a.created_at).toLocaleString()}
                    </span>
                  </div>
                  {a.gigs ? (
                    <Link
                      to="/browse"
                      className="mt-1 block font-display text-xl leading-tight hover:underline"
                    >
                      {a.gigs.title}
                    </Link>
                  ) : (
                    <p className="mt-1 font-display text-xl text-muted-foreground">Gig no longer available</p>
                  )}
                  {a.gigs && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {a.gigs.is_remote ? "Remote" : a.gigs.location}
                      {a.gigs.budget_amount != null && ` · ${a.gigs.budget_currency} ${Number(a.gigs.budget_amount).toFixed(0)}`}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {!a.read_at && (
                    <Button variant="ghost" size="sm" className="rounded-full" onClick={() => markRead(a.id)}>
                      Mark read
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => dismissAlert(a.id)} aria-label="Dismiss">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl">Saved searches</h2>
            <p className="mt-1 text-muted-foreground">Turn notifications on or off, or remove searches you no longer need.</p>
          </div>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/browse">Save a new search</Link>
          </Button>
        </div>

        {searches.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed glass p-10 text-center text-muted-foreground">
            You haven't saved any searches yet.
          </div>
        ) : (
          <ul className="mt-6 space-y-3">
            {searches.map((s) => (
              <li
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl glass p-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{s.name}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    {s.q && (
                      <span className="inline-flex items-center gap-1">
                        <Search className="h-3.5 w-3.5" /> "{s.q}"
                      </span>
                    )}
                    {s.category_slug && (
                      <span className="inline-flex items-center gap-1">
                        <Tag className="h-3.5 w-3.5" /> {s.category_slug}
                      </span>
                    )}
                    {!s.q && !s.category_slug && <span>All gigs</span>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                    {s.notify ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
                    <Switch checked={s.notify} onCheckedChange={() => toggleNotify(s)} />
                  </label>
                  <Button variant="ghost" size="icon" onClick={() => deleteSearch(s.id)} aria-label="Delete saved search">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
