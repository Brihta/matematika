-- Brihta-MAT — album, cekini in lik (gamifikacija, 1. del: jedro)
--
-- ZAKAJ: učenci zbirajo sličice za pravo znanje, sličice prinesejo cekine,
-- cekini kupijo opremo za sezonski lik (jesen: vitez/vitezinja). Zasnova in
-- vse odločitve so v gamifikacija/README.md (lokalno, ni na GitHubu).
--
-- VSE ODLOČA STREŽNIK. Aplikacija nikoli ne pošlje "daj mi 20 cekinov" ali
-- "imam sličico 7 ×". Pošlje samo odgovore (to že počne), ta datoteka pa iz
-- njih sama ugotovi, katere sličice so zaslužene, in sama vodi cekine, cene
-- in nakupe. Ključ v script.js je javen, zato do tabel ni neposrednega
-- dostopa (RLS brez pravil) — vse gre prek funkcij spodaj, kot povsod drugje.
--
-- V TEM DELU: sezone, strani Poštevanke, Zvestoba, Tekmovanje, Bitka,
-- Pogum, cekini, trgovina, videz lika, vojaška služba, cilj razreda.
-- Tekmovanje ima svoj zapis po učencu (comp_rounds): javna lestvica
-- "scores" ni vezana na učenca, zato sličice ne gradijo na njej.
--
-- Zahteva: supabase_racuni.sql (tabela fact_stats).
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat). Varno jo je
-- zagnati večkrat: tabele se ne podvojijo, katalog se posodobi.

-- ══════════════════════════════════════════════════════════════════════════
-- 1. KATALOG (sezone, liki, sličice, predmeti) — ureja samo učitelj v SQL
-- ══════════════════════════════════════════════════════════════════════════

create table if not exists seasons (
  id       smallint primary key,
  name     text not null,
  char_id  text not null,          -- lik sezone za nove učence
  starts   date,                   -- null = še ni začela
  ends     date not null
);

create table if not exists game_chars (
  id      text primary key,        -- 'vitez', 'carovnik'
  season  smallint not null        -- od katere sezone je na voljo
);

-- Šolski dnevi brez pouka (počitnice, prazniki), da niz "dni zapored" ne
-- poči. Sobote in nedelje se izpustijo same. Vadba na prost dan se v niz
-- vseeno šteje (gl. _album_streak). Vpiše se spodaj (šolski koledar).
create table if not exists prosti_dnevi (
  dan  date primary key,
  opis text
);

-- Šolski koledar 2026/27 (delavniki brez pouka; vikendi se izpustijo sami).
-- Informativna dneva 12.–13. 2. sta dneva s poukom.
insert into prosti_dnevi (dan, opis)
select d::date, r.opis
  from (values
    ('2026-10-26', '2026-10-30', 'jesenske počitnice'),
    ('2026-12-24', '2026-12-24', 'pouka prost dan'),
    ('2026-12-25', '2027-01-02', 'božič, novoletne počitnice'),
    ('2027-02-08', '2027-02-08', 'Prešernov dan'),
    ('2027-02-15', '2027-02-19', 'zimske počitnice'),
    ('2027-03-29', '2027-03-29', 'velikonočni ponedeljek'),
    ('2027-04-26', '2027-05-02', 'pouka prost dan, prvomajske počitnice'),
    ('2027-06-25', '2027-08-31', 'dan državnosti, poletne počitnice')
  ) r(od, do_, opis),
  generate_series(r.od::date, r.do_::date, interval '1 day') d
 where extract(isodow from d) < 6
on conflict do nothing;

-- Hitrost: album ob vsakem odprtju bere vadbo (stats) in lestvico dneva (scores).
create index if not exists stats_student_day on stats (student_id, day);
create index if not exists scores_day on scores (day);

-- Sličice. kind določa pravilo:
--   welcome — dobi jo vsak ob prvem obisku sezone
--   table   — poštevanka t, operacija op obvladana v tej sezoni (fact_stats)
--   days    — vsaj n različnih dni vadbe v sezoni (dan = vsaj 10 pravilnih)
--   streak  — vsaj n šolskih dni vadbe zapored v sezoni
--   comp_first   — vsaj eno tekmovanje v sezoni
--   comp_score   — najboljša igra v sezoni vsaj n točk
--   comp_records — n-krat izboljšan osebni rekord v sezoni
--   comp_board   — vsaj enkrat med 10 najboljšimi dneva (lestvica)
--   battle_first  — vsaj ena odigrana bitka
--   battle_count  — vsaj n odigranih bitk
--   battle_podium — med prvimi tremi v bitki z vsaj 4 igralci
--   battle_mates  — igral z vsaj n različnimi sošolci (prijavljenimi)
--   battle_win    — zmaga v bitki (vsaj 2 igralca)
--   battle_host   — gostitelj bitke z vsaj 3 igralci
create table if not exists album_stickers (
  season  smallint not null references seasons(id),
  id      text     not null,
  page    text     not null,       -- 'post', 'zve' (2. del: 'tek', 'bit', 'pog')
  kind    text     not null,
  t       smallint,
  op      text check (op in ('x', 'd')),
  n       int,
  primary key (season, id)
);

-- Pravilo za vrste sličic (tudi za tabelo, ustvarjeno s prejšnjo različico).
alter table album_stickers drop constraint if exists album_stickers_kind_check;
alter table album_stickers add constraint album_stickers_kind_check check (kind in
  ('welcome', 'table', 'days', 'streak', 'comp_first', 'comp_score', 'comp_records', 'comp_board',
   'battle_first', 'battle_count', 'battle_podium', 'battle_mates', 'battle_win', 'battle_host',
   'pogum_step', 'pogum_weeks', 'pogum_gain', 'pogum_beat'));

-- Predmeti. Cena null = ni naprodaj (nagrada). Cena 0 = dobi ga vsak.
-- char_id null = skupno vsem likom (spremljevalci, svetovi).
create table if not exists items (
  id            text primary key,
  season        smallint not null,
  char_id       text,
  slot          text not null check (slot in ('glava', 'obleka', 'v-roki', 'scit', 'hrbet', 'metla', 'spremljevalec', 'ozadje', 'palica-r', 'palica-v', 'palica-b', 'palica-o', 'palica-u')),   -- metla: 9. 12. 2026 (obstoječa baza: zagon-sql 11); palica-*: 13. 12. 2026 (zagon-sql 14, palica-u 15)
  price         int check (price >= 0),
  reward_season smallint,          -- nagrada za polno stran te sezone …
  reward_page   text               -- … in te strani ('razred' = cilj razreda)
);

-- ══════════════════════════════════════════════════════════════════════════
-- 2. PODATKI UČENCA
-- ══════════════════════════════════════════════════════════════════════════

-- Katerega lika gradi učenec v sezoni (sličice sezone štejejo njemu za čin).
create table if not exists student_season_char (
  student_id uuid     not null references students(id) on delete cascade,
  season     smallint not null references seasons(id),
  char_id    text     not null references game_chars(id),
  primary key (student_id, season)
);

create table if not exists student_stickers (
  student_id uuid     not null references students(id) on delete cascade,
  season     smallint not null,
  sticker_id text     not null,
  state      text     not null default 'pending' check (state in ('pending', 'have')),
  gold       boolean  not null default false,
  earned_at  timestamptz not null default now(),   -- ko je pogoj izpolnjen (v ovojnici)
  stuck_at   timestamptz,                          -- ko jo prilepi (dobi cekine)
  gold_at    timestamptz,
  primary key (student_id, season, sticker_id),
  foreign key (season, sticker_id) references album_stickers(season, id)
);

-- Cekini: vsak premik je ena vrstica, stanje je vsota. Enolični (reason, ref)
-- pomeni, da se ista sličica ali isti nakup nikoli ne šteje dvakrat.
create table if not exists coin_ledger (
  id         bigserial primary key,
  student_id uuid not null references students(id) on delete cascade,
  amount     int  not null,
  reason     text not null check (reason in ('sticker', 'gold', 'buy', 'vojska')),
  ref        text not null,
  created_at timestamptz not null default now(),
  unique (student_id, reason, ref)
);

