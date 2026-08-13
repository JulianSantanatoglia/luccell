-- Fix: asegura que cualquiera (anon o logueado) pueda crear un pedido desde el checkout.
-- Pegar y ejecutar en: Dashboard > SQL Editor > New query > Run

drop policy if exists "anyone can place an order" on orders;
create policy "anyone can place an order"
  on orders for insert
  to anon, authenticated
  with check (true);

drop policy if exists "anyone can add order items" on order_items;
create policy "anyone can add order items"
  on order_items for insert
  to anon, authenticated
  with check (true);
