-- Cupones de descuento, columnas nuevas en orders, y una función segura
-- para descontar stock desde el checkout público y desde el TPV.
-- Pegar y ejecutar completo en: Dashboard > SQL Editor > New query > Run

-- ============ CUPONES ============

create table if not exists coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(10,2) not null,
  min_subtotal numeric(10,2) not null default 0,
  expires_at timestamptz,
  active boolean not null default true,
  usage_limit int,
  times_used int not null default 0,
  created_at timestamptz not null default now()
);

alter table coupons enable row level security;

create policy "public reads active coupons" on coupons for select using (active = true);
create policy "admins manage coupons" on coupons for all using (is_admin()) with check (is_admin());

-- Incrementa el uso de un cupón sin dar permiso de escritura general sobre la tabla.
create or replace function public.increment_coupon_usage(p_code text)
returns void as $$
  update coupons set times_used = times_used + 1 where code = p_code;
$$ language sql security definer set search_path = public;

grant execute on function public.increment_coupon_usage(text) to anon, authenticated;

-- ============ COLUMNAS NUEVAS EN ORDERS ============

alter table orders add column if not exists coupon_code text;
alter table orders add column if not exists discount_amount numeric(10,2) not null default 0;
alter table orders add column if not exists channel text not null default 'online'
  check (channel in ('online', 'tpv'));

-- ============ DESCUENTO DE STOCK ============

-- Descuenta stock de una variante de forma segura (con piso en 0), llamable
-- desde el checkout público y desde el TPV sin exponer UPDATE libre sobre variants.
create or replace function public.decrement_variant_stock(p_variant_id uuid, p_quantity int)
returns void as $$
begin
  update product_variants
  set stock = stock - p_quantity
  where id = p_variant_id and stock >= p_quantity;

  if not found then
    raise exception 'Stock insuficiente para la variante %', p_variant_id;
  end if;
end;
$$ language plpgsql security definer set search_path = public;

grant execute on function public.decrement_variant_stock(uuid, int) to anon, authenticated;
