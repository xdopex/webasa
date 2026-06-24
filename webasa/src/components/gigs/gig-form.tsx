import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { Trash2, Upload, Paperclip } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

type Category = { slug: string; name: string };

type Evidence = {
  id: string;
  storage_path: string;
  file_name: string;
  mime_type: string | null;
  size_bytes: number | null;
};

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

const schema = z.object({
  title: z.string().trim().min(5, "Give your gig a clear title (5+ chars)").max(120),
  description: z.string().trim().min(20, "Describe the job in at least 20 characters").max(4000),
  category_slug: z.string().min(1, "Pick a category"),
  location: z.string().trim().min(2, "Where is the job?").max(160),
  is_remote: z.boolean(),
  deadline: z.string().optional(),
  budget_amount: z
    .string()
    .trim()
    .regex(/^\d*\.?\d{0,2}$/, "Enter a valid amount")
    .optional()
    .or(z.literal("")),
});

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_FILES = 6;

export function GigForm({
  userId,
  mode,
  gig,
  initialEvidence = [],
}: {
  userId: string;
  mode: "create" | "edit";
  gig?: GigRecord;
  initialEvidence?: Evidence[];
}) {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>(initialEvidence);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: gig?.title ?? "",
    description: gig?.description ?? "",
    category_slug: gig?.category_slug ?? "",
    location: gig?.location ?? "",
    is_remote: gig?.is_remote ?? false,
    deadline: gig?.deadline ? gig.deadline.slice(0, 16) : "",
    budget_amount: gig?.budget_amount?.toString() ?? "",
  });

  useEffect(() => {
    supabase
      .from("gig_categories")
      .select("slug,name")
      .order("sort_order")
      .then(({ data }) => setCategories((data ?? []) as Category[]));
  }, []);

  const onPickFiles = (files: FileList | null) => {
    if (!files) return;
    const incoming = Array.from(files);
    const tooBig = incoming.find((f) => f.size > MAX_FILE_BYTES);
    if (tooBig) {
      toast.error(`"${tooBig.name}" is over 10MB.`);
      return;
    }
    const next = [...pendingFiles, ...incoming].slice(0, MAX_FILES - evidence.length);
    if (next.length < pendingFiles.length + incoming.length) {
      toast.error(`Max ${MAX_FILES} files per gig.`);
    }
    setPendingFiles(next);
  };

  const removePending = (idx: number) =>
    setPendingFiles(pendingFiles.filter((_, i) => i !== idx));

  const removeExisting = async (item: Evidence) => {
    const ok = confirm(`Delete "${item.file_name}"?`);
    if (!ok) return;
    const { error: dbErr } = await supabase.from("gig_evidence").delete().eq("id", item.id);
    if (dbErr) {
      toast.error(dbErr.message);
      return;
    }
    await supabase.storage.from("gig-evidence").remove([item.storage_path]);
    setEvidence(evidence.filter((e) => e.id !== item.id));
    toast.success("File removed.");
  };

  const uploadFiles = async (gigId: string) => {
    for (const file of pendingFiles) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${userId}/${gigId}/${crypto.randomUUID()}-${safeName}`;
      const { error: upErr } = await supabase.storage
        .from("gig-evidence")
        .upload(path, file, { contentType: file.type || undefined, upsert: false });
      if (upErr) {
        toast.error(`Upload failed for ${file.name}: ${upErr.message}`);
        continue;
      }
      const { error: rowErr } = await supabase.from("gig_evidence").insert({
        gig_id: gigId,
        uploaded_by: userId,
        storage_path: path,
        file_name: file.name,
        mime_type: file.type || null,
        size_bytes: file.size,
      });
      if (rowErr) toast.error(rowErr.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    const v = parsed.data;
    setSaving(true);

    const payload = {
      title: v.title,
      description: v.description,
      category_slug: v.category_slug,
      location: v.location,
      is_remote: v.is_remote,
      deadline: v.deadline ? new Date(v.deadline).toISOString() : null,
      budget_amount: v.budget_amount ? Number(v.budget_amount) : null,
    };

    if (mode === "create") {
      const { data, error } = await supabase
        .from("gigs")
        .insert({ ...payload, client_id: userId })
        .select("id")
        .single();
      if (error || !data) {
        setSaving(false);
        toast.error(error?.message ?? "Could not create gig.");
        return;
      }
      await uploadFiles(data.id);
      setSaving(false);
      toast.success("Gig posted!");
      navigate({ to: "/gigs/$gigId/edit", params: { gigId: data.id } });
    } else if (gig) {
      const { error } = await supabase.from("gigs").update(payload).eq("id", gig.id);
      if (error) {
        setSaving(false);
        toast.error(error.message);
        return;
      }
      if (pendingFiles.length) await uploadFiles(gig.id);
      setPendingFiles([]);
      // refresh evidence
      const { data: ev } = await supabase
        .from("gig_evidence")
        .select("id,storage_path,file_name,mime_type,size_bytes")
        .eq("gig_id", gig.id)
        .order("created_at", { ascending: true });
      setEvidence((ev ?? []) as Evidence[]);
      setSaving(false);
      toast.success("Gig updated.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-3xl border bg-card p-6 sm:p-8 shadow-sm">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="e.g. Help move a sofa up two flights of stairs"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          rows={6}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="What needs doing? Be specific about scope, tools needed, and any access notes."
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select
            value={form.category_slug}
            onValueChange={(val) => setForm({ ...form, category_slug: val })}
          >
            <SelectTrigger id="category">
              <SelectValue placeholder="Choose a category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c.slug} value={c.slug}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="deadline">Deadline (optional)</Label>
          <Input
            id="deadline"
            type="datetime-local"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="City, neighborhood, or address"
            required
          />
          <label className="mt-2 inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Checkbox
              checked={form.is_remote}
              onCheckedChange={(v) => setForm({ ...form, is_remote: v === true })}
            />
            This gig can be done remotely
          </label>
        </div>
        <div className="space-y-2">
          <Label htmlFor="budget">Budget (optional)</Label>
          <Input
            id="budget"
            inputMode="decimal"
            value={form.budget_amount}
            onChange={(e) => setForm({ ...form, budget_amount: e.target.value })}
            placeholder="0.00"
          />
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <Label>Evidence & attachments</Label>
          <p className="text-xs text-muted-foreground">
            Photos, sketches, or docs that help workers understand the job. Up to {MAX_FILES} files, 10MB each.
          </p>
        </div>

        {evidence.length > 0 && (
          <ul className="space-y-2">
            {evidence.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border bg-background px-3 py-2"
              >
                <span className="flex min-w-0 items-center gap-2 text-sm">
                  <Paperclip className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">{item.file_name}</span>
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeExisting(item)}
                  aria-label={`Delete ${item.file_name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}

        {pendingFiles.length > 0 && (
          <ul className="space-y-2">
            {pendingFiles.map((f, idx) => (
              <li
                key={`${f.name}-${idx}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-dashed bg-background px-3 py-2"
              >
                <span className="flex min-w-0 items-center gap-2 text-sm">
                  <Upload className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">{f.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {(f.size / 1024).toFixed(0)} KB
                  </span>
                </span>
                <Button type="button" variant="ghost" size="icon" onClick={() => removePending(idx)} aria-label={`Remove ${f.name}`}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}

        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            onPickFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <Button
          type="button"
          variant="outline"
          className="rounded-full"
          onClick={() => fileInputRef.current?.click()}
          disabled={evidence.length + pendingFiles.length >= MAX_FILES}
        >
          <Upload className="mr-2 h-4 w-4" /> Add files
        </Button>
      </div>

      <div className="flex justify-end gap-2">
        {mode === "edit" && (
          <Button type="button" variant="outline" className="rounded-full" onClick={() => navigate({ to: "/browse" })}>
            Back to browse
          </Button>
        )}
        <Button type="submit" disabled={saving} className="rounded-full">
          {saving ? "Saving…" : mode === "create" ? "Post gig" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
