-- OAuth 2.1 for the Guardemar MCP server (owner tools).
-- Owners sign in with their existing Guardemar portal account; AI assistants
-- (ChatGPT, Claude…) register as public clients (dynamic client registration)
-- and use authorization code + PKCE (S256). Codes and tokens are stored hashed.
-- Server functions only (service role): RLS on, no policies.

drop table if exists public.owner_agent_sessions;

create table public.oauth_clients (
  client_id text primary key,
  client_name text check (client_name is null or length(client_name) <= 200),
  redirect_uris text[] not null check (cardinality(redirect_uris) between 1 and 10),
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

create table public.oauth_authorization_codes (
  code_hash text primary key,
  client_id text not null references public.oauth_clients(client_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  redirect_uri text not null,
  code_challenge text not null,
  resource text,
  scope text,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.oauth_tokens (
  id uuid primary key default extensions.gen_random_uuid(),
  client_id text not null references public.oauth_clients(client_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  access_hash text not null unique,
  access_expires_at timestamptz not null,
  refresh_hash text unique,
  refresh_expires_at timestamptz,
  resource text,
  scope text,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);
create index oauth_tokens_user_idx on public.oauth_tokens (user_id);

alter table public.oauth_clients enable row level security;
alter table public.oauth_authorization_codes enable row level security;
alter table public.oauth_tokens enable row level security;
