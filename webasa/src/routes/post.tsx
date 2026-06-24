import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { GigForm } from "@/components/gigs/gig-form";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/post")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Post a gig — Webasa" },
      { name: "description", content: "Describe the job, set a budget and deadline, and get matched with trusted, verified workers." },
      { property: "og:title", content: "Post a gig — Webasa" },
      { property: "og:description", content: "Describe the job and get matched with trusted helpers." },
    ],
  }),
  component: Post,
});

function Post() {
  const { user, roles, loading } = useAuth();

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-display text-5xl">Post a gig</h1>
      <p className="mt-3 text-muted-foreground">
        Describe what you need done. Workers can apply within minutes.
      </p>

      <div className="mt-10">
        {loading ? (
          <div className="rounded-3xl border bg-card p-10 text-center text-muted-foreground">Loading…</div>
        ) : !user ? (
          <div className="rounded-3xl border bg-card p-10 text-center space-y-4">
            <p className="text-muted-foreground">Sign in as a client to post a gig.</p>
            <Button asChild className="rounded-full">
              <Link to="/auth">Sign in</Link>
            </Button>
          </div>
        ) : !roles.includes("client") && !roles.includes("admin") ? (
          <div className="rounded-3xl border bg-card p-10 text-center text-muted-foreground">
            Your account isn't set up as a client. Switch accounts or contact support.
          </div>
        ) : (
          <GigForm userId={user.id} mode="create" />
        )}
      </div>
    </div>
  );
}