create table if not exists student_items (
  student_id  uuid not null references students(id) on delete cascade,
  item_id     text not null references items(id),
  source      text not null check (source in ('start', 'buy', 'reward')),
  acquired_at timestamptz not null default now(),
  primary key (student_id, item_id)
);

-- Videz in oblečeno. equip: {"vitez": {"obleka": "oklep", "glava": "celada", …}}
create table if not exists student_avatar (
  student_id  uuid primary key references students(id) on delete cascade,
  form        text not null default 'm' check (form in ('m', 'f')),   -- vitez / vitezinja
  skin        text not null default '#f7d2b4',
  hair        text not null default '#5a3a24',
  eye         text not null default '#4a8a3c',
  style       text not null default 'kratki',
  active_char text,
  equip       jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- Preizkusni način: ti učenci vidijo sezono, še preden jo odpreš za vse.
-- since = od katerega dne se jim šteje vadba (kot začetek sezone).
create table if not exists album_testers (
  student_id uuid primary key references students(id) on delete cascade,
  since      date not null default current_date
);
-- Predogled: preizkuševalec z izbrano sezono vidi to sezono, tudi ko teče druga.
alter table album_testers add column if not exists season smallint references seasons(id);

-- Tekmovanje: vsaka igra prijavljenega učenca. Piše samo add_comp_round, ki
-- preveri, da je rezultat mogoč. Javna lestvica (scores) ostane, kot je.
create table if not exists comp_rounds (
  id         bigserial primary key,
  student_id uuid not null references students(id) on delete cascade,
  day        date not null,
  score      int  not null check (score between 0 and 300),
  correct    int  not null check (correct >= 0),
  wrong      int  not null check (wrong >= 0),
  created_at timestamptz not null default now()
);
create index if not exists comp_rounds_student on comp_rounds (student_id, day);

-- Bitka (supabase_bitka.sql): igralci so doslej le imena in bitke se po
-- 12 urah pobrišejo. student_id poveže igralca z računom — nastavi ga
-- battle_claim, ki ga pokliče naprava, ki ima skrivni žeton igralca.
-- battle_log je trajni dnevnik: zapiše ga baza sama, ko se bitka konča.
alter table battle_players add column if not exists student_id uuid references students(id) on delete set null;
create table if not exists battle_log (
  student_id uuid    not null references students(id) on delete cascade,
  battle_id  uuid    not null,
  round      int     not null,
  day        date    not null,
  place      int     not null,         -- 1 = zmaga (izenačeni delijo mesto)
  players    int     not null,
  host       boolean not null,
  mates      text[]  not null default '{}',   -- uporabniška imena prijavljenih soigralcev
  correct    int     not null,
  wrong      int     not null,
  created_at timestamptz not null default now(),
  primary key (student_id, battle_id, round)
);

-- Frizure (videz je brezplačen). Pravilo tudi za tabelo, ustvarjeno s prejšnjo različico.
alter table student_avatar drop constraint if exists student_avatar_style_check;
alter table student_avatar add constraint student_avatar_style_check
  check (style in ('kratki', 'dolgi', 'kitke', 'cop', 'irokeza', 'viking', 'afro', 'bob', 'figi'));

-- Ali je otrok sam izbral vitez / vitezinja (okno ob prvem obisku se ne ponavlja
-- na novih napravah). Za stare zapise: kdor je spremenil videz, je izbiral.
alter table student_avatar add column if not exists form_chosen boolean not null default false;
update student_avatar set form_chosen = true
 where not form_chosen and (form = 'f' or skin <> '#f7d2b4' or hair <> '#5a3a24'
                            or eye <> '#4a8a3c' or style <> 'kratki');

-- Pogum: najtežja poštevanka, izbrana enkrat na sezono (album_sync). Ostane
-- ista vso sezono, da se trud sešteva. base_* = odgovori v sezoni ob izbiri;
-- napredek šteje samo odgovore po izbiri.
create table if not exists student_pogum (
  student_id uuid     not null references students(id) on delete cascade,
  season     smallint not null,
  t          smallint not null,
  op         text     not null check (op in ('x', 'd')),
  base_n     int      not null,
  base_c     int      not null,
  chosen_on  date     not null,
  primary key (student_id, season)
);

-- Vojaška služba (razdelek 7): cekini za igre in rezultat v bitki.
alter table coin_ledger drop constraint if exists coin_ledger_reason_check;
alter table coin_ledger add constraint coin_ledger_reason_check
  check (reason in ('sticker', 'gold', 'buy', 'vojska'));
alter table battle_log add column if not exists score int;   -- prazno pri bitkah pred vojaško službo

-- Vsaka igra v vojaški službi: rezultat, mera ob igri (prazna = nabor) in plačilo.
create table if not exists vojska_rounds (
  student_id uuid    not null references students(id) on delete cascade,
  kind       text    not null check (kind in ('tek', 'bit')),
  ref        text    not null,          -- tek: comp_rounds.id · bit: battle_id:runda
  day        date    not null,
  score      int     not null,
  measure    numeric,
  coins      int     not null,
  seq        bigserial,                -- vrstni red (več iger v isti milisekundi)
  created_at timestamptz not null default now(),
  primary key (student_id, kind, ref)
);

-- Cilj razreda: ko ga razred doseže, se zapiše tu in ostane dosežen, tudi
-- če se kasneje pridruži nov učenec (cilj raste s številom učencev).
-- Razred = letnik vpisa + oddelek (supabase_generacije.sql), zato velja vse leto.
create table if not exists class_goals (
  season     smallint not null references seasons(id),
  letnik     int      not null,
  oddelek    text     not null,
  reached_at timestamptz not null default now(),
  primary key (season, letnik, oddelek)
);

alter table seasons             enable row level security;
alter table game_chars          enable row level security;
alter table prosti_dnevi        enable row level security;
alter table album_stickers      enable row level security;
alter table items               enable row level security;
alter table student_season_char enable row level security;
alter table student_stickers    enable row level security;
alter table coin_ledger         enable row level security;
alter table student_items       enable row level security;
alter table student_avatar      enable row level security;
alter table album_testers       enable row level security;
alter table comp_rounds         enable row level security;
alter table battle_log          enable row level security;
alter table vojska_rounds       enable row level security;
alter table student_pogum       enable row level security;
alter table class_goals         enable row level security;

-- ══════════════════════════════════════════════════════════════════════════
-- 3. VSEBINA 1. SEZONE (jesen: vitez / vitezinja)
-- ══════════════════════════════════════════════════════════════════════════

-- Sezona 1 je ustvarjena, a še NI začela (starts = null). Ko je vse
-- pripravljeno, jo začneš z:
--   update seasons set starts = current_date where id = 1;
insert into seasons (id, name, char_id, starts, ends)
values (1, 'Jesen', 'vitez', null, '2026-12-31')
on conflict (id) do update set name = excluded.name, char_id = excluded.char_id, ends = excluded.ends;

insert into game_chars (id, season) values ('vitez', 1), ('carovnik', 2)
on conflict (id) do update set season = excluded.season;

-- Poštevanke: 20 predalov (× in ÷), Zvestoba: dobrodošlica + niz + dnevi.
insert into album_stickers (season, id, page, kind, t, op, n)
select 1, op || t, 'post', 'table', t, op, null
  from generate_series(1, 10) t, (values ('x'), ('d')) o(op)
on conflict (season, id) do update set page = excluded.page, kind = excluded.kind, t = excluded.t, op = excluded.op, n = excluded.n;

insert into album_stickers (season, id, page, kind, n) values
  (1, 'z0', 'zve', 'welcome', null),
  (1, 'z1', 'zve', 'streak', 3),
  (1, 'z2', 'zve', 'streak', 5),
  (1, 'z3', 'zve', 'streak', 10),
  (1, 'z4', 'zve', 'streak', 20),
  (1, 'z5', 'zve', 'days', 50)
on conflict (season, id) do update set page = excluded.page, kind = excluded.kind, n = excluded.n;

-- Pogum: trud pri najtežji poštevanki (gl. _album_pogum).
insert into album_stickers (season, id, page, kind, n) values
  (1, 'p0', 'pog', 'pogum_step',  20),   -- 20 odgovorov po izbiri
  (1, 'p1', 'pog', 'pogum_weeks', 3),    -- 3 različni tedni z vsaj 20 odgovori
  (1, 'p2', 'pog', 'pogum_gain',  10),   -- točnost +10 odstotnih točk (največ do 95 %)
  (1, 'p3', 'pog', 'pogum_beat',  null)  -- poštevanka postane obvladana
on conflict (season, id) do update set page = excluded.page, kind = excluded.kind, n = excluded.n;

-- Tekmovanje. Meje iz 1.066 iger (sept.–okt. 2026): četrtina iger ≥ 12 točk,
-- polovica ≥ 23, četrtina najboljših ≥ 41, 10 % ≥ 57, 3 % ≥ 74.
insert into album_stickers (season, id, page, kind, n) values
  (1, 't0', 'tek', 'comp_first',   null),
  (1, 't1', 'tek', 'comp_score',   10),    -- lesena
  (1, 't2', 'tek', 'comp_score',   20),    -- železna
  (1, 't3', 'tek', 'comp_score',   40),    -- bronasta
  (1, 't4', 'tek', 'comp_score',   55),    -- srebrna
  (1, 't5', 'tek', 'comp_score',   75),    -- zlata
  (1, 't6', 'tek', 'comp_records', 5),
  (1, 't7', 'tek', 'comp_board',   null)
on conflict (season, id) do update set page = excluded.page, kind = excluded.kind, n = excluded.n;

-- Bitka. Večina sličic je za sodelovanje, ena za zmago.
insert into album_stickers (season, id, page, kind, n) values
  (1, 'b0', 'bit', 'battle_first',  null),
  (1, 'b1', 'bit', 'battle_count',  10),
  (1, 'b2', 'bit', 'battle_podium', null),
  (1, 'b3', 'bit', 'battle_mates',  5),
  (1, 'b4', 'bit', 'battle_win',    null),
  (1, 'b5', 'bit', 'battle_host',   null)
on conflict (season, id) do update set page = excluded.page, kind = excluded.kind, n = excluded.n;

-- Predmeti 1. sezone (cene iz gamifikacija/README.md).
insert into items (id, season, char_id, slot, price, reward_season, reward_page) values
  ('oproda',       1, 'vitez', 'obleka',        0,    null, null),
  ('verizna',      1, 'vitez', 'obleka',        80,   null, null),
  ('oklep',        1, 'vitez', 'obleka',        220,  null, null),
  ('celada-modra', 1, 'vitez', 'glava',         160,  null, null),
  ('veliki-slem',  1, 'vitez', 'glava',         300,  null, null),   -- viteška bojna čelada (dodana 10. 10. 2026)
  ('viking-celada',1, 'vitez', 'glava',         250,  null, null),   -- vikinška čelada z rogovi, dodana 11. 10. 2026
  ('kapuca',       1, null,    'obleka',        120,  null, null),   -- temna kapuca z ovratnikom in tuniko, za vse like (oblačilo od 11. 10. 2026)
  ('celada',       1, 'vitez', 'glava',         null, 1, 'bit'),
  ('krona',        1, 'vitez', 'glava',         null, 1, 'tek'),
  ('lesen-mec',    1, 'vitez', 'v-roki',        0,    null, null),
  ('mec',          1, 'vitez', 'v-roki',        100,  null, null),
  ('buzdovan',     1, 'vitez', 'v-roki',        200,  null, null),   -- buzdovan (bojni cepec), dodan 11. 10. 2026
  ('zlati-mec',    1, 'vitez', 'v-roki',        350,  null, null),
  ('mec-matjaz',   1, 'vitez', 'v-roki',        400,  null, null),   -- Meč kralja Matjaža (drža pred obrazom), dodan 18. 10. 2026
  ('sekira',       1, 'vitez', 'v-roki',        450,  null, null),   -- Ogromna sekira (v obeh rokah), dodan 31. 10. 2026
  ('scit-les',     1, 'vitez', 'scit',          60,   null, null),
  ('scit-zvezda',  1, 'vitez', 'scit',          150,  null, null),
  ('scit-viking',  1, 'vitez', 'scit',          200,  null, null),   -- vikinški ščit z ovnom, dodan 11. 10. 2026
  ('scit-matjaz',  1, 'vitez', 'scit',          250,  null, null),   -- Ščit kralja Matjaža (k meču), dodan 31. 10. 2026
  ('scit-brihta',  1, 'vitez', 'scit',          null, 1, 'zve'),
  ('plasc',        1, 'vitez', 'hrbet',         120,  null, null),
  ('plasc-kralj',  1, 'vitez', 'hrbet',         300,  null, null),
  ('ogrinjalo-mascevalca', 1, 'vitez', 'hrbet', 350,  null, null),   -- Ogrinjalo maščevalca (krzno, volčja zaponka), dodan 31. 10. 2026
  ('sova',         1, null,    'spremljevalec', null, 1, 'post'),
  -- mucek, lisicka, zmajcek odstranjeni 20. 10. 2026 (supabase_spremljevalci.sql)
  ('travnik',      1, null,    'ozadje',        0,    null, null),
  ('bojisce',      1, null,    'ozadje',        150,  null, null),   -- bojišče s šotori in prapori, dodano 11. 10. 2026
  ('zmajeva-gora', 1, null,    'ozadje',        300,  null, null),   -- gora z zmajem, dodano 11. 10. 2026
  ('zahod',        1, null,    'ozadje',        null, 1, 'pog'),
  ('grad',         1, null,    'ozadje',        null, 1, 'razred')
on conflict (id) do update set season = excluded.season, char_id = excluded.char_id, slot = excluded.slot,
  price = excluded.price, reward_season = excluded.reward_season, reward_page = excluded.reward_page;

-- ══════════════════════════════════════════════════════════════════════════
-- 4. PRAVILA (pomožne funkcije, aplikacija jih ne kliče)
-- ══════════════════════════════════════════════════════════════════════════

-- Šolski dan je po slovenskem času, kot v aplikaciji (getTodayKey).
create or replace function public._album_today()
returns date language sql stable as $$
  select (now() at time zone 'Europe/Ljubljana')::date;
$$;

-- Sezona, ki teče danes (null, če nobena).
create or replace function public._album_season()
returns seasons language sql stable security definer set search_path = public as $$
  select * from seasons
   where starts is not null and starts <= _album_today() and ends >= _album_today()
   order by starts desc limit 1;
$$;

-- Cilj razreda: vsak obvladan predal (sličica Poštevanke, zaslužena v sezoni)
-- kateregakoli učenca razreda šteje. Cilj = 8 predalov na učenca, ki je v
-- sezoni odprl album. Do konca sezone. Brez razreda (letnik/oddelek) → null.
create or replace function public._album_razred(p_student uuid, p_season smallint)
returns json language plpgsql stable security definer set search_path = public as $$
declare v_l int; v_o text; v_y int; v_members int; v_done int; v_reached boolean;
begin
  select letnik, oddelek into v_l, v_o from students where id = p_student;
  if v_l is null or v_o is null then return null; end if;
  v_y := extract(year from _album_today())::int - case when extract(month from _album_today()) >= 9 then 0 else 1 end;
  select count(*) into v_members
    from students st join student_season_char sc on sc.student_id = st.id and sc.season = p_season
   where st.letnik = v_l and st.oddelek = v_o;
  select count(*) into v_done
    from students st
    join student_stickers ss on ss.student_id = st.id and ss.season = p_season
    join album_stickers a on a.season = ss.season and a.id = ss.sticker_id and a.kind = 'table'
   where st.letnik = v_l and st.oddelek = v_o;
  v_reached := exists (select 1 from class_goals where season = p_season and letnik = v_l and oddelek = v_o);
  return json_build_object('name', (v_y - v_l + 1)::text || v_o, 'members', v_members,
                           'done', v_done, 'goal', 8 * greatest(v_members, 1), 'reached', v_reached);
end; $$;

-- Sezona za tega učenca: prava, če teče; sicer za preizkuševalca prva
-- sezona, ki še ni odprta, z začetkom na dan, ko je postal preizkuševalec.
-- Preizkuševalec z izbrano sezono (album_testers.season) vidi vedno njo.
create or replace function public._album_season_for(p_student uuid)
returns seasons language plpgsql stable security definer set search_path = public as $$
declare s seasons; v_since date; v_season smallint;
begin
  select since, season into v_since, v_season from album_testers where student_id = p_student;
  if v_season is not null then
    select * into s from seasons where id = v_season;
    if s.id is not null then s.starts := least(v_since, _album_today()); return s; end if;
  end if;
  s := _album_season();
  if s.id is not null then return s; end if;
  if v_since is null then return s; end if;
  select * into s from seasons
   where (starts is null or starts > _album_today()) and ends >= _album_today()
   order by id limit 1;
  if s.id is not null then s.starts := least(v_since, _album_today()); end if;
  return s;
end; $$;

-- Obvladano (odločeno 5. 10. 2026): v obdobju vseh 10 računov vsaj enkrat
-- pravilno, vsaj 20 odgovorov, vsaj 90 % pravilnih, vsaj 80 % pravilnih
-- hitreje kot v 3 s. fact_stats vsebuje samo tipkovnico, tekmovanje, bitko.
create or replace function public._album_mastered(
  p_student uuid, p_t smallint, p_op text, p_from date, p_to date)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(
           count(distinct factor) filter (where correct > 0) = 10
       and sum(correct + wrong) >= 20
       and sum(correct) >= 0.9 * sum(correct + wrong)
       and sum(timed) > 0
       and sum(fast) >= 0.8 * sum(timed), false)
    from fact_stats
   where student_id = p_student and table_n = p_t and op = p_op
     and day between p_from and p_to;
$$;

-- Zlata: poštevanko zna tudi 14 dni po sličici. Šteje samo vadba od tega
-- dne naprej: vsaj 10 odgovorov, 90 % pravilnih, 80 % hitrih.
create or replace function public._album_gold(
  p_student uuid, p_t smallint, p_op text, p_from date, p_to date)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(
           sum(correct + wrong) >= 10
       and sum(correct) >= 0.9 * sum(correct + wrong)
       and sum(timed) > 0
       and sum(fast) >= 0.8 * sum(timed), false)
    from fact_stats
   where student_id = p_student and table_n = p_t and op = p_op
     and day between p_from and p_to;
$$;

-- Dnevi vadbe: dan, ko je učenec dal vsaj 10 pravilnih odgovorov (vsi načini).
create or replace function public._album_practice_days(p_student uuid, p_from date, p_to date)
returns table(day date) language sql stable security definer set search_path = public as $$
  select s.day from stats s
   where s.student_id = p_student and s.day between p_from and p_to
   group by s.day having sum(coalesce(s.correct, 0)) >= 10;
$$;

-- Niz: najdaljši in trenutni niz dni z vadbo. Šolski dan brez vadbe niz
-- prekine; sobota, nedelja ali prost dan brez vadbe ga ne prekine, prost
-- dan Z vadbo pa se šteje (otroci igrajo tudi med počitnicami).
create or replace function public._album_streak(p_student uuid, p_from date, p_to date)
returns table(best int, now_len int)
language sql stable security definer set search_path = public as $$
  with pd as (
    select day from _album_practice_days(p_student, p_from, p_to)
  ), school as (
    select d::date as day, row_number() over (order by d) as rn
      from generate_series(p_from, p_to, interval '1 day') d
     where (extract(isodow from d) < 6
            and not exists (select 1 from prosti_dnevi p where p.dan = d::date))
        or d::date in (select day from pd)
  ), hit as (
    select s.day, s.rn, s.rn - row_number() over (order by s.rn) as grp
      from school s join pd on pd.day = s.day
  ), runs as (
    select grp, count(*)::int as len, max(rn) as last_rn from hit group by grp
  )
  select coalesce((select max(len) from runs), 0),
         -- trenutni niz: tisti, ki se konča na zadnjem šolskem dnevu
         -- ali na predzadnjem (danes še ni nujno vadil)
         coalesce((select len from runs
                    where last_rn >= (select max(rn) from school) - 1
                    order by last_rn desc limit 1), 0);
$$;

-- Tekmovanje v obdobju: koliko iger, najboljša igra, kolikokrat je otrok
-- izboljšal svoj rekord (primerja z vsemi prejšnjimi igrami, tudi pred
-- sezono) in ali je bil kakšen dan med 10 najboljšimi na lestvici dneva —
-- z rezultatom, ki ga potrjuje tudi njegova igra v comp_rounds.
create or replace function public._album_comp(p_student uuid, p_from date, p_to date)
returns table(rounds int, best int, records int, board boolean)
language sql stable security definer set search_path = public as $$
  with r as (
    select id, day, score,
           max(score) over (order by created_at, id
                            rows between unbounded preceding and 1 preceding) as prev_best
      from comp_rounds where student_id = p_student and day <= p_to
  )
  select (select count(*)::int from r where day >= p_from),
         (select coalesce(max(score), 0)::int from r where day >= p_from),
         (select count(*)::int from r where day >= p_from and prev_best is not null and score > prev_best),
         exists (select 1 from (select distinct day from r where day >= p_from) d
                  where exists (select 1 from get_daily_board(d.day) b
                                  join students st on st.id = p_student and lower(st.username) = lower(b.name)
                                 where b.score <= (select max(r2.score) from r r2 where r2.day = d.day)));
$$;

-- Pogum: izbere najtežjo poštevanko, če je še ni. Najtežja = najnižja
-- točnost med poštevankami, ki jih je učenec v sezoni že vadil in jih še
-- nima v albumu (najprej tiste z vsaj 10 odgovori; pri enaki točnosti
-- počasnejša). Če vadi samo že obvladane, izbire še ni.
create or replace function public._album_pogum_choose(p_student uuid, p_season smallint, p_from date, p_to date)
returns void language sql security definer set search_path = public as $$
  insert into student_pogum (student_id, season, t, op, base_n, base_c, chosen_on)
  select p_student, p_season, f.table_n, f.op, sum(f.correct + f.wrong), sum(f.correct), _album_today()
    from fact_stats f
   where f.student_id = p_student and f.day between p_from and p_to
     -- izbira je enkrat na sezono: če že obstaja, iskanja ne poganjaj (prej 3 s pri pridnih učencih)
     and not exists (select 1 from student_pogum g where g.student_id = p_student and g.season = p_season)
     and not exists (select 1 from student_stickers ss
                      where ss.student_id = p_student and ss.season = p_season and ss.sticker_id = f.op || f.table_n)
   group by f.table_n, f.op
  having sum(f.correct + f.wrong) > 0 and not _album_mastered(p_student, f.table_n, f.op, p_from, p_to)
   order by (sum(f.correct + f.wrong) >= 10) desc,
            sum(f.correct)::numeric / sum(f.correct + f.wrong),
            coalesce(sum(f.fast)::numeric / nullif(sum(f.timed), 0), 0),
            f.table_n desc
   limit 1
  on conflict do nothing;
$$;

-- Pogum: napredek pri izbrani poštevanki. new_* = odgovori po izbiri (sezona
-- zdaj minus ob izbiri), weeks = tedni (pon–ned) z vsaj 20 odgovori od izbire.
create or replace function public._album_pogum(p_student uuid, p_season smallint, p_from date, p_to date)
returns table(t smallint, op text, base_n int, base_acc numeric, new_n int, new_acc numeric, weeks int, mastered boolean)
language sql stable security definer set search_path = public as $$
  select g.t, g.op, g.base_n,
         g.base_c * 100.0 / nullif(g.base_n, 0),
         (x.n - g.base_n)::int,
         (x.c - g.base_c) * 100.0 / nullif(x.n - g.base_n, 0),
         (select count(*)::int from (
            select date_trunc('week', f.day) from fact_stats f
             where f.student_id = p_student and f.table_n = g.t and f.op = g.op
               and f.day between g.chosen_on and p_to
             group by 1 having sum(f.correct + f.wrong) >= 20) w),
         _album_mastered(p_student, g.t, g.op, p_from, p_to)
    from student_pogum g,
         lateral (select coalesce(sum(f.correct + f.wrong), 0) as n, coalesce(sum(f.correct), 0) as c
                    from fact_stats f
                   where f.student_id = p_student and f.table_n = g.t and f.op = g.op
                     and f.day between p_from and p_to) x
   where g.student_id = p_student and g.season = p_season;
$$;

-- Bitke v obdobju (iz battle_log).
create or replace function public._album_battle(p_student uuid, p_from date, p_to date)
returns table(battles int, wins int, podiums int, hosted int, mates int)
language sql stable security definer set search_path = public as $$
  select count(*)::int,
         (count(*) filter (where place = 1 and players >= 2))::int,
         (count(*) filter (where place <= 3 and players >= 4))::int,
         (count(*) filter (where host and players >= 3))::int,
         (select count(distinct m)::int from battle_log b2, unnest(b2.mates) m
           where b2.student_id = p_student and b2.day between p_from and p_to)
    from battle_log
   where student_id = p_student and day between p_from and p_to;
$$;

-- Ko se bitka konča (status → 'finished', _battle_tidy), zapiši izid vsakega
-- prijavljenega igralca, ki je res igral (vsaj 5 odgovorov). Mesto in število
-- igralcev štejejo vse igralce, tudi neprijavljene. Sprožilec je tukaj, ne v
-- supabase_bitka.sql, zato bitka deluje enako, tudi če tega dela ni.
create or replace function public._battle_log_round()
returns trigger language plpgsql security definer set search_path = public as $$
declare r record;
begin
  if new.status = 'finished' and old.status is distinct from 'finished' then
    insert into battle_log (student_id, battle_id, round, day, place, players, host, mates, correct, wrong, score)
    select x.student_id, new.id, new.round, _album_today(), x.place, x.players,
           x.id = new.host_player,
           coalesce((select array_agg(distinct lower(s2.username))
                       from battle_players p2 join students s2 on s2.id = p2.student_id
                      where p2.battle_id = new.id and p2.id <> x.id and p2.student_id <> x.student_id), '{}'),
           x.correct, x.wrong, x.score
      from (select p.*, rank() over (order by p.score desc, p.correct desc)::int as place,
                   (count(*) over ())::int as players
              from battle_players p where p.battle_id = new.id) x
     where x.student_id is not null and x.correct + x.wrong >= 5
    on conflict do nothing;
    -- vojaška služba: napaka tu ne sme ustaviti konca bitke
    for r in select student_id, score from battle_log
              where battle_id = new.id and round = new.round and score is not null loop
      begin
        perform _vojska_round(r.student_id, 'bit', new.id || ':' || new.round, r.score);
      exception when others then null;
      end;
    end loop;
  end if;
  return new;
end; $$;
drop trigger if exists battle_log_round on battles;
create trigger battle_log_round after update on battles
  for each row execute function _battle_log_round();

-- ══════════════════════════════════════════════════════════════════════════
-- 5. STANJE ZA APLIKACIJO
-- ══════════════════════════════════════════════════════════════════════════

-- Vse, kar aplikacija rabi za prikaz albuma, opreme in lika — v enem klicu.
create or replace function public.album_state(p_student uuid)
returns json language plpgsql stable security definer set search_path = public as $$
declare s seasons; v_to date; v_char text;
begin
  if not exists (select 1 from students where id = p_student) then return null; end if;
  s := _album_season_for(p_student);
  v_to := least(_album_today(), s.ends);
  select char_id into v_char from student_season_char where student_id = p_student and season = s.id;

  return json_build_object(
    'season', case when s.id is null then null else json_build_object(
                'id', s.id, 'name', s.name, 'starts', s.starts, 'ends', s.ends,
                'days_left', s.ends - _album_today()) end,
    'char', v_char,
    'coins', coalesce((select sum(amount) from coin_ledger where student_id = p_student), 0),
    'stickers', coalesce((select json_agg(json_build_object('id', sticker_id, 'state', state, 'gold', gold))
                            from student_stickers where student_id = p_student and season = s.id), '[]'::json),
    -- čin: sličice vseh sezon, ki jih je učenec gradil s tem likom
    'ranks', coalesce((select json_object_agg(c.char_id, c.n) from (
                select sc.char_id, count(*) filter (where ss.state = 'have') as n
                  from student_season_char sc
                  left join student_stickers ss on ss.student_id = sc.student_id and ss.season = sc.season
                 where sc.student_id = p_student group by sc.char_id) c), '{}'::json),
    'chars', coalesce((select json_agg(distinct char_id) from student_season_char where student_id = p_student), '[]'::json),
    'items', coalesce((select json_agg(item_id) from student_items where student_id = p_student), '[]'::json),
    'avatar', (select json_build_object('form', form, 'skin', skin, 'hair', hair, 'eye', eye,
                       'style', style, 'active_char', active_char, 'equip', equip,
                       'form_chosen', form_chosen)
                 from student_avatar where student_id = p_student),
    -- napredek po predalih v sezoni (za obročke in "še vadiš")
    'tables', case when s.id is null then '[]'::json else coalesce((
                select json_agg(json_build_object('t', table_n, 'op', op,
                         'cover', cover, 'n', n, 'c', c, 'timed', tm, 'fast', f))
                  from (select table_n, op,
                               count(distinct factor) filter (where correct > 0) as cover,
                               sum(correct + wrong) as n, sum(correct) as c,
                               sum(timed) as tm, sum(fast) as f
                          from fact_stats
                         where student_id = p_student and day between s.starts and v_to
                         group by table_n, op) x), '[]'::json) end,
    'practice_days', case when s.id is null then 0 else
                (select count(*) from _album_practice_days(p_student, s.starts, v_to)) end,
    'streak', case when s.id is null then null else
                (select json_build_object('best', best, 'current', now_len)
                   from _album_streak(p_student, s.starts, v_to)) end,
    'comp', case when s.id is null then null else
                (select json_build_object('rounds', rounds, 'best', best, 'records', records, 'board', board)
                   from _album_comp(p_student, s.starts, v_to)) end,
    'battle', case when s.id is null then null else
                (select json_build_object('battles', battles, 'wins', wins, 'podiums', podiums, 'hosted', hosted, 'mates', mates)
                   from _album_battle(p_student, s.starts, v_to)) end,
    'pogum', case when s.id is null then null else
                (select json_build_object('t', t, 'op', op, 'base_n', base_n, 'base_acc', base_acc, 'new_n', new_n,
                                          'new_acc', new_acc, 'weeks', weeks, 'mastered', mastered)
                   from _album_pogum(p_student, s.id, s.starts, v_to)) end,
    'vojska', case when s.id is null then null else _vojska_state(p_student) end,
    'razred', case when s.id is null then null else _album_razred(p_student, s.id) end
  );
end; $$;

-- ══════════════════════════════════════════════════════════════════════════
-- 6. DEJANJA (kliče aplikacija)
-- ══════════════════════════════════════════════════════════════════════════

-- Konec tekmovanja (script.js, endCompetition): zapiše igro prijavljenega
-- učenca. Zavrne nemogoče: več kot 300 točk, več točk kot 3 × pravilni
-- (največji množilnik), več kot 150 odgovorov v 60 s, igro izven 7–20 h
-- po slovenskem času in več kot 300 iger na dan (zaščita pred skripto, ne
-- pred vnemo: pridni naredijo 100 iger na dan; cekine omeji služba sama).
-- Vrne izid vojaške službe za to igro (null, če služba še ni odprta).
drop function if exists public.add_comp_round(uuid, int, int, int);
create or replace function public.add_comp_round(
  p_student uuid, p_score int, p_correct int, p_wrong int)
returns json language plpgsql security definer set search_path = public as $$
declare v_hour int := extract(hour from now() at time zone 'Europe/Ljubljana'); v_id bigint;
begin
  if not exists (select 1 from students where id = p_student) then return null; end if;
  if p_score is null or p_correct is null or p_wrong is null
     or p_score < 0 or p_score > 300 or p_correct < 0 or p_wrong < 0
     or p_correct + p_wrong > 150 or p_score > 3 * p_correct then return null; end if;
  -- odprto 7:00–19:00; igra, začeta ob 18:59, se konča po 19:00
  if (v_hour < 7 or v_hour >= 20)
     and coalesce(current_setting('album.vsaka_ura', true), '') <> 'da' then return null; end if;
  if (select count(*) from comp_rounds
       where student_id = p_student and day = _album_today()) >= 300 then return null; end if;
  insert into comp_rounds (student_id, day, score, correct, wrong)
  values (p_student, _album_today(), p_score, p_correct, p_wrong) returning id into v_id;
  begin
    return _vojska_round(p_student, 'tek', v_id::text, p_score);
  exception when others then return null;   -- igra je zapisana tudi, če služba odpove
  end;
end; $$;

-- Prijavljen učenec po vstopu v bitko (battle.js, btEnter): "ta igralec sem
-- jaz". Velja le, če žeton res pripada igralcu te bitke (pozna ga samo
-- njegova naprava) in je ime igralca učenčevo uporabniško ime.
create or replace function public.battle_claim(p_code text, p_token uuid, p_student uuid)
returns void language sql security definer set search_path = public as $$
  update battle_players p set student_id = p_student
    from battles b
   where b.id = p.battle_id and b.code = trim(p_code) and p.token = p_token
     and exists (select 1 from students s where s.id = p_student and lower(s.username) = lower(p.name));
