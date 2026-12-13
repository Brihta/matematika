-- Brihta-MAT — prepovedane besede tudi s številko (Nino, 13. 12. 2026)
--
-- ZAKAJ: učenec si je za šalo naredil račun z imenom »Fak…«, uporabniško ime je
-- postalo »fak1« in prišlo na dnevno lestvico. Filter iz supabase_prepovedana_imena.sql
-- primerja celo ime, zato »FAK1« ni enako »FAK«.
--
-- KAJ NAREDI:
--   - Besede z oznako s_stevilko so prepovedane tudi, kadar so v imenu skupaj s
--     številko ali drugimi znaki (fak1, fak23a, FAK_7). Ime se razreže na dele iz
--     samih črk; če je kateri del prepovedana beseda, je ime prepovedano.
--   - Samo za besede, ki niso začetek pravega imena. NE za TIT (Tit), PED (Pedro),
--     KUR (Kurt), ASS (Assia) … — tam velja kot prej samo celo ime.
--   - Lestvica: takšno ime se pokaže kot '???' (tudi za nazaj).
--   - Bitka: aplikacija vpraša ime_prepovedano in otroku pove, zakaj ne more igrati.
--
-- Dodaš besedo:  insert into prepovedana_imena values ('XYZ', true)
--                on conflict (ime) do update set s_stevilko = true;
--                update scores set name = '???' where _ime_prepovedano(name);
--
-- Zaženi v Supabase → SQL Editor (po supabase_prepovedana_imena.sql), celo datoteko naenkrat.

alter table prepovedana_imena add column if not exists s_stevilko boolean not null default false;

insert into prepovedana_imena (ime) values ('FAK'), ('FUK'), ('FCK'), ('FUC'), ('SEX'), ('SEKS'),
  ('JEB'), ('JBG'), ('WTF'), ('KKK'), ('NIG')
on conflict do nothing;
update prepovedana_imena set s_stevilko = true
 where ime in ('FAK', 'FUK', 'FCK', 'FUC', 'SEX', 'SEKS', 'JEB', 'JBG', 'WTF', 'KKK', 'NIG');

create or replace function public._ime_prepovedano(p_name text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from prepovedana_imena where ime = upper(btrim(coalesce(p_name, ''))))
      or exists (select 1
                   from regexp_split_to_table(upper(coalesce(p_name, '')), '[^[:alpha:]]+') d(del)
                   join prepovedana_imena p on p.ime = d.del and p.s_stevilko);
$$;

-- Za aplikacijo (bitka): ali je to ime prepovedano?
create or replace function public.ime_prepovedano(p_name text)
returns boolean language sql stable security definer set search_path = public as $$
  select _ime_prepovedano(p_name);
$$;

-- Za nazaj: lestvica
update scores set name = '???' where name <> '???' and _ime_prepovedano(name);

-- Preverjanje: katera imena na lestvici bi bila zdaj skrita (mora biti prazno) in seznam besed
select name, count(*) from scores where _ime_prepovedano(name) and name <> '???' group by name;
select ime, s_stevilko from prepovedana_imena order by s_stevilko desc, ime;
