-- Enable required extensions
create extension if not exists pgcrypto;

-- 1) Tables

-- families
create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null,          -- maps to auth.uid()
  email text unique not null,
  created_at timestamptz default now(),
  plan_active boolean default false,
  plan_expires_at timestamptz
);

-- children
create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  display_name text not null,
  age int,
  interests text,
  created_at timestamptz default now()
);

-- wishlist_items
create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  raw_text text not null,
  status text default 'pending', -- ('pending','purchased','rejected')
  notes_parent text,
  created_at timestamptz default now()
);

-- optional chat log for debugging/QA
create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid,  -- nullable until selected
  role text,      -- 'child_assistant'
  message_user text,
  message_assistant text,
  created_at timestamptz default now()
);

-- 2) RLS
alter table public.families enable row level security;
alter table public.children enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.chat_sessions enable row level security;

-- families policies
drop policy if exists "families_select_own" on public.families;
create policy "families_select_own" on public.families
  for select using (auth.uid() = user_id);

drop policy if exists "families_insert_self" on public.families;
create policy "families_insert_self" on public.families
  for insert with check (auth.uid() = user_id);

drop policy if exists "families_update_own" on public.families;
create policy "families_update_own" on public.families
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- children policies (scoped by owning family)
drop policy if exists "children_rw_by_family" on public.children;
create policy "children_rw_by_family" on public.children
  for all using (
    exists (
      select 1 from public.families f
      where f.id = children.family_id and f.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.families f
      where f.id = family_id and f.user_id = auth.uid()
    )
  );

-- wishlist_items policies (scoped by owning family)
drop policy if exists "wishlist_rw_by_family" on public.wishlist_items;
create policy "wishlist_rw_by_family" on public.wishlist_items
  for all using (
    exists (
      select 1 from public.families f
      where f.id = wishlist_items.family_id and f.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.families f
      where f.id = family_id and f.user_id = auth.uid()
    )
  );

-- chat_sessions policies (scoped by owning family)
drop policy if exists "chat_rw_by_family" on public.chat_sessions;
create policy "chat_rw_by_family" on public.chat_sessions
  for all using (
    exists (
      select 1 from public.families f
      where f.id = chat_sessions.family_id and f.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.families f
      where f.id = family_id and f.user_id = auth.uid()
    )
  );

-- Helpful indexes
create index if not exists idx_children_family_id on public.children(family_id);
create index if not exists idx_wishlist_family_child on public.wishlist_items(family_id, child_id);
create index if not exists idx_chat_family_created on public.chat_sessions(family_id, created_at desc);

-- 3) Minimal RLS policies as specified

-- Ensure RLS is enabled (idempotent)
alter table public.families enable row level security;
alter table public.children enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.chat_sessions enable row level security;

-- Drop previous policies to avoid duplicates
drop policy if exists "families read own" on public.families;
drop policy if exists "families update own" on public.families;
drop policy if exists "children read own" on public.children;
drop policy if exists "children write own" on public.children;
drop policy if exists "children update own" on public.children;
drop policy if exists "wishlist read own" on public.wishlist_items;
drop policy if exists "wishlist write own" on public.wishlist_items;
drop policy if exists "wishlist update own" on public.wishlist_items;
drop policy if exists "chat read own" on public.chat_sessions;
drop policy if exists "chat write own" on public.chat_sessions;

-- Families: owner can select/update their row
create policy "families read own"
on public.families for select
using (auth.uid() = user_id);

create policy "families update own"
on public.families for update
using (auth.uid() = user_id);

-- Children: only if you own the family
create policy "children read own"
on public.children for select
using (
  exists (
    select 1 from public.families f where f.id = family_id and f.user_id = auth.uid()
  )
);

create policy "children write own"
on public.children for insert with check (
  exists (
    select 1 from public.families f where f.id = family_id and f.user_id = auth.uid()
  )
);

create policy "children update own"
on public.children for update using (
  exists (
    select 1 from public.families f where f.id = family_id and f.user_id = auth.uid()
  )
);

-- Wishlist items
create policy "wishlist read own"
on public.wishlist_items for select
using (
  exists (
    select 1 from public.families f where f.id = family_id and f.user_id = auth.uid()
  )
);

create policy "wishlist write own"
on public.wishlist_items for insert with check (
  exists (
    select 1 from public.families f where f.id = family_id and f.user_id = auth.uid()
  )
);

create policy "wishlist update own"
on public.wishlist_items for update using (
  exists (
    select 1 from public.families f where f.id = family_id and f.user_id = auth.uid()
  )
);

-- Chat sessions
create policy "chat read own"
on public.chat_sessions for select
using (
  exists (
    select 1 from public.families f where f.id = family_id and f.user_id = auth.uid()
  )
);

create policy "chat write own"
on public.chat_sessions for insert with check (
  exists (
    select 1 from public.families f where f.id = family_id and f.user_id = auth.uid()
  )
);


