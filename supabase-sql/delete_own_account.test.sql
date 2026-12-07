-- Run with a privileged SQL connection. All fixtures and deletions roll back.
BEGIN;
DO $$
DECLARE
  member_id uuid := gen_random_uuid();
  other_id uuid := gen_random_uuid();
  admin_id uuid := gen_random_uuid();
  rejected boolean;
BEGIN
  INSERT INTO auth.users (id, email, raw_app_meta_data)
  VALUES (member_id, member_id || '@account-deletion.test', '{"provider":"google"}'::jsonb),
         (other_id, other_id || '@account-deletion.test', '{"provider":"google"}'::jsonb),
         (admin_id, admin_id || '@account-deletion.test', '{"provider":"google"}'::jsonb);
  INSERT INTO public.user_roles (user_id, role) VALUES (admin_id, 'admin') ON CONFLICT DO NOTHING;

  PERFORM set_config('request.jwt.claim.sub', '', true);
  rejected := false;
  BEGIN
    PERFORM public.delete_own_account('DELETE');
  EXCEPTION WHEN insufficient_privilege THEN rejected := true;
  END;
  IF NOT rejected THEN RAISE EXCEPTION 'Signed-out deletion must fail'; END IF;

  PERFORM set_config('request.jwt.claim.sub', member_id::text, true);
  rejected := false;
  BEGIN
    PERFORM public.delete_own_account('delete');
  EXCEPTION WHEN invalid_parameter_value THEN rejected := true;
  END;
  IF NOT rejected OR NOT EXISTS (SELECT 1 FROM auth.users WHERE id = member_id) THEN
    RAISE EXCEPTION 'Deletion must require exact DELETE confirmation';
  END IF;

  PERFORM set_config('request.jwt.claim.sub', admin_id::text, true);
  rejected := false;
  BEGIN
    PERFORM public.delete_own_account('DELETE');
  EXCEPTION WHEN insufficient_privilege THEN rejected := true;
  END;
  IF NOT rejected THEN RAISE EXCEPTION 'Administrator deletion must fail'; END IF;

  PERFORM set_config('request.jwt.claim.sub', member_id::text, true);
  PERFORM public.delete_own_account('DELETE');
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = member_id) OR EXISTS (SELECT 1 FROM public.profiles WHERE id = member_id) THEN
    RAISE EXCEPTION 'Own account and profile must be deleted';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = other_id) OR NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = other_id) THEN
    RAISE EXCEPTION 'Other members must not be deleted';
  END IF;
  IF has_function_privilege('anon', 'public.delete_own_account(text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Anonymous callers must not have access';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.delete_own_account(text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Members must have access';
  END IF;
END;
$$;
ROLLBACK;