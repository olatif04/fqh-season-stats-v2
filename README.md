# FQH Season Stats App

Production-ready Vite + React + Supabase app for tracking FQH games and season stats.

## What it does

- saves every game to Supabase
- auto-calculates team score from player goals only
- same person can be a player in one game and a goalie in another
- tracks one combined season points total
- goalie points rule:
  - 5 base points
  - plus assists
  - plus winning margin if the goalie won
- editable games
- game archive
- season stats sorting and filtering
- name autosuggest from previously entered names
- PNG export for season stats and individual game recaps
- custom export colors
- logo support

## Logo

Put your square PNG logo at:

`public/logo.png`

That filename is already wired into the app.

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

## Environment variables

Add these in `.env` locally and in Vercel project settings:

```env
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-publishable-key
```

## Database setup

Run this SQL in the Supabase SQL editor:

```sql
create extension if not exists pgcrypto;

create table if not exists games (
  id uuid primary key default gen_random_uuid(),
  game_date date not null,
  notes text default '',
  created_at timestamptz not null default now()
);

create table if not exists game_entries (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references games(id) on delete cascade,
  name text not null,
  team text not null check (team in ('Red', 'Blue')),
  role text not null check (role in ('player', 'goalie')),
  goals integer not null default 0,
  assists integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_game_entries_game_id on game_entries(game_id);
create index if not exists idx_game_entries_name on game_entries(name);
```

## Row level security

Use this if you want the app to work immediately with the publishable key.

```sql
alter table games enable row level security;
alter table game_entries enable row level security;

drop policy if exists "public read games" on games;
drop policy if exists "public insert games" on games;
drop policy if exists "public update games" on games;
drop policy if exists "public delete games" on games;
drop policy if exists "public read game_entries" on game_entries;
drop policy if exists "public insert game_entries" on game_entries;
drop policy if exists "public update game_entries" on game_entries;
drop policy if exists "public delete game_entries" on game_entries;

create policy "public read games"
on games for select
to anon
using (true);

create policy "public insert games"
on games for insert
to anon
with check (true);

create policy "public update games"
on games for update
to anon
using (true);

create policy "public delete games"
on games for delete
to anon
using (true);

create policy "public read game_entries"
on game_entries for select
to anon
using (true);

create policy "public insert game_entries"
on game_entries for insert
to anon
with check (true);

create policy "public update game_entries"
on game_entries for update
to anon
using (true);

create policy "public delete game_entries"
on game_entries for delete
to anon
using (true);
```

## Vercel settings

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`

## Notes on stat logic

- team scores = sum of player goals only
- goalie goals are ignored
- goalie assists count
- season assists column includes assists from both players and goalies
- season points includes:
  - player goals + player assists
  - goalie rule: `5 + assists + winning margin if win`
- PPG = total points / total appearances

