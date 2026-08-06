-- Home Maintenance Manager — Supabase schema (MVP)
-- Run this in the Supabase SQL editor after creating a project.

create extension if not exists "pgcrypto";

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Homes (MVP: one home per user enforced in app; schema allows more later)
create table public.homes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index homes_owner_id_idx on public.homes (owner_id);

-- Rooms
create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes (id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index rooms_home_id_idx on public.rooms (home_id);

-- Appliances
create type public.appliance_status as enum (
  'working',
  'service_due',
  'under_repair',
  'out_of_warranty',
  'replaced',
  'sold',
  'disposed',
  'inactive'
);

create table public.appliances (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes (id) on delete cascade,
  room_id uuid references public.rooms (id) on delete set null,
  name text not null,
  category text not null,
  brand text,
  model_number text,
  serial_number text,
  purchase_date date,
  purchase_price numeric(12, 2),
  seller text,
  installation_date date,
  warranty_months int,
  warranty_expiry date,
  service_frequency_months int,
  customer_care_phone text,
  notes text,
  condition text,
  status public.appliance_status not null default 'working',
  photo_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index appliances_home_id_idx on public.appliances (home_id);
create index appliances_room_id_idx on public.appliances (room_id);
create index appliances_warranty_expiry_idx on public.appliances (warranty_expiry);

-- Service providers
create type public.provider_tag as enum (
  'preferred',
  'authorised',
  'local',
  'emergency',
  'not_recommended'
);

create table public.service_providers (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes (id) on delete cascade,
  company_name text not null,
  technician_name text,
  phone text,
  email text,
  address text,
  services_offered text,
  appliances_supported text,
  rating numeric(2, 1) check (rating is null or (rating >= 0 and rating <= 5)),
  tags public.provider_tag[] not null default '{}',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index service_providers_home_id_idx on public.service_providers (home_id);

-- Maintenance tasks
create type public.task_status as enum (
  'upcoming',
  'due_today',
  'overdue',
  'scheduled',
  'in_progress',
  'completed',
  'skipped'
);

create type public.task_priority as enum ('low', 'medium', 'high', 'emergency');

create table public.maintenance_tasks (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes (id) on delete cascade,
  appliance_id uuid references public.appliances (id) on delete set null,
  provider_id uuid references public.service_providers (id) on delete set null,
  title text not null,
  due_date date not null,
  frequency_months int,
  priority public.task_priority not null default 'medium',
  status public.task_status not null default 'upcoming',
  estimated_cost numeric(12, 2),
  notes text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index maintenance_tasks_home_id_idx on public.maintenance_tasks (home_id);
create index maintenance_tasks_due_date_idx on public.maintenance_tasks (due_date);
create index maintenance_tasks_status_idx on public.maintenance_tasks (status);

-- Repair records
create type public.repair_status as enum (
  'reported',
  'inspected',
  'in_progress',
  'completed',
  'follow_up'
);

create table public.repair_records (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes (id) on delete cascade,
  appliance_id uuid not null references public.appliances (id) on delete cascade,
  provider_id uuid references public.service_providers (id) on delete set null,
  repair_date date not null,
  issue text not null,
  diagnosis text,
  repair_performed text,
  parts_replaced text,
  technician_name text,
  service_company text,
  contact_number text,
  repair_cost numeric(12, 2),
  labour_cost numeric(12, 2),
  warranty_used boolean not null default false,
  follow_up_date date,
  status public.repair_status not null default 'reported',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index repair_records_home_id_idx on public.repair_records (home_id);
create index repair_records_appliance_id_idx on public.repair_records (appliance_id);

-- Documents
create type public.document_type as enum (
  'invoice',
  'warranty',
  'service_receipt',
  'repair_bill',
  'manual',
  'amc',
  'installation',
  'insurance',
  'utility',
  'other'
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes (id) on delete cascade,
  appliance_id uuid references public.appliances (id) on delete set null,
  repair_id uuid references public.repair_records (id) on delete set null,
  provider_id uuid references public.service_providers (id) on delete set null,
  title text not null,
  document_type public.document_type not null default 'other',
  storage_path text not null,
  file_name text not null,
  mime_type text,
  file_size bigint,
  document_date date,
  is_important boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

create index documents_home_id_idx on public.documents (home_id);
create index documents_appliance_id_idx on public.documents (appliance_id);

-- Expenses
create type public.expense_category as enum (
  'repairs',
  'servicing',
  'parts',
  'installation',
  'cleaning',
  'amc',
  'purchase',
  'emergency',
  'utility',
  'other'
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes (id) on delete cascade,
  appliance_id uuid references public.appliances (id) on delete set null,
  repair_id uuid references public.repair_records (id) on delete set null,
  category public.expense_category not null default 'other',
  amount numeric(12, 2) not null check (amount >= 0),
  expense_date date not null,
  description text,
  created_at timestamptz not null default now()
);

create index expenses_home_id_idx on public.expenses (home_id);
create index expenses_expense_date_idx on public.expenses (expense_date);

-- Reminders / notifications (in-app)
create type public.reminder_type as enum (
  'service_due',
  'warranty_expiry',
  'filter_replacement',
  'inspection',
  'amc_renewal',
  'bill_payment',
  'appointment',
  'follow_up',
  'replacement',
  'other'
);

create type public.reminder_status as enum (
  'pending',
  'completed',
  'snoozed',
  'dismissed'
);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  appliance_id uuid references public.appliances (id) on delete cascade,
  task_id uuid references public.maintenance_tasks (id) on delete cascade,
  title text not null,
  message text,
  reminder_type public.reminder_type not null default 'other',
  due_at timestamptz not null,
  status public.reminder_status not null default 'pending',
  snoozed_until timestamptz,
  created_at timestamptz not null default now()
);

create index reminders_user_id_idx on public.reminders (user_id);
create index reminders_due_at_idx on public.reminders (due_at);
create index reminders_status_idx on public.reminders (status);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Updated_at helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger homes_updated_at before update on public.homes
  for each row execute function public.set_updated_at();
create trigger appliances_updated_at before update on public.appliances
  for each row execute function public.set_updated_at();
create trigger service_providers_updated_at before update on public.service_providers
  for each row execute function public.set_updated_at();
create trigger maintenance_tasks_updated_at before update on public.maintenance_tasks
  for each row execute function public.set_updated_at();
create trigger repair_records_updated_at before update on public.repair_records
  for each row execute function public.set_updated_at();

-- Ownership helper
create or replace function public.owns_home(home uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.homes h
    where h.id = home and h.owner_id = auth.uid()
  );
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.homes enable row level security;
alter table public.rooms enable row level security;
alter table public.appliances enable row level security;
alter table public.service_providers enable row level security;
alter table public.maintenance_tasks enable row level security;
alter table public.repair_records enable row level security;
alter table public.documents enable row level security;
alter table public.expenses enable row level security;
alter table public.reminders enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid());
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid());

create policy "homes_select_own" on public.homes
  for select using (owner_id = auth.uid());
create policy "homes_insert_own" on public.homes
  for insert with check (owner_id = auth.uid());
create policy "homes_update_own" on public.homes
  for update using (owner_id = auth.uid());
create policy "homes_delete_own" on public.homes
  for delete using (owner_id = auth.uid());

create policy "rooms_all_own" on public.rooms
  for all using (public.owns_home(home_id))
  with check (public.owns_home(home_id));

create policy "appliances_all_own" on public.appliances
  for all using (public.owns_home(home_id))
  with check (public.owns_home(home_id));

create policy "providers_all_own" on public.service_providers
  for all using (public.owns_home(home_id))
  with check (public.owns_home(home_id));

create policy "tasks_all_own" on public.maintenance_tasks
  for all using (public.owns_home(home_id))
  with check (public.owns_home(home_id));

create policy "repairs_all_own" on public.repair_records
  for all using (public.owns_home(home_id))
  with check (public.owns_home(home_id));

create policy "documents_all_own" on public.documents
  for all using (public.owns_home(home_id))
  with check (public.owns_home(home_id));

create policy "expenses_all_own" on public.expenses
  for all using (public.owns_home(home_id))
  with check (public.owns_home(home_id));

create policy "reminders_all_own" on public.reminders
  for all using (user_id = auth.uid() and public.owns_home(home_id))
  with check (user_id = auth.uid() and public.owns_home(home_id));
