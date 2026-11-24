ALTER TABLE public.lootzy_accounts ADD COLUMN IF NOT EXISTS mega_spins integer NOT NULL DEFAULT 0 CHECK (mega_spins >= 0);
ALTER TABLE public.lootzy_accounts ADD COLUMN IF NOT EXISTS royal_spins integer NOT NULL DEFAULT 0 CHECK (royal_spins >= 0);

-- Shared wheel logic: consumes one admin-granted spin token, credits a weighted prize, idempotent by event id.
CREATE OR REPLACE FUNCTION public.lootzy_spin_token(p_actor bigint, p_id uuid, p_kind text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  a public.lootzy_accounts; e public.lootzy_events;
  v_prizes bigint[]; v_weights int[] := ARRAY[30,25,20,13,9,3];
  v_roll int; v_acc int := 0; v_idx int := 1; v_left int;
BEGIN
  IF p_id IS NULL THEN RAISE EXCEPTION 'Amal raqami kerak'; END IF;
  IF p_kind = 'spin' THEN v_prizes := ARRAY[250,375,500,625,750,1667];      -- Mega: 30k..90k, 200k so'm
  ELSIF p_kind = 'spin2' THEN v_prizes := ARRAY[417,625,833,1042,1250,2500]; -- Royal: 50k..150k, 300k so'm
  ELSE RAISE EXCEPTION 'Baraban topilmadi'; END IF;
  SELECT * INTO e FROM public.lootzy_events WHERE id=p_id;
  IF FOUND THEN
    IF e.telegram_id<>p_actor OR e.kind<>p_kind THEN RAISE EXCEPTION 'Request conflict'; END IF;
    SELECT * INTO a FROM public.lootzy_accounts WHERE telegram_id=p_actor;
    RETURN jsonb_build_object('account',to_jsonb(a),'prize',e.amount_cents,'sector',array_position(v_prizes,e.amount_cents)-1);
  END IF;
  SELECT * INTO a FROM public.lootzy_accounts WHERE telegram_id=p_actor FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Foydalanuvchi topilmadi'; END IF;
  v_left := CASE WHEN p_kind='spin' THEN a.mega_spins ELSE a.royal_spins END;
  IF v_left < 1 THEN
    RAISE EXCEPTION '%', CASE WHEN p_kind='spin' THEN 'Mega aylantirish yo‘q. To‘lov qiling — admin aylantirish qo‘shadi' ELSE 'Royal aylantirish yo‘q. To‘lov qiling — admin aylantirish qo‘shadi' END;
  END IF;
  v_roll := floor(random()*100)::int;
  FOR i IN 1..array_length(v_weights,1) LOOP
    v_acc := v_acc + v_weights[i];
    IF v_roll < v_acc THEN v_idx := i; EXIT; END IF;
  END LOOP;
  UPDATE public.lootzy_accounts SET
    mega_spins = mega_spins - CASE WHEN p_kind='spin' THEN 1 ELSE 0 END,
    royal_spins = royal_spins - CASE WHEN p_kind='spin2' THEN 1 ELSE 0 END,
    balance_cents = balance_cents + v_prizes[v_idx], earned_cents = earned_cents + v_prizes[v_idx], updated_at = now()
    WHERE telegram_id=p_actor RETURNING * INTO a;
  INSERT INTO public.lootzy_events(id,telegram_id,actor_id,kind,quantity,amount_cents,verified) VALUES (p_id,p_actor,p_actor,p_kind,0,v_prizes[v_idx],true);
  RETURN jsonb_build_object('account',to_jsonb(a),'prize',v_prizes[v_idx],'sector',v_idx-1);
END $$;
REVOKE ALL ON FUNCTION public.lootzy_spin_token(bigint, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lootzy_spin_token(bigint, uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.lootzy_spin(p_actor bigint, p_id uuid)
RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $$ SELECT public.lootzy_spin_token(p_actor, p_id, 'spin') $$;
CREATE OR REPLACE FUNCTION public.lootzy_spin2(p_actor bigint, p_id uuid)
RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $$ SELECT public.lootzy_spin_token(p_actor, p_id, 'spin2') $$;
REVOKE ALL ON FUNCTION public.lootzy_spin(bigint, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lootzy_spin(bigint, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.lootzy_spin2(bigint, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lootzy_spin2(bigint, uuid) TO service_role;

-- Admin-only: adds Mega or Royal spins to a user; a retried request never adds twice.
CREATE OR REPLACE FUNCTION public.lootzy_grant_spins(p_actor bigint, p_id uuid, p_target bigint, p_wheel text, p_quantity int)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE a public.lootzy_accounts; e public.lootzy_events; v_kind text;
BEGIN
  IF NOT EXISTS(SELECT 1 FROM public.lootzy_roles WHERE telegram_id=p_actor AND role='admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF p_id IS NULL THEN RAISE EXCEPTION 'Amal raqami kerak'; END IF;
  IF p_wheel NOT IN ('mega','royal') THEN RAISE EXCEPTION 'Barabanni tanlang'; END IF;
  IF p_quantity IS NULL OR p_quantity < 1 OR p_quantity > 1000 THEN RAISE EXCEPTION 'Aylantirish sonini kiriting'; END IF;
  v_kind := 'spins_' || p_wheel;
  SELECT * INTO e FROM public.lootzy_events WHERE id=p_id;
  IF FOUND THEN
    IF e.telegram_id<>p_target OR e.kind<>v_kind THEN RAISE EXCEPTION 'Request conflict'; END IF;
    SELECT * INTO a FROM public.lootzy_accounts WHERE telegram_id=p_target;
    RETURN jsonb_build_object('account',to_jsonb(a),'added',false);
  END IF;
  UPDATE public.lootzy_accounts SET
    mega_spins = mega_spins + CASE WHEN p_wheel='mega' THEN p_quantity ELSE 0 END,
    royal_spins = royal_spins + CASE WHEN p_wheel='royal' THEN p_quantity ELSE 0 END, updated_at = now()
    WHERE telegram_id=p_target RETURNING * INTO a;
  IF NOT FOUND THEN RAISE EXCEPTION 'Foydalanuvchi topilmadi'; END IF;
  INSERT INTO public.lootzy_events(id,telegram_id,actor_id,kind,quantity,amount_cents,verified) VALUES (p_id,p_target,p_actor,v_kind,p_quantity,0,true);
  RETURN jsonb_build_object('account',to_jsonb(a),'added',true);
END $$;
REVOKE ALL ON FUNCTION public.lootzy_grant_spins(bigint, uuid, bigint, text, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lootzy_grant_spins(bigint, uuid, bigint, text, int) TO service_role;