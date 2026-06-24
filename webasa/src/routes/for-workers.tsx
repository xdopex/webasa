import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/for-workers")({
  head: () => ({
    meta: [
      { title: "Earn money on Webasa — Flexible work, no credentials needed" },
      { name: "description", content: "Find flexible gigs that fit your schedule. Cleaning, deliveries, data entry, errands and more. No formal qualifications required." },
      { property: "og:title", content: "Earn money on Webasa" },
      { property: "og:description", content: "Flexible work, no credentials needed. Get paid quickly and safely." },
    ],
  }),
  component: ForWorkers,
});

const perks = [
  { title: "No skills gatekeeping", body: "We believe willingness and reliability matter more than a CV. If you can do the job, you can apply." },
  { title: "Get paid reliably", body: "Every gig is funded into escrow before you start. The money's already there — payout happens as soon as the client confirms." },
  { title: "Work that fits your life", body: "Pick gigs by day, time, and location. No quotas, no minimum hours, no awkward boss." },
  { title: "Build a reputation", body: "Every good review makes the next gig easier to win. Your profile grows with you." },
];

function ForWorkers() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16">
      <span className="inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent">For workers</span>
      <h1 className="mt-4 font-display text-5xl sm:text-6xl">A friendlier way to earn.</h1>
      <p className="mt-4 text-lg text-muted-foreground max-w-2xl">Webasa is built for everyday people — students, parents, retirees, anyone with time and willingness. You don't need a portfolio or a degree. You just need to show up.</p>

      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {perks.map((p) => (
          <div key={p.title} className="rounded-3xl border border-border bg-card p-7">
            <h2 className="text-xl font-semibold">{p.title}</h2>
            <p className="mt-2 text-muted-foreground">{p.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-3xl bg-primary text-primary-foreground p-10">
        <h2 className="font-display text-3xl sm:text-4xl">Sign up, verify, start earning.</h2>
        <p className="mt-3 text-primary-foreground/85 max-w-lg">It takes about 10 minutes. Once your ID is approved, you can start applying for gigs right away.</p>
        <Link to="/auth" className="mt-6 inline-flex items-center rounded-full bg-primary-foreground px-6 py-3 text-sm font-semibold text-primary hover:opacity-90">Create a worker account</Link>
      </div>
    </div>
  );
}
