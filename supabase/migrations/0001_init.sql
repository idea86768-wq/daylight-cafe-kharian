-- Daylight Cafe Kharian — initial schema
-- Run this whole file in Supabase → SQL Editor (or `supabase db push`).

create extension if not exists pgcrypto;

create sequence if not exists order_no_seq start 1042;

create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create table admins (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null default 'Admin',
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  icon text not null default '🍽️',
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id) on delete set null,
  name text not null,
  description text not null default '',
  image text not null default '',
  price int not null default 0,
  old_price int,
  badge text not null default '',
  rating double precision not null default 4.8,
  active boolean not null default true,
  out_of_stock boolean not null default false,
  bestseller boolean not null default false,
  popular boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on products(category_id);

create table product_sizes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  name text not null,
  price int not null,
  sort_order int not null default 0
);

create table addons (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  name text not null,
  price int not null default 0,
  sort_order int not null default 0
);

create table banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  image text not null default '',
  button_text text not null default 'Order Now',
  button_link text not null default '#menu',
  active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  image text not null default '',
  old_price int,
  new_price int not null,
  valid_label text not null default '',
  valid_until timestamptz,
  active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table offer_items (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references offers(id) on delete cascade,
  name text not null,
  qty int not null default 1
);

create table customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique,
  alt_phone text not null default '',
  address text not null default '',
  area text not null default '',
  landmark text not null default '',
  lat double precision,
  lng double precision,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,
  customer_id uuid references customers(id) on delete set null,
  customer_name text not null,
  phone text not null,
  alt_phone text not null default '',
  order_type text not null default 'delivery',
  address text not null default '',
  area text not null default '',
  landmark text not null default '',
  lat double precision,
  lng double precision,
  delivery_instructions text not null default '',
  preferred_time text not null default 'ASAP',
  notes text not null default '',
  payment_method text not null default 'cod',
  transaction_id text not null default '',
  status text not null default 'new',
  subtotal int not null default 0,
  delivery_fee int not null default 0,
  total int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_status_idx on orders(status);
create index orders_phone_idx on orders(phone);
create index orders_created_idx on orders(created_at desc);
create index customers_phone_idx on customers(phone);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid,
  name text not null,
  size text not null default '',
  addons text not null default '',
  note text not null default '',
  qty int not null default 1,
  unit_price int not null default 0,
  line_total int not null default 0
);
create index order_items_order_idx on order_items(order_id);

create table order_messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  kind text not null default 'whatsapp',
  body text not null default '',
  created_at timestamptz not null default now()
);

create table contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table settings (key text primary key, value text not null default '');

create table rate_limits (key text primary key, hits int not null default 0, window_start timestamptz not null default now());

-- updated_at triggers
do $$ declare t text; begin
  foreach t in array array['categories','products','banners','offers','customers','orders'] loop
    execute format('create trigger trg_%1$s_updated before update on %1$s for each row execute function set_updated_at()', t);
  end loop; end $$;

-- Atomic rate limiter shared by serverless instances
create or replace function check_rate_limit(p_key text, p_max int, p_window_seconds int) returns boolean
language plpgsql security definer set search_path = public as $$
declare r rate_limits;
begin
  insert into rate_limits(key, hits, window_start) values (p_key, 1, now())
  on conflict (key) do update set
    hits = case when rate_limits.window_start < now() - make_interval(secs => p_window_seconds) then 1 else rate_limits.hits + 1 end,
    window_start = case when rate_limits.window_start < now() - make_interval(secs => p_window_seconds) then now() else rate_limits.window_start end
  returning * into r;
  return r.hits <= p_max;
end $$;

