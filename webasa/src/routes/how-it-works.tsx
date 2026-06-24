import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How Webasa works — Post, hire, pay, review" },
      { name: "description", content: "Webasa in four steps: post your gig, pick a verified worker, pay safely via escrow, and review the experience." },
      { property: "og:title", content: "How Webasa works" },
      { property: "og:description", content: "Post, hire, pay safely, review. Simple and trusted." },
    ],
  }),
  component: HowItWorks,
});

const steps = [
  { n: "01", title: "Post your gig", body: "Title, description, location or remote, budget and deadline. Two minutes, no account fees." },
  { n: "02", title: "Get applications", body: "Verified workers apply with a short pitch. Browse profiles, reviews and completion rates." },
  { n: "03", title: "Pay into escrow", body: "When you pick someone, your payment is held safely. The worker only gets paid when you confirm the job is done." },
  { n: "04", title: "Review each other", body: "Both sides leave a review. Honest feedback keeps the community trustworthy and growing." },
];

function HowItWorks() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="font-display text-5xl sm:text-6xl">How Webasa works</h1>
      <p className="mt-4 text-lg text-muted-foreground max-w-2xl">A friendlier kind of marketplace. No bidding wars, no skills gatekeeping — just clear steps that keep both sides safe.</p>

      <div className="mt-14 space-y-6">
        {steps.map((s) => (
          <div key={s.n} className="rounded-3xl border border-border bg-card p-7 grid gap-6 sm:grid-cols-[120px_1fr] sm:items-center">
            <div className="font-display text-6xl text-primary/80">{s.n}</div>
            <div>
              <h2 className="text-2xl font-semibold">{s.title}</h2>
              <p className="mt-2 text-muted-foreground">{s.body}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-3xl bg-secondary p-10">
        <h2 className="font-display text-3xl">Ready to try it?</h2>
        <p className="mt-2 text-muted-foreground">Post your first gig — it costs nothing until you hire someone.</p>
        <Link to="/post" className="mt-6 inline-flex items-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Post a gig</Link>
      </div>
    </div>
  );
}
