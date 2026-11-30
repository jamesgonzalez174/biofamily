import { safeEqual } from "@/lib/safe-compare.server";
import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin as _supabaseAdmin } from "@/integrations/supabase/client.server";
import { sendTransactionalEmailServer } from "@/lib/email/send.server";

const supabaseAdmin = _supabaseAdmin as any;

const BUCKETS = [
  { days: 30, key: "30d" },
  { days: 7, key: "7d" },
  { days: 1, key: "1d" },
];

export const Route = createFileRoute("/api/public/hooks/points-expiry-reminders")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const provided =
          request.headers.get("x-cron-secret") ||
          request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
          "";
        const expected = process.env.CRON_SECRET;
        if (!expected || !provided || !safeEqual(provided, expected)) {
          return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { "Content-Type": "application/json" },
          });
        }

        const { data: settings } = await supabaseAdmin
          .from("settings").select("points_expire_at").eq("id", 1).single();
        const expireAt: string | null = settings?.points_expire_at ?? null;
        if (!expireAt) {
          return json({ ran: false, reason: "no_expiration_configured" });
        }

        const expire = new Date(expireAt);
        const now = new Date();
        const msPerDay = 86_400_000;
        const daysLeft = Math.ceil((expire.getTime() - now.getTime()) / msPerDay);
        const bucket = BUCKETS.find((b) => b.days === daysLeft);
        if (!bucket) {
          return json({ ran: false, reason: "no_bucket_today", daysLeft });
        }

        const expireISO = expire.toISOString().slice(0, 10);
        const expireLabel = expire.toLocaleDateString("en-US", {
          month: "short", day: "numeric", year: "numeric",
        });

        const PAGE = 500;
        const CONCURRENCY = 5;
        let sent = 0, skipped = 0, failed = 0, total = 0;

        for (let from = 0; ; from += PAGE) {
          const { data: users, error } = await supabaseAdmin
            .from("profiles")
            .select("id, email, full_name, points_balance")
            .gt("points_balance", 0)
            .order("id", { ascending: true })
            .range(from, from + PAGE - 1);
          if (error) {
            return json({ ran: false, error: error.message, sent, skipped, failed, total }, 500);
          }
          const page: any[] = users ?? [];
          total += page.length;

          const withEmail = page.filter((u) => u.email);
          skipped += page.length - withEmail.length;

          // One lookup per page: who already got this reminder?
          const idFor = (u: any) => `expiry-${u.id}-${expireISO}-${bucket.key}`;
          const already = new Set<string>();
          if (withEmail.length) {
            const { data: prior, error: priorErr } = await supabaseAdmin
              .from("email_send_log")
              .select("message_id")
              .in("message_id", withEmail.map(idFor));
            if (priorErr) {
              return json({ ran: false, error: priorErr.message, sent, skipped, failed, total }, 500);
            }
            for (const r of prior ?? []) already.add(String(r.message_id));
          }

          const queue = withEmail.filter((u) => {
            if (already.has(idFor(u))) { skipped++; return false; }
            return true;
          });

          let next = 0;
          const worker = async () => {
            while (next < queue.length) {
              const u = queue[next++];
              const messageId = idFor(u);
              try {
                const res = await sendTransactionalEmailServer({
                  templateName: "points-expiring",
                  recipientEmail: u.email,
                  messageId,
                  idempotencyKey: messageId,
                  templateData: {
                    name: u.full_name ?? undefined,
                    points: u.points_balance,
                    daysLeft: bucket.days,
                    expireDate: expireLabel,
                  },
                });
                if (res.ok) sent++;
                else if (res.reason === "suppressed") skipped++;
                else failed++;
              } catch {
                failed++;
              }
            }
          };
          await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker));

          if (page.length < PAGE) break;
        }

        return json({ ran: true, bucket: bucket.key, daysLeft, sent, skipped, failed, total });
      },
    },
  },
});

function json(body: any, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
