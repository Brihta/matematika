-- Brihta-MAT: zaslon ob koncu sezone (4. 12. 2026)
--
-- Ko se jesen konča, vsak učenec, ki je jeseni prilepil vsaj eno sličico, ob
-- prvem odprtju Brihte enkrat vidi povzetek: koliko sličic je zbral, zlate,
-- polne strani, zaslužene cekine, čin in nagrade. Pokaže ga album.js
-- (obvestilo 'konec-jeseni-2026'), ampak šele, ko jesen ni več aktivna.
--
-- KAJ NAREDI:
--   1. album_recap(učenec, sezona) — povzetek ene sezone za tega učenca.
--   2. Obvestilo 'konec-jeseni-2026' vsem, ki imajo jeseni vsaj eno sličico.
--
-- Potrebuje album_notices (supabase_spremljevalci.sql).
-- Datoteko lahko zaženeš večkrat: kdor obvestilo že ima, ga ne dobi znova,
-- novi zbiratelji pa ga dobijo. Zaženi zdaj in še enkrat 23. 12.
--
-- Zaženi v Supabase → SQL Editor (celo datoteko naenkrat).

create or replace function public.album_recap(p_student uuid, p_season smallint)
returns json language plpgsql stable security definer set search_path = public as $$
declare s seasons;
begin
  if not exists (select 1 from students where id = p_student) then return null; end if;
  select * into s from seasons where id = p_season;
  if s.id is null then return null; end if;
  return json_build_object(
    'season', s.id,
    'name',   s.name,
    'char',   (select char_id from student_season_char where student_id = p_student and season = s.id),
    'have',   (select count(*) from student_stickers where student_id = p_student and season = s.id and state = 'have'),
    'total',  (select count(*) from album_stickers where season = s.id),
    'gold',   (select count(*) from student_stickers where student_id = p_student and season = s.id and gold),
    -- strani albuma, na katerih ima vse sličice
    'pages',  coalesce((select json_agg(x.page order by x.page) from (
                 select a.page from album_stickers a
                   left join student_stickers ss on ss.student_id = p_student and ss.season = s.id
                                               and ss.sticker_id = a.id and ss.state = 'have'
                  where a.season = s.id
                  group by a.page having count(ss.sticker_id) = count(*)) x), '[]'::json),
    -- zasluženi cekini (sličice, zlate, služba) v dneh sezone; nakupi se ne odštejejo
    'earned', coalesce((select sum(amount) from coin_ledger
                         where student_id = p_student and amount > 0
                           and created_at >= (coalesce(s.starts, date '2000-01-01')::timestamp at time zone 'Europe/Ljubljana')
                           and created_at <  ((s.ends + 1)::timestamp at time zone 'Europe/Ljubljana')), 0),
    -- nagrade te sezone, ki jih ima (polne strani in cilj razreda)
    'rewards', coalesce((select json_agg(i.id order by i.id) from items i
                           join student_items si on si.item_id = i.id and si.student_id = p_student
                          where i.reward_season = s.id), '[]'::json));
end; $$;

insert into album_notices (student_id, code)
select distinct student_id, 'konec-jeseni-2026'
  from student_stickers where season = 1 and state = 'have'
on conflict (student_id, code) do nothing;

-- Preveri: koliko učencev ima obvestilo (in koliko ga je že videlo)
select count(*) as obvestil, count(seen_at) as videnih
  from album_notices where code = 'konec-jeseni-2026';
