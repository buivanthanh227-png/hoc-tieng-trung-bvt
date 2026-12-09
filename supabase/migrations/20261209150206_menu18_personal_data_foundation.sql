-- Menu 18 stage 3: per-user profile and persistent conversation storage.
-- Auth is Supabase Auth; all client access is restricted by owner-scoped RLS.

create table if not exists public.menu18_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  learner_level text,
  learning_goals text,
  weekly_schedule jsonb not null default '{}'::jsonb,
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.menu18_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Cuộc trò chuyện mới',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  constraint menu18_conversations_id_user_unique unique (id, user_id),
  constraint menu18_conversations_title_length check (char_length(title) between 1 and 160)
);

create table if not exists public.menu18_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  status text not null default 'complete' check (status in ('pending','complete','failed')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint menu18_messages_conversation_owner_fk
    foreign key (conversation_id, user_id)
    references public.menu18_conversations(id, user_id) on delete cascade,
  constraint menu18_messages_content_length check (char_length(content) between 1 and 30000)
);

create index if not exists menu18_conversations_owner_updated_idx
  on public.menu18_conversations(user_id, updated_at desc);
create index if not exists menu18_messages_owner_conversation_created_idx
  on public.menu18_messages(user_id, conversation_id, created_at);

create or replace function public.menu18_touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists menu18_profiles_touch_updated_at on public.menu18_profiles;
create trigger menu18_profiles_touch_updated_at
before update on public.menu18_profiles
for each row execute function public.menu18_touch_updated_at();

drop trigger if exists menu18_conversations_touch_updated_at on public.menu18_conversations;
create trigger menu18_conversations_touch_updated_at
before update on public.menu18_conversations
for each row execute function public.menu18_touch_updated_at();

alter table public.menu18_profiles enable row level security;
alter table public.menu18_conversations enable row level security;
alter table public.menu18_messages enable row level security;

create policy menu18_profiles_select_own on public.menu18_profiles
for select to authenticated using ((select auth.uid()) = user_id);
create policy menu18_profiles_insert_own on public.menu18_profiles
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy menu18_profiles_update_own on public.menu18_profiles
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy menu18_profiles_delete_own on public.menu18_profiles
for delete to authenticated using ((select auth.uid()) = user_id);

create policy menu18_conversations_select_own on public.menu18_conversations
for select to authenticated using ((select auth.uid()) = user_id);
create policy menu18_conversations_insert_own on public.menu18_conversations
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy menu18_conversations_update_own on public.menu18_conversations
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy menu18_conversations_delete_own on public.menu18_conversations
for delete to authenticated using ((select auth.uid()) = user_id);

create policy menu18_messages_select_own on public.menu18_messages
for select to authenticated using ((select auth.uid()) = user_id);
create policy menu18_messages_insert_own on public.menu18_messages
for insert to authenticated with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.menu18_conversations c
    where c.id = conversation_id and c.user_id = (select auth.uid())
  )
);
create policy menu18_messages_update_own on public.menu18_messages
for update to authenticated using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.menu18_conversations c
    where c.id = conversation_id and c.user_id = (select auth.uid())
  )
);
create policy menu18_messages_delete_own on public.menu18_messages
for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.menu18_profiles to authenticated;
grant select, insert, update, delete on public.menu18_conversations to authenticated;
grant select, insert, update, delete on public.menu18_messages to authenticated;
revoke all on public.menu18_profiles from anon;
revoke all on public.menu18_conversations from anon;
revoke all on public.menu18_messages from anon;
