-- Fix: este proyecto exige WHERE en los DELETE (protección estándar de Supabase).

create or replace function public.reset_invoices()
returns void as $$
begin
  if not is_admin() then
    raise exception 'No autorizado';
  end if;
  delete from invoices where true;
  alter sequence invoice_number_seq restart with 1;
end;
$$ language plpgsql security definer set search_path = public;

grant execute on function public.reset_invoices() to authenticated;
