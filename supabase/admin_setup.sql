-- Agrega rol de administrador y los permisos (RLS) que necesita el panel admin.
-- Pegar y ejecutar completo en: Dashboard > SQL Editor > New query > Run

-- ============ ROL EN CUSTOMERS ============

alter table customers
  add column if not exists role text not null default 'customer'
    check (role in ('customer', 'admin'));

-- Función helper: ¿el usuario logueado es admin?
create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from customers where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer stable set search_path = public;

-- ============ PERMISOS DE ESCRITURA PARA ADMIN ============

create policy "admins manage categories" on categories for all
  using (is_admin()) with check (is_admin());

create policy "admins manage brands" on brands for all
  using (is_admin()) with check (is_admin());

create policy "admins manage products" on products for all
  using (is_admin()) with check (is_admin());

create policy "admins manage variants" on product_variants for all
  using (is_admin()) with check (is_admin());

create policy "admins read all orders" on orders for select
  using (is_admin());

create policy "admins update orders" on orders for update
  using (is_admin()) with check (is_admin());

create policy "admins read all order items" on order_items for select
  using (is_admin());

create policy "admins read all customers" on customers for select
  using (is_admin());