$$;

-- Ob odprtju albuma: preveri vse pogoje in nove sličice položi v ovojnico,
-- podeli zlate. Vrne stanje. Varno je klicati poljubnokrat.
create or replace function public.album_sync(p_student uuid)
returns json language plpgsql security definer set search_path = public as $$
declare s seasons; v_to date; v_char text; r record; ok boolean; st record; c record; bt record; pg record; v_all boolean; v_raz jsonb;
begin
  if not exists (select 1 from students where id = p_student) then return null; end if;
  s := _album_season_for(p_student);
  if s.id is null then return album_state(p_student); end if;
  v_to := least(_album_today(), s.ends);
  perform pg_advisory_xact_lock(hashtext('album:' || p_student::text));

  -- lik sezone (prvi obisk sezone)
  insert into student_season_char (student_id, season, char_id)
  values (p_student, s.id, s.char_id) on conflict do nothing;
  select char_id into v_char from student_season_char where student_id = p_student and season = s.id;

  -- brezplačni začetni predmeti za tega lika + skupni
  insert into student_items (student_id, item_id, source)
  select p_student, i.id, 'start' from items i
   where i.price = 0 and i.season <= s.id and (i.char_id is null or i.char_id = v_char)
  on conflict do nothing;

  -- videz: prvič ustvari, lik oblečen v začetno opremo. Ko učenec prvič odpre
  -- sezono z novim likom (npr. zima: čarovnik), postane ta lik aktiven; stari
  -- lik ostane v "Moji liki" in lahko kadar koli preklopi nazaj. To se zgodi
  -- samo enkrat na lik (pozneje ima equip že ključ v_char).
  insert into student_avatar (student_id, active_char) values (p_student, v_char) on conflict do nothing;
  update student_avatar a
     set equip = a.equip || jsonb_build_object(v_char, (
                   select coalesce(jsonb_object_agg(i.slot, i.id), '{}'::jsonb) from items i
                    where i.price = 0 and i.season <= s.id and (i.char_id is null or i.char_id = v_char))),
         active_char = v_char
   where a.student_id = p_student and not (a.equip ? v_char);

  select * into c from _album_comp(p_student, s.starts, v_to);
  select * into bt from _album_battle(p_student, s.starts, v_to);
  perform _album_pogum_choose(p_student, s.id, s.starts, v_to);
  select * into pg from _album_pogum(p_student, s.id, s.starts, v_to);
  -- Kdor ima že vseh 20 poštevank, nima več najtežje — Pogum je dokazal: vse 4 sličice.
  v_all := (select count(*) from student_stickers ss join album_stickers a on a.season = ss.season and a.id = ss.sticker_id
             where ss.student_id = p_student and ss.season = s.id and a.kind = 'table')
         = (select count(*) from album_stickers where season = s.id and kind = 'table');

  -- nove sličice → ovojnica
  for r in select * from album_stickers a
            where a.season = s.id
              and not exists (select 1 from student_stickers ss
                               where ss.student_id = p_student and ss.season = s.id and ss.sticker_id = a.id)
  loop
    ok := case r.kind
      when 'welcome' then true
      when 'table'   then _album_mastered(p_student, r.t, r.op, s.starts, v_to)
      when 'days'    then (select count(*) from _album_practice_days(p_student, s.starts, v_to)) >= r.n
      when 'streak'  then (select best from _album_streak(p_student, s.starts, v_to)) >= r.n
      when 'comp_first'   then c.rounds >= 1
      when 'comp_score'   then c.best >= r.n
      when 'comp_records' then c.records >= r.n
      when 'comp_board'   then c.board
      when 'battle_first'  then bt.battles >= 1
      when 'battle_count'  then bt.battles >= r.n
      when 'battle_podium' then bt.podiums >= 1
      when 'battle_mates'  then bt.mates >= r.n
      when 'battle_win'    then bt.wins >= 1
      when 'battle_host'   then bt.hosted >= 1
      when 'pogum_step'  then v_all or pg.new_n >= r.n
      when 'pogum_weeks' then v_all or pg.weeks >= r.n
      when 'pogum_gain'  then v_all or (pg.new_n >= 20 and pg.new_acc >= least(pg.base_acc + r.n, 95))
      when 'pogum_beat'  then v_all or pg.mastered
      else false end;
    if ok then
      insert into student_stickers (student_id, season, sticker_id) values (p_student, s.id, r.id)
      on conflict do nothing;
    end if;
  end loop;

  -- zlate: poštevanka, prilepljena pred vsaj 14 dnevi, obvladana tudi zdaj
  for st in select ss.sticker_id, a.t, a.op, ss.earned_at
              from student_stickers ss
              join album_stickers a on a.season = ss.season and a.id = ss.sticker_id
             where ss.student_id = p_student and ss.season = s.id
               and a.kind = 'table' and ss.state = 'have' and not ss.gold
               and (ss.earned_at at time zone 'Europe/Ljubljana')::date + 14 <= v_to
  loop
    if _album_gold(p_student, st.t, st.op,
                   (st.earned_at at time zone 'Europe/Ljubljana')::date + 14, v_to) then
      update student_stickers set gold = true, gold_at = now()
       where student_id = p_student and season = s.id and sticker_id = st.sticker_id;
      insert into coin_ledger (student_id, amount, reason, ref)
      values (p_student, 20, 'gold', s.id || ':' || st.sticker_id) on conflict do nothing;
    end if;
  end loop;

  -- cilj razreda: dosežen se zapiše; nagrado dobi vsak učenec razreda ob svojem obisku
  v_raz := _album_razred(p_student, s.id);
  if v_raz is not null and (v_raz->>'done')::int >= (v_raz->>'goal')::int then
    insert into class_goals (season, letnik, oddelek)
    select s.id, letnik, oddelek from students where id = p_student
    on conflict do nothing;
  end if;
  if v_raz is not null and exists (select 1 from class_goals g join students u on u.letnik = g.letnik and u.oddelek = g.oddelek
                                    where g.season = s.id and u.id = p_student) then
    insert into student_items (student_id, item_id, source)
    select p_student, i.id, 'reward' from items i where i.reward_season = s.id and i.reward_page = 'razred'
    on conflict do nothing;
  end if;

  return album_state(p_student);
