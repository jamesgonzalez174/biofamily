# Architecture
- Manual ticket adjustments use an authenticated database RPC that atomically updates member and pharmacy balances and records the admin audit entry; row locking and request IDs prevent lost updates and duplicate retries.
- Invoice ticket ledger rows describe invoice credits only; manual changes belong in the admin audit trail to preserve invoice attribution.- The app shell (sidebar, PointsNotifier, ReferralPrompt) is rendered once by the `_authenticated` layout via `AppShellLayout`; page-level `<AppShell>` is a pass-through inside it. Why: avoids remounting the realtime channel and sidebar on every navigation.
- PDF modules (jsPDF) are loaded with dynamic `import()` inside click handlers, never statically from routes. Why: keeps jsPDF out of page bundles.
- Server reads that may exceed 1000 rows must page with `.range()` ordered by id. Why: single requests are capped at 1000 rows and truncate silently.
