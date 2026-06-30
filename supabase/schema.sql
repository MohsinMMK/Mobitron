-- Mobitron functional MVP schema for Supabase Postgres.
-- Run this in Supabase SQL editor, then configure Auth users for admins and technicians.

create type public.app_role as enum ('admin', 'technician', 'customer');
create type public.lead_status as enum (
  'new',
  'assigned',
  'contacted',
  'quote_sent',
  'quote_accepted',
  'in_progress',
  'completed',
  'cancelled'
);
create type public.repair_mode as enum ('doorstep', 'pickup', 'hybrid');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.app_role not null,
  full_name text not null,
  phone text,
  whatsapp text,
  created_at timestamptz not null default now()
);

create table public.technicians (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id),
  name text not null,
  email text,
  phone text not null,
  whatsapp text not null,
  service_areas text[] not null default '{}',
  services text[] not null default '{}',
  verified boolean not null default false,
  active boolean not null default true,
  notes text,
  created_at timestamptz not null default now()
);

create table public.technician_documents (
  id uuid primary key default gen_random_uuid(),
  technician_id uuid not null references public.technicians(id) on delete cascade,
  file_path text not null,
  label text not null,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.catalog_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null,
  active boolean not null default true
);

create table public.catalog_brands (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.catalog_categories(id) on delete cascade,
  slug text not null,
  name text not null,
  active boolean not null default true,
  unique (category_id, slug)
);

create table public.catalog_models (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.catalog_brands(id) on delete cascade,
  category_id uuid not null references public.catalog_categories(id) on delete cascade,
  slug text not null,
  name text not null,
  release_tier text not null default 'popular',
  active boolean not null default true,
  unique (category_id, brand_id, slug)
);

create table public.repair_issues (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category_slugs text[] not null,
  repair_mode public.repair_mode not null,
  warranty_eligible boolean not null default true,
  warranty_days integer not null default 90,
  customer_hint text not null,
  technician_guidance text not null,
  active boolean not null default true
);

create table public.repair_requests (
  id uuid primary key default gen_random_uuid(),
  status_token text not null unique,
  status public.lead_status not null default 'new',
  customer_name text not null,
  phone text not null,
  whatsapp text not null,
  address text not null,
  category_slug text not null,
  brand_slug text not null,
  model_slug text not null,
  issue_slug text not null,
  notes text not null default '',
  source_path text not null default '/',
  assigned_technician_id uuid references public.technicians(id),
  quoted_amount integer,
  quote_accepted boolean,
  payment_status text not null default 'awaiting_quote',
  final_amount integer,
  mobitron_commission integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.repair_photos (
  id uuid primary key default gen_random_uuid(),
  repair_request_id uuid not null references public.repair_requests(id) on delete cascade,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create table public.timeline_events (
  id uuid primary key default gen_random_uuid(),
  repair_request_id uuid not null references public.repair_requests(id) on delete cascade,
  status text not null,
  label text not null,
  note text not null,
  visible_to_customer boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.warranties (
  id uuid primary key default gen_random_uuid(),
  repair_request_id uuid not null references public.repair_requests(id) on delete cascade,
  days integer not null default 90,
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  notes text not null
);

alter table public.profiles enable row level security;
alter table public.technicians enable row level security;
alter table public.technician_documents enable row level security;
alter table public.catalog_categories enable row level security;
alter table public.catalog_brands enable row level security;
alter table public.catalog_models enable row level security;
alter table public.repair_issues enable row level security;
alter table public.repair_requests enable row level security;
alter table public.repair_photos enable row level security;
alter table public.timeline_events enable row level security;
alter table public.warranties enable row level security;

create or replace function public.current_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create policy "admins manage everything"
on public.repair_requests
for all
to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

create policy "technicians see assigned leads"
on public.repair_requests
for select
to authenticated
using (
  public.current_role() = 'technician'
  and assigned_technician_id in (
    select id from public.technicians where profile_id = auth.uid()
  )
);

create policy "technicians update assigned leads"
on public.repair_requests
for update
to authenticated
using (
  public.current_role() = 'technician'
  and assigned_technician_id in (
    select id from public.technicians where profile_id = auth.uid()
  )
)
with check (
  public.current_role() = 'technician'
  and assigned_technician_id in (
    select id from public.technicians where profile_id = auth.uid()
  )
);

create policy "public catalog readable"
on public.catalog_categories for select
to anon, authenticated
using (active = true);

create policy "public brands readable"
on public.catalog_brands for select
to anon, authenticated
using (active = true);

create policy "public models readable"
on public.catalog_models for select
to anon, authenticated
using (active = true);

create policy "public issues readable"
on public.repair_issues for select
to anon, authenticated
using (active = true);

create policy "admins manage catalog categories"
on public.catalog_categories for all
to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

create policy "admins manage catalog brands"
on public.catalog_brands for all
to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

create policy "admins manage catalog models"
on public.catalog_models for all
to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

create policy "admins manage repair issues"
on public.repair_issues for all
to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

create policy "admins manage technicians"
on public.technicians for all
to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

create policy "technicians read their profile"
on public.technicians for select
to authenticated
using (
  public.current_role() = 'technician'
  and profile_id = auth.uid()
);

create policy "admins manage repair photos"
on public.repair_photos for all
to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

create policy "technicians read assigned repair photos"
on public.repair_photos for select
to authenticated
using (
  public.current_role() = 'technician'
  and repair_request_id in (
    select id from public.repair_requests
    where assigned_technician_id in (
      select id from public.technicians where profile_id = auth.uid()
    )
  )
);

create policy "admins manage timeline events"
on public.timeline_events for all
to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

create policy "technicians read assigned timeline events"
on public.timeline_events for select
to authenticated
using (
  public.current_role() = 'technician'
  and repair_request_id in (
    select id from public.repair_requests
    where assigned_technician_id in (
      select id from public.technicians where profile_id = auth.uid()
    )
  )
);

create policy "technicians add assigned timeline events"
on public.timeline_events for insert
to authenticated
with check (
  public.current_role() = 'technician'
  and repair_request_id in (
    select id from public.repair_requests
    where assigned_technician_id in (
      select id from public.technicians where profile_id = auth.uid()
    )
  )
);

create policy "admins manage warranties"
on public.warranties for all
to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

create policy "technicians read assigned warranties"
on public.warranties for select
to authenticated
using (
  public.current_role() = 'technician'
  and repair_request_id in (
    select id from public.repair_requests
    where assigned_technician_id in (
      select id from public.technicians where profile_id = auth.uid()
    )
  )
);

insert into storage.buckets (id, name, public)
values ('repair-photos', 'repair-photos', false)
on conflict (id) do nothing;

create policy "admins manage repair photo objects"
on storage.objects for all
to authenticated
using (
  bucket_id = 'repair-photos'
  and public.current_role() = 'admin'
)
with check (
  bucket_id = 'repair-photos'
  and public.current_role() = 'admin'
);

create policy "technicians read assigned repair photo objects"
on storage.objects for select
to authenticated
using (
  bucket_id = 'repair-photos'
  and public.current_role() = 'technician'
);
