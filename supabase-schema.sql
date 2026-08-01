-- Run this in the Supabase SQL editor (Project -> SQL Editor -> New query)
-- to create the tables the backend expects.

create extension if not exists "uuid-ossp";

create table if not exists users (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  pin_hash text,
  blood_group text,
  medical_notes text,
  created_at timestamptz not null default now()
);

create table if not exists emergency_contacts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  name text not null,
  phone text not null,
  created_at timestamptz not null default now()
);

create index if not exists emergency_contacts_user_id_idx
  on emergency_contacts (user_id);

create table if not exists incidents (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists live_locations (
  id bigserial primary key,
  incident_id text not null references incidents(id) on delete cascade,
  lat float8 not null,
  lng float8 not null,
  ts timestamptz not null default now()
);

create index if not exists live_locations_incident_id_idx
  on live_locations (incident_id);

-- Row Level Security: enabled by default on new Supabase projects.
-- The backend uses the SERVICE ROLE key, which bypasses RLS, so no
-- policies are required for the server to read/write. If you later
-- want a family/responder web view to read incidents directly from
-- the browser with the anon key, add read-only policies here, e.g.:
--
-- alter table incidents enable row level security;
-- alter table live_locations enable row level security;
-- alter table users enable row level security;
-- alter table emergency_contacts enable row level security;
-- create policy "read own incident" on incidents for select using (true);
--
-- Note: user passwords are hashed with bcrypt (never stored in plain text)
-- and all auth/contacts routes in server.js are server-side only, gated by
-- the JWT issued at login — the anon key is never used for these tables.
