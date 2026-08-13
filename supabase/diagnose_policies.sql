-- Solo lectura: muestra qué políticas RLS existen hoy en 'orders'.
select policyname, cmd, roles, qual, with_check
from pg_policies
where tablename = 'orders';
