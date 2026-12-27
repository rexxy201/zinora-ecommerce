-- Zinora Fits Production Schema (Supabase / PostgreSQL)
-- Run in your Supabase SQL Editor before enabling SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY

create table if not exists public.zinora_store_state (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.zinora_orders (
  id text primary key,
  created_at timestamptz not null default now(),
  customer_name text not null,
  email text not null,
  phone text not null,
  city text not null,
  country text not null default 'NG',
  address text not null,
  notes text,
  currency text not null default 'NGN',
  items jsonb not null default '[]'::jsonb,
  subtotal_ngn integer not null,
  discount_ngn integer not null default 0,
  promo_code text,
  shipping_ngn integer not null default 0,
  total_ngn integer not null,
  status text not null default 'Pending',
  payment_status text not null default 'Unpaid',
  payment_provider text,
  payment_reference text,
  payment_currency text,
  payment_amount_minor integer
);

-- Idempotent migration for existing databases
alter table public.zinora_orders add column if not exists payment_currency text;
alter table public.zinora_orders add column if not exists payment_amount_minor integer;

create index if not exists idx_zinora_orders_created_at
  on public.zinora_orders (created_at desc);

create index if not exists idx_zinora_orders_id_email
  on public.zinora_orders (lower(id), lower(email));

create table if not exists public.zinora_inquiries (
  id text primary key,
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'New'
);

create index if not exists idx_zinora_inquiries_created_at
  on public.zinora_inquiries (created_at desc);

create table if not exists public.zinora_subscribers (
  id text primary key,
  email text not null unique,
  subscribed_at timestamptz not null default now(),
  source text not null default 'Private List Banner'
);

-- Enable Row Level Security on all public tables.
-- Server routes use SUPABASE_SERVICE_ROLE_KEY which bypasses RLS,
-- blocking direct public PostgREST access via the anon key.
alter table public.zinora_store_state enable row level security;
alter table public.zinora_orders enable row level security;
alter table public.zinora_inquiries enable row level security;
alter table public.zinora_subscribers enable row level security;

-- Storage Bucket for Admin Uploaded Creations & Lookbook Photos
insert into storage.buckets (id, name, public)
values ('zinora-media', 'zinora-media', true)
on conflict (id) do nothing;

-- Public read access for storefront media assets (idempotent)
drop policy if exists "Public read zinora-media" on storage.objects;
create policy "Public read zinora-media"
  on storage.objects for select
  using (bucket_id = 'zinora-media');