end; $$;

-- Otrok prilepi sličico iz ovojnice: +20 cekinov. Če je stran s tem polna,
-- dobi nagrado strani (predmet, ki ni naprodaj). Vrne stanje + 'unlocked'.
create or replace function public.album_stick(p_student uuid, p_sticker text)
returns json language plpgsql security definer set search_path = public as $$
declare s seasons; v_page text; v_char text; v_item text;
begin
  if not exists (select 1 from students where id = p_student) then return null; end if;
  s := _album_season_for(p_student);
  if s.id is null then return album_state(p_student); end if;
  perform pg_advisory_xact_lock(hashtext('album:' || p_student::text));

  update student_stickers set state = 'have', stuck_at = now()
   where student_id = p_student and season = s.id and sticker_id = p_sticker and state = 'pending';
  if not found then return album_state(p_student); end if;

  insert into coin_ledger (student_id, amount, reason, ref)
  values (p_student, 20, 'sticker', s.id || ':' || p_sticker) on conflict do nothing;

  select page into v_page from album_stickers where season = s.id and id = p_sticker;
  select char_id into v_char from student_season_char where student_id = p_student and season = s.id;
  if not exists (select 1 from album_stickers a
                  where a.season = s.id and a.page = v_page
                    and not exists (select 1 from student_stickers ss
                                     where ss.student_id = p_student and ss.season = s.id
                                       and ss.sticker_id = a.id and ss.state = 'have')) then
    select i.id into v_item from items i
     where i.reward_season = s.id and i.reward_page = v_page
       and (i.char_id is null or i.char_id = v_char)
     limit 1;
    if v_item is not null then
      insert into student_items (student_id, item_id, source) values (p_student, v_item, 'reward')
      on conflict do nothing;
    end if;
  end if;

  return (album_state(p_student)::jsonb || jsonb_build_object('unlocked', v_item))::json;
