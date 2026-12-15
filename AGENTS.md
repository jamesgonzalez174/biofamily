# Architecture
- Monthly ticket filters use credited member ledger rows and invoice calendar dates; all-month views retain current balances and manual adjustments. Why: sync timing must not move tickets between invoice months or alter balances.
- Manual ticket adjustments use an authenticated database RPC that atomically updates member and pharmacy balances and records the admin audit entry; row locking and request IDs prevent lost updates and duplicate retries.
- Invoice ticket ledger rows describe invoice credits only; manual changes belong in the admin audit trail to preserve invoice attribution.- The app shell (sidebar, PointsNotifier, ReferralPrompt) is rendered once by the `_authenticated` layout via `AppShellLayout`; page-level `<AppShell>` is a pass-through inside it. Why: avoids remounting the realtime channel and sidebar on every navigation.
- PDF modules (jsPDF) are loaded with dynamic `import()` inside click handlers, never statically from routes. Why: keeps jsPDF out of page bundles.
- Ticket PDF pagination shares one slot counter across holders and starts a sheet only when full. Why: prints all matching tickets together without partially empty sheets per member.
- Server reads that may exceed 1000 rows must page with `.range()` ordered by id. Why: single requests are capped at 1000 rows and truncate silently.

- The Zoho sync writes only records that differ from what is stored (`src/lib/zoho-sync-diff.ts`); unchanged pending invoices skip the Zoho detail call but still retry ticket distribution. Why: rewriting every contact and pending invoice each run was the top database load.
- RLS policies wrap `auth.uid()` and `has_role()` in `(select ...)`. Why: evaluated once per query instead of once per row.
- Member account deletion uses a confirmation-gated database RPC deriving the target solely from auth.uid(); existing foreign keys cascade personal records while shared invoices remain. Why: atomic deletion cannot target another member or leave a login behind.
