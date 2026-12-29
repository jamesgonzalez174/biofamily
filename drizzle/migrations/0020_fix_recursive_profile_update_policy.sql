ALTER POLICY "Users update own profile" ON public.profiles
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- Regression checks: protected columns stay locked and the policy cannot recurse.
DO $$
DECLARE
  column_name text;
  member_id uuid;
  visible_count bigint;
BEGIN
  FOREACH column_name IN ARRAY ARRAY['points_balance', 'lifetime_points', 'tier', 'tickets', 'pharmacy_id', 'id', 'email'] LOOP
    IF has_column_privilege('authenticated', 'public.profiles', column_name, 'UPDATE') THEN
      RAISE EXCEPTION 'Protected profile field is writable: %', column_name;
    END IF;
  END LOOP;
  FOREACH column_name IN ARRAY ARRAY['full_name', 'requested_pharmacy_id', 'referral_source', 'sales_rep_id'] LOOP
    IF NOT has_column_privilege('authenticated', 'public.profiles', column_name, 'UPDATE') THEN
      RAISE EXCEPTION 'Permitted profile field is not writable: %', column_name;
    END IF;
  END LOOP;
  SELECT p.id INTO member_id FROM public.profiles p
    WHERE NOT public.has_role(p.id, 'admin'::public.app_role) LIMIT 1;
  IF member_id IS NOT NULL THEN
    PERFORM set_config('request.jwt.claim.sub', member_id::text, true);
    SET LOCAL ROLE authenticated;
    SELECT count(*) INTO visible_count FROM public.profiles WHERE id = member_id;
    IF visible_count <> 1 THEN RAISE EXCEPTION 'Member cannot read own profile'; END IF;
    SELECT count(*) INTO visible_count FROM public.profiles WHERE id <> member_id;
    IF visible_count <> 0 THEN RAISE EXCEPTION 'Member can read other profiles'; END IF;
    -- Plans the real member write path without modifying any record.
    UPDATE public.profiles SET full_name = full_name WHERE id = member_id AND false;
    UPDATE public.profiles SET referral_source = referral_source, sales_rep_id = sales_rep_id WHERE id = member_id AND false;
    UPDATE public.profiles SET requested_pharmacy_id = requested_pharmacy_id WHERE id = member_id AND false;
    RESET ROLE;
    PERFORM set_config('request.jwt.claim.sub', '', true);
  END IF;
END $$;