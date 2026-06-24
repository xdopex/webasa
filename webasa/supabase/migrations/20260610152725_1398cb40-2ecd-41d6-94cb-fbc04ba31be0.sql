
-- Saved searches
CREATE TABLE public.saved_searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  q text NOT NULL DEFAULT '',
  category_slug text REFERENCES public.gig_categories(slug),
  notify boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_searches TO authenticated;
GRANT ALL ON public.saved_searches TO service_role;
ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view their own saved searches"
  ON public.saved_searches FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "Users create their own saved searches"
  ON public.saved_searches FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users update their own saved searches"
  ON public.saved_searches FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users delete their own saved searches"
  ON public.saved_searches FOR DELETE TO authenticated
  USING (user_id = auth.uid());

CREATE TRIGGER saved_searches_set_updated_at
  BEFORE UPDATE ON public.saved_searches
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX saved_searches_user_idx ON public.saved_searches(user_id);

-- Alerts feed
CREATE TABLE public.gig_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  gig_id uuid NOT NULL REFERENCES public.gigs(id) ON DELETE CASCADE,
  saved_search_id uuid REFERENCES public.saved_searches(id) ON DELETE SET NULL,
  saved_search_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz,
  UNIQUE (user_id, gig_id, saved_search_id)
);
GRANT SELECT, UPDATE, DELETE ON public.gig_alerts TO authenticated;
GRANT ALL ON public.gig_alerts TO service_role;
ALTER TABLE public.gig_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view their own alerts"
  ON public.gig_alerts FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "Users update their own alerts"
  ON public.gig_alerts FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users delete their own alerts"
  ON public.gig_alerts FOR DELETE TO authenticated
  USING (user_id = auth.uid());

CREATE INDEX gig_alerts_user_unread_idx ON public.gig_alerts(user_id, read_at);
CREATE INDEX gig_alerts_gig_idx ON public.gig_alerts(gig_id);

-- Trigger: when a new open gig is created, fan out alerts to matching saved searches.
CREATE OR REPLACE FUNCTION public.fanout_gig_alerts()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status <> 'open' THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.gig_alerts (user_id, gig_id, saved_search_id, saved_search_name)
  SELECT s.user_id, NEW.id, s.id, s.name
  FROM public.saved_searches s
  WHERE s.notify = true
    AND s.user_id <> NEW.client_id
    AND (s.category_slug IS NULL OR s.category_slug = NEW.category_slug)
    AND (
      COALESCE(s.q, '') = ''
      OR NEW.title ILIKE '%' || s.q || '%'
      OR NEW.description ILIKE '%' || s.q || '%'
      OR NEW.location ILIKE '%' || s.q || '%'
    )
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER gigs_fanout_alerts
  AFTER INSERT ON public.gigs
  FOR EACH ROW EXECUTE FUNCTION public.fanout_gig_alerts();
