
-- Roles
create type public.app_role as enum ('admin','user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique(user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.user_roles where user_id=_user_id and role=_role)
$$;

create policy "roles readable by owner or admin" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "admins manage roles" on public.user_roles for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles readable by all" on public.profiles for select using (true);
create policy "user updates own profile" on public.profiles for update to authenticated using (id=auth.uid());
create policy "user inserts own profile" on public.profiles for insert to authenticated with check (id=auth.uid());

-- Auto profile + first user becomes admin
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare user_count int;
begin
  insert into public.profiles(id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)));
  select count(*) into user_count from auth.users;
  if user_count <= 1 then
    insert into public.user_roles(user_id, role) values (new.id, 'admin');
  else
    insert into public.user_roles(user_id, role) values (new.id, 'user');
  end if;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Products
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10,2) not null default 0,
  compare_at_price numeric(10,2),
  image_url text,
  category text,
  stock int not null default 0,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.products enable row level security;
create policy "products public read" on public.products for select using (true);
create policy "admins write products" on public.products for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- Offers
create table public.offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text,
  discount_percent int,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.offers enable row level security;
create policy "offers public read" on public.offers for select using (true);
create policy "admins write offers" on public.offers for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- Posts
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text,
  image_url text,
  created_at timestamptz not null default now()
);
alter table public.posts enable row level security;
create policy "posts public read" on public.posts for select using (true);
create policy "admins write posts" on public.posts for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- Orders
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  total numeric(10,2) not null default 0,
  status text not null default 'pending',
  notes text,
  created_at timestamptz not null default now()
);
alter table public.orders enable row level security;
create policy "users insert orders" on public.orders for insert to authenticated with check (user_id=auth.uid() or user_id is null);
create policy "guest insert orders" on public.orders for insert to anon with check (user_id is null);
create policy "user reads own orders" on public.orders for select to authenticated using (user_id=auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "admins update orders" on public.orders for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admins delete orders" on public.orders for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id),
  product_name text not null,
  unit_price numeric(10,2) not null,
  quantity int not null,
  image_url text
);
alter table public.order_items enable row level security;
create policy "items insert with order auth" on public.order_items for insert to authenticated with check (
  exists(select 1 from public.orders o where o.id=order_id and (o.user_id=auth.uid() or o.user_id is null))
);
create policy "items insert with order anon" on public.order_items for insert to anon with check (
  exists(select 1 from public.orders o where o.id=order_id and o.user_id is null)
);
create policy "items read own or admin" on public.order_items for select to authenticated using (
  exists(select 1 from public.orders o where o.id=order_id and (o.user_id=auth.uid() or public.has_role(auth.uid(),'admin')))
);

-- Storage bucket
insert into storage.buckets (id, name, public) values ('shop','shop',true) on conflict (id) do nothing;
create policy "shop public read" on storage.objects for select using (bucket_id='shop');
create policy "admins upload shop" on storage.objects for insert to authenticated with check (bucket_id='shop' and public.has_role(auth.uid(),'admin'));
create policy "admins update shop" on storage.objects for update to authenticated using (bucket_id='shop' and public.has_role(auth.uid(),'admin'));
create policy "admins delete shop" on storage.objects for delete to authenticated using (bucket_id='shop' and public.has_role(auth.uid(),'admin'));
