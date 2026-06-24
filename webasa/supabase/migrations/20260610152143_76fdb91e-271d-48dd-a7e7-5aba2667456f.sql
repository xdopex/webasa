
-- Categories
CREATE TABLE public.gig_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.gig_categories TO authenticated, anon;
GRANT ALL ON public.gig_categories TO service_role;
ALTER TABLE public.gig_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Categories are public" ON public.gig_categories FOR SELECT USING (true);

INSERT INTO public.gig_categories (slug, name, sort_order) VALUES
  ('cleaning','Cleaning',10),
  ('delivery','Delivery',20),
  ('handyman','Handyman',30),
  ('moving','Moving help',40),
  ('tutoring','Tutoring',50),
  ('pet-care','Pet care',60),
  ('gardening','Gardening',70),
  ('tech-help','Tech help',80),
  ('event-help','Event help',90),
  ('other','Other',999);

-- Gig status enum
CREATE TYPE public.gig_status AS ENUM ('draft','open','in_progress','completed','cancelled');

-- Gigs
CREATE TABLE public.gigs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  category_slug text NOT NULL REFERENCES public.gig_categories(slug),
  location text NOT NULL,
  is_remote boolean NOT NULL DEFAULT false,
  deadline timestamptz,
  budget_amount numeric(10,2),
  budget_currency text NOT NULL DEFAULT 'USD',
  status public.gig_status NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gigs TO authenticated;
GRANT ALL ON public.gigs TO service_role;
ALTER TABLE public.gigs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authed can view non-draft gigs"
  ON public.gigs FOR SELECT TO authenticated
  USING (status <> 'draft' OR client_id = auth.uid());

CREATE POLICY "Clients can insert their own gigs"
  ON public.gigs FOR INSERT TO authenticated
  WITH CHECK (client_id = auth.uid() AND public.has_role(auth.uid(), 'client'));

CREATE POLICY "Clients can update their own gigs"
  ON public.gigs FOR UPDATE TO authenticated
  USING (client_id = auth.uid())
  WITH CHECK (client_id = auth.uid());

CREATE POLICY "Clients can delete their own gigs"
  ON public.gigs FOR DELETE TO authenticated
  USING (client_id = auth.uid());

CREATE TRIGGER gigs_set_updated_at
  BEFORE UPDATE ON public.gigs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX gigs_client_idx ON public.gigs(client_id);
CREATE INDEX gigs_category_idx ON public.gigs(category_slug);
CREATE INDEX gigs_status_idx ON public.gigs(status);

-- Evidence files metadata
CREATE TABLE public.gig_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gig_id uuid NOT NULL REFERENCES public.gigs(id) ON DELETE CASCADE,
  uploaded_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  file_name text NOT NULL,
  mime_type text,
  size_bytes int,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gig_evidence TO authenticated;
GRANT ALL ON public.gig_evidence TO service_role;
ALTER TABLE public.gig_evidence ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View evidence for visible gigs"
  ON public.gig_evidence FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.gigs g WHERE g.id = gig_id AND (g.status <> 'draft' OR g.client_id = auth.uid())));

CREATE POLICY "Owners can insert evidence"
  ON public.gig_evidence FOR INSERT TO authenticated
  WITH CHECK (uploaded_by = auth.uid() AND EXISTS (SELECT 1 FROM public.gigs g WHERE g.id = gig_id AND g.client_id = auth.uid()));

CREATE POLICY "Owners can delete evidence"
  ON public.gig_evidence FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.gigs g WHERE g.id = gig_id AND g.client_id = auth.uid()));

CREATE INDEX gig_evidence_gig_idx ON public.gig_evidence(gig_id);

-- Storage policies for gig-evidence bucket (bucket created via tool)
CREATE POLICY "Clients view own gig evidence files"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'gig-evidence' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Clients upload own gig evidence files"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'gig-evidence' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Clients delete own gig evidence files"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'gig-evidence' AND (storage.foldername(name))[1] = auth.uid()::text);
