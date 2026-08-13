-- Prueba de solo diagnóstico: intenta un insert actuando como el rol 'anon'
-- dentro de una transacción que se revierte sola (rollback), no deja datos.

begin;
set local role anon;

insert into orders (
  order_number, status, fulfillment, contact_name, contact_email, contact_phone,
  payment_method, subtotal, shipping_cost, total
) values (
  'DIAG-TEST', 'pendiente', 'envio', 'Diag', 'diag@test.com', '600000000',
  'tarjeta', 10, 0, 10
);

reset role;
rollback;
