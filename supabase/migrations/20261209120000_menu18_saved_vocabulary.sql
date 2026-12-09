-- Menu 18 vocabulary bank (AI BOT, BẠN HỌC ĐỒNG HÀNH).
-- Separate from the personal document library and from OCR storage.
-- Each row belongs to exactly one account (user_id = auth.uid()).
-- Not applied automatically: run this once in the Supabase SQL editor for the project
-- before deploying the frontend that uses table menu18_saved_vocabulary.
-- Idempotent: safe to re-run. Does not touch any existing table.

create table if not exists public.menu18_saved_vocabulary (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  hanzi       text not null check (char_length(hanzi) between 1 and 60),
  traditional text not null default '' check (char_length(traditional) <= 60),
  pinyin      text not null default '' check (char_length(pinyin) <= 200),
  meaning     text not null default '' check (char_length(meaning) <= 1000),
  created_at  timestamptz not null default now(),
  constraint menu18_saved_vocabulary_user_hanzi_key unique (user_id, hanzi)
);

create index if not exists menu18_saved_vocabulary_user_created_idx
  on public.menu18_saved_vocabulary (user_id, created_at);

alter table public.menu18_saved_vocabulary enable row level security;

revoke all on public.menu18_saved_vocabulary from anon;
revoke all on public.menu18_saved_vocabulary from authenticated;
revoke all on public.menu18_saved_vocabulary from public;
grant select, insert, delete on public.menu18_saved_vocabulary to authenticated;

drop policy if exists "menu18 vocabulary select own" on public.menu18_saved_vocabulary;
create policy "menu18 vocabulary select own"
  on public.menu18_saved_vocabulary
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "menu18 vocabulary insert own" on public.menu18_saved_vocabulary;
create policy "menu18 vocabulary insert own"
  on public.menu18_saved_vocabulary
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "menu18 vocabulary delete own" on public.menu18_saved_vocabulary;
create policy "menu18 vocabulary delete own"
  on public.menu18_saved_vocabulary
  for delete to authenticated
  using (auth.uid() = user_id);

-- No update policy: entries are added or removed, not edited in place.