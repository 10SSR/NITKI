-- NITKI Luxury Kurti E-Commerce — Initial Supabase PostgreSQL Schema
-- Run in Supabase SQL Editor or via `supabase db push`

create extension if not exists "pgcrypto";

-- Enums
do $$ begin
  create type public.user_role as enum ('customer', 'staff', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.kurti_size as enum ('XS','S','M','L','XL','2XL','3XL','4XL','5XL','6XL');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_status as enum (
    'pending_payment','confirmed','processing','shipped','out_for_delivery','delivered','cancelled','refunded'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_method as enum ('razorpay','cod');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_status as enum ('pending','paid','failed','refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.return_type as enum ('return','exchange');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.return_status as enum ('requested','approved','rejected','picked_up','received','completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.coupon_type as enum ('percentage','fixed');
exception when duplicate_object then null; end $$;

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, phone, full_name)
  values (new.id, new.email, new.phone, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin_or_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'staff')
  );
$$;

-- Addresses
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Home',
  recipient_name text not null,
  phone text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_addresses_user on public.addresses(user_id);

-- Collections
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  description text not null default '',
  banner_image_url text not null default '',
  accent_hex text not null default '#3B0A1E',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  subtitle text not null default '',
  description text not null default '',
  base_price_paise int not null check (base_price_paise >= 0),
  compare_at_price_paise int,
  gst_rate_percent int not null default 12 check (gst_rate_percent in (0, 5, 12, 18)),
  hsn_code text not null default '6206',
  fabric text not null,
  length_type text not null,
  sleeve_type text not null,
  neckline text not null,
  fit text not null,
  occasion text not null,
  wash_care text not null default 'Dry clean recommended',
  model_height text not null default '',
  model_size_worn public.kurti_size not null default 'S',
  is_new_arrival boolean not null default false,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  seo_title text,
  seo_description text,
  search_vector tsvector generated always as (
    to_tsvector('english', coalesce(name,'') || ' ' || coalesce(subtitle,'') || ' ' || coalesce(fabric,'') || ' ' || coalesce(occasion,'') || ' ' || coalesce(neckline,''))
  ) stored,
  created_at timestamptz not null default now()
);
create index if not exists idx_products_search on public.products using gin(search_vector);
create index if not exists idx_products_facets on public.products(fabric, length_type, sleeve_type, neckline, fit, occasion);

create table if not exists public.product_collections (
  product_id uuid not null references public.products(id) on delete cascade,
  collection_id uuid not null references public.collections(id) on delete cascade,
  primary key (product_id, collection_id)
);

-- Variants
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text not null unique,
  color_name text not null,
  color_hex text not null,
  size public.kurti_size not null,
  stock_qty int not null default 0 check (stock_qty >= 0),
  low_stock_threshold int not null default 5,
  price_override_paise int,
  is_active boolean not null default true,
  unique (product_id, color_name, size)
);
create index if not exists idx_variants_product on public.product_variants(product_id);

-- Media
create table if not exists public.product_media (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  color_name text,
  media_type text not null default 'image' check (media_type in ('image','video')),
  url text not null,
  alt_text text not null default '',
  sort_order int not null default 0,
  is_primary boolean not null default false,
  is_hover boolean not null default false
);
create index if not exists idx_media_product on public.product_media(product_id);

-- Product Relations
create table if not exists public.product_relations (
  product_id uuid not null references public.products(id) on delete cascade,
  related_product_id uuid not null references public.products(id) on delete cascade,
  relation_type text not null check (relation_type in ('complete_the_look','similar')),
  primary key (product_id, related_product_id, relation_type)
);

-- Wishlists
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

-- Coupons
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  type public.coupon_type not null,
  value int not null check (value > 0),
  min_order_paise int not null default 0,
  max_discount_paise int,
  usage_limit int,
  used_count int not null default 0,
  starts_at timestamptz,
  expires_at timestamptz,
  description text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  guest_email text not null,
  guest_phone text not null,
  shipping_address_json jsonb not null,
  billing_state text not null,
  subtotal_paise int not null,
  discount_paise int not null default 0,
  gift_wrap_paise int not null default 0,
  shipping_paise int not null default 0,
  cod_fee_paise int not null default 0,
  taxable_paise int not null default 0,
  cgst_paise int not null default 0,
  sgst_paise int not null default 0,
  igst_paise int not null default 0,
  total_paise int not null,
  coupon_code text,
  gift_wrap boolean not null default false,
  gift_message text,
  payment_method public.payment_method not null,
  payment_status public.payment_status not null default 'pending',
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  status public.order_status not null default 'pending_payment',
  tracking_carrier text,
  tracking_awb text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_number on public.orders(order_number);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  sku text not null,
  color_name text not null,
  size public.kurti_size not null,
  image_url text not null default '',
  hsn_code text not null default '6206',
  unit_price_paise int not null,
  gst_rate_percent int not null default 12,
  qty int not null check (qty > 0),
  line_total_paise int not null
);

