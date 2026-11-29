CREATE TABLE public.lootzy_card_payouts (
  telegram_id bigint PRIMARY KEY,
  amount_som integer NOT NULL CHECK (amount_som BETWEEN 99000 AND 249000),
  card text,
  requested_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.lootzy_card_payouts TO service_role;
ALTER TABLE public.lootzy_card_payouts ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.lootzy_card_payout(p_actor bigint, p_action text, p_card text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v public.lootzy_card_payouts; v_fresh boolean := false; v_card text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM lootzy_accounts WHERE telegram_id = p_actor) THEN RAISE EXCEPTION 'Avval botga /start bosing'; END IF;
  IF p_action = 'calc' OR p_action = 'claim' THEN
    -- One bonus per account: a retry or a second tap never rerolls the amount.
    INSERT INTO lootzy_card_payouts (telegram_id, amount_som)
    VALUES (p_actor, 99000 + 1000 * floor(random() * 151)::int)
    ON CONFLICT (telegram_id) DO NOTHING;
  END IF;
  SELECT * INTO v FROM lootzy_card_payouts WHERE telegram_id = p_actor FOR UPDATE;
  IF p_action = 'claim' THEN
    v_card := regexp_replace(coalesce(p_card, ''), '\D', '', 'g');
    IF length(v_card) <> 16 THEN RAISE EXCEPTION 'Karta raqami 16 ta raqamdan iborat bo‘lsin'; END IF;
    IF v.card IS NULL THEN
      UPDATE lootzy_card_payouts SET card = v_card, requested_at = now() WHERE telegram_id = p_actor RETURNING * INTO v;
      v_fresh := true;
    END IF;
  END IF;
  IF v.telegram_id IS NULL THEN RETURN jsonb_build_object('amount', NULL, 'card', NULL, 'fresh', false); END IF;
  RETURN jsonb_build_object('amount', v.amount_som, 'card', v.card, 'requestedAt', v.requested_at, 'fresh', v_fresh);
END $$;
REVOKE ALL ON FUNCTION public.lootzy_card_payout(bigint, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lootzy_card_payout(bigint, text, text) TO service_role;