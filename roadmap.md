# Profile-save access error
- [x] Remove the recursive profile update check while preserving field permissions and own-account access.
- [x] Verify the signed-in dashboard and profile-save request without changing account records; migration regression checks passed.

# Monthly ticket filter
- [x] Filter Users ticket counts and matching CSV/PDF exports by invoice month without changing balances.
- [x] Verify month boundaries, totals, and the signed-in Users/export flow (November: 3,926 tickets; CSV/PDF and All months reset checked).

# Referral pop-up
- [x] Once a member answers, never show the pop-up again (confirmed save + local marker + durable read).
- [ ] Verify with a real member sign-in (needs owner approval to sign in as a member).

# Ticket adjustments
- [x] Add secure, recorded manual ticket adjustments.
- [x] Add controls to admin Users and verify saving and reading back.

# Google sign-in
- [x] Reproduce Google's redirect mismatch and identify the exact callback.
- [ ] Owner must add https://myprizepoint.com/~oauth/callback to the Google client's Authorized redirect URIs; verify sign-in afterward.

# Security maintenance
- [x] Update the PDF dependency's sanitizer to the patched version and verify the scan.
# Performance fixes (Nov 30)
- [x] 1 Persistent app shell
- [x] 2 PointsNotifier deps + invalidation
- [x] 3 auth-context only on user id change
- [x] 4 Lazy-load jsPDF
- [x] 5 zoho-sync paging + contact call count
- [x] 6 expiry reminders paging/batching
- [x] 7 Dashboard column selects

# Member account deletion
- [x] Add and apply secure own-account deletion SQL.
- [x] Add confirmation and sign-out; database deletion and safety tests passed.
- [ ] Verify deletion through the member dashboard (needs approval to sign in as a disposable test member).