end; $$;

-- Nakup. Cena in stanje cekinov sta samo tukaj. Vrne stanje + 'error':
--   null (uspelo), 'NI_NAPRODAJ', 'NI_ZA_TVOJ_LIK', 'ZE_IMAS', 'PREMALO'
create or replace function public.album_buy(p_student uuid, p_item text)
returns json language plpgsql security definer set search_path = public as $$
declare s seasons; it items; v_coins int; v_err text;
begin
  if not exists (select 1 from students where id = p_student) then return null; end if;
  perform pg_advisory_xact_lock(hashtext('album:' || p_student::text));
  s := _album_season_for(p_student);
  select * into it from items where id = p_item;

  if it.id is null or it.price is null or it.price = 0 or s.id is null or it.season > s.id then
    v_err := 'NI_NAPRODAJ';
  elsif it.char_id is not null and not exists (
          select 1 from student_season_char where student_id = p_student and char_id = it.char_id) then
    v_err := 'NI_ZA_TVOJ_LIK';
  elsif exists (select 1 from student_items where student_id = p_student and item_id = p_item) then
    v_err := 'ZE_IMAS';
  else
    select coalesce(sum(amount), 0) into v_coins from coin_ledger where student_id = p_student;
    if v_coins < it.price then
      v_err := 'PREMALO';
    else
      insert into student_items (student_id, item_id, source) values (p_student, p_item, 'buy');
      insert into coin_ledger (student_id, amount, reason, ref) values (p_student, -it.price, 'buy', p_item);
    end if;
  end if;

  return (album_state(p_student)::jsonb || jsonb_build_object('error', v_err))::json;
