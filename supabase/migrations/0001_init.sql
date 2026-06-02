-- profiles: one row per auth user, holds onboarding data
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text default '',
  about text default '',
  avatar_url text,
  lang text not null default 'es' check (lang in ('es','en')),
  created_at timestamptz not null default now()
);

-- meetings: one row per meeting
create table meetings (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,

  -- processing lifecycle
  status text not null default 'pending'
    check (status in ('pending','transcribing','extracting','done','error')),
  status_step int not null default 0,
  error_msg text,

  -- audio
  audio_path text,
  duration_secs int,
  duration text,

  -- content (filled by extraction; bilingual)
  title_es text, title_en text,
  summary_es text, summary_en text,
  key_points_es jsonb, key_points_en jsonb,
  next_steps_es jsonb, next_steps_en jsonb,
  tags_es jsonb, tags_en jsonb,
  transcript_es jsonb, transcript_en jsonb,
  sentiment text check (sentiment in ('pos','neu','warn')),
  meeting_date date,

  client_name text default '', client_company text default '',
  client_role text default '', client_email text default '',
  client_phone text default '',

  context text default '',
  loaded date not null default current_date,
  is_new boolean not null default true,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index meetings_owner_loaded_idx on meetings (owner, loaded desc);

-- updated_at trigger so we keep it fresh on every UPDATE
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger meetings_set_updated_at
  before update on meetings
  for each row execute function set_updated_at();

-- RLS: every user only sees their own rows
alter table profiles enable row level security;
alter table meetings enable row level security;

create policy "profiles_owner" on profiles for all
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "meetings_owner" on meetings for all
  using (owner = auth.uid())
  with check (owner = auth.uid());
