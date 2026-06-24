import { createFileRoute, Link, useNavigate, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { GigForm } from "@/components/gigs/gig-form";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/gigs/$gigId/edit")({
  head: () => ({
    meta: [
      { title: "Edit gig · Webasa" },
      { name: "description", content: "Update your gig details, deadline, location, and attachments." },
    ],
  }),
  component: EditGigPage,
});

type GigRecord = {
  id: string;
  client_id: string;
  title: string;
  description: string;
  category_slug: string;
  location: string;
  is_remote: boolean;
  deadline: string | null;
  budget_amount: number | null;
  budget_currency: string;
  status: "draft" | "open" | "in_progress" | "completed" | "cancelled";
};

type Evidence = {
  id: string;
  storage_path: string;
  file_name: string;
  mime_type: string | null;
  size_bytes: number | null;
};

function EditGigPage() {
  const { gigId } = useParams({ from: "/_authenticated/gigs/$gigId/edit" });
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [gig, setGig] = useState<GigRecord | null>(null);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data: g, error } = await supabase
        .from("gigs")
        .select("*")
        .eq("id", gigId)
        .maybeSingle();
      if (cancelled) return;
      if (error) {
        toast.error(error.message);
        setLoading(false);
        return;
      }
      if (!g) {
        setLoading(false);
        return;
      }
      if ((g as GigRecord).client_id !== user.id) {
        setForbidden(true);
        setLoading(false);
        return;
      }
      setGig(g as GigRecord);
      const { data: ev } = await supabase
        .from("gig_evidence")
        .select("id,storage_path,file_name,mime_type,size_bytes")
        .eq("gig_id", gigId)
        .order("created_at", { ascending: true });
      if (!cancelled) {
        setEvidence((ev ?? []) as Evidence[]);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, gigId]);

  const handleDelete = async () => {
    if (!gig) return;
    if (!confirm("Delete this gig? This can't be undone.")) return;
    const { error } = await supabase.from("gigs").delete().eq("id", gig.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Gig deleted.");
    navigate({ to: "/browse" });
  };

  if (authLoading || loading) {
    return <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16 text-muted-foreground">Loading…</div>;
  }

  if (forbidden) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="font-display text-4xl">Not your gig</h1>
        <p className="mt-3 text-muted-foreground">Only the client who posted this gig can edit it.</p>
        <Button asChild variant="outline" className="mt-6 rounded-full">
          <Link to="/browse">Back to browse</Link>
        </Button>
      </div>
    );
  }

  if (!gig) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="font-display text-4xl">Gig not found</h1>
        <Button asChild variant="outline" className="mt-6 rounded-full">
          <Link to="/post">Post a new gig</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Edit gig</h1>
          <p className="mt-2 text-muted-foreground">Status: <span className="capitalize">{gig.status.replace("_", " ")}</span></p>
        </div>
        <Button variant="outline" onClick={handleDelete} className="rounded-full text-destructive hover:text-destructive">
          Delete gig
        </Button>
      </div>

      <div className="mt-10">
        <GigForm userId={user!.id} mode="edit" gig={gig} initialEvidence={evidence} />
      </div>
    </div>
  );
}
