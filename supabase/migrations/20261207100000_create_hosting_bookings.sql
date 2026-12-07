-- GUARDEMAR HOSTING — reservations module (Operations backoffice).
-- Hosting listings extend existing public.properties (owner = client), so property care
-- and hosting share one property record. Bookings arrive from a channel manager
-- (Channex: Booking.com, Airbnb, Expedia, Vrbo, Hotelbeds…), from iCal feeds, or are
-- entered manually (direct bookings). Server functions write with the service role;
-- staff read through RLS.

create extension if not exists btree_gist with schema extensions;

create table public.hosting_listings (
  id uuid primary key default extensions.gen_random_uuid(),
  property_id uuid not null unique references public.properties(id) on delete restrict,
  code text not null unique check (code ~ '^[A-Z0-9][A-Z0-9-]{1,19}$'),
  status text not null default 'onboarding' check (status in ('onboarding', 'active', 'paused', 'archived')),
  al_registration text check (al_registration is null or length(al_registration) <= 60),
  max_guests integer check (max_guests is null or max_guests between 1 and 60),
  checkin_time time not null default '16:00',
  checkout_time time not null default '10:00',
  management_fee_pct numeric(5,2) check (management_fee_pct is null or management_fee_pct between 0 and 100),
  channex_property_id text unique,
  internal_notes text check (internal_notes is null or length(internal_notes) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.hosting_channels (
  id uuid primary key default extensions.gen_random_uuid(),
  listing_id uuid not null references public.hosting_listings(id) on delete cascade,
  channel text not null check (channel in ('booking', 'airbnb', 'expedia', 'vrbo', 'hotelbeds', 'direct', 'other')),
  method text not null check (method in ('channex', 'ical', 'manual')),
  external_listing_id text check (external_listing_id is null or length(external_listing_id) <= 120),
  ical_url text check (ical_url is null or ical_url ~ '^https://'),
  active boolean not null default true,
  last_sync_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (listing_id, channel),
  check (method <> 'ical' or ical_url is not null)
);

create table public.hosting_bookings (
  id uuid primary key default extensions.gen_random_uuid(),
  booking_reference text not null unique default ('GMB-' || upper(substr(replace(extensions.gen_random_uuid()::text, '-', ''), 1, 8))),
  listing_id uuid not null references public.hosting_listings(id) on delete restrict,
  channel text not null check (channel in ('booking', 'airbnb', 'expedia', 'vrbo', 'hotelbeds', 'direct', 'other')),
  source text not null check (source in ('channex', 'ical', 'manual')),
  external_unique_id text not null unique,          -- idempotency key from the source
  ota_reservation_code text,
  channex_booking_id text unique,
  status text not null default 'confirmed' check (status in ('confirmed', 'modified', 'cancelled')),
  arrival_date date not null,
  departure_date date not null,
  nights integer generated always as (departure_date - arrival_date) stored,
  arrival_time time,
  adults integer not null default 0 check (adults >= 0),
  children integer not null default 0 check (children >= 0),
  infants integer not null default 0 check (infants >= 0),
  children_ages integer[] not null default '{}',
  currency text not null default 'EUR' check (currency ~ '^[A-Z]{3}$'),
  total_amount numeric(12,2),
  nightly_rates jsonb not null default '{}'::jsonb check (jsonb_typeof(nightly_rates) = 'object'),
  services jsonb not null default '[]'::jsonb check (jsonb_typeof(services) = 'array'),
  taxes jsonb not null default '[]'::jsonb check (jsonb_typeof(taxes) = 'array'),
  ota_commission numeric(12,2),
  payment_collect text check (payment_collect in ('property', 'ota')),
  payment_type text,
  guest_first_name text,
  guest_last_name text,
  guest_email text,
  guest_phone text,
  guest_country text,
  guest_language text,
  guest_notes text,
  internal_notes text check (internal_notes is null or length(internal_notes) <= 4000),
  guest_access_code text unique,                    -- used by guests to identify themselves to the Guardemar agent
  siba_reported boolean not null default false,     -- foreign guest registration submitted
  last_revision_id text,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (departure_date > arrival_date),
  -- Overbooking guard: two active stays can never overlap on the same listing.
  constraint hosting_bookings_no_overlap exclude using gist (
    listing_id with =,
    daterange(arrival_date, departure_date, '[)') with &&
  ) where (status <> 'cancelled')
);

create index hosting_bookings_listing_arrival_idx on public.hosting_bookings (listing_id, arrival_date);
create index hosting_bookings_arrival_idx on public.hosting_bookings (arrival_date) where status <> 'cancelled';

create table public.hosting_booking_guests (
  id uuid primary key default extensions.gen_random_uuid(),
  booking_id uuid not null references public.hosting_bookings(id) on delete cascade,
  first_name text,
  last_name text,
  age integer check (age is null or age between 0 and 120),
  created_at timestamptz not null default now()
);
create index hosting_booking_guests_booking_idx on public.hosting_booking_guests (booking_id);

-- Every inbound message is stored before it is acknowledged (audit + idempotency).
create table public.hosting_booking_revisions (
  revision_id text primary key,
  booking_id uuid references public.hosting_bookings(id) on delete set null,
  source text not null check (source in ('channex', 'ical', 'manual')),
  status text,
  payload jsonb not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  acknowledged_at timestamptz,
  error text
);
create index hosting_booking_revisions_pending_idx on public.hosting_booking_revisions (received_at) where processed_at is null;

create table public.hosting_blocks (
  id uuid primary key default extensions.gen_random_uuid(),
  listing_id uuid not null references public.hosting_listings(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  reason text not null default 'owner' check (reason in ('owner', 'maintenance', 'other')),
  notes text check (notes is null or length(notes) <= 1000),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check (end_date > start_date)
);
create index hosting_blocks_listing_idx on public.hosting_blocks (listing_id, start_date);

create trigger hosting_listings_set_updated_at before update on public.hosting_listings
for each row execute function private.set_updated_at();
create trigger hosting_channels_set_updated_at before update on public.hosting_channels
for each row execute function private.set_updated_at();
create trigger hosting_bookings_set_updated_at before update on public.hosting_bookings
for each row execute function private.set_updated_at();

alter table public.hosting_listings enable row level security;
alter table public.hosting_channels enable row level security;
alter table public.hosting_bookings enable row level security;
alter table public.hosting_booking_guests enable row level security;
alter table public.hosting_booking_revisions enable row level security;
alter table public.hosting_blocks enable row level security;

-- Staff read access only; all writes go through the hosting server functions.
create policy hosting_listings_staff_read on public.hosting_listings for select to authenticated using (private.is_staff());
create policy hosting_channels_staff_read on public.hosting_channels for select to authenticated using (private.is_staff());
create policy hosting_bookings_staff_read on public.hosting_bookings for select to authenticated using (private.is_staff());
create policy hosting_booking_guests_staff_read on public.hosting_booking_guests for select to authenticated using (private.is_staff());
create policy hosting_booking_revisions_staff_read on public.hosting_booking_revisions for select to authenticated using (private.is_staff());
create policy hosting_blocks_staff_read on public.hosting_blocks for select to authenticated using (private.is_staff());
