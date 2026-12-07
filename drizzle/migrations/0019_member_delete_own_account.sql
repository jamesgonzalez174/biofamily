-- Members may permanently delete only the account attached to their session.
-- Existing foreign keys cascade personal profiles, balances, ledger entries,
-- redemptions, roles and pharmacy access. Shared pharmacies/invoices stay intact.
CREATE OR REPLACE FUNCTION public.delete_own_account(_confirmation text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  caller_id uuid := auth.uid();
BEGIN
  IF caller_id IS NULL THEN
    RAISE EXCEPTION 'Sign in before deleting your account' USING ERRCODE = '42501';
  END IF;
  IF _confirmation IS DISTINCT FROM 'DELETE' THEN
    RAISE EXCEPTION 'Type DELETE to confirm account deletion' USING ERRCODE = '22023';
  END IF;
  IF public.has_role(caller_id, 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Administrator accounts cannot be deleted here' USING ERRCODE = '42501';
  END IF;
  DELETE FROM auth.users WHERE id = caller_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Account not found' USING ERRCODE = 'P0002';
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.delete_own_account(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_own_account(text) TO authenticated;