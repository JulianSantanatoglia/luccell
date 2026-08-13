-- Luccell — esquema inicial de Supabase
-- Pegar y ejecutar completo en: Dashboard > SQL Editor > New query > Run

-- ============ TABLAS DE CATÁLOGO ============

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  color text not null
);

create table if not exists brands (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null default '',
  category_id uuid not null references categories(id),
  brand_id uuid not null references brands(id),
  compatible_models text[] not null default '{}',
  price numeric(10,2) not null,
  compare_at_price numeric(10,2),
  featured boolean not null default false,
  best_seller boolean not null default false,
  on_sale boolean not null default false,
  tags text[] not null default '{}',
  illustration text not null,
  created_at timestamptz not null default now()
);

create table if not exists product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  color text not null,
  color_hex text not null,
  compatible_model text,
  sku text unique not null,
  stock int not null default 0
);

-- ============ CLIENTES (perfil ligado a auth.users) ============

create table if not exists customers (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.customers (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============ PEDIDOS ============

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_id uuid references customers(id),
  status text not null default 'pendiente'
    check (status in ('pendiente','pagado','preparando','listo_para_recoger','enviado','entregado','cancelado')),
  fulfillment text not null check (fulfillment in ('recogida','envio')),
  shipping_method text,
  contact_name text not null,
  contact_email text not null,
  contact_phone text not null,
  shipping_address text,
  shipping_city text,
  shipping_zip text,
  payment_method text not null,
  subtotal numeric(10,2) not null,
  shipping_cost numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id),
  variant_id uuid references product_variants(id),
  title text not null,
  variant_color text,
  unit_price numeric(10,2) not null,
  quantity int not null
);

-- ============ ROW LEVEL SECURITY ============

alter table categories enable row level security;
alter table brands enable row level security;
alter table products enable row level security;
alter table product_variants enable row level security;
alter table customers enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

create policy "catalog is publicly readable - categories" on categories for select using (true);
create policy "catalog is publicly readable - brands" on brands for select using (true);
create policy "catalog is publicly readable - products" on products for select using (true);
create policy "catalog is publicly readable - variants" on product_variants for select using (true);

create policy "customers read own profile" on customers for select using (auth.uid() = id);
create policy "customers update own profile" on customers for update using (auth.uid() = id);

create policy "anyone can place an order" on orders for insert to anon, authenticated with check (true);
create policy "customers read own orders" on orders for select using (auth.uid() = customer_id);

create policy "anyone can add order items" on order_items for insert to anon, authenticated with check (true);
create policy "customers read own order items" on order_items for select using (
  exists (select 1 from orders o where o.id = order_items.order_id and o.customer_id = auth.uid())
);

-- ============ DATOS DE EJEMPLO (semilla) ============

insert into categories (slug, name, color) values
  ('carcasas', 'Carcasas', '#7c3aed'),
  ('protectores-pantalla', 'Protectores de pantalla', '#2563eb'),
  ('plotters', 'Plotters', '#db2777'),
  ('cargadores', 'Cargadores', '#16a34a'),
  ('cables', 'Cables', '#ea580c'),
  ('auriculares', 'Auriculares', '#0891b2'),
  ('soportes', 'Soportes', '#65a30d'),
  ('accesorios', 'Accesorios', '#9333ea')
on conflict (slug) do nothing;

insert into brands (slug, name) values
  ('apple', 'Apple'),
  ('samsung', 'Samsung'),
  ('xiaomi', 'Xiaomi'),
  ('universal', 'Universal')
on conflict (slug) do nothing;

