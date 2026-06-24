## Rebrand: QuickGigs → Webasa

Replace every user-facing occurrence of "QuickGigs" with "Webasa" across the codebase. This is a text-only rebrand — no functionality, routes, schema, or styling change.

### Files updated

- `src/routes/__root.tsx` — site title, description, OG/Twitter tags, header wordmark, footer wordmark, author meta, copyright line.
- `src/routes/index.tsx` — homepage title, OG title, testimonial quote mentioning the brand.
- `src/routes/browse.tsx` — page title + OG title.
- `src/routes/auth.tsx` — page title, description, welcome heading, signup success toast.
- `src/routes/how-it-works.tsx` — title, description, OG title, hero heading.
- `src/routes/for-workers.tsx` — title, OG title, intro paragraph.
- `src/routes/post.tsx` — title + OG title.
- `src/routes/_authenticated/profile.tsx` — title + description.
- `src/routes/_authenticated/gigs.$gigId.edit.tsx` — title.
- `src/routes/_authenticated/alerts.tsx` — title.

### Out of scope

- The word "gigs" (lowercase, as a noun for the jobs being posted) stays — it describes the product, not the brand. Only the brand name "QuickGigs" changes.
- No database, migration, or env changes.
- No logo/asset regeneration (current header uses a text wordmark).

### Note

The published domain `handy-help-space.lovable.app` does not change as part of this rebrand. If you'd like a Webasa-branded custom domain later, that's a separate step.
