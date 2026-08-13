-- Permite activar/desactivar productos desde el panel admin sin borrarlos.
alter table products add column if not exists active boolean not null default true;
