-- ============================================================
-- VibeCity — Supabase schema, access rules and realtime
--
-- Run supabase/setup.sql (this file + seed data) once in the
-- Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run again: nothing is dropped, seed rows that
-- already exist are skipped, policies are recreated.
-- ============================================================

-- ---------- Tables ----------

create table if not exists public.profiles (
    id          uuid primary key references auth.users (id) on delete cascade,
    name        text not null check (char_length(btrim(name)) between 2 and 40),
    -- https URL or a small data: URL (the app crops uploads to 128x128 JPEG)
    avatar      text check (
                    avatar is null
                    or (char_length(avatar) <= 60000
                        and (avatar ~ '^https://' or avatar ~ '^data:image/(png|jpeg|webp|gif);base64,'))),
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now()
);

-- Who may edit places and events. Rows are added by hand (see README).
create table if not exists public.admins (
    user_id     uuid primary key references auth.users (id) on delete cascade,
    role        text not null check (role in ('owner', 'editor')),
    created_at  timestamptz not null default now()
);

-- Places and time-limited events live in one table: the map treats them alike.
create table if not exists public.places (
    id          uuid primary key default gen_random_uuid(),
    kind        text not null default 'place' check (kind in ('place', 'event')),
    name        text not null check (char_length(btrim(name)) between 1 and 120),
    category    text not null check (category in ('Развлечения', 'Еда', 'Парк', 'Культура', 'Шопинг')),
    lat         double precision not null check (lat between 41.15 and 41.45),
    lng         double precision not null check (lng between 69.05 and 69.5),
    description text not null default '' check (char_length(description) <= 1000),
    image       text not null default '' check (image = '' or image ~ '^https?://'),
    -- starting counts carried over from the original demo data
    seed_fire   integer not null default 0 check (seed_fire >= 0),
    seed_dead   integer not null default 0 check (seed_dead >= 0),
    seed_crying integer not null default 0 check (seed_crying >= 0),
    venue_id    uuid references public.places (id) on delete cascade,
    expires_at  timestamptz,
    created_by  uuid default auth.uid() references auth.users (id) on delete set null,
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now(),
    constraint places_event_expires check (kind = 'place' or expires_at is not null)
);

create unique index if not exists places_place_name_key on public.places (lower(name)) where kind = 'place';
create index if not exists places_expires_idx on public.places (expires_at) where kind = 'event';

-- One vote per person per place; changing your mind updates the row.
create table if not exists public.votes (
    place_id    uuid not null references public.places (id) on delete cascade,
    user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
    vibe        text not null check (vibe in ('fire', 'dead', 'crying')),
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now(),
    primary key (place_id, user_id)
);

create index if not exists votes_updated_idx on public.votes (updated_at desc);

create table if not exists public.messages (
    id          bigint generated always as identity primary key,
    place_id    uuid not null references public.places (id) on delete cascade,
    user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
    text        text not null check (char_length(btrim(text)) between 1 and 200),
    created_at  timestamptz not null default now()
);

create index if not exists messages_place_idx on public.messages (place_id, created_at desc);

-- ---------- Helpers ----------

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
    new.updated_at := now();
    return new;
end $$;

drop trigger if exists profiles_updated on public.profiles;
create trigger profiles_updated before update on public.profiles
    for each row execute function public.set_updated_at();
drop trigger if exists places_updated on public.places;
create trigger places_updated before update on public.places
    for each row execute function public.set_updated_at();
drop trigger if exists votes_updated on public.votes;
create trigger votes_updated before update on public.votes
    for each row execute function public.set_updated_at();

-- Owner and user of a vote never change after insert
create or replace function public.votes_keep_keys()
returns trigger language plpgsql set search_path = '' as $$
begin
    if new.place_id <> old.place_id or new.user_id <> old.user_id then
        raise exception 'votes: place_id and user_id are immutable';
    end if;
    return new;
end $$;

drop trigger if exists votes_keys on public.votes;
create trigger votes_keys before update on public.votes
    for each row execute function public.votes_keep_keys();

-- Chat rate limit: one message per 3 seconds per person (also enforced in the app)
create or replace function public.messages_rate_limit()
returns trigger language plpgsql set search_path = '' as $$
begin
    if exists (
        select 1 from public.messages m
        where m.user_id = new.user_id and m.created_at > now() - interval '3 seconds'
    ) then
        raise exception 'rate_limited' using errcode = 'P0001';
    end if;
    return new;
end $$;

