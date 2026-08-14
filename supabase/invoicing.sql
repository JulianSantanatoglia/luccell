-- Motor de facturación (datos ficticios por defecto — ver nota de "datos de prueba").
-- Pegar y ejecutar completo en: Dashboard > SQL Editor > New query > Run

-- ============ DATOS FISCALES DEL NEGOCIO (fila única) ============

create table if not exists business_settings (
  id boolean primary key default true check (id = true),
  legal_name text not null,
  trade_name text not null,
  nif text not null,
  fiscal_address text not null,
  fiscal_city text not null,
  fiscal_zip text not null,
  fiscal_country text not null default 'España',
  email text not null,
  phone text not null,
  vat_rate numeric(5,2) not null default 21.00,
  invoice_series text not null default 'PRUEBA',
  is_test_data boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into business_settings (id, legal_name, trade_name, nif, fiscal_address, fiscal_city, fiscal_zip, email, phone)
values (
  true,
  'Luccell Accesorios S.L. (DATOS FICTICIOS)',
  'Luccell',
  'B00000000',
  'C. del Maestro Alonso, 41',
  'Alicante',
  '03010',
  'facturacion@luccell.es',
  '600000000'
)
on conflict (id) do nothing;

-- ============ NIF DEL CLIENTE EN EL PEDIDO (opcional, para factura completa) ============

alter table orders add column if not exists customer_nif text;

-- ============ FACTURAS ============

create sequence if not exists invoice_number_seq start 1;

create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references orders(id),
  invoice_number text unique not null,
  sequence_number bigint not null,
  issued_at timestamptz not null default now(),
  customer_name text,
  customer_nif text,
  base_amount numeric(10,2) not null,
  vat_rate numeric(5,2) not null,
  vat_amount numeric(10,2) not null,
  total_amount numeric(10,2) not null,
  previous_hash text,
  hash text not null,
  is_test boolean not null default true,
  void boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists invoices_order_id_idx on invoices(order_id);

-- ============ RLS ============

alter table business_settings enable row level security;
alter table invoices enable row level security;

create policy "public reads business settings" on business_settings for select using (true);
create policy "admins manage business settings" on business_settings for all using (is_admin()) with check (is_admin());

create policy "admins manage invoices" on invoices for all using (is_admin()) with check (is_admin());
create policy "customers read own invoices" on invoices for select using (
  exists (select 1 from orders o where o.id = invoices.order_id and o.customer_id = auth.uid())
);

-- ============ GENERAR FACTURA (numeración correlativa + encadenado por hash) ============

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
    digest(coalesce(v_prev_hash, '') || v_number || v_order.total::text || v_order.id::text, 'sha256'),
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
$$ language plpgsql security definer set search_path = public;

grant execute on function public.generate_invoice(uuid) to anon, authenticated;

-- ============ RESET (borrar facturas de prueba y reiniciar numeración) ============
-- Pensado para usarse desde el panel admin al pasar a datos reales.

create or replace function public.reset_invoices()
returns void as $$
begin
  if not is_admin() then
    raise exception 'No autorizado';
  end if;
  delete from invoices;
  alter sequence invoice_number_seq restart with 1;
end;
$$ language plpgsql security definer set search_path = public;

grant execute on function public.reset_invoices() to authenticated;
