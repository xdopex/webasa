import { createFileRoute, Link } from "@tanstack/react-router";
import heroImage from "@/assets/hero.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Webasa — Get any small job done, by real people nearby" },
      { name: "description", content: "Post a gig in minutes and get matched with trusted, verified people ready to help. From cleaning to data entry — no skill gatekeeping, just things getting done." },
      { property: "og:title", content: "Webasa — Get any small job done" },
      { property: "og:description", content: "Post a gig in minutes. Pay only when the work is done. A friendlier marketplace for everyday work." },
      { property: "og:image", content: heroImage },
    ],
  }),
  component: Landing,
});

const categories = [
  { emoji: "🧹", label: "Cleaning" },
  { emoji: "🌿", label: "Gardening" },
  { emoji: "📦", label: "Moving" },
  { emoji: "🔧", label: "Repairs" },
  { emoji: "🎨", label: "Painting" },
  { emoji: "🐕", label: "Pet care" },
  { emoji: "📝", label: "Data entry" },
  { emoji: "🚴", label: "Delivery" },
];

const steps = [
  { n: "01", title: "Tell us what you need", body: "Describe the job, set a budget, pick a deadline. Takes about two minutes." },
  { n: "02", title: "Pick the right person", body: "Verified workers apply. Read reviews, message them, choose who feels right." },
  { n: "03", title: "Pay when it's done", body: "Your payment is held safely. It only releases when you say the job is complete." },
];

const testimonials = [
  { name: "Amara O.", role: "Worker · Lagos", quote: "I was between jobs and Webasa let me earn money the same week I signed up. The clients are kind and the payouts are fast." },
  { name: "James R.", role: "Client · Brighton", quote: "Posted a gig at 9am to help me move furniture. By 11am someone was at my door. Couldn't believe how easy it was." },
  { name: "Priya K.", role: "Worker · Manchester", quote: "I do online data entry between school runs. It fits around my life, not the other way around." },
];

function Landing() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-20 lg:pb-28">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Now matching gigs in your area
              </span>
              <h1 className="mt-5 font-display text-5xl leading-[1.05] text-foreground sm:text-6xl lg:text-7xl">
                Get any small job done, <em className="text-primary not-italic">by people who care.</em>
              </h1>
              <p className="mt-6 max-w-xl text-lg text-muted-foreground">
                Post a gig in minutes. We'll match you with friendly, verified people ready to help — from cleaning and moving to data entry and errands. You only pay when the work is done.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/post" className="inline-flex items-center rounded-full bg-primary px-7 py-3.5 text-base font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition">
                  Post a gig — it's free
                </Link>
                <Link to="/for-workers" className="inline-flex items-center rounded-full border border-border bg-background px-7 py-3.5 text-base font-semibold text-foreground hover:bg-secondary transition">
                  Or earn money →
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-5 text-sm text-muted-foreground">
                <div className="flex -space-x-2">
                  {["bg-clay", "bg-sage", "bg-accent", "bg-primary"].map((c, i) => (
                    <span key={i} className={`h-8 w-8 rounded-full ring-2 ring-background ${c}`} />
                  ))}
                </div>
                <span>Joined by <strong className="text-foreground">4,200+</strong> people this month</span>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-accent/20 blur-3xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-border shadow-xl">
                <img src={heroImage} alt="A neighbor helping a neighbor — a friendly handover at a front door" className="aspect-[6/5] w-full object-cover" />
              </div>
              <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-border bg-card p-4 shadow-lg sm:block">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-primary/15 text-primary">✓</span>
                  <div>
                    <div className="text-sm font-semibold">Payment released</div>
                    <div className="text-xs text-muted-foreground">Gig completed in 2h</div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-5 -right-5 hidden rounded-2xl border border-border bg-card px-4 py-3 shadow-lg sm:block">
                <div className="text-xs text-muted-foreground">Average rating</div>
                <div className="font-display text-xl">4.8 / 5 ★</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category strip */}
      <section className="border-y border-border/60 bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
            <h2 className="font-display text-2xl">Popular categories</h2>
            <Link to="/browse" className="text-sm font-medium text-primary hover:underline">See all →</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {categories.map((c) => (
              <Link key={c.label} to="/browse" className="group flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-3 py-5 text-center hover:border-primary hover:shadow-sm transition">
                <span className="text-3xl">{c.emoji}</span>
                <span className="mt-2 text-sm font-medium text-foreground">{c.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl">
          <span className="text-sm font-semibold uppercase tracking-wider text-accent">How it works</span>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl">Three steps. No fuss.</h2>
          <p className="mt-3 text-muted-foreground">Whether it's a one-off task or a regular helper, we keep the process simple and safe for everyone.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-3xl border border-border bg-card p-7">
              <div className="font-display text-5xl text-primary/80">{s.n}</div>
              <h3 className="mt-5 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust section */}
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="font-display text-4xl sm:text-5xl">Trust built in, not bolted on.</h2>
            <p className="mt-4 text-primary-foreground/85 text-lg max-w-lg">
              Every worker is ID-verified. Every payment is held in escrow. Every gig ends with a two-way review. If something goes wrong, our team is one click away.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-4 sm:gap-6">
            {[
              { k: "ID verified", v: "Every worker" },
              { k: "Escrow protected", v: "Every payment" },
              { k: "< 48h", v: "Dispute resolution" },
              { k: "4.8 ★", v: "Average rating" },
            ].map((m) => (
              <div key={m.k} className="rounded-2xl bg-primary-foreground/10 backdrop-blur p-5">
                <dt className="font-display text-3xl">{m.k}</dt>
                <dd className="mt-1 text-sm text-primary-foreground/80">{m.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="font-display text-4xl sm:text-5xl max-w-2xl">Real people, real gigs.</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="rounded-3xl border border-border bg-card p-7 flex flex-col">
              <blockquote className="text-foreground/90 flex-1">"{t.quote}"</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-accent/20 text-accent font-display">{t.name[0]}</span>
                <div>
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Dual CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl bg-secondary p-10">
            <h3 className="font-display text-3xl">Need something done?</h3>
            <p className="mt-2 text-muted-foreground">Post your first gig in two minutes. No subscription, no upfront fees.</p>
            <Link to="/post" className="mt-6 inline-flex items-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Post a gig</Link>
          </div>
          <div className="rounded-3xl bg-accent/15 p-10">
            <h3 className="font-display text-3xl">Looking to earn?</h3>
            <p className="mt-2 text-muted-foreground">Sign up, verify your ID, and start applying for gigs that fit your schedule.</p>
            <Link to="/for-workers" className="mt-6 inline-flex items-center rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90">Start earning</Link>
          </div>
        </div>
      </section>
    </>
  );
}
