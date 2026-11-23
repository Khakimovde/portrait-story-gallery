CREATE OR REPLACE FUNCTION public.lootzy_spin2(p_actor bigint, p_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  a public.lootzy_accounts; e public.lootzy_events;
  v_price bigint := 167; -- 20 000 so'm
  v_prizes bigint[] := ARRAY[417,625,833,1042,1250,2500]; -- 50k,75k,100k,125k,150k,300k so'm
  v_weights int[] := ARRAY[30,25,20,13,9,3];
  v_daily_limit int := 1;
  v_roll int; v_acc int := 0; v_idx int := 1; v_count int; v_day_start timestamptz;
BEGIN
  IF p_id IS NULL THEN RAISE EXCEPTION 'Amal raqami kerak'; END IF;
  SELECT * INTO e FROM public.lootzy_events WHERE id=p_id;
  IF FOUND THEN
    IF e.telegram_id<>p_actor OR e.kind<>'spin2' THEN RAISE EXCEPTION 'Request conflict'; END IF;
    SELECT * INTO a FROM public.lootzy_accounts WHERE telegram_id=p_actor;
    RETURN jsonb_build_object('account',to_jsonb(a),'prize',e.amount_cents,'sector',array_position(v_prizes,e.amount_cents)-1);
  END IF;
  SELECT * INTO a FROM public.lootzy_accounts WHERE telegram_id=p_actor FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Foydalanuvchi topilmadi'; END IF;
  v_day_start := (date_trunc('day', now() AT TIME ZONE 'Asia/Tashkent')) AT TIME ZONE 'Asia/Tashkent';
  SELECT count(*) INTO v_count FROM public.lootzy_events WHERE telegram_id=p_actor AND kind='spin2' AND created_at >= v_day_start;
  IF v_count >= v_daily_limit THEN RAISE EXCEPTION 'Bugun Super barabanni aylantirdingiz. Ertaga 00:00 dan keyin yana aylantirasiz'; END IF;
  IF a.balance_cents < v_price THEN RAISE EXCEPTION 'Balans yetarli emas. Hisobni 20 000 so‘mga to‘ldiring'; END IF;
  v_roll := floor(random()*100)::int;
  FOR i IN 1..array_length(v_weights,1) LOOP
    v_acc := v_acc + v_weights[i];
    IF v_roll < v_acc THEN v_idx := i; EXIT; END IF;
  END LOOP;
  UPDATE public.lootzy_accounts SET balance_cents = balance_cents - v_price + v_prizes[v_idx], earned_cents = earned_cents + v_prizes[v_idx], updated_at = now()
    WHERE telegram_id=p_actor RETURNING * INTO a;
  INSERT INTO public.lootzy_events(id,telegram_id,actor_id,kind,quantity,amount_cents,verified) VALUES (p_id,p_actor,p_actor,'spin2',0,v_prizes[v_idx],true);
  RETURN jsonb_build_object('account',to_jsonb(a),'prize',v_prizes[v_idx],'sector',v_idx-1);
END $$;
REVOKE ALL ON FUNCTION public.lootzy_spin2(bigint, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lootzy_spin2(bigint, uuid) TO service_role;

-- Admin-only: claims today's ~15 000 so'm top-up recipients who have not been invited yet.
CREATE OR REPLACE FUNCTION public.lootzy_super_wheel_notices(p_actor bigint, p_preview boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_day_start timestamptz; v_ids bigint[]; v_sent int;
BEGIN
  IF NOT EXISTS(SELECT 1 FROM public.lootzy_roles WHERE telegram_id=p_actor AND role='admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('lootzy_super_wheel_notices'));
  v_day_start := (date_trunc('day', now() AT TIME ZONE 'Asia/Tashkent')) AT TIME ZONE 'Asia/Tashkent';
  SELECT coalesce(array_agg(DISTINCT g.telegram_id), '{}') INTO v_ids
  FROM public.lootzy_events g
  WHERE g.kind='grant' AND g.created_at >= v_day_start AND g.amount_cents BETWEEN 125 AND 166
    AND NOT EXISTS(SELECT 1 FROM public.lootzy_roles r WHERE r.telegram_id=g.telegram_id)
    AND NOT EXISTS(SELECT 1 FROM public.lootzy_events n WHERE n.telegram_id=g.telegram_id AND n.kind='super_wheel_notice' AND n.created_at >= v_day_start);
  SELECT count(DISTINCT n.telegram_id) INTO v_sent FROM public.lootzy_events n WHERE n.kind='super_wheel_notice' AND n.created_at >= v_day_start;
  IF NOT p_preview AND array_length(v_ids,1) > 0 THEN
    INSERT INTO public.lootzy_events(id,telegram_id,actor_id,kind,quantity,amount_cents,verified)
    SELECT gen_random_uuid(), x, p_actor, 'super_wheel_notice', 0, 0, true FROM unnest(v_ids) AS x;
  END IF;
  RETURN jsonb_build_object('ids', to_jsonb(v_ids), 'alreadySent', v_sent);
END $$;
REVOKE ALL ON FUNCTION public.lootzy_super_wheel_notices(bigint, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lootzy_super_wheel_notices(bigint, boolean) TO service_role;