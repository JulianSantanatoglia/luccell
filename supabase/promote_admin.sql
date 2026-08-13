-- Promueve la cuenta jose@luccell.es a administradora del panel.
update customers
set role = 'admin'
where id = (select id from auth.users where email = 'jose@luccell.es');
