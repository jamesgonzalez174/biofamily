CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _phone text := NULLIF(trim(NEW.raw_user_meta_data->>'phone'), '');
  _source text := NULLIF(NEW.raw_user_meta_data->>'referral_source', '');
  _rep uuid;
  _provider text := COALESCE(NEW.raw_app_meta_data->>'provider', 'email');
  _full_name text := NULLIF(regexp_replace(btrim(COALESCE(NEW.raw_user_meta_data->>'full_name', '')), '\s+', ' ', 'g'), '');
  _name_key text;
  _email_key text := lower(btrim(COALESCE(NEW.email, '')));
BEGIN
  IF _email_key = '' THEN
    RAISE EXCEPTION 'Email address is required' USING ERRCODE = 'check_violation';
  END IF;

  IF _phone IS NULL AND _provider IS DISTINCT FROM 'google' THEN
    RAISE EXCEPTION 'Phone number is required' USING ERRCODE = 'check_violation';
  END IF;

  IF _provider = 'email' AND (
    _full_name IS NULL OR
    array_length(regexp_split_to_array(_full_name, '\s+'), 1) < 2
  ) THEN
    RAISE EXCEPTION 'First and last name are required' USING ERRCODE = 'check_violation';
  END IF;

  _full_name := COALESCE(_full_name, split_part(NEW.email, '@', 1));
  _name_key := lower(_full_name);

  PERFORM pg_advisory_xact_lock(hashtextextended('profiles-email:' || _email_key, 0));
  IF EXISTS (
    SELECT 1 FROM public.profiles
    WHERE lower(btrim(email)) = _email_key
  ) THEN
    RAISE EXCEPTION 'An account with this email already exists' USING ERRCODE = 'unique_violation';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('profiles-full-name:' || _name_key, 0));
  IF EXISTS (
    SELECT 1 FROM public.profiles
    WHERE lower(regexp_replace(btrim(COALESCE(full_name, '')), '\s+', ' ', 'g')) = _name_key
  ) THEN
    RAISE EXCEPTION 'An account with this name already exists' USING ERRCODE = 'unique_violation';
  END IF;

  IF _source IS NOT NULL AND _source NOT IN ('email','sales_rep','social_media','friend','pharmacy','other') THEN
    _source := NULL;
  END IF;
  IF _source = 'sales_rep' THEN
    SELECT id INTO _rep FROM public.sales_reps
     WHERE is_active AND id::text = NEW.raw_user_meta_data->>'sales_rep_id';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, phone, referral_source, sales_rep_id)
  VALUES (
    NEW.id,
    NEW.email,
    _full_name,
    _phone,
    _source,
    _rep
  );
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END; $function$;