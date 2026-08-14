-- Fix: pgcrypto vive en el schema "extensions" en Supabase, no en "public",
-- así que digest() necesita el prefijo de schema.

create or replace function public.generate_invoice(p_order_id uuid)
returns invoices as $$
declare
  v_order orders%rowtype;
  v_settings business_settings%rowtype;
  v_existing invoices%rowtype;
  v_seq bigint;
  v_number text;
  v_base numeric(10,2);
  v_vat numeric(10,2);
  v_prev_hash text;
  v_hash text;
  v_result invoices%rowtype;
begin
  select * into v_existing from invoices where order_id = p_order_id limit 1;
  if found then
    return v_existing;
  end if;

  select * into v_order from orders where id = p_order_id;
  if not found then
    raise exception 'Pedido % no encontrado', p_order_id;
  end if;

  select * into v_settings from business_settings limit 1;

  v_seq := nextval('invoice_number_seq');
  v_number := v_settings.invoice_series || '-' || lpad(v_seq::text, 6, '0');

  v_base := round(v_order.total / (1 + v_settings.vat_rate / 100), 2);
  v_vat := round(v_order.total - v_base, 2);

  select hash into v_prev_hash from invoices order by sequence_number desc limit 1;

  v_hash := encode(
    extensions.digest(coalesce(v_prev_hash, '') || v_number || v_order.total::text || v_order.id::text, 'sha256'),
    'hex'
  );

  insert into invoices (
    order_id, invoice_number, sequence_number, customer_name, customer_nif,
    base_amount, vat_rate, vat_amount, total_amount, previous_hash, hash, is_test
  ) values (
    p_order_id, v_number, v_seq, v_order.contact_name, v_order.customer_nif,
    v_base, v_settings.vat_rate, v_vat, v_order.total, v_prev_hash, v_hash, v_settings.is_test_data
  )
  on conflict (order_id) do nothing
  returning * into v_result;

  if v_result.id is null then
    select * into v_result from invoices where order_id = p_order_id;
  end if;

  return v_result;
end;
$$ language plpgsql security definer set search_path = public, extensions;

grant execute on function public.generate_invoice(uuid) to anon, authenticated;
