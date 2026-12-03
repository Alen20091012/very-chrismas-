-- Secret Santa Premium: схема, RLS, закрытая таблица пар.
create extension if not exists pgcrypto;

create type room_status as enum ('open','closed','drawn');

create table rooms (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  organizer_name text not null,
  description text check (char_length(description) <= 1000),
  budget numeric(10,2) check (budget >= 0),
  currency text not null default 'RUB',
  max_participants int not null check (max_participants between 3 and 200),
  exchange_date date not null,
  registration_deadline date not null,
  rules text check (char_length(rules) <= 2000),
  registration_open boolean not null default true,
  status room_status not null default 'open',
  created_at timestamptz not null default now(),
  check (registration_deadline <= exchange_date)
);

create table participants (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  email_hash text not null,                -- sha256(lower(email)), защита от дублей
  avatar_url text,
  joined_at timestamptz not null default now(),
  unique (room_id, user_id),
  unique (room_id, email_hash)
);

-- Только хэш токена. Сам токен показывается один раз при создании.
create table invitations (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  token_hash text not null unique,
  single_use boolean not null default false,
  used_at timestamptz,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table forbidden_pairs (
  room_id uuid not null references rooms(id) on delete cascade,
  a uuid not null references participants(id) on delete cascade,
  b uuid not null references participants(id) on delete cascade,
  primary key (room_id, a, b), check (a <> b)
);

create table wishlists (
  participant_id uuid primary key references participants(id) on delete cascade,
  wishes text, interests text, hobbies text, favorite_categories text,
  unwanted text, gift_ideas text, extra text,
  updated_at timestamptz not null default now()
);

-- Пары. Ни один клиентский ключ не имеет к ней доступа.
create table assignments (
  room_id uuid not null references rooms(id) on delete cascade,
  santa_id uuid not null references participants(id) on delete cascade,
  recipient_id uuid not null references participants(id) on delete cascade,
  primary key (room_id, santa_id),
  unique (room_id, recipient_id), check (santa_id <> recipient_id)
);

create table encryption_public_keys (
  participant_id uuid primary key references participants(id) on delete cascade,
  public_key jsonb not null,              -- ECDH P-256, JWK. Приватный ключ остаётся на устройстве
  created_at timestamptz not null default now()
);

-- Канал идентифицируется santa_id (пара один Санта - один получатель), без имён.
create table chat_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  channel_santa_id uuid not null references participants(id) on delete cascade,
  from_santa boolean not null,
  ciphertext text not null, iv text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms(id) on delete cascade,
  participant_id uuid references participants(id) on delete cascade,
  kind text not null, sent_at timestamptz, created_at timestamptz not null default now()
);

create index on participants(room_id);
create index on chat_messages(channel_santa_id, created_at);

-- ---------- RLS ----------
alter table rooms enable row level security;
alter table participants enable row level security;
alter table invitations enable row level security;
alter table forbidden_pairs enable row level security;
alter table wishlists enable row level security;
alter table assignments enable row level security;
alter table encryption_public_keys enable row level security;
alter table chat_messages enable row level security;
alter table notifications enable row level security;

-- Закрытые таблицы: RLS включён, политик нет, права отозваны.
revoke all on assignments, invitations, notifications, chat_messages from anon, authenticated;
revoke all on assignments from public;

create function is_member(r uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from participants where room_id = r and user_id = auth.uid()) $$;

create policy rooms_organizer on rooms for all to authenticated
  using (organizer_id = auth.uid() and status <> 'drawn')
  with check (organizer_id = auth.uid());
create policy rooms_read on rooms for select to authenticated
  using (organizer_id = auth.uid() or is_member(id));

create policy participants_read on participants for select to authenticated
  using (is_member(room_id) or room_id in (select id from rooms where organizer_id = auth.uid()));
create policy participants_update_own on participants for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Пожелания: только владелец. Санта читает их через функцию ниже, организатор не читает вообще.
create policy wishlists_own on wishlists for all to authenticated
  using (participant_id in (select id from participants where user_id = auth.uid()))
  with check (participant_id in (select id from participants where user_id = auth.uid())
              and not exists (select 1 from participants p join rooms r on r.id = p.room_id
                              where p.id = participant_id and r.status = 'drawn'));

create policy keys_read on encryption_public_keys for select to authenticated
  using (participant_id in (select id from participants where is_member(room_id)));
create policy keys_write on encryption_public_keys for insert to authenticated
  with check (participant_id in (select id from participants where user_id = auth.uid()));

-- Санта видит только карточку СВОЕГО получателя. Имя и аватар включены, email нет.
create function get_my_recipient(r uuid) returns table (
  display_name text, avatar_url text, wishes text, interests text, hobbies text,
  favorite_categories text, unwanted text, gift_ideas text, extra text, recipient_public_key jsonb
) language sql stable security definer set search_path = public as $$
  select p.display_name, p.avatar_url, w.wishes, w.interests, w.hobbies, w.favorite_categories,
         w.unwanted, w.gift_ideas, w.extra, k.public_key
  from assignments a
  join participants me on me.id = a.santa_id and me.user_id = auth.uid() and me.room_id = r
  join participants p on p.id = a.recipient_id
  left join wishlists w on w.participant_id = p.id
  left join encryption_public_keys k on k.participant_id = p.id
  where a.room_id = r $$;
revoke all on function get_my_recipient(uuid) from public;
grant execute on function get_my_recipient(uuid) to authenticated;