insert into products (slug, title, description, category_id, brand_id, compatible_models, price, compare_at_price, featured, best_seller, on_sale, tags, illustration) values
  ('carcasa-iphone-17-pro-max', 'Carcasa iPhone 17 Pro Max', 'Carcasa de silicona premium con protección reforzada en esquinas, compatible con carga inalámbrica.', (select id from categories where slug='carcasas'), (select id from brands where slug='apple'), ARRAY['iPhone 17 Pro Max'], 14.99, null, true, true, false, ARRAY['carcasa','iphone','17 pro max'], 'case'),
  ('carcasa-iphone-16', 'Carcasa iPhone 16', 'Carcasa antigolpes de doble capa con textura antideslizante.', (select id from categories where slug='carcasas'), (select id from brands where slug='apple'), ARRAY['iPhone 16'], 12.99, 16.99, false, false, true, ARRAY['carcasa','iphone','16'], 'case'),
  ('carcasa-samsung-galaxy-s25-ultra', 'Carcasa Samsung Galaxy S25 Ultra', 'Carcasa transparente de alta claridad, resistente al amarilleo.', (select id from categories where slug='carcasas'), (select id from brands where slug='samsung'), ARRAY['Galaxy S25 Ultra'], 13.99, null, false, false, false, ARRAY['carcasa','samsung','s25 ultra'], 'case-clear'),
  ('carcasa-xiaomi-redmi-note-13', 'Carcasa Xiaomi Redmi Note 13', 'Carcasa flexible de TPU con acabado mate.', (select id from categories where slug='carcasas'), (select id from brands where slug='xiaomi'), ARRAY['Redmi Note 13'], 9.99, null, false, false, false, ARRAY['carcasa','xiaomi','redmi note 13'], 'case'),
  ('cristal-templado-iphone-17-pro-max', 'Protector Cristal Templado iPhone 17 Pro Max', 'Dureza 9H, instalación sin burbujas, kit de colocación incluido.', (select id from categories where slug='protectores-pantalla'), (select id from brands where slug='apple'), ARRAY['iPhone 17 Pro Max'], 7.99, null, false, true, false, ARRAY['protector','cristal','iphone'], 'screen-glass'),
  ('cristal-templado-samsung-galaxy-s24', 'Protector Cristal Templado Samsung Galaxy S24', 'Compatible con lector de huella en pantalla.', (select id from categories where slug='protectores-pantalla'), (select id from brands where slug='samsung'), ARRAY['Galaxy S24'], 6.99, null, false, false, false, ARRAY['protector','cristal','samsung'], 'screen-glass'),
  ('protector-hidrogel-universal', 'Protector Hidrogel Universal', 'Autorreparable, se adapta a pantallas curvas. Corte a medida.', (select id from categories where slug='protectores-pantalla'), (select id from brands where slug='universal'), ARRAY[]::text[], 4.99, 7.99, false, false, true, ARRAY['protector','hidrogel','universal'], 'screen-hydrogel'),
  ('plotter-personalizado-universal', 'Plotter Personalizado (todos los modelos)', 'Vinilo de corte personalizado para trasera y laterales, a medida del modelo.', (select id from categories where slug='plotters'), (select id from brands where slug='universal'), ARRAY[]::text[], 11.99, null, true, false, false, ARRAY['plotter','personalizado','vinilo'], 'plotter'),
  ('cargador-rapido-20w-usb-c', 'Cargador Rápido 20W USB-C', 'Carga rápida compatible con iPhone y Android, protección contra sobrecarga.', (select id from categories where slug='cargadores'), (select id from brands where slug='universal'), ARRAY[]::text[], 15.99, null, false, true, false, ARRAY['cargador','usb-c','carga rápida'], 'charger-wall'),
  ('cargador-inalambrico-magsafe', 'Cargador Inalámbrico MagSafe', 'Carga inalámbrica magnética 15W, compatible con iPhone 12 en adelante.', (select id from categories where slug='cargadores'), (select id from brands where slug='apple'), ARRAY[]::text[], 24.99, 29.99, true, false, true, ARRAY['cargador','magsafe','inalámbrico'], 'charger-wireless'),
  ('cable-usb-c-lightning-1m', 'Cable USB-C a Lightning 1m', 'Cable trenzado reforzado, certificado para carga rápida.', (select id from categories where slug='cables'), (select id from brands where slug='apple'), ARRAY[]::text[], 9.99, null, false, true, false, ARRAY['cable','lightning','usb-c'], 'cable-lightning'),
  ('cable-usb-c-usb-c-1m', 'Cable USB-C a USB-C 1m', 'Compatible con carga rápida PD 60W, ideal para Android.', (select id from categories where slug='cables'), (select id from brands where slug='universal'), ARRAY[]::text[], 6.99, null, false, false, false, ARRAY['cable','usb-c'], 'cable-usbc'),
  ('auriculares-bluetooth-tws-pro', 'Auriculares Bluetooth TWS Pro', 'Sonido estéreo HD, estuche de carga, resistentes al sudor.', (select id from categories where slug='auriculares'), (select id from brands where slug='universal'), ARRAY[]::text[], 19.99, null, true, true, false, ARRAY['auriculares','bluetooth','tws'], 'earbuds-tws'),
  ('auriculares-cable-usb-c', 'Auriculares con Cable USB-C', 'Auriculares in-ear con micrófono integrado, conector USB-C.', (select id from categories where slug='auriculares'), (select id from brands where slug='universal'), ARRAY[]::text[], 8.99, null, false, false, false, ARRAY['auriculares','cable','usb-c'], 'earbuds-wired'),
  ('soporte-coche-magnetico', 'Soporte de Coche Magnético', 'Fijación magnética a rejilla de ventilación, giro 360°.', (select id from categories where slug='soportes'), (select id from brands where slug='universal'), ARRAY[]::text[], 12.99, 17.99, false, false, true, ARRAY['soporte','coche','magnético'], 'stand-car'),
  ('soporte-escritorio-ajustable', 'Soporte de Escritorio Ajustable', 'Estructura plegable en aluminio, ángulo ajustable.', (select id from categories where slug='soportes'), (select id from brands where slug='universal'), ARRAY[]::text[], 9.99, null, false, false, false, ARRAY['soporte','escritorio'], 'stand-desk'),
  ('popsocket-grip-metalico', 'PopSocket Grip Metálico', 'Agarre extensible y plegable, base reutilizable.', (select id from categories where slug='accesorios'), (select id from brands where slug='universal'), ARRAY[]::text[], 6.99, null, true, false, false, ARRAY['accesorio','popsocket','grip'], 'popsocket'),
  ('pack-proteccion-total', 'Pack Protección Total (Funda + Cristal)', 'Carcasa y protector de cristal templado a juego, ahorra comprando el pack.', (select id from categories where slug='accesorios'), (select id from brands where slug='apple'), ARRAY['iPhone 17 Pro Max','iPhone 16'], 19.99, 24.99, false, true, true, ARRAY['pack','promoción','iphone'], 'pack')