end; $$;

-- Shrani videz in oblečeno. Vse se preveri: barve, frizura, lik, in da je
-- vsak oblečen predmet res učenčev, za pravo režo in za pravega lika.
-- Neveljavni deli se tiho izpustijo. p_avatar: {form, skin, hair, eye, style,
-- active_char, equip: {lik: {reža: predmet}}}
create or replace function public.album_set_avatar(p_student uuid, p_avatar jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare v_equip jsonb := '{}'::jsonb; c record; e record; v_slots jsonb;
begin
  if not exists (select 1 from students where id = p_student) then return null; end if;
  insert into student_avatar (student_id) values (p_student) on conflict do nothing;

  for c in select key as ch, value as slots from jsonb_each(coalesce(p_avatar->'equip', '{}'::jsonb))
            where jsonb_typeof(value) = 'object'
              and exists (select 1 from student_season_char where student_id = p_student and char_id = key)
  loop
    v_slots := '{}'::jsonb;
    for e in select key as slot, value #>> '{}' as item from jsonb_each(c.slots) loop
      if exists (select 1 from items i join student_items si on si.item_id = i.id and si.student_id = p_student
                  where i.id = e.item and i.slot = e.slot and (i.char_id is null or i.char_id = c.ch)) then
        v_slots := v_slots || jsonb_build_object(e.slot, e.item);
      end if;
    end loop;
    v_equip := v_equip || jsonb_build_object(c.ch, v_slots);
  end loop;

  update student_avatar a set
    form  = case when p_avatar->>'form' in ('m', 'f') then p_avatar->>'form' else a.form end,
    form_chosen = a.form_chosen or coalesce((p_avatar->>'form_chosen')::boolean, false),
    skin  = case when p_avatar->>'skin' ~ '^#[0-9a-fA-F]{6}$' then p_avatar->>'skin' else a.skin end,
    hair  = case when p_avatar->>'hair' ~ '^#[0-9a-fA-F]{6}$' then p_avatar->>'hair' else a.hair end,
    eye   = case when p_avatar->>'eye'  ~ '^#[0-9a-fA-F]{6}$' then p_avatar->>'eye'  else a.eye  end,
    style = case when p_avatar->>'style' in ('kratki', 'dolgi', 'kitke', 'cop', 'irokeza', 'viking', 'afro', 'bob', 'figi') then p_avatar->>'style' else a.style end,
    active_char = case when exists (select 1 from student_season_char
                                     where student_id = p_student and char_id = p_avatar->>'active_char')
                       then p_avatar->>'active_char' else a.active_char end,
    equip = a.equip || v_equip,
    updated_at = now()
  where a.student_id = p_student;

  return album_state(p_student);
end; $$;

-- ══════════════════════════════════════════════════════════════════════════
-- 7. VOJAŠKA SLUŽBA
-- ══════════════════════════════════════════════════════════════════════════
-- Ko učenec s sličicami zasluži 500 cekinov (zlate štejejo, nakupi tega ne
-- zmanjšajo), se mu odpre vojaška služba. Odtlej vsaka igra tekmovanja in
-- bitke prinese cekine glede na to, kako blizu je SVOJI meri — počasnejši
-- otrok zasluži enako kot hitrejši, če se trudi po svojih močeh.
--   Mera:    povprečje 3 najboljših rezultatov v zadnjih 30 dneh (vsaj 10).
--            Štejejo tudi igre pred odprtjem službe.
--   Nabor:   dokler v zadnjih 30 dneh ni vsaj 3 iger te vrste → 5 cekinov.
--            (Bitke pred 10. 10. 2026 nimajo zapisanih točk, zato pri bitki
--            nabor ostane, dokler otrok ne odigra 3 novih.)
--            Raste z otrokom; če en mesec igra slabše, se prilagodi.
--   Plačilo: pod 70 % mere 0 · od 70 % 3 · od 85 % 6 · od 95 % 10 ·
--            nad mero 15 + 1 za vsako točko čez (skupaj največ 25).
--   Na dan se plača največ 10 iger (tekmovanje in bitka skupaj).
-- Čine (rekrut … poveljnik) nariše lik.html iz vsote cekinov službe.
-- Nabor in mera za bitko sta ločena: bitka ni primerljiva s tekmovanjem.

create or replace function public._vojska_prag() returns int language sql immutable as $$ select 500 $$;   -- 1000 → 500 (10. 10. 2026)
create or replace function public._vojska_cap()  returns int language sql immutable as $$ select 10 $$;

create or replace function public._vojska_earned(p_student uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(sum(amount), 0)::int from coin_ledger
   where student_id = p_student and reason in ('sticker', 'gold');
$$;

create or replace function public._vojska_open(p_student uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select (_album_season_for(p_student)).id is not null and _vojska_earned(p_student) >= _vojska_prag();
$$;

-- Igre te vrste v zadnjih 30 dneh (z rezultatom), brez igre p_skip.
create or replace function public._vojska_games(p_student uuid, p_kind text, p_skip text)
returns table(score int) language sql stable security definer set search_path = public as $$
  select a.score from (
    select score, id::text as ref, day from comp_rounds
     where p_kind = 'tek' and student_id = p_student
    union all
    select score, battle_id || ':' || round, day from battle_log
     where p_kind = 'bit' and student_id = p_student and score is not null
  ) a
  where a.day > _album_today() - 30 and a.ref is distinct from p_skip;
$$;

-- Mera: povprečje 3 najboljših v zadnjih 30 dneh, brez igre p_skip (ki se
-- ravno ocenjuje). Prazna, dokler ni vsaj 3 iger (nabor).
create or replace function public._vojska_measure(p_student uuid, p_kind text, p_skip text)
returns numeric language sql stable security definer set search_path = public as $$
  select greatest(10, round(avg(score), 2)) from (
    select score from _vojska_games(p_student, p_kind, p_skip) order by score desc limit 3) t
  having count(*) >= 3;
$$;

create or replace function public._vojska_pay(p_score int, p_measure numeric) returns int
language sql immutable as $$
  select case
    when p_score > p_measure          then 15 + least(10, floor(p_score - p_measure)::int)
    when p_score >= 0.95 * p_measure then 10
    when p_score >= 0.85 * p_measure then 6
    when p_score >= 0.70 * p_measure then 3
    else 0 end;
$$;

-- Oceni eno igro (kliče add_comp_round in sprožilec bitke). Vsaka igra samo enkrat.
create or replace function public._vojska_round(p_student uuid, p_kind text, p_ref text, p_score int)
returns json language plpgsql security definer set search_path = public as $$
declare v_m numeric; v_coins int; v_capped boolean := false; v_total int; v_left int;
begin
  if p_student is null or not _vojska_open(p_student) then return null; end if;
  perform pg_advisory_xact_lock(hashtext('album:' || p_student::text));
  if exists (select 1 from vojska_rounds where student_id = p_student and kind = p_kind and ref = p_ref) then
    return null;
  end if;
  -- nabor: v zadnjih 30 dneh je manj kot 3 iger te vrste (mere še ni)
  v_m := _vojska_measure(p_student, p_kind, p_ref);
  v_coins := case when v_m is null then 5 else _vojska_pay(p_score, v_m) end;
  if v_coins > 0 and (select count(*) from vojska_rounds
                       where student_id = p_student and day = _album_today() and coins > 0) >= _vojska_cap() then
    v_coins := 0; v_capped := true;
  end if;
  insert into vojska_rounds (student_id, kind, ref, day, score, measure, coins)
  values (p_student, p_kind, p_ref, _album_today(), p_score, v_m, v_coins);
  if v_coins > 0 then
    insert into coin_ledger (student_id, amount, reason, ref)
    values (p_student, v_coins, 'vojska', p_kind || ':' || p_ref) on conflict do nothing;
  end if;
  select coalesce(sum(coins), 0)::int into v_total from vojska_rounds where student_id = p_student;
  v_left := greatest(0, 3 - (select count(*) from _vojska_games(p_student, p_kind, null)))::int;
  return json_build_object('kind', p_kind, 'score', p_score, 'measure', v_m, 'coins', v_coins,
                           'capped', v_capped, 'nabor', v_m is null, 'nabor_left', v_left, 'total', v_total);
end; $$;

-- Za album_state: vse o službi v enem kosu.
create or replace function public._vojska_state(p_student uuid)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'open', _vojska_open(p_student), 'earned', _vojska_earned(p_student),
    'prag', _vojska_prag(), 'cap', _vojska_cap(),
    'total', (select coalesce(sum(coins), 0)::int from vojska_rounds where student_id = p_student),
    'today', (select count(*)::int from vojska_rounds where student_id = p_student and day = _album_today() and coins > 0),
    'tek', json_build_object('nabor_left', greatest(0, 3 - (select count(*) from _vojska_games(p_student, 'tek', null)))::int,
                             'measure', _vojska_measure(p_student, 'tek', null)),
    'bit', json_build_object('nabor_left', greatest(0, 3 - (select count(*) from _vojska_games(p_student, 'bit', null)))::int,
                             'measure', _vojska_measure(p_student, 'bit', null)),
    'recent', coalesce((select json_agg(json_build_object('kind', kind, 'ref', ref, 'day', day, 'score', score,
                                                          'measure', measure, 'coins', coins) order by seq desc)
                          from (select * from vojska_rounds where student_id = p_student
                                 order by seq desc limit 8) r), '[]'::json));
$$;

-- ══════════════════════════════════════════════════════════════════════════
-- 8. ZA UČITELJA (ročno v SQL Editorju)
-- ══════════════════════════════════════════════════════════════════════════

-- Preizkusni način (sezono vidijo samo izbrani učenci):
--   insert into album_testers (student_id)
--   select id from students where lower(username) in ('nik7a', 'lar4')
--   on conflict do nothing;
--
-- Predogled sezone, ki še ni odprta (tudi ko teče druga), od danes naprej:
--   update album_testers set season = 2, since = current_date
--    where student_id = (select id from students where lower(username) = 'nik7a');
-- Nazaj na sezono, ki teče: update album_testers set season = null where …;
--
-- Začetek sezone za vse — najprej pobriši, kar so preizkuševalci nabrali
-- med preizkusom, da vsi začnejo enako:
--   delete from coin_ledger         where student_id in (select student_id from album_testers);
--   delete from vojska_rounds       where student_id in (select student_id from album_testers);
--   delete from student_pogum       where student_id in (select student_id from album_testers);
--   delete from student_stickers    where student_id in (select student_id from album_testers);
--   delete from student_items       where student_id in (select student_id from album_testers);
--   delete from student_season_char where student_id in (select student_id from album_testers);
--   delete from student_avatar      where student_id in (select student_id from album_testers);
--   delete from album_testers;
--   (igre v comp_rounds in bitke v battle_log ostanejo: v sezoni štejejo
--    samo tiste od začetka sezone)
--   update seasons set starts = current_date where id = 1;
--
-- Pregled — kdo ima koliko sličic in cekinov:
--   select s.username,
--          count(ss.*) filter (where ss.state = 'have') as sličic,
--          count(ss.*) filter (where ss.gold)           as zlatih,
--          (select coalesce(sum(amount), 0) from coin_ledger c where c.student_id = s.id) as cekinov
--     from students s left join student_stickers ss on ss.student_id = s.id
--    group by s.id, s.username order by sličic desc;
--
-- Preizkus pred začetkom (sezono za trenutek odpreš, nato zapreš in počistiš):
--   update seasons set starts = current_date where id = 1;
--   select album_sync('<id učenca>');
--   update seasons set starts = null where id = 1;
--   delete from coin_ledger; delete from student_stickers; delete from student_items;
--   delete from student_season_char; delete from student_avatar;
