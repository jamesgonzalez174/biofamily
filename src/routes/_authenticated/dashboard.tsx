import { createFileRoute, Link } from "@tanstack/react-router";
import { profileQuery, memberSettingsQuery } from "@/lib/member-queries";
import { useQuery } from "@tanstack/react-query";
import { Sparkles, TrendingUp, Gift, ArrowRight, Ticket, Award, Package, History, ChevronRight, ArrowUpRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusBar } from "@/components/StatusBar";
import { PharmacyBanner } from "@/components/PharmacyBanner";
import { PointsExpiryBanner } from "@/components/PointsExpiryBanner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { tierFor } from "@/lib/tiers";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Your dashboard — Biomed Family rewards" },
      { name: "description", content: "Track your points balance, tier progress, recent activity and prizes you can claim." },
      { property: "og:title", content: "Your dashboard — Biomed Family rewards" },
      { property: "og:description", content: "Track your points balance, tier progress, recent activity and prizes you can claim." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  const { data: profile } = useQuery(profileQuery(user?.id));

  const { data: ledger } = useQuery({
    queryKey: ["ledger", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("points_ledger").select("id, reason, delta, created_at").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(5);
      return data ?? [];
    },
  });

  const { data: featured } = useQuery({
    queryKey: ["featured-prizes"],
    queryFn: async () => {
      const { data } = await supabase.from("prizes").select("id, name, image_url, point_cost").eq("is_active", true).gt("stock", 0).order("point_cost").limit(3);
      return data ?? [];
    },
  });
  const { data: settings } = useQuery(memberSettingsQuery);

  const balance = profile?.points_balance ?? 0;
  const lifetime = profile?.lifetime_points ?? 0;
  const tickets = (profile as { tickets?: number } | undefined)?.tickets ?? 0;
  const ticketsEnabled = (settings as { tickets_enabled?: boolean } | null | undefined)?.tickets_enabled === true;
  const tier = tierFor(lifetime);
  const affordable = (featured ?? []).filter((p) => balance >= p.point_cost).length;

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Your rewards, at a glance</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">My dashboard</h1>
            <p className="mt-2 break-words text-sm text-muted-foreground">
              Welcome back, <span className="font-medium text-foreground">{profile?.full_name || user?.email}</span>. Make every purchase more rewarding.
            </p>
          </div>
          <StatusBar />
        </header>

        <PharmacyBanner />
        <PointsExpiryBanner />

        <section aria-label="Rewards overview" className="grid gap-5 lg:grid-cols-3">
          <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-hero p-6 text-balance-foreground shadow-soft sm:p-8 lg:col-span-2">
            <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 -z-10 h-80 w-80 rounded-full border-[40px] border-balance-foreground/5" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 right-16 -z-10 h-80 w-80 rounded-full border-[40px] border-balance-foreground/5" />
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-sm font-medium">
                <Sparkles className="h-4 w-4" /> Available balance
              </div>
              <span className="rounded-full border border-balance-foreground/25 bg-balance-foreground/10 px-3 py-1 text-xs font-medium">Biomed Family</span>
            </div>
            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <div className="text-6xl font-semibold tracking-tight tabular-nums sm:text-7xl">{balance.toLocaleString()}</div>
              <div className="text-sm font-medium opacity-90">points</div>
            </div>
            <p className="mt-2 text-sm opacity-90">A little closer to your next reward.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/catalog" className="inline-flex items-center gap-2 rounded-xl bg-balance-foreground px-5 py-3 text-sm font-semibold text-balance-button-foreground shadow-sm transition hover:bg-balance-foreground/90">
                <Gift className="h-4 w-4" /> Claim a prize <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link to="/products" className="inline-flex items-center gap-2 rounded-xl border border-balance-foreground/30 px-5 py-3 text-sm font-medium transition hover:bg-balance-foreground/10">
                <Package className="h-4 w-4" /> Earn points
              </Link>
            </div>
            <div className="mt-8 border-t border-balance-foreground/25 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold"><Award className="h-4 w-4" /> {tier.current.name} tier</span>
                <span className="opacity-90">{tier.next ? `${tier.toNext.toLocaleString()} pts to ${tier.next.name}` : "Top tier reached"}</span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-balance-foreground/25">
                <div className="h-full rounded-full bg-balance-foreground" style={{ width: `${tier.progress}%` }} />
              </div>
            </div>
          </div>

          <div className="relative flex flex-col overflow-hidden rounded-3xl border border-primary/20 bg-card p-6 shadow-soft sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><Ticket className="h-6 w-6" /></span>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{ticketsEnabled ? "Prize draws" : "Coming soon"}</span>
            </div>
            <h2 className="mt-6 text-sm font-medium text-muted-foreground">Your tickets</h2>
            <div className="mt-2 text-6xl font-semibold tracking-tight tabular-nums">{ticketsEnabled ? tickets.toLocaleString() : "—"}</div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">{ticketsEnabled ? "Your entries for bigger prize draws. Every ticket is another chance." : "More ways to be rewarded. Ticket entries for bigger prize draws are coming soon."}</p>
            <div className="mt-6 border-t border-dashed border-border pt-5 lg:mt-auto">
              <p className="text-xs leading-relaxed text-muted-foreground">{ticketsEnabled ? "Tickets credited to your account are shown here." : "Your tickets will appear here when enabled."}</p>
            </div>
          </div>
        </section>

        <section aria-label="Membership summary" className="grid gap-4 sm:grid-cols-2">
          <StatCard icon={TrendingUp} label="Lifetime points" value={lifetime.toLocaleString()} hint="Total earned to date" />
          <StatCard icon={Gift} label="Prizes in reach" value={String(affordable)} hint="Featured prizes you can afford" to="/catalog" />
        </section>

        {/* Activity + prizes */}
        <section className="grid items-start gap-5 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <h2 className="inline-flex items-center gap-2 text-base font-semibold">
                <History className="h-4 w-4 text-primary" /> Recent activity
              </h2>
              <Link to="/history" className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground hover:text-foreground">
                View all <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <ul className="divide-y divide-border">
              {(ledger ?? []).length === 0 && (
                <li className="px-6 py-10 text-center">
                  <History className="mx-auto mb-3 h-7 w-7 text-muted-foreground/60" />
                  <p className="text-sm font-medium">Your rewards journey starts here</p>
                  <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-muted-foreground">No activity yet. Purchases will appear here once points are credited.</p>
                </li>
              )}
              {ledger?.map((l) => (
                <li key={l.id} className="flex items-center gap-3 px-6 py-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"><History className="h-4 w-4" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{l.reason}</div>
                    <div className="text-xs text-muted-foreground">{new Date(l.created_at).toLocaleDateString()}</div>
                  </div>
                  <div
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
                      l.delta >= 0 ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive"
                    }`}
                  >
                    {l.delta >= 0 ? "+" : ""}{l.delta}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <h2 className="inline-flex items-center gap-2 text-base font-semibold">
                <Gift className="h-4 w-4 text-primary" /> Featured prizes
              </h2>
              <Link to="/catalog" className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground hover:text-foreground">
                See all <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <ul className="divide-y divide-border">
              {(featured ?? []).length === 0 && (
                <li className="px-5 py-8 text-center text-sm text-muted-foreground">No prizes available right now.</li>
              )}
              {featured?.map((p) => {
                const can = balance >= p.point_cost;
                const pct = Math.min(100, (balance / Math.max(1, p.point_cost)) * 100);
                return (
                  <li key={p.id} className="flex items-center gap-3 px-6 py-4">
                    <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted">
                      {p.image_url ? (
                        <img src={p.image_url} alt={p.name} width={48} height={48} loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <Gift className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{p.name}</div>
                      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                        <div className={`h-full rounded-full ${can ? "bg-success" : "bg-primary/60"}`} style={{ width: `${pct}%` }} />
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">{p.point_cost.toLocaleString()} pts</div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        can ? "bg-success/12 text-success" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {can ? "Ready" : "Locked"}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-border px-6 py-4">
              <Link to="/catalog" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                Browse full catalog <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  to,
}: {
  icon: typeof TrendingUp;
  label: string;
  value: string;
  hint: string;
  to?: string;
}) {
  const body = (
    <>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/8 text-primary"><Icon className="h-5 w-5" /></span>
      <div className="min-w-0 flex-1">
        <div className="text-xs font-medium text-muted-foreground">{label}</div>
        <div className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{value}</div>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </div>
      {to && <ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground" />}
    </>
  );
  const classes = "flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft";
  return to ? (
    <Link to={to} className={`${classes} transition hover:border-primary/40 hover:bg-primary/5`}>
      {body}
    </Link>
  ) : (
    <div className={classes}>{body}</div>
  );
}
