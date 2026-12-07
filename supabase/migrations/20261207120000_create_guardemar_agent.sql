-- GUARDEMAR agent (MCP server): guest guides, requests raised through AI agents,
-- and owner sign-in sessions. All writes go through server functions (service role);
-- staff read through RLS.

-- Guest-facing guide for each hosting listing (shown only to verified guests).
create table public.hosting_guest_guides (
  listing_id uuid primary key references public.hosting_listings(id) on delete cascade,
  welcome_message text check (welcome_message is null or length(welcome_message) <= 4000),
  meeting_point text check (meeting_point is null or length(meeting_point) <= 2000),
  directions text check (directions is null or length(directions) <= 4000),
  directions_url text check (directions_url is null or directions_url ~ '^https://'),
  parking text check (parking is null or length(parking) <= 2000),
  wifi_network text check (wifi_network is null or length(wifi_network) <= 120),
  wifi_password text check (wifi_password is null or length(wifi_password) <= 120),
  house_guide text check (house_guide is null or length(house_guide) <= 12000),
  house_rules text check (house_rules is null or length(house_rules) <= 6000),
  pool_and_outdoor text check (pool_and_outdoor is null or length(pool_and_outdoor) <= 4000),
  waste_and_recycling text check (waste_and_recycling is null or length(waste_and_recycling) <= 2000),
  checkout_instructions text check (checkout_instructions is null or length(checkout_instructions) <= 4000),
  recommendations jsonb not null default '[]'::jsonb check (jsonb_typeof(recommendations) = 'array'),
  emergency_notes text check (emergency_notes is null or length(emergency_notes) <= 2000),
  updated_at timestamptz not null default now()
);
create trigger hosting_guest_guides_set_updated_at before update on public.hosting_guest_guides
for each row execute function private.set_updated_at();

-- Everything a prospect, owner or guest asks for through the agent.
create table public.agent_requests (
  id uuid primary key default extensions.gen_random_uuid(),
  reference text not null unique default ('GAR-' || upper(substr(replace(extensions.gen_random_uuid()::text, '-', ''), 1, 8))),
  origin text not null check (origin in ('public', 'owner', 'guest')),
  kind text not null check (kind in ('proposal', 'service', 'issue', 'extra', 'message', 'arrival_time', 'block')),
  category text check (category is null or length(category) <= 80),
  urgency text not null default 'normal' check (urgency in ('normal', 'urgent', 'emergency')),
  status text not null default 'new' check (status in ('new', 'acknowledged', 'in_progress', 'closed')),
  booking_id uuid references public.hosting_bookings(id) on delete set null,
  listing_id uuid references public.hosting_listings(id) on delete set null,
  property_id uuid references public.properties(id) on delete set null,
  client_id uuid references public.clients(id) on delete set null,
  contact_name text check (contact_name is null or length(contact_name) <= 200),
  contact_email text check (contact_email is null or length(contact_email) <= 254),
  contact_phone text check (contact_phone is null or length(contact_phone) <= 50),
  details text not null check (length(details) between 1 and 6000),
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  staff_notes text check (staff_notes is null or length(staff_notes) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  closed_at timestamptz
);
create index agent_requests_queue_idx on public.agent_requests (status, created_at desc);
create index agent_requests_booking_idx on public.agent_requests (booking_id);
create index agent_requests_property_idx on public.agent_requests (property_id);
create trigger agent_requests_set_updated_at before update on public.agent_requests
for each row execute function private.set_updated_at();

-- Owner sign-in for the agent: one-time email code, then a hashed bearer token.
create table public.owner_agent_sessions (
  id uuid primary key default extensions.gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  code_hash text,
  code_expires_at timestamptz,
  failed_attempts integer not null default 0,
  token_hash text unique,
  token_expires_at timestamptz,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);
create index owner_agent_sessions_client_idx on public.owner_agent_sessions (client_id, created_at desc);

alter table public.hosting_guest_guides enable row level security;
alter table public.agent_requests enable row level security;
alter table public.owner_agent_sessions enable row level security;

create policy hosting_guest_guides_staff_read on public.hosting_guest_guides for select to authenticated using (private.is_staff());
create policy agent_requests_staff_read on public.agent_requests for select to authenticated using (private.is_staff());
-- owner_agent_sessions: no policies; server functions only.
