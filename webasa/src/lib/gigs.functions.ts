import { createServerFn } from "@tanstack/react-start";

export type BrowseGig = {
  id: string;
  title: string;
  description: string;
  category_slug: string;
  location: string;
  is_remote: boolean;
  deadline: string | null;
  budget_amount: number | null;
  budget_currency: string;
  created_at: string;
};

export type BrowseCategory = { slug: string; name: string };

export const listOpenGigs = createServerFn({ method: "GET" })
  .inputValidator((input: { q?: string; category?: string }) => ({
    q: typeof input?.q === "string" ? input.q.trim().slice(0, 100) : "",
    category: typeof input?.category === "string" ? input.category.slice(0, 60) : "",
  }))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let query = supabaseAdmin
      .from("gigs")
      .select(
        "id,title,description,category_slug,location,is_remote,deadline,budget_amount,budget_currency,created_at",
      )
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(60);

    if (data.category) query = query.eq("category_slug", data.category);
    if (data.q) {
      // escape % and , for ilike/or filter
      const safe = data.q.replace(/[%,()]/g, " ");
      query = query.or(
        `title.ilike.%${safe}%,description.ilike.%${safe}%,location.ilike.%${safe}%`,
      );
    }

    const { data: gigs, error } = await query;
    if (error) throw new Error(error.message);
    return (gigs ?? []) as BrowseGig[];
  });

export const listCategories = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("gig_categories")
    .select("slug,name")
    .order("sort_order");
  if (error) throw new Error(error.message);
  return (data ?? []) as BrowseCategory[];
});