create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status public.order_status not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

-- Return Requests
create table if not exists public.return_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  order_item_id uuid references public.order_items(id) on delete set null,
  user_id uuid references public.profiles(id) on delete set null,
  guest_email text not null,
  type public.return_type not null,
  reason text not null,
  requested_size public.kurti_size,
  status public.return_status not null default 'requested',
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Reviews (Verified Buyers Only)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  order_item_id uuid not null references public.order_items(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  title text not null,
  body text not null,
  fit_feedback text not null check (fit_feedback in ('runs_small','true_to_size','runs_large')),
  photo_urls text[] not null default '{}',
  is_verified_buyer boolean not null default true,
  is_approved boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, order_item_id)
);

-- Back in stock alerts
create table if not exists public.back_in_stock_alerts (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  email text not null,
  phone text,
  notified_at timestamptz,
  created_at timestamptz not null default now(),
  unique (variant_id, email)
);

-- Banners
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  placement text not null check (placement in ('hero','editorial_strip','lookbook','announcement')),
  title text not null,
  subtitle text not null default '',
  cta_label text not null default '',
  cta_href text not null default '/shop',
  image_url text not null,
  mobile_image_url text,
  sort_order int not null default 0,
  is_active boolean not null default true
);

-- Serviceable Pincodes
create table if not exists public.serviceable_pincodes (
  pincode text primary key check (pincode ~ '^[1-9][0-9]{5}$'),
  city text not null,
  state text not null,
  eta_days_min int not null default 3,
  eta_days_max int not null default 6,
  cod_available boolean not null default true
);

-- Contact & Newsletter
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text not null default '',
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- Atomic stock decrement helper
create or replace function public.decrement_stock_atomic(p_variant_id uuid, p_qty int)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update public.product_variants
  set stock_qty = stock_qty - p_qty
  where id = p_variant_id and stock_qty >= p_qty;
  return found;
end;
$$;

-- Enable Row-Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_collections enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_media enable row level security;
alter table public.product_relations enable row level security;
alter table public.wishlists enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.return_requests enable row level security;
alter table public.reviews enable row level security;
alter table public.back_in_stock_alerts enable row level security;
alter table public.banners enable row level security;
alter table public.serviceable_pincodes enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Public catalogue read policies
create policy "Public read active collections" on public.collections for select using (is_active = true);
create policy "Public read active products" on public.products for select using (is_active = true);
create policy "Public read product collections" on public.product_collections for select using (true);
create policy "Public read active variants" on public.product_variants for select using (is_active = true);
create policy "Public read product media" on public.product_media for select using (true);
create policy "Public read product relations" on public.product_relations for select using (true);
create policy "Public read active banners" on public.banners for select using (is_active = true);
create policy "Public read approved reviews" on public.reviews for select using (is_approved = true);
create policy "Public read serviceable pincodes" on public.serviceable_pincodes for select using (true);

-- User-scoped policies
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));
create policy "Users manage own addresses" on public.addresses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own wishlist" on public.wishlists for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users read own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Users read own order items" on public.order_items for select using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "Users read own order events" on public.order_events for select using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "Users read own returns" on public.return_requests for select using (auth.uid() = user_id);

-- Public form inserts
create policy "Public newsletter subscribe" on public.newsletter_subscribers for insert with check (true);
create policy "Public contact submit" on public.contact_messages for insert with check (true);
create policy "Public back in stock alert" on public.back_in_stock_alerts for insert with check (true);

-- Admin / staff full access
create policy "Admin manage collections" on public.collections for all using (public.is_admin_or_staff());
create policy "Admin manage products" on public.products for all using (public.is_admin_or_staff());
create policy "Admin manage variants" on public.product_variants for all using (public.is_admin_or_staff());
create policy "Admin manage media" on public.product_media for all using (public.is_admin_or_staff());
create policy "Admin manage coupons" on public.coupons for all using (public.is_admin_or_staff());
create policy "Admin manage orders" on public.orders for all using (public.is_admin_or_staff());
create policy "Admin manage order items" on public.order_items for all using (public.is_admin_or_staff());
create policy "Admin manage order events" on public.order_events for all using (public.is_admin_or_staff());
create policy "Admin manage returns" on public.return_requests for all using (public.is_admin_or_staff());
create policy "Admin manage reviews" on public.reviews for all using (public.is_admin_or_staff());
create policy "Admin manage banners" on public.banners for all using (public.is_admin_or_staff());
create policy "Admin manage contact" on public.contact_messages for all using (public.is_admin_or_staff());
create policy "Admin read subscribers" on public.newsletter_subscribers for select using (public.is_admin_or_staff());
