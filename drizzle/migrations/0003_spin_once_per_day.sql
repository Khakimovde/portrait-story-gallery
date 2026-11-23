CREATE OR REPLACE FUNCTION public.lootzy_spin(p_actor bigint, p_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  a public.lootzy_accounts; e public.lootzy_events;
  v_price bigint := 125;
  v_prizes bigint[] := ARRAY[250,375,500,625,750,1667];
  v_weights int[] := ARRAY[30,25,20,13,9,3];
  v_daily_limit int := 1; -- 1 spin per Tashkent day, resets 00:00 Asia/Tashkent
  v_roll int; v_acc int := 0; v_idx int := 1; v_count int; v_day_start timestamptz;
BEGIN
  IF p_id IS NULL THEN RAISE EXCEPTION 'Amal raqami kerak'; END IF;
  SELECT * INTO e FROM public.lootzy_events WHERE id=p_id;
  IF FOUND THEN
    IF e.telegram_id<>p_actor OR e.kind<>'spin' THEN RAISE EXCEPTION 'Request conflict'; END IF;
    SELECT * INTO a FROM public.lootzy_accounts WHERE telegram_id=p_actor;
    RETURN jsonb_build_object('account',to_jsonb(a),'prize',e.amount_cents,'sector',array_position(v_prizes,e.amount_cents)-1);
  END IF;
  SELECT * INTO a FROM public.lootzy_accounts WHERE telegram_id=p_actor FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Foydalanuvchi topilmadi'; END IF;
  v_day_start := (date_trunc('day', now() AT TIME ZONE 'Asia/Tashkent')) AT TIME ZONE 'Asia/Tashkent';
  SELECT count(*) INTO v_count FROM public.lootzy_events WHERE telegram_id=p_actor AND kind='spin' AND created_at >= v_day_start;
  IF v_count >= v_daily_limit THEN RAISE EXCEPTION 'Bugun barabanni aylantirdingiz. Ertaga 00:00 dan keyin yana aylantirasiz'; END IF;
  IF a.balance_cents < v_price THEN RAISE EXCEPTION 'Balans yetarli emas. Hisobni to‘ldiring'; END IF;
  v_roll := floor(random()*100)::int;
  FOR i IN 1..array_length(v_weights,1) LOOP
    v_acc := v_acc + v_weights[i];
    IF v_roll < v_acc THEN v_idx := i; EXIT; END IF;
  END LOOP;
  UPDATE public.lootzy_accounts SET balance_cents = balance_cents - v_price + v_prizes[v_idx], earned_cents = earned_cents + v_prizes[v_idx], updated_at = now()
    WHERE telegram_id=p_actor RETURNING * INTO a;
  INSERT INTO public.lootzy_events(id,telegram_id,actor_id,kind,quantity,amount_cents,verified) VALUES (p_id,p_actor,p_actor,'spin',0,v_prizes[v_idx],true);
  RETURN jsonb_build_object('account',to_jsonb(a),'prize',v_prizes[v_idx],'sector',v_idx-1);
END $$;
REVOKE ALL ON FUNCTION public.lootzy_spin(bigint, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lootzy_spin(bigint, uuid) TO service_role;