drop trigger if exists messages_rate on public.messages;
create trigger messages_rate before insert on public.messages
    for each row execute function public.messages_rate_limit();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
    select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path = '' as $$
    select exists (select 1 from public.admins a where a.user_id = auth.uid() and a.role = 'owner');
$$;

-- ---------- Read models ----------

-- Live places: seed counts + real votes, expired events hidden
create or replace view public.places_live with (security_invoker = on) as
select
    p.id, p.kind, p.name, p.category, p.lat, p.lng, p.description, p.image,
    p.venue_id, p.expires_at, p.created_at,
    p.seed_fire   + count(v.*) filter (where v.vibe = 'fire')   as fire,
    p.seed_dead   + count(v.*) filter (where v.vibe = 'dead')   as dead,
    p.seed_crying + count(v.*) filter (where v.vibe = 'crying') as crying,
    greatest(p.updated_at, coalesce(max(v.updated_at), p.updated_at)) as last_update
from public.places p
left join public.votes v on v.place_id = p.id
where p.kind = 'place' or p.expires_at > now()
group by p.id;

-- Activity of the last 24 hours with display names
create or replace view public.feed with (security_invoker = on) as
select v.place_id, p.name as place_name, p.category, v.vibe, v.updated_at, pr.name as user_name
from public.votes v
join public.places p on p.id = v.place_id
left join public.profiles pr on pr.id = v.user_id
where v.updated_at > now() - interval '24 hours'
order by v.updated_at desc
limit 50;

create or replace view public.chat_messages with (security_invoker = on) as
select m.id, m.place_id, m.user_id, m.text, m.created_at, pr.name as user_name, pr.avatar as user_avatar
from public.messages m
left join public.profiles pr on pr.id = m.user_id;

-- ---------- Row level security ----------

alter table public.profiles enable row level security;
alter table public.admins   enable row level security;
alter table public.places   enable row level security;
alter table public.votes    enable row level security;
alter table public.messages enable row level security;

drop policy if exists "profiles are public"      on public.profiles;
drop policy if exists "own profile insert"       on public.profiles;
drop policy if exists "own profile update"       on public.profiles;
create policy "profiles are public" on public.profiles for select using (true);
create policy "own profile insert"  on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "own profile update"  on public.profiles for update to authenticated
    using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "see own admin role" on public.admins;
create policy "see own admin role" on public.admins for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "places are public"    on public.places;
drop policy if exists "admins add places"    on public.places;
drop policy if exists "admins edit places"   on public.places;
drop policy if exists "owner deletes places" on public.places;
create policy "places are public"    on public.places for select using (true);
create policy "admins add places"    on public.places for insert to authenticated with check ((select public.is_admin()));
create policy "admins edit places"   on public.places for update to authenticated
    using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "owner deletes places" on public.places for delete to authenticated using ((select public.is_owner()));

drop policy if exists "votes are public" on public.votes;
drop policy if exists "own vote insert"  on public.votes;
drop policy if exists "own vote update"  on public.votes;
drop policy if exists "own vote delete"  on public.votes;
create policy "votes are public" on public.votes for select using (true);
create policy "own vote insert"  on public.votes for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own vote update"  on public.votes for update to authenticated
    using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own vote delete"  on public.votes for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists "messages are public"     on public.messages;
drop policy if exists "post with a profile"     on public.messages;
drop policy if exists "delete own or moderate"  on public.messages;
create policy "messages are public" on public.messages for select using (true);
create policy "post with a profile" on public.messages for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.profiles pr where pr.id = (select auth.uid()))
);
create policy "delete own or moderate" on public.messages for delete to authenticated
    using (user_id = (select auth.uid()) or (select public.is_admin()));

-- ---------- Grants (RLS above decides which rows) ----------

grant usage on schema public to anon, authenticated;
grant select on public.places, public.votes, public.messages, public.profiles,
                public.places_live, public.feed, public.chat_messages to anon, authenticated;
grant select on public.admins to authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.places, public.votes to authenticated;
grant insert, delete on public.messages to authenticated;
grant execute on function public.is_admin(), public.is_owner() to anon, authenticated;

-- ---------- Realtime ----------

do $$
declare t text;
begin
    foreach t in array array['places', 'votes', 'messages'] loop
        if not exists (
            select 1 from pg_publication_tables
            where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
        ) then
            execute format('alter publication supabase_realtime add table public.%I', t);
        end if;
    end loop;
end $$;