on conflict (slug) do nothing;

insert into product_variants (product_id, color, color_hex, compatible_model, sku, stock) values
  ((select id from products where slug='carcasa-iphone-17-pro-max'), 'Negro', '#111827', 'iPhone 17 Pro Max', 'CAR-17PM-NEG', 12),
  ((select id from products where slug='carcasa-iphone-17-pro-max'), 'Transparente', '#cbd5e1', 'iPhone 17 Pro Max', 'CAR-17PM-TRA', 8),
  ((select id from products where slug='carcasa-iphone-17-pro-max'), 'Azul', '#2563eb', 'iPhone 17 Pro Max', 'CAR-17PM-AZU', 0),
  ((select id from products where slug='carcasa-iphone-17-pro-max'), 'Rosa', '#f472b6', 'iPhone 17 Pro Max', 'CAR-17PM-ROS', 5),

  ((select id from products where slug='carcasa-iphone-16'), 'Negro', '#111827', 'iPhone 16', 'CAR-16-NEG', 20),
  ((select id from products where slug='carcasa-iphone-16'), 'Transparente', '#cbd5e1', 'iPhone 16', 'CAR-16-TRA', 15),
  ((select id from products where slug='carcasa-iphone-16'), 'Verde', '#16a34a', 'iPhone 16', 'CAR-16-VER', 3),

  ((select id from products where slug='carcasa-samsung-galaxy-s25-ultra'), 'Negro', '#111827', 'Galaxy S25 Ultra', 'CAR-S25U-NEG', 9),
  ((select id from products where slug='carcasa-samsung-galaxy-s25-ultra'), 'Transparente', '#cbd5e1', 'Galaxy S25 Ultra', 'CAR-S25U-TRA', 6),
  ((select id from products where slug='carcasa-samsung-galaxy-s25-ultra'), 'Azul', '#2563eb', 'Galaxy S25 Ultra', 'CAR-S25U-AZU', 4),

  ((select id from products where slug='carcasa-xiaomi-redmi-note-13'), 'Negro', '#111827', 'Redmi Note 13', 'CAR-RN13-NEG', 11),
  ((select id from products where slug='carcasa-xiaomi-redmi-note-13'), 'Transparente', '#cbd5e1', 'Redmi Note 13', 'CAR-RN13-TRA', 0),

  ((select id from products where slug='cristal-templado-iphone-17-pro-max'), 'Estándar', '#e2e8f0', 'iPhone 17 Pro Max', 'CRI-17PM-EST', 30),
  ((select id from products where slug='cristal-templado-iphone-17-pro-max'), 'Privacidad', '#334155', 'iPhone 17 Pro Max', 'CRI-17PM-PRI', 14),

  ((select id from products where slug='cristal-templado-samsung-galaxy-s24'), 'Estándar', '#e2e8f0', 'Galaxy S24', 'CRI-S24-EST', 18),

  ((select id from products where slug='protector-hidrogel-universal'), '5" - 6"', '#e2e8f0', null, 'HID-UNI-56', 25),
  ((select id from products where slug='protector-hidrogel-universal'), '6" - 7"', '#cbd5e1', null, 'HID-UNI-67', 22),

  ((select id from products where slug='plotter-personalizado-universal'), 'Mate', '#94a3b8', null, 'PLOT-UNI-MAT', 40),
  ((select id from products where slug='plotter-personalizado-universal'), 'Brillo', '#38bdf8', null, 'PLOT-UNI-BRI', 40),

  ((select id from products where slug='cargador-rapido-20w-usb-c'), 'Blanco', '#f8fafc', null, 'CHG-20W-BLA', 16),
  ((select id from products where slug='cargador-rapido-20w-usb-c'), 'Negro', '#111827', null, 'CHG-20W-NEG', 9),

  ((select id from products where slug='cargador-inalambrico-magsafe'), 'Blanco', '#f8fafc', null, 'CHG-MAG-BLA', 7),
  ((select id from products where slug='cargador-inalambrico-magsafe'), 'Negro', '#111827', null, 'CHG-MAG-NEG', 5),

  ((select id from products where slug='cable-usb-c-lightning-1m'), 'Blanco', '#f8fafc', null, 'CAB-LIG-BLA', 35),

  ((select id from products where slug='cable-usb-c-usb-c-1m'), 'Negro', '#111827', null, 'CAB-CC-NEG', 28),
  ((select id from products where slug='cable-usb-c-usb-c-1m'), 'Blanco', '#f8fafc', null, 'CAB-CC-BLA', 20),

  ((select id from products where slug='auriculares-bluetooth-tws-pro'), 'Negro', '#111827', null, 'AUR-TWS-NEG', 13),
  ((select id from products where slug='auriculares-bluetooth-tws-pro'), 'Blanco', '#f8fafc', null, 'AUR-TWS-BLA', 10),

  ((select id from products where slug='auriculares-cable-usb-c'), 'Negro', '#111827', null, 'AUR-USBC-NEG', 17),

  ((select id from products where slug='soporte-coche-magnetico'), 'Negro', '#111827', null, 'SOP-COC-NEG', 14),

  ((select id from products where slug='soporte-escritorio-ajustable'), 'Negro', '#111827', null, 'SOP-ESC-NEG', 19),
  ((select id from products where slug='soporte-escritorio-ajustable'), 'Plata', '#9ca3af', null, 'SOP-ESC-PLA', 0),

  ((select id from products where slug='popsocket-grip-metalico'), 'Negro', '#111827', null, 'ACC-POP-NEG', 22),
  ((select id from products where slug='popsocket-grip-metalico'), 'Dorado', '#d4af37', null, 'ACC-POP-DOR', 6),
  ((select id from products where slug='popsocket-grip-metalico'), 'Rosa', '#f472b6', null, 'ACC-POP-ROS', 9),

  ((select id from products where slug='pack-proteccion-total'), 'iPhone 17 Pro Max', '#334155', 'iPhone 17 Pro Max', 'PACK-PT-17PM', 10),
  ((select id from products where slug='pack-proteccion-total'), 'iPhone 16', '#7c3aed', 'iPhone 16', 'PACK-PT-16', 8)
on conflict (sku) do nothing;
