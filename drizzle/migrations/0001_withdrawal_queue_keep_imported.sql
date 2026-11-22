CREATE OR REPLACE FUNCTION public.lootzy_withdrawal_enqueue()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
 -- Imported historical requests keep their original ticket number and deadline; new requests get fresh ones.
 NEW.queue_number:=COALESCE(NEW.queue_number, nextval('public.lootzy_withdrawal_queue_seq'));
 NEW.queue_started_at:=COALESCE(NEW.queue_started_at, now());
 NEW.due_at:=COALESCE(NEW.due_at, now()+interval '7 days');
 RETURN NEW;
END $function$;
REVOKE ALL ON FUNCTION public.lootzy_withdrawal_enqueue() FROM PUBLIC, anon, authenticated;