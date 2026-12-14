import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Shield, ShieldOff, Plus, Minus, X, Download, Trash2, ScrollText, MapPin, Ticket } from "lucide-react";
import { z } from "zod";
import { AppShell } from "@/components/AppShell";
import { listUsers, adjustPoints, setUserRole, deleteUser, getUserPharmacyAccess, setUserPharmacyAccess } from "@/lib/admin.functions";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { toCSV, downloadCSV } from "@/lib/csv";
import { Button } from "@/components/ui/button";
import { adjustTickets } from "@/lib/ticket-adjustment.functions";
import { tierFor } from "@/lib/tiers";
import { ticketMonthRange, ticketMonthLabel } from "@/lib/ticket-month";

const PAGE_SIZE = 50;
const usersQueryKey = (page: number, search: string, pharmacy?: string, ticketMonth = "") =>
  ["admin-users", { page, search, pharmacy: pharmacy ?? null, ticketMonth }] as const;

export const Route = createFileRoute("/_authenticated/admin/users")({
  head: () => ({ meta: [
    { title: "Users — PrizePoint Admin" },
    { name: "description", content: "Manage PrizePoint members, ticket balances and pharmacy access." },
    { property: "og:title", content: "Users — PrizePoint Admin" },
    { property: "og:description", content: "Manage PrizePoint members, ticket balances and pharmacy access." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  validateSearch: z.object({ pharmacy: z.string().uuid().optional(), ticketMonth: z.string().default("").catch("") }),
  loaderDeps: ({ search }) => ({ pharmacy: search.pharmacy, ticketMonth: ticketMonthRange(search.ticketMonth) ? search.ticketMonth : "" }),
  loader: ({ context, deps }) => {
    void context.queryClient.prefetchQuery({
      queryKey: usersQueryKey(1, "", deps.pharmacy, deps.ticketMonth),
      queryFn: () => listUsers({ data: { page: 1, pageSize: PAGE_SIZE, search: "", pharmacyId: deps.pharmacy, ticketMonth: deps.ticketMonth } }),
      staleTime: 60_000,
    });
    // Start fetching during navigation / link hover instead of after the page mounts.

  },
  component: UsersPage,
});

function UsersPage() {
  const qc = useQueryClient();
  const { user, loading: authLoading } = useAuth();
  const { pharmacy, ticketMonth: rawTicketMonth } = Route.useSearch();
  const ticketMonth = ticketMonthRange(rawTicketMonth) ? rawTicketMonth : "";
  const navigate = Route.useNavigate();
  const fetchUsers = useServerFn(listUsers);
  const adjust = useServerFn(adjustPoints);
  const adjustMemberTickets = useServerFn(adjustTickets);
  const [ticketFor, setTicketFor] = useState<{ id: string; name: string; balance: number; requestId: string } | null>(null);
  const [ticketDelta, setTicketDelta] = useState(0);
  const [ticketReason, setTicketReason] = useState("");
  const [ticketSaving, setTicketSaving] = useState(false);
  const setRole = useServerFn(setUserRole);
  const removeUser = useServerFn(deleteUser);
  const getAccess = useServerFn(getUserPharmacyAccess);
  const saveAccess = useServerFn(setUserPharmacyAccess);
  const [adj, setAdj] = useState<{ id: string; name: string } | null>(null);
  const [delta, setDelta] = useState(0);
  const [reason, setReason] = useState("");
  const [accessFor, setAccessFor] = useState<{ id: string; name: string } | null>(null);
  const [accessIds, setAccessIds] = useState<Set<string>>(new Set());
  const [accessLoading, setAccessLoading] = useState(false);
  const [accessSaving, setAccessSaving] = useState(false);
  const [accessSearch, setAccessSearch] = useState("");
  const [pdfBusy, setPdfBusy] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);
  useEffect(() => { setPage(1); }, [pharmacy, ticketMonth]);
  const queryKey = usersQueryKey(page, search, pharmacy, ticketMonth);
  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey,
    queryFn: () => fetchUsers({ data: { page, pageSize: PAGE_SIZE, search, pharmacyId: pharmacy, ticketMonth } }),
    enabled: !!user && !authLoading,
    staleTime: 60_000,
    placeholderData: (prev) => prev,
  });
  const users = (data as any)?.users as any[] | undefined;
  const total = (data as any)?.total as number | undefined;
  const fetchAllMatching = async () => {
    const res = await fetchUsers({ data: { page: 1, pageSize: PAGE_SIZE, search, pharmacyId: pharmacy, ticketMonth, all: true } });
    return res.users as any[];
  };
  const pharmacies = (data as any)?.pharmacies as { id: string; name: string }[] | undefined;

  const currentPharmacy = pharmacies?.find((p) => p.id === pharmacy);
  const pharmacyNames = useMemo(() => new Map((pharmacies ?? []).map((p) => [p.id, p.name])), [pharmacies]);
  const [editingPharmacyFor, setEditingPharmacyFor] = useState<string | null>(null);


  const toggleAdmin = async (id: string, isAdmin: boolean) => {
    try {
      await setRole({ data: { targetUserId: id, role: "admin", grant: !isAdmin } });
      toast.success(isAdmin ? "Admin revoked" : "Admin granted");
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    } catch (e: any) { toast.error(e.message); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete ${name}? This permanently removes their account, profile, points, and redemptions. This cannot be undone.`)) return;
    try {
      await removeUser({ data: { targetUserId: id } });
      toast.success("User deleted");
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    } catch (e: any) { toast.error(e.message); }
  };

  const changePharmacy = async (userId: string, pharmacyId: string) => {
    const { error } = await supabase.rpc("admin_set_member_pharmacy", { _user_id: userId, _pharmacy_id: (pharmacyId || null) as any });
    if (error) {
      toast.error(error.message);
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      return;
    }
    toast.success("Pharmacy updated");
    qc.setQueryData(queryKey, (old: any) =>
      old?.users
        ? { ...old, users: old.users.map((x: any) => (x.id === userId ? { ...x, pharmacy_id: pharmacyId || null, requested_pharmacy_id: null } : x)) }
        : old,
    );
  };

  const submitAdjust = async () => {
    if (!adj || delta === 0 || !reason.trim()) return;
    try {
      await adjust({ data: { targetUserId: adj.id, delta, reason } });
      toast.success("Points adjusted");
      setAdj(null); setDelta(0); setReason("");
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    } catch (e: any) { toast.error(e.message); }
  };

  const openAccess = async (id: string, name: string) => {
    setAccessFor({ id, name });
    setAccessIds(new Set());
    setAccessLoading(true);
    try {
      const res: any = await getAccess({ data: { targetUserId: id } });
      setAccessIds(new Set(res.pharmacyIds ?? []));
    } catch (e: any) { toast.error(e.message); }
    finally { setAccessLoading(false); }
  };

  const submitTickets = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketFor || ticketSaving) return;
    setTicketSaving(true);
    try {
      await adjustMemberTickets({ data: { targetUserId: ticketFor.id, delta: ticketDelta, reason: ticketReason, requestId: ticketFor.requestId } });
      toast.success("Tickets adjusted");
      setTicketFor(null);
      await Promise.all(["admin-users", "profile", "admin-audit", "pharmacies"].map((key) => qc.invalidateQueries({ queryKey: [key] })));
    } catch (e: any) { toast.error(e?.message ?? "Could not adjust tickets"); }
    finally { setTicketSaving(false); }
  };

  const toggleAccess = (pid: string) => {
    setAccessIds((prev) => {
      const next = new Set(prev);
      if (next.has(pid)) next.delete(pid); else next.add(pid);
      return next;
    });
  };

  const submitAccess = async () => {
    if (!accessFor) return;
    setAccessSaving(true);
    try {
      await saveAccess({ data: { targetUserId: accessFor.id, pharmacyIds: [...accessIds] } });
      toast.success("Pharmacy access updated");
      setAccessFor(null);
    } catch (e: any) { toast.error(e.message); }
    finally { setAccessSaving(false); }
  };

  const exportCSV = async () => {
    let all: any[];
    try { all = await fetchAllMatching(); } catch (e: any) { return toast.error(e?.message ?? "Export failed"); }
    const pmap = new Map((pharmacies ?? []).map((p) => [p.id, p.name]));
    const rows = all.map((u: any) => ({
      full_name: u.full_name ?? "",
      email: u.email,
      phone: u.phone ?? "",
      pharmacy: u.pharmacy_id ? pmap.get(u.pharmacy_id) ?? "" : "",
      tier: tierFor(Number(u.lifetime_points ?? 0)).current.name,
      points_balance: u.points_balance,
      lifetime_points: u.lifetime_points,
      tickets: u.ticket_count ?? u.tickets ?? 0,
      ticket_month: ticketMonth || "All months",
      roles: (u.roles ?? []).join("|"),
      created_at: u.created_at,
    }));
    downloadCSV(`users-${ticketMonth || new Date().toISOString().slice(0, 10)}.csv`, toCSV(rows));
  };

  const exportTicketsPDF = async () => {
    let all: any[];
    try { all = await fetchAllMatching(); } catch (e: any) { return toast.error(e?.message ?? "Export failed"); }
    const pmap = new Map((pharmacies ?? []).map((p) => [p.id, p.name]));
    const holders = all.map((u: any) => ({
      id: u.id as string,
      full_name: u.full_name,
      email: u.email,
      tickets: u.ticket_count ?? u.tickets,
      pharmacy_name: u.pharmacy_id ? pmap.get(u.pharmacy_id) ?? null : null,
    }));
    const total = holders.reduce((s, h) => s + Math.max(0, Math.floor(Number(h.tickets ?? 0))), 0);
    if (total === 0) return toast.error("No tickets to export yet");
    setPdfBusy(true);
    try {
      const { downloadTicketsPdf } = await import("@/lib/tickets-pdf");
      await downloadTicketsPdf(holders, {
        raffleDate: "December 18",
        filename: `raffle-tickets-${ticketMonth || new Date().toISOString().slice(0, 10)}.pdf`,
      });
      toast.success(`Exported ${total} ticket${total === 1 ? "" : "s"}`);
    } catch (e: any) {
      toast.error(e?.message ?? "Could not build PDF");
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <AppShell admin>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Users</h1>
          <p className="text-sm text-muted-foreground">Adjust loyalty balances and manage admin access.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={exportCSV} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium shadow-soft hover:bg-muted">
            <Download className="h-4 w-4" /> Download CSV
          </button>
          <button
            onClick={exportTicketsPDF}
            disabled={pdfBusy}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-3 py-2 text-sm font-semibold text-primary-foreground shadow-soft hover:opacity-95 disabled:opacity-50"
          >
            <Ticket className="h-4 w-4" /> {pdfBusy ? "Building…" : "Export tickets PDF"}
          </button>
        </div>
      </div>


      {currentPharmacy && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-primary/30 bg-primary/5 px-4 py-2.5 text-sm">
          <span>Filtered to <span className="font-semibold">{currentPharmacy.name}</span> — {total ?? 0} member{total === 1 ? "" : "s"}</span>
          <button onClick={() => navigate({ search: (prev) => ({ ...prev, pharmacy: undefined }) })} className="text-xs font-medium text-primary hover:underline">Clear filter</button>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-end gap-3">
        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by name, email or phone…"
          aria-label="Search users"
          className="w-full max-w-sm rounded-xl border border-input bg-background px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label htmlFor="ticket-month" className="mb-1 block text-xs font-medium text-muted-foreground">Tickets by invoice month</label>
            <input id="ticket-month" type="month" value={ticketMonth} aria-label="Ticket month"
              onChange={(e) => { const value = e.target.value; setPage(1); void navigate({ search: (prev) => ({ ...prev, ticketMonth: value }) }); }}
              className="h-9 rounded-lg border border-input bg-background px-3 py-2 text-sm" />
          </div>
          <Button variant="outline" size="sm" disabled={!ticketMonth} onClick={() => { setPage(1); void navigate({ search: (prev) => ({ ...prev, ticketMonth: "" }) }); }}>All months</Button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr><th className="p-3">User</th><th className="p-3">Pharmacy</th><th className="p-3">Tier</th><th className="p-3">Balance</th><th className="p-3">Lifetime</th><th className="p-3">Tickets{ticketMonth && <span className="mt-1 block whitespace-nowrap normal-case">{ticketMonthLabel(ticketMonth)}</span>}</th><th className="p-3">Role</th><th className="p-3 text-right">Actions</th></tr>
          </thead>
          <tbody>
            {(users ?? []).map((u: any) => {
              const isAdmin = u.roles.includes("admin");
              return (
                <tr key={u.id} className="border-t border-border">
                  <td className="p-3 align-top">
                    <div className="min-w-[180px] max-w-[260px]">
                      <div className="font-medium truncate" title={u.full_name || undefined}>{u.full_name || "—"}</div>
                      <div className="text-xs text-muted-foreground truncate" title={u.email}>{u.email}</div>
                      <div className="text-xs text-muted-foreground tabular-nums truncate">{u.phone || "— no phone —"}</div>
                    </div>
                  </td>
                  <td className="p-3 align-top">
                    {editingPharmacyFor === u.id ? (
                      <select
                        autoFocus
                        value={u.pharmacy_id ?? ""}
                        onChange={async (e) => {
                          await changePharmacy(u.id, e.target.value);
                          setEditingPharmacyFor(null);
                        }}
                        onBlur={() => setEditingPharmacyFor(null)}
                        className="w-full min-w-[160px] max-w-[220px] truncate rounded-lg border border-input bg-background px-2 py-1 text-xs"
                      >
                        <option value="">— None —</option>
                        {(pharmacies ?? []).map((p) => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setEditingPharmacyFor(u.id)}
                        className="block w-full min-w-[160px] max-w-[220px] truncate rounded-lg border border-input bg-background px-2 py-1 text-left text-xs"
                        title="Change pharmacy"
                      >
                        {u.pharmacy_id ? pharmacyNames.get(u.pharmacy_id) ?? "— None —" : "— None —"}
                      </button>
                    )}
                    {!u.pharmacy_id && u.requested_pharmacy_id && (
                      <div className="mt-1 flex max-w-[220px] items-center gap-1 text-xs">
                        <span className="truncate text-muted-foreground" title="Requested pharmacy">Requested: {pharmacyNames.get(u.requested_pharmacy_id) ?? "Unknown"}</span>
                        <button type="button" onClick={() => changePharmacy(u.id, u.requested_pharmacy_id)} className="shrink-0 rounded bg-primary px-2 py-0.5 font-semibold text-primary-foreground">Approve</button>
                      </div>
                    )}
                  </td>
                  <td className="p-3">{tierFor(Number(u.lifetime_points ?? 0)).current.name}</td>
                  <td className="p-3 tabular-nums">{u.points_balance.toLocaleString()}</td>
                  <td className="p-3 tabular-nums">{u.lifetime_points.toLocaleString()}</td>
                  <td className="p-3 tabular-nums">
                    {Number(u.ticket_count ?? u.tickets ?? 0) > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">
                        <Ticket className="h-3 w-3" /> {Number(u.ticket_count ?? u.tickets).toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">0</span>
                    )}
                  </td>
                  <td className="p-3">{isAdmin ? <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary">Admin</span> : <span className="text-xs text-muted-foreground">User</span>}</td>
                  <td className="p-3">
                    <div className="flex items-center justify-end gap-1 whitespace-nowrap">
                      <button onClick={() => setAdj({ id: u.id, name: u.full_name || u.email })} className="rounded-lg border border-border px-2 py-1 text-xs hover:bg-muted">Adjust</button>
                      <Button variant="outline" size="icon" title="Adjust tickets" aria-label={`Adjust tickets for ${u.full_name || u.email}`} className="h-7 w-7" onClick={() => {
                        setTicketDelta(0); setTicketReason("");
                        setTicketFor({ id: u.id, name: u.full_name || u.email, balance: Number(u.tickets ?? 0), requestId: crypto.randomUUID() });
                      }}><Ticket /></Button>
                      <button onClick={() => openAccess(u.id, u.full_name || u.email)} title="Pharmacy access" className="relative rounded-lg border border-border p-1.5 hover:bg-muted">
                        <MapPin className="h-3.5 w-3.5" />
                        {u.access_count > 0 && (
                          <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground">
                            {u.access_count}
                          </span>
                        )}
                      </button>
                      <Link
                        to="/admin/audit"
                        search={{ target: u.id, targetType: "user", targetLabel: u.full_name || u.email }}
                        title="View audit trail"
                        className="rounded-lg border border-border p-1.5 hover:bg-muted"
                      >
                        <ScrollText className="h-3.5 w-3.5" />
                      </Link>
                      <button onClick={() => toggleAdmin(u.id, isAdmin)} title={isAdmin ? "Revoke admin" : "Grant admin"} className="rounded-lg border border-border p-1.5 hover:bg-muted">
                        {isAdmin ? <ShieldOff className="h-3.5 w-3.5" /> : <Shield className="h-3.5 w-3.5" />}
                      </button>
                      <button onClick={() => handleDelete(u.id, u.full_name || u.email)} title="Delete user" className="rounded-lg border border-destructive/40 p-1.5 text-destructive hover:bg-destructive/10">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {isLoading && <tr><td colSpan={8} className="p-6 text-center text-sm text-muted-foreground">Loading users…</td></tr>}
            {isError && <tr><td colSpan={8} className="p-6 text-center text-sm text-destructive">Failed to load: {(error as Error)?.message}</td></tr>}
            {!isLoading && !isError && (users ?? []).length === 0 && <tr><td colSpan={8} className="p-6 text-center text-sm text-muted-foreground">No users.</td></tr>}
          </tbody>
        </table>
      </div>

      {(() => {
        const t = total ?? 0;
        const from = t === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
        const to = Math.min(page * PAGE_SIZE, t);
        return (
          <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
            <span>Showing {from}–{to} of {t}{isFetching ? " · loading…" : ""}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={to >= t} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          </div>
        );
      })()}

      {adj && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 backdrop-blur-sm" onClick={() => setAdj(null)}>
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-glow" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Adjust points</h2>
              <button onClick={() => setAdj(null)} className="rounded-lg p-1 hover:bg-muted"><X className="h-4 w-4" /></button>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">For: {adj.name}</p>
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-2">
                <button onClick={() => setDelta((d) => d - 100)} className="rounded-lg border border-border p-2 hover:bg-muted"><Minus className="h-4 w-4" /></button>
                <input type="number" value={delta} onChange={(e) => setDelta(Number(e.target.value))} className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-center text-lg font-semibold tabular-nums" />
                <button onClick={() => setDelta((d) => d + 100)} className="rounded-lg border border-border p-2 hover:bg-muted"><Plus className="h-4 w-4" /></button>
              </div>
              <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (required)" className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <div className="mt-6 flex gap-2">
              <button onClick={() => setAdj(null)} className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-muted">Cancel</button>
              <button onClick={submitAdjust} className="flex-1 rounded-xl bg-gradient-primary py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-95">Apply</button>
            </div>
          </div>
        </div>
      )}

      {ticketFor && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur-sm">
          <form role="dialog" aria-modal="true" aria-labelledby="ticket-adjust-title" onSubmit={submitTickets} className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-soft">
            <div className="flex items-center justify-between gap-3">
              <h2 id="ticket-adjust-title" className="text-xl font-semibold">Adjust tickets</h2>
              <Button type="button" variant="ghost" size="icon" aria-label="Close ticket adjustment" disabled={ticketSaving} onClick={() => setTicketFor(null)}><X /></Button>
            </div>
            <p className="mt-1 break-words text-sm text-muted-foreground">{ticketFor.name}</p>
            <div className="mt-4 flex justify-between text-sm"><span>Current tickets</span><strong>{ticketFor.balance.toLocaleString()}</strong></div>
            <label htmlFor="ticket-delta" className="mt-4 block text-sm font-medium">Ticket adjustment</label>
            <div className="mt-2 flex items-center gap-2">
              <Button type="button" variant="outline" size="icon" aria-label="Remove one ticket" disabled={ticketSaving} onClick={() => setTicketDelta((n) => n - 1)}><Minus /></Button>
              <input id="ticket-delta" type="number" step="1" required disabled={ticketSaving} value={ticketDelta} onChange={(e) => setTicketDelta(Number(e.target.value))} className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2 text-center tabular-nums" />
              <Button type="button" variant="outline" size="icon" aria-label="Add one ticket" disabled={ticketSaving} onClick={() => setTicketDelta((n) => n + 1)}><Plus /></Button>
            </div>
            <div className="mt-3 flex justify-between text-sm"><span>New balance</span><strong className={ticketFor.balance + ticketDelta < 0 ? "text-destructive" : "text-foreground"}>{(ticketFor.balance + ticketDelta).toLocaleString()}</strong></div>
            <label htmlFor="ticket-reason" className="mt-4 block text-sm font-medium">Reason</label>
            <input id="ticket-reason" required maxLength={200} disabled={ticketSaving} value={ticketReason} onChange={(e) => setTicketReason(e.target.value)} className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" disabled={ticketSaving} onClick={() => setTicketFor(null)}>Cancel</Button>
              <Button type="submit" disabled={ticketSaving || !Number.isInteger(ticketDelta) || ticketDelta === 0 || !ticketReason.trim() || ticketFor.balance + ticketDelta < 0}>{ticketSaving ? "Saving…" : "Apply adjustment"}</Button>
            </div>
          </form>
        </div>
      )}

      {accessFor && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 backdrop-blur-sm" onClick={() => setAccessFor(null)}>
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-glow" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Pharmacy access</h2>
              <button onClick={() => setAccessFor(null)} className="rounded-lg p-1 hover:bg-muted"><X className="h-4 w-4" /></button>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose which pharmacies <span className="font-medium text-foreground">{accessFor.name}</span> can view in the app.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <input
                value={accessSearch}
                onChange={(e) => setAccessSearch(e.target.value)}
                placeholder="Search pharmacies…"
                className="flex-1 rounded-lg border border-input bg-background px-3 py-1.5 text-sm"
              />
              {(() => {
                const filtered = (pharmacies ?? []).filter((p) => p.name.toLowerCase().includes(accessSearch.toLowerCase()));
                const allSelected = filtered.length > 0 && filtered.every((p) => accessIds.has(p.id));
                return (
                  <button
                    type="button"
                    onClick={() => {
                      setAccessIds((prev) => {
                        const next = new Set(prev);
                        if (allSelected) filtered.forEach((p) => next.delete(p.id));
                        else filtered.forEach((p) => next.add(p.id));
                        return next;
                      });
                    }}
                    className="whitespace-nowrap rounded-lg border border-border px-2 py-1.5 text-xs font-medium hover:bg-muted"
                  >
                    {allSelected ? "Clear" : "Select all"}
                  </button>
                );
              })()}
            </div>
            <div className="mt-2 max-h-72 overflow-y-auto rounded-xl border border-border">
              {accessLoading ? (
                <div className="p-4 text-center text-sm text-muted-foreground">Loading…</div>
              ) : (pharmacies ?? []).length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">No pharmacies.</div>
              ) : (() => {
                const filtered = (pharmacies ?? []).filter((p) => p.name.toLowerCase().includes(accessSearch.toLowerCase()));
                if (filtered.length === 0) return <div className="p-4 text-center text-sm text-muted-foreground">No matches.</div>;
                return (
                  <ul className="divide-y divide-border">
                    {filtered.map((p) => {
                      const checked = accessIds.has(p.id);
                      return (
                        <li key={p.id}>
                          <label className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-muted/50">
                            <input type="checkbox" checked={checked} onChange={() => toggleAccess(p.id)} className="h-4 w-4 accent-primary" />
                            <span className="flex-1 truncate">{p.name}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                );
              })()}
            </div>
            <div className="mt-2 text-xs text-muted-foreground">{accessIds.size} selected</div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => setAccessFor(null)} className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-muted">Cancel</button>
              <button onClick={submitAccess} disabled={accessSaving || accessLoading} className="flex-1 rounded-xl bg-gradient-primary py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-95 disabled:opacity-50">
                {accessSaving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