-- Atomic order creation (supabase-js has no multi-statement transactions)
create or replace function create_order(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_cust uuid; v_no text; v_order uuid; it jsonb; v_delivery boolean := (p->>'order_type') = 'delivery';
begin
  insert into customers(name, phone, alt_phone, address, area, landmark, lat, lng)
  values (p->>'name', p->>'phone', coalesce(p->>'alt_phone',''), coalesce(p->>'address',''), coalesce(p->>'area',''),
          coalesce(p->>'landmark',''), nullif(p->>'lat','')::float8, nullif(p->>'lng','')::float8)
  on conflict (phone) do update set
    name = excluded.name,
    alt_phone = excluded.alt_phone,
    address  = case when v_delivery then excluded.address  else customers.address  end,
    area     = case when v_delivery then excluded.area     else customers.area     end,
    landmark = case when v_delivery then excluded.landmark else customers.landmark end,
    lat      = case when v_delivery then excluded.lat      else customers.lat      end,
    lng      = case when v_delivery then excluded.lng      else customers.lng      end
  returning id into v_cust;

  v_no := 'DLC-' || nextval('order_no_seq');

  insert into orders(order_no, customer_id, customer_name, phone, alt_phone, order_type, address, area, landmark, lat, lng,
                     delivery_instructions, preferred_time, notes, payment_method, transaction_id, subtotal, delivery_fee, total)
  values (v_no, v_cust, p->>'name', p->>'phone', coalesce(p->>'alt_phone',''), p->>'order_type',
          case when v_delivery then coalesce(p->>'address','') else '' end,
          case when v_delivery then coalesce(p->>'area','') else '' end,
          case when v_delivery then coalesce(p->>'landmark','') else '' end,
          case when v_delivery then nullif(p->>'lat','')::float8 end,
          case when v_delivery then nullif(p->>'lng','')::float8 end,
          coalesce(p->>'instructions',''), coalesce(p->>'preferred_time','ASAP'), coalesce(p->>'notes',''),
          p->>'payment_method', coalesce(p->>'transaction_id',''),
          (p->>'subtotal')::int, (p->>'delivery_fee')::int, (p->>'total')::int)
  returning id into v_order;

  for it in select * from jsonb_array_elements(p->'items') loop
    insert into order_items(order_id, product_id, name, size, addons, note, qty, unit_price, line_total)
    values (v_order, nullif(it->>'product_id','')::uuid, it->>'name', coalesce(it->>'size',''), coalesce(it->>'addons',''),
            coalesce(it->>'note',''), (it->>'qty')::int, (it->>'unit_price')::int, (it->>'line_total')::int);
  end loop;

  insert into order_messages(order_id, kind, body) values (v_order, 'status', 'Order placed');
  return jsonb_build_object('order_no', v_no, 'order_id', v_order);
end $$;

revoke all on function create_order(jsonb) from public, anon, authenticated;
revoke all on function check_rate_limit(text,int,int) from public, anon, authenticated;
grant execute on function create_order(jsonb) to service_role;
grant execute on function check_rate_limit(text,int,int) to service_role;

-- Row Level Security: every table locked down. anon may only read active catalogue rows.
-- All writes and all private tables are reached only via server code using the service-role key.
do $$ declare t text; begin
  foreach t in array array['admins','categories','products','product_sizes','addons','banners','offers','offer_items',
                           'customers','orders','order_items','order_messages','contact_messages','settings','rate_limits'] loop
    execute format('alter table %I enable row level security', t);
  end loop; end $$;

create policy "public read categories" on categories for select using (active);
create policy "public read products"   on products   for select using (active);
create policy "public read sizes"      on product_sizes for select using (true);
create policy "public read addons"     on addons for select using (true);
create policy "public read banners"    on banners for select using (active);
create policy "public read offers"     on offers for select using (active);
create policy "public read offer_items" on offer_items for select using (true);
create policy "public read settings"   on settings for select using (key not in ('seeded'));

-- Storage: public-read bucket 'media'; uploads only via the service-role key.
insert into storage.buckets (id, name, public) values ('media','media', true) on conflict (id) do nothing;
create policy "public read media" on storage.objects for select using (bucket_id = 'media');
