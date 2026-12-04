-- =====================================================================
-- RICKSHAW RUSH – Online-Bestenliste
-- Einmal im Supabase-Dashboard unter "SQL Editor" einfügen und "Run" drücken.
-- =====================================================================

create table if not exists public.scores (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  name        text    not null check (char_length(name) between 2 and 16),
  mode        text    not null check (mode in ('waswere', 'participle', 'pastperfect')),
  score       integer not null check (score between 0 and 200000),
  correct     integer not null default 0 check (correct between 0 and 1000),
  wrong       integer not null default 0 check (wrong between 0 and 1000),
  best_streak integer not null default 0 check (best_streak between 0 and 1000),
  skin        text    not null default 'classic' check (char_length(skin) <= 20),
  class_code  text    not null default '' check (char_length(class_code) <= 16),
  mistakes    text    not null default '' check (char_length(mistakes) <= 400)
);

create index if not exists scores_lookup on public.scores (class_code, mode, score desc);
create index if not exists scores_recent on public.scores (class_code, created_at desc);

-- Zugriffsregeln: Jeder darf Punkte eintragen und lesen – aber nichts ändern oder löschen.
alter table public.scores enable row level security;

drop policy if exists "read scores" on public.scores;
create policy "read scores" on public.scores for select to anon using (true);

drop policy if exists "insert scores" on public.scores;
create policy "insert scores" on public.scores for insert to anon with check (true);

grant select, insert on public.scores to anon;

-- ---------------------------------------------------------------------
-- Nützliche Befehle für später (einzeln ausführen):
--
-- Unpassenden Spielernamen löschen:
--   delete from public.scores where name = 'BÖSERNAME';
--
-- Bestenliste einer Klasse zurücksetzen:
--   delete from public.scores where class_code = '9b';
--
-- Alles löschen (z. B. am Schuljahresende):
--   truncate public.scores;
-- ---------------------------------------------------------------------
