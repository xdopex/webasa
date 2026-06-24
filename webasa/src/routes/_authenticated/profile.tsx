import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useAuth, type AppRole } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Your profile · Webasa" },
      { name: "description", content: "Manage your Webasa profile, skills, and bio." },
    ],
  }),
  component: ProfilePage,
});

type Profile = {
  id: string;
  display_name: string | null;
  full_name: string | null;
  bio: string | null;
  location: string | null;
  phone: string | null;
  headline: string | null;
  hourly_rate: number | null;
  skills: string[] | null;
  company_name: string | null;
  avatar_url: string | null;
};

const schema = z.object({
  display_name: z.string().trim().min(1, "Display name is required").max(80),
  full_name: z.string().trim().max(120).optional().or(z.literal("")),
  headline: z.string().trim().max(120).optional().or(z.literal("")),
  bio: z.string().trim().max(1000).optional().or(z.literal("")),
  location: z.string().trim().max(120).optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  company_name: z.string().trim().max(120).optional().or(z.literal("")),
  hourly_rate: z.string().trim().regex(/^\d*\.?\d*$/, "Must be a number").optional().or(z.literal("")),
  skills_input: z.string().trim().max(500).optional().or(z.literal("")),
});

function ProfilePage() {
  const navigate = useNavigate();
  const { user, roles, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    display_name: "",
    full_name: "",
    headline: "",
    bio: "",
    location: "",
    phone: "",
    company_name: "",
    hourly_rate: "",
    skills_input: "",
  });

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        const p = (data ?? null) as Profile | null;
        setProfile(p);
        if (p) {
          setForm({
            display_name: p.display_name ?? "",
            full_name: p.full_name ?? "",
            headline: p.headline ?? "",
            bio: p.bio ?? "",
            location: p.location ?? "",
            phone: p.phone ?? "",
            company_name: p.company_name ?? "",
            hourly_rate: p.hourly_rate?.toString() ?? "",
            skills_input: (p.skills ?? []).join(", "),
          });
        }
        setLoading(false);
      });
  }, [user]);

  const isWorker = roles.includes("worker");
  const isClient = roles.includes("client");

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    const v = parsed.data;
    const skills = (v.skills_input ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: v.display_name,
        full_name: v.full_name || null,
        headline: v.headline || null,
        bio: v.bio || null,
        location: v.location || null,
        phone: v.phone || null,
        company_name: v.company_name || null,
        hourly_rate: v.hourly_rate ? Number(v.hourly_rate) : null,
        skills,
      })
      .eq("id", user.id);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Profile saved.");
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16 text-muted-foreground">Loading…</div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Your profile</h1>
          <p className="mt-2 text-muted-foreground">{user?.email}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {roles.length === 0 ? (
              <Badge variant="outline">No role assigned</Badge>
            ) : (
              roles.map((r: AppRole) => (
                <Badge key={r} variant="secondary" className="capitalize">{r}</Badge>
              ))
            )}
          </div>
        </div>
        <Button variant="outline" onClick={handleSignOut} className="rounded-full">Sign out</Button>
      </div>

      <form onSubmit={handleSave} className="mt-10 space-y-6 rounded-3xl border bg-card p-6 sm:p-8 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="display_name">Display name</Label>
            <Input id="display_name" value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="full_name">Full name</Label>
            <Input id="full_name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input id="location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City, country" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="headline">Headline</Label>
          <Input id="headline" value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} placeholder={isWorker ? "e.g. Reliable house cleaner & errand runner" : "e.g. Small business owner"} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="bio">About you</Label>
          <Textarea id="bio" rows={5} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Tell people a bit about yourself…" />
        </div>

        {isWorker && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="hourly_rate">Hourly rate</Label>
              <Input id="hourly_rate" inputMode="decimal" value={form.hourly_rate} onChange={(e) => setForm({ ...form, hourly_rate: e.target.value })} placeholder="0.00" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="skills_input">Skills</Label>
              <Input id="skills_input" value={form.skills_input} onChange={(e) => setForm({ ...form, skills_input: e.target.value })} placeholder="cleaning, data entry, delivery" />
              <p className="text-xs text-muted-foreground">Comma-separated, up to 20.</p>
            </div>
          </div>
        )}

        {isClient && (
          <div className="space-y-2">
            <Label htmlFor="company_name">Company (optional)</Label>
            <Input id="company_name" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} />
          </div>
        )}

        <div className="flex justify-end">
          <Button type="submit" disabled={saving} className="rounded-full">
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
