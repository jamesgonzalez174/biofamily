import { useQuery, useQueryClient } from "@tanstack/react-query";
import { profileQuery, memberSettingsQuery } from "@/lib/member-queries";
import { useState } from "react";
import { MapPin, Check, Lock } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { InvoiceDetailsDrawer } from "@/components/InvoiceDetailsDrawer";

export function PharmacyBanner() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [picking, setPicking] = useState(false);
  const [selected, setSelected] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  // Profile comes with the member's own pharmacy attached (one shared request).
  const { data: profile } = useQuery(profileQuery(user?.id));
  const own = profile?.pharmacy ?? null;

  // The full pharmacy list is only needed when choosing a pharmacy.
  const needsList = picking || (!!profile && !profile.pharmacy_id);
  const { data: pharmacies } = useQuery({
    queryKey: ["pharmacies-active"],
    enabled: needsList,
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const { data } = await supabase.from("pharmacy_directory").select("id, name, address").order("name");
      return data ?? [];
    },
  });

  const current = own ?? pharmacies?.find((p) => p.id === profile?.pharmacy_id);
  const invoiceRefs: string[] = Array.isArray((own as any)?.invoice_references) ? ((own as any).invoice_references as string[]) : [];


  const save = async () => {
    if (!user || !selected) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ requested_pharmacy_id: selected }).eq("id", user.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Request sent — an admin will confirm your pharmacy");
    setPicking(false);
    setSelected("");
    qc.invalidateQueries({ queryKey: ["profile"] });
  };

  if (!profile) return null;

  // No pharmacy yet — prompt prominently
  const requested = (profile as any).requested_pharmacy_id as string | null;
  if (!profile.pharmacy_id && requested) {
    const name = pharmacies?.find((p) => p.id === requested)?.name;
    return (
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm shadow-soft">
        <MapPin className="h-4 w-4 text-primary" />
        <span>Your pharmacy request{name ? <> for <span className="font-semibold">{name}</span></> : null} is waiting for admin approval. Points and tickets start once it's approved.</span>
      </div>
    );
  }

  if (!profile.pharmacy_id) {
    return (
      <div className="rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/10 to-primary-glow/10 p-5 shadow-soft">
        <div className="flex flex-wrap items-start gap-4">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-glow">
            <MapPin className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-[200px]">
            <div className="font-semibold">Select your pharmacy</div>
            <p className="text-sm text-muted-foreground">Pick the pharmacy you belong to so we can track your points correctly.</p>
            <div className="mt-3 flex flex-col gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  const v = e.target.value;
                  setSearch(v);
                  const q = v.trim().toLowerCase();
                  const m = q ? (pharmacies ?? []).filter((p) => p.name.toLowerCase().includes(q) || (p.address ?? "").toLowerCase().includes(q)) : [];
                  setSelected(m.length === 1 ? m[0].id : "");
                }}
                placeholder="Search pharmacies by name or address…"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              />
              <div className="flex flex-wrap gap-2">
                <select
                  value={selected}
                  onChange={(e) => setSelected(e.target.value)}
                  aria-label="Select your pharmacy"
                  className="min-w-[220px] flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Choose your pharmacy…</option>
                  {pharmacies
                    ?.filter((p) => {
                      const q = search.trim().toLowerCase();
                      if (!q) return true;
                      return p.name.toLowerCase().includes(q) || (p.address ?? "").toLowerCase().includes(q);
                    })
                    .map((p) => (
                      <option key={p.id} value={p.id}>{p.name}{p.address ? ` — ${p.address}` : ""}</option>
                    ))}
                  {pharmacies && pharmacies.filter((p) => {
                    const q = search.trim().toLowerCase();
                    if (!q) return true;
                    return p.name.toLowerCase().includes(q) || (p.address ?? "").toLowerCase().includes(q);
                  }).length === 0 && (
                    <option value="" disabled>No matches</option>
                  )}
                </select>
                <button
                  onClick={save}
                  disabled={!selected || saving}
                  className="rounded-lg bg-gradient-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-soft hover:opacity-95 disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Has pharmacy — compact chip with change action + invoice references
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-2.5 text-sm shadow-soft">
        <div className="flex flex-wrap items-center gap-3">
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-accent-foreground">
            <MapPin className="h-3.5 w-3.5" />
          </div>
          <div>
            <span className="text-xs text-muted-foreground">Your pharmacy</span>
            <div className="font-medium leading-tight">{current?.name ?? "Unknown"}</div>
          </div>
        </div>
        <span
          title="Your pharmacy is locked once selected. Contact an admin to change it."
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-1 text-xs text-muted-foreground"
        >
          <Lock className="h-3 w-3" /> Locked — contact an admin to change
        </span>
      </div>
      {profile.pharmacy_id && (
        <InvoiceDetailsDrawer
          pharmacyId={profile.pharmacy_id}
          pharmacyName={current?.name ?? undefined}
          references={invoiceRefs}
        />
      )}
    </div>
  );
}
