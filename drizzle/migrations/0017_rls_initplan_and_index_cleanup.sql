-- Performance: evaluate the signed-in user and the admin check once per query
-- instead of once per row. Access rules are unchanged.
ALTER POLICY "Admins can view audit log" ON public.admin_audit_log
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Users can view invoices for their pharmacies" ON public.invoices
  USING (((select public.has_role((select auth.uid()), 'admin'::public.app_role)) OR ((pharmacy_id IS NOT NULL) AND ((EXISTS ( SELECT 1 FROM public.user_pharmacy_access upa WHERE ((upa.user_id = (select auth.uid())) AND (upa.pharmacy_id = invoices.pharmacy_id)))) OR (EXISTS ( SELECT 1 FROM public.profiles p WHERE ((p.id = (select auth.uid())) AND (p.pharmacy_id = invoices.pharmacy_id))))))));

ALTER POLICY "Admins manage pharmacies" ON public.pharmacies
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Members view their own pharmacies" ON public.pharmacies
  USING (((select public.has_role((select auth.uid()), 'admin'::public.app_role)) OR (EXISTS ( SELECT 1 FROM public.profiles p WHERE ((p.id = (select auth.uid())) AND (p.pharmacy_id = pharmacies.id)))) OR (EXISTS ( SELECT 1 FROM public.user_pharmacy_access a WHERE ((a.user_id = (select auth.uid())) AND (a.pharmacy_id = pharmacies.id))))));

ALTER POLICY "Scoped pharmacy directory reads" ON public.pharmacy_directory
  USING (((select public.has_role((select auth.uid()), 'admin'::public.app_role)) OR (EXISTS ( SELECT 1 FROM public.profiles p WHERE ((p.id = (select auth.uid())) AND ((p.pharmacy_id IS NULL) OR (p.pharmacy_id = pharmacy_directory.id) OR (p.requested_pharmacy_id = pharmacy_directory.id))))) OR (EXISTS ( SELECT 1 FROM public.user_pharmacy_access a WHERE ((a.user_id = (select auth.uid())) AND (a.pharmacy_id = pharmacy_directory.id))))));

ALTER POLICY "Admins view all ledger" ON public.points_ledger
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Users view own ledger" ON public.points_ledger
  USING (((select auth.uid()) = user_id));

ALTER POLICY "Admins manage prizes" ON public.prizes
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Anyone authed can view active prizes" ON public.prizes
  USING ((is_active OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))));

ALTER POLICY "Admins read all profiles" ON public.profiles
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins update profiles" ON public.profiles
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Users read own profile" ON public.profiles
  USING (((select auth.uid()) = id));

ALTER POLICY "Users update own profile" ON public.profiles
  USING (((select auth.uid()) = id))
  WITH CHECK ((((select auth.uid()) = id) AND (points_balance = ( SELECT p.points_balance FROM public.profiles p WHERE (p.id = (select auth.uid())))) AND (lifetime_points = ( SELECT p.lifetime_points FROM public.profiles p WHERE (p.id = (select auth.uid())))) AND (tier = ( SELECT p.tier FROM public.profiles p WHERE (p.id = (select auth.uid())))) AND ((NOT (pharmacy_id IS DISTINCT FROM ( SELECT p.pharmacy_id FROM public.profiles p WHERE (p.id = (select auth.uid()))))) OR (( SELECT p.pharmacy_id FROM public.profiles p WHERE (p.id = (select auth.uid()))) IS NULL))));

ALTER POLICY "Admins update redemptions" ON public.redemptions
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins view all redemptions" ON public.redemptions
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Users view own redemptions" ON public.redemptions
  USING (((select auth.uid()) = user_id));

ALTER POLICY "Admins manage sales reps" ON public.sales_reps
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins read settings" ON public.settings
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins update settings" ON public.settings
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins manage skus" ON public.sku_points
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins view skus" ON public.sku_points
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "admins read all views" ON public.status_views
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "users insert own view" ON public.status_views
  WITH CHECK (((select auth.uid()) = user_id));

ALTER POLICY "users read own view" ON public.status_views
  USING (((select auth.uid()) = user_id));

ALTER POLICY "Admins manage statuses" ON public.statuses
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Authed view active statuses" ON public.statuses
  USING (((expires_at > now()) OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))));

ALTER POLICY "Admins read ticket ledger" ON public.ticket_ledger
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins can manage access" ON public.user_pharmacy_access
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins can view all access" ON public.user_pharmacy_access
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Users can view their own access" ON public.user_pharmacy_access
  USING (((select auth.uid()) = user_id));

ALTER POLICY "Admins manage roles" ON public.user_roles
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins view all roles" ON public.user_roles
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Users view own roles" ON public.user_roles
  USING (((select auth.uid()) = user_id));

ALTER POLICY "Admins manage zoho_connections" ON public.zoho_connections
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins read zoho_connections" ON public.zoho_connections
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins read zoho_customers" ON public.zoho_customers
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins write zoho_customers" ON public.zoho_customers
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins view zoho events" ON public.zoho_events
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins read sync runs" ON public.zoho_sync_runs
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

-- Indexes for foreign keys that had none.
CREATE INDEX IF NOT EXISTS profiles_requested_pharmacy_id_idx ON public.profiles (requested_pharmacy_id);
CREATE INDEX IF NOT EXISTS profiles_sales_rep_id_idx ON public.profiles (sales_rep_id);
CREATE INDEX IF NOT EXISTS ticket_ledger_pharmacy_id_idx ON public.ticket_ledger (pharmacy_id);

-- Exact duplicates of indexes that remain (profiles_email_lower_unique, idx_statuses_active).
DROP INDEX IF EXISTS public.profiles_email_idx;
DROP INDEX IF EXISTS public.profiles_email_lower_idx;
DROP INDEX IF EXISTS public.statuses_expires_idx;