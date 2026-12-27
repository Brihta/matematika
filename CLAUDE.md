# Brihta-MAT (matematika/)

Glavna Ninova stran: vaja poštevanke in računov do 20 za osnovno šolo.
Živo na https://brihta.github.io/matematika/. Nino je učitelj; piši mu v slovenščini.

**Kazalo vseh Ninovih projektov:** `KAZALO.md` v tem repozitoriju.

## Zakaj je ta repozitorij poseben
Tu je **baza učencev** (Supabase projekt `ldczgbajbarlgwqzcggh`): tabele `students`,
`teachers`, statistika in seje. Iste račune uporabljajo tudi druge Brihta strani
(`Brihta/sola`: kvizi, Moja besedila). Sprememba tabel `students`/`teachers` vpliva
na vse te strani, zato bodi previden.

## Datoteke
- `index.html`, `script.js`, `style.css`: glavna aplikacija (poštevanka, Do 20, tekmovanje, bitka).
- `supabase_*.sql`: vsa logika baze. Vsako datoteko požene Nino v Supabase → SQL Editor.
- `album.js`, `lik.html`, `supabase_album.sql`: gamifikacija (album, cekini, lik, sezone).
  Odločitve so v `gamifikacija/README.md`, testi SQL v `gamifikacija/test-album.mjs` (PGlite).
  Čarovnikova oprema v barvah hiše (Nino, 9. 12. 2026: »če sem medved, je vse blago v zelenih odtenkih«): vse BLAGO
  (halje, klobuki, kapuca, plašč, šal, platnica knjige, trakovi na metlah) riši s `HP()` (paleta `HPAL`, znak hiše `emblem()`);
  les, kovina, steklo in kristali ostanejo svoji. Modrec je vedno vijoličen (`withPal('_')`), vitez nespremenjen.
  Kroj halje sledi obliki lika iz »Moj videz« (Nino, 10. 12. 2026: »halja je malo dekliška«): Čarovnik nosi možato
  `mageRobe` (pas z zaponko, trak spredaj), Čarovnica `wizRobe`; vse tri halje (navadna, nočna, ledena) gredo skozi
  `robeFor`, ki bere `DRAW_LOOK` (nastavi ga `hero`). Ogled obeh: `gamifikacija/ogled-halje.html` (`?big=medvedi,0` = ena velika).
  **Kroj Čarovnikovih halj** (Nino, 23. 12. 2026: »change the mens robe to this height with boots showing«): vse halje z obliko `m`
  segajo do sredine meč, spodaj so visoki usnjeni škornji s privihano konico. Plasti (`MOZ` in `telesceM` v `halje.js`, privzete halje
  prek `Halje.MOZ`): plašč, škornji, spodnja obleka, raven odpet plašček s koničastima vogaloma. NE do tal, NE razširjeno krilo in NE
  valovit rob: obojega je Nino zavrnil (»looks like a woman's dress«). `hem` v seznamu HALJE velja samo za Čarovnico (nespremenjena).
  Pred objavo vedno preveri vse zavihke kot navaden učenec 1. sezone (nobena risba 2. sezone se ne sme klicati); lik prihodnje sezone je v »Moji liki« samo senca.
  **Različice (da po objavi nihče ne vidi stare strani; Nino, 23. 12. 2026):** `likUrl()` v `script.js` ob prijavi vpraša za oznako objavljene
  `lik.html` in odpre točno to. Zato: ko spremeniš datoteko, ki jo `lik.html` naloži s `?v=`, ji povečaj številko (`zima`, `pet-art`,
  `svetloba` tudi v `index.html`, ista številka). To preveri `gamifikacija/test-razlicice.mjs`.
  Reža `metla` (od 13. 12. 2026 lik metlo DRŽI pokonci v levi roki, šop ob tleh; Nino: »na tleh izgleda smešno«. Desna roka ostane za palico. Lik zaradi metle ne lebdi; na kartici trgovine je metla sama): `items.slot` jo dovoli od koraka
  **Sestavi svojo palico** (od 13. 12. 2026, Nino): risbe in cene delov v `palice.js` (ročaj, vrh, barva vrha, okras;
  izvirne risbe, sij miren, brez utripanja). Deli so navadni predmeti 2. sezone v režah `palica-r/v/b/o` (id `pr-`, `pv-`,
  `pb-`, `po-`), kupijo se z album_buy, shranijo z album_set_avatar; »Moja palica« (`palica-moja`, v roki, `custom`) se nariše
  iz delov v opremi (`palCfg`), zato jo vidijo vsi, kjer se riše lik. Začetni deli (cena 0) so zastonj. Sestavljalnik je na vrhu
  Opreme (`palBuilder`). Cene v palice.js se MORAJO ujemati z bazo (`gamifikacija/zagon-sql/14-sestavi-palico.sql`, test `test-palica.mjs`).
  **Uroki palice** (od 13. 12. 2026): reža `palica-u` (id `pu-`, zagon-sql 15), oblike delcev v `palice.js` (`UROKI`, `puh`).
  Ob pravilnem odgovoru pri vadbi (lik spodaj levo, album.js `albumPuh`) in v akademiji iz vrha palice MIRNO odletijo delci:
  enkrat se pokažejo, dvignejo in zbledijo, brez bliska in utripanja; pri »zmanjšaj gibanje« jih ni. Samo če lik drži Mojo palico
  (`mojUrok`). Na telefonu je lik med vadbo skrit, zato tam samo v akademiji. V trgovini gumb ✨ Pokaži.
  `gamifikacija/zagon-sql/11-carovnikova-oprema-2.sql`. Sij palic: razredi `.gp`, `.fl`, `.zap`, `.iskra`, `.tw`, `.vrti`.
- `halje.js`: **halje za nakup** (Nino, 19. 12. 2026: »kdor si haljo KUPI, mora imeti proste roke«). 15 halj s SVOJIMI barvami (ne barve
  hiše; privzeta Čarovniška halja ostane v barvi hiše): 13 naprodaj (120–480), Feniksova (polna stran Pogum) in Zvezdoslovčeva (Zvestoba) sta nagradi.
  Navdih slavni čarovniki, risbe in imena izvirni (javna domena: Merlin, Morgana, Prospero, John Dee, Oz po knjigi; NE Gandalf, Voldemort,
  Strange, Jafar). En opis (`HALJE[id]`) se nariše v obeh krojih (Čarovnica zvonasto, Čarovnik ravno). Cene se MORAJO ujemati z bazo
  (`gamifikacija/zagon-sql/17-nove-halje.sql`, test `test-halje.mjs`). Ogled: `gamifikacija/ogled-novih-halj.html` (`?big=h-merlin`).
- **Kratke paličice** (`palcka-hrast` 90, `-vrba` 120, `-trn` 180, `-zmaj` 240, `-morje` 240, `-zvezda` 320; Nino, 23. 12. 2026: »little wands … not big sticks for walking«): `palice.js` (`PALCKE`, `palcka`),
  drži jih DVIGNJENA pest ob strani v višini prsi (`pose: 'dvig'`, `POSES.dvig` v lik.html; rokav halje riše `Halje.rokavDvig`). Nino, 23. 12. 2026: ob boku je bilo videti neprimerno,
  zato kratka paličica NIKOLI ni ob boku; velja tudi za `palicica` in `kresnica`. Oblika roke in pesti (`pestDvig`) je prerisana po Ninovi sliki.
  Spodnji konec paličice je PRED rokavom. Prosta roka v halji: `dlanHalja` (dlan pride iz SREDINE konca rokava, manšeta jo zgoraj prekrije, nikoli čez rokav ob boku; Nino, 24. 12. 2026). Izvirne risbe, ne filmske. Baza `zagon-sql/26-palicice.sql`, test `test-palicice.mjs`.
- **Halja, klobuk in palica temnega gozda** (`h-temna` 500, `klobuk-temni` 220, `palica-temna` 480; Nino, 23. 12. 2026: »dark, more for boys«): risbi v `halje.js` (`plascZob`, rob
  `vitice`, `klobukTemni`, `palicaTemna`), klobuk in palica vpisana v lik.html. Baza `zagon-sql/21-temna-magija.sql`, test `test-temna.mjs`.
- **Halja Rdečega panterja** (`h-panter` 480; ime je Ninovo, 23. 12. 2026): bojevniški kroj za `m` s hlačami (`hlace`) namesto spodnje obleke, brezrokavnik (`brezrokavnik`), svetli
  rokavi, jermen čez prsi z glavo panterja (`jermen`, `M.panter`), knjigi na pasu (`knjigi`), sledi krempljev (`M.kremplji`). SQL: `zagon-sql/24-rdeci-panter.sql`, test `test-panter.mjs`.
- **Komplet belega gozda** (`h-bela` 500, `klobuk-beli` 220, `palica-bela` 480, svet `s-beli` 320; Nino, 23. 12. 2026: »everything white«): `halje.js` (`plascVal`, `klobukBeli`,
  `palicaBela`) in `svetovi.js` (`beli`). Bela oblačila rišemo s `hladno(...)` (modrikaste sence, sicer so rjavkaste). Baza `zagon-sql/23-beli-gozd.sql`, test `test-beli.mjs`.
- `dodatki.js`: **čarovnikovi dodatki** (Claudio, 26. 12. 2026, na Ninovo naročilo »more items for the shop«): 14 predmetov `d-…` za 40–380 cekinov
  (kapa s cofom, zimski venec, gobji klobuk, klobuk z gnezdom, rogovje, krona severnega sija; snežni plašč, vilinska in zmajeva krila; kakav, zemljevid,
  kotliček, snežna krogla, peščena ura). Razlog: 17 halj, a samo 4 klobuki in 2 predmeta za drugo roko, malo stvari do 100 cekinov (srednji učenec je v
  jeseni zaslužil 120). Vse na glavi mora biti pod y ≈ 20 (Čarovnik stoji 18 točk višje, sicer ga rob odreže). Cene se MORAJO ujemati z bazo
  (`gamifikacija/zagon-sql/27-dodatki.sql`, test `test-dodatki.mjs`). Ogled: `gamifikacija/ogled-dodatkov.html` (`?kartice=1`, `?vse=1&id=d-kapa`, `?h=orli`, `?f=f`).
- `dodatki-2.js`: **zimska zbirka** (Claudio, 27. 12. 2026): metle Sirkova 70, Ledena 210, Zmajeva 390 (`zrcalo: true` = v roki obrnjena, da zmaj gleda stran od obraza), svetova Snežna jasa 80 in Medenjakova vas 240; za ljubljenčka rdeč nosek 15, srčkasta očala 25, modrečeva brada 50, zvezdni obroč 60 (`pet-art.js`, višina smrčka po vrsti v `NOS`). Baza: `gamifikacija/zagon-sql/28-zimska-zbirka.sql` (ZAGNAN 27. 12.), test `test-zimska-zbirka.mjs`. Učenci vidijo od 4. 1. 2027.
- **Čarovniška straža** (26. 12. 2026): v 2. sezoni se Vojaška služba imenuje Čarovniška straža (`VT()`, `STRAZA_RANKS` v lik.html, `sluzba` v album.js):
  Novinec, Stražar, Izvidnik, Glasnik, Ščitonoša, Vodja straže, Poveljnik straže. Pravila, cekini, meje in napredek so isti; 1. sezona nespremenjena.
- **Barva brade** (`BARVE_BRADE`, `student_avatar.beard_color`, prazno = kot lasje): vrstica »Barva brade« v Moj videz, ko lik ima brado; do 4. 1. 2027 skrita kot brade. Baza: isti 23. korak.
- **Brade** (`BRADE` v lik.html; Nino, 23. 12. 2026: »a whole new category for beards«): svoja izbira v Moj videz, k vsaki frizuri, barva = barva las. Shranjeno v
  `student_avatar.beard` (prazno = privzeto: Viking polna, drugi brez). Nova brada ne rabi SQL-a. Do 4. 1. 2027 skrite (`bradeOdprte`), vidi jih samo pik5.
  **Vsaka novost čarovniške sezone mora biti do začetka sezone skrita učencem** (Nino, 23. 12. 2026), tudi v meniju Moj videz, ne le v trgovini. Baza: `zagon-sql/22-brade.sql` (test `test-brade.mjs`);
  po ponovnem zagonu `supabase_album.sql` ali `supabase_dvorana.sql` je treba 22 zagnati še enkrat.
- `svetovi.js`: **čarovniški svetovi za nakup** (Nino, 23. 12. 2026: »fun and enjoyable«): Gobji gozd 140, Kuhinja napojev 200, Leteča knjižnica 280,
  Lebdeči otoki 360; samo za čarovnika, nežno gibanje (`.plava`, `.iskra`, `.fl`). Cene se MORAJO ujemati z bazo
  (`gamifikacija/zagon-sql/20-carovniski-svetovi.sql`, test `test-svetovi.mjs`). Viteški svetovi (`viteski: true` v `ITEMS`: Bojišče, Zmajeva gora,
  Grad) so čarovniku v 2. sezoni skriti, razen če jih že ima (`skritZdaj`).
- **Izvoz besedil za lektoriranje** (Nino, 23. 12. 2026): `node --expose-internals gamifikacija/izvoz-besedil.cjs <mapa>` zapiše vsa besedila za učence
  oštevilčena v eno datoteko .txt; `gamifikacija/besedila-mesta.json` pove, v kateri datoteki in vrstici je katera številka (velja za kodo ob izvozu).
- **Slog besedil** (Nino, 23. 12. 2026): pomišljaj je kratek (–, nikoli —); spol z /a (»pozabil/a«, nikoli _a); oblike ob številu skozi `oblika()` v lik.html
  (1, 2, 3–4, 5+). »Sluzko je zasluzil« ni napaka (sluz). Rang čarovnice je »Velika modrijanka«. Videi še niso usklajeni.
- **Predmet v levi roki** (knjiga, napoj): `prsti: [x, y, kot]` v ITEMS nariše dlan pod predmetom, sicer je videti, kot da lebdi.
- **Palice**: konica (zvezda, kristal, krogla) je VEDNO v isti zavrteni skupini in na isti osi kot palica, nikoli posebej (Nino, 23. 12. 2026: »it looks sloppy«).
- `pet.js`, `pet-art.js`, `ljubljencek.html`, `supabase_ljubljencek.sql`: ljubljenček (nagrada pri Do 20).
  Čarovniški ljubljenčki 2. sezone (Nino, 19. 12. 2026): Netopirček, Žabica, Podganček, Močeradek (ognjeni močerad s plamenčkom), Samorogica
  poleg starih štirih; vrste sezone odloča `_pet_species`, oprema 2. sezone (klobuček, tiara, plašček, amulet …) ima `pet_shop.season = 2`
  in se kupi šele v 2. sezoni (`gamifikacija/zagon-sql/18-carovniski-ljubljencki.sql`, test `test-ljubljencki-2.mjs`, ogled `gamifikacija/ogled-ljubljenckov.html`).
  Zimska oprema (26. 12. 2026, zagon-sql 27): naušniki, kapa s cofom, jelenčkovi rogovi, ogrlica s snežinko, pisane lučke, smučarska očala.
  Stran ljubljenčka ima od takrat tudi svetlo zimsko podobo (`html.zima`, zelena ostane).
- `nagajivec.js`, `supabase_nagajivec.sql`: »Odženi nagajivce!« (skupinski boj pri Do 20).
  **Prosta menjava** (Nino, 23. 12. 2026): od 2. sezone (`pet_state.swap`) otrok izvaljenega ljubljenčka kadar koli zamenja za drugo vrsto
  (`pet_swap`, `gamifikacija/zagon-sql/25-menjava-ljubljenckov.sql`, `test-menjava-ljubljenckov.mjs`). Rast, priboljški in kupljeno so otrokovi;
  vsaka vrsta si v `student_pets.looks` zapomni ime, barve in opremo. V 1. sezoni vrsta ostane. Visoka pokrivala pomanjšajo žival (`fit` v `pet-art.js`).
- `svet.js`: »Moj svet«, en gumb v zgornji vrstici z zavihkoma Moj lik in Ljubljenček.
- `zima.js`: zimska podoba (Nino, 9. 12. 2026). Doda `<html class="zima">` od 4. 1. do 28. 2. 2027 (datuma `OD`/`DO`),
  predogled pred tem z `?zima=1` (do zaprtja zavihka), `?zima=0` ga izklopi. Preizkuševalec s predogledom 2. sezone (album_testers.season = 2, pik5)
  jo vidi sam po prijavi (`BrihtaZima.preizkus()` iz album.js in lik.html; ob odjavi ugasne). Barve in vzorci: razdelek ZIMA v `style.css`,
  `:root.zima` v `lik.html` (tudi okvirji sličic, ovojnica, zasnežen Travnik), `svet.js`; vzorci iz `vzorci/zima.py`.
- `grbi.js`, `grbi/`: grbi štirih čarovniških hiš (Nino, 9. 12. 2026: za risbe in prikaz povsod na Brihti). Izvirni, ne
  posnemajo grbov iz drugih zgodb. Prerisani 20. 12. 2026 (Nino: »še bolj epski, realistični«; kritiki so otroci): kovinski ščit
  z zakovicami (Orli z modro emajlirano progo), venec za ščitom (hrast z želodi pri Medvedih, lovor, planike pri Gamsih), žival v polni
  postavi pred pokrajino doma (medved pokonci pred hrastom, volk tuli v luno, gams na pečini pred soncem, orel z razprtimi krili),
  brušen kamen hiše zgoraj, svilen trak z imenom. Glava volka je risana vodoravno in zavrtena (`rotate`), deli živali s `part(..., {rim})`.
  `Grbi.draw(hisa, { trak, kamen, napis })` vrne SVG; v `lik.html` so pri razvrščanju, razkritju in v Moji hiši (`grb()`).
  Za druge strani (tudi Šolo) so v `grbi/` SVG in PNG 1024 px s prozornim ozadjem (`-scit` brez traku, `vsi.png` vsi štirje).
  Po spremembi risbe poženi `gamifikacija/izvozi-grbe.sh` (PNG stisne s pngquant, ~150 KB; trak Bitke hiš nalaga `-scit.png`). Barve so iste kot `HOUSES`/`HPAL` v `lik.html`: spremeni obe mesti.
- `domovi.js`: zimski domovi hiš kot ozadja (`dom-medvedi`, `dom-volkovi`, `dom-gamsi`, `dom-orli`; Nino, 11. 12. 2026: »zastonj ob razvrstitvi«).
  Niso naprodaj (`reward: [2, 'hisa']`, v bazi `reward_page = 'hisa'`); `album_house_join` podeli dom SVOJE hiše
  (`gamifikacija/zagon-sql/12-domovi-his.sql`, test `test-domovi.mjs`). V trgovini učenec vidi samo dom svoje hiše (`it.house`),
  ob razkritju hiše stoji pred svojim domom. Zasnova Gemini (Neon, `~/Documents/Brihta-dizajn`), popravki Claudio; izvorni SVG v `gamifikacija/zima-neon/`.
- `akademija.js` + `svetloba.js`: **Čarovniška akademija** (Nino, 13. 12. 2026). Urok števil: števila se pokažejo eno za drugim (+ in −), učenec
  vpiše rezultat (lastna tipkovnica, tudi fizična). 8 stopenj (Iskrica … Ozvezdje; imena se NE smejo pokrivati s čini albuma), začetna po razredu.
  **Zvezdice in luči** (Nino, 23. 12. 2026: 7. stopnja je bila zid, »students are going to stop using it«): vsaka stopnja ima 3 hitrosti = 3 zvezdice.
  Trije krogci → zvezdica, napaka vzame enega, zvezdice se nikoli ne izgubijo; po napaki isti urok še enkrat, počasneje (2 cekina). Za odgovor je
  10/8/6 s (obroč kot časovnik na iPhonu; Nino: »students could easily be writing the sums down«), čas preverja tudi baza.
  **Čarovna luč** ob liku = najvišja stopnja z zvezdico (»proof of skill shown on the actual character«), rob bron/srebro/zlato = hitrost, 8 kamnov na tleh;
  učenec lahko nosi nižjo. Ni naprodaj. Riše jo `hero` iz `__luc` (oder, vadba, Arena, dvorana), v bitki značka ob imenu (`Akademija.znacka`), pik5 je drugim skrit.
  Cekini 3–7, največ 10 plačanih urokov na dan (`coin_ledger.reason = 'akademija'`). Vse odloča baza: `gamifikacija/zagon-sql/13` in
  `19-akademija-zvezdice.sql` (podatki stopenj pridejo iz `akademija_stanje`; testa `test-akademija.mjs`, `test-akademija-zvezdice.mjs`). Brez 19. koraka je akademija skrita.
  Odprta v sezoni čarovnikov (od 4. 1. 2027 sama od sebe), pik5 vedno (`_akad_season`). Široka ploščica na začetnem zaslonu + zavihek 🔮 Akademija v Moj lik (`renderAkademija`).
  Zvok in tempo (Nino, 13. 12. 2026, po ogledu izvirnika Superclever »Daily Math Challenge« = Flash Anzan): števila čez cel zaslon
  (`min(62vmin, 26rem)`), odštevanje 3-2-1, živahna glasba v taktu (4 dobe na število, Am–F–C–G), zvonček ob vsakem številu (višji
  z vsakim, − nižji), tiktakanje med vpisom, bobni in razkritje rezultata, zvoki za uspeh/napako/novo stopnjo, niz 🔥. Vse izvirno,
  zgenerirano z Web Audio (`Z` v akademija.js), brez datotek; gumb 🔊/🔇 (localStorage `brihta_aka_zvok`).
  Brez utripanja in bliska (Nino, 13. 12. 2026: nevarno za ljudi, občutljive na svetlobo): krog za števili je miren, ob številu ni
  bliska, `prefers-reduced-motion` ugasne vse animacije. Takih učinkov ne dodajaj, tudi drugje na Brihti ne.
- **Urejena Oprema in zavihki 2. sezone** (lik.html `renderShop2`, `NOVO()`; Nino, 16. 12. 2026: »veliko stvari, precej nepregledno,
  veliko zavihkov«). Samo ko je `seasonId() >= 2` (do 4. 1. le pik5), 1. sezona ostane stara (`renderShop`). Zavihki: Album · Oprema ·
  Akademija · Služba · Moj videz (prej »Jaz«, Nino 23. 12. 2026; v njem: Uredi videz, Moji liki, Moja hiša; hiša je tudi povezava v glavi). Oprema po kategorijah (`CATS`: Oblačila,
  Klobuki in krila, V rokah, Moja palica, Metle, Svetovi) + »Lahko kupim« in »Moje«; izbrana kategorija v localStorage `brihta_trg_kat`.
  🎯 Cilj varčevanja (`brihta_cilj_<id>`, samo na napravi): na odru piše, koliko še manjka.
- »Kaj je novega v sezoni čarovnikov« (lik.html `novostiOnce`, 17. 12. 2026): enkrat na sezono (localStorage `brihta_novosti_<sezona>_<id>`),
  ko je otrok v hiši in so ovojnice odprte; 6 kartic vodi naravnost do Akademije, Bitke hiš, palice, Opreme (»Lahko kupim«), cilja, albuma.
- `vadba.js` + `medalje.js`: **Arena**, nov videz vadbe poštevanke, in pet novih medalj (Nino, 22. 12. 2026: »outdated … more modern and slicker«;
  od treh smeri je izbral Areno). **Za vse od 4. 1. 2027** (`OD_ZA_VSE`, sama od sebe, skupaj s sezono; Nino, 23. 12. 2026), prej samo `pik5`. `?vadba=1` vklopi, `?vadba=0` izklopi (do zaprtja zavihka).
  Samo preobleka: ovije funkcije iz script.js (render, HUD, medalja, recordTableStat), računi, časi, beleženje in seja ostanejo tam. Velja le za
  kviz in tipkovnico pri poštevanki (`body.arena`), ne za Do 20, Tekmovanje, Bitko. Lik z opremo da album.js (`albumHero`), gost vidi sovo.
  Knjige v »Kaj vadim?« kažejo znanje (`get_my_facts`, brez novega SQL), »Predlagaj mi« izbere do 3 najslabše. Barve po zmagovalni hiši (`html.hz-…`) in zimi.
  Medalje: les, železo, bron, srebro, zlato s sovo Brihto (`Medalje.draw(i, px)`, pod 56 px poenostavljene). Mejniki 0/30/80/175/350 ostanejo.
- `odstevalnik.js`: odštevanje do 4. 1. 2027 ob 7.00 na začetnem zaslonu (Nino, 16. 12. 2026). Vidi ga preizkuševalec (pik5, zastavica
  `brihta_zima_pz` iz zima.js) in `?odstevalnik=1`; od 25. 12. 2026 VSI, tudi neprijavljeni (`ZA_VSE = true`, Nino 17. 12.: »Da, za vse«).
- `bitka-his.js`: **Bitka hiš** (načrt Nino 1. 11. 2026, narejeno 17. 12. 2026; baza `gamifikacija/zagon-sql/16-bitka-his.sql`,
  test `test-bitka-his.mjs`; samo bere comp_rounds + student_house). Točka = pravilen račun v Tekmovanju, največ 200/učenca/dan,
  teden pon–ned. Za vse se odpre 11. 1. 2027 (`v_od` v SQL), pik5 že zdaj. Začetni zaslon: trak 4 hiš pod ploščicami + »Tekmuj za
  svojo hišo«; po tekmovanju »+57 točk za Volkove«; v Moji hiši (lik.html `bitkaHtml`). Zmagovalec prejšnjega tedna
  (`hise_zmagovalec`, za vse obiskovalce) obarva Brihto: `<html class="hz hz-<hiša>">`, pasica, grb ob sovi. pik5 ne šteje v javne točke.
  Enkrat na teden (localStorage `brihta_bh_teden_<pon>_<id>`) okno: čestitka zmagovalni hiši, drugim spodbuda.
- `racuni100.js`: **Računi do 100, »Vzpon do 100«** (noč 27. 12. 2026) za 5. razred: 90 sekund, 8 taborov (od lahkih računov do oklepajev), metri
  za vsak pravilen račun, 14 vrhov od Šmarne gore naprej. Strežnik izbere račune in vzpon ponovi po istih pravilih (`gamifikacija/zagon-sql/30-racuni-do-100.sql`,
  zagnano 27. 12. 2026; test `test-racuni-100.mjs`), aplikacija pošlje samo odgovore. Cekini (`reason = 'racuni100'`): 3 na vzpon (največ 5 na dan), +5 rekord,
  +10 nov vrh; tedensko 25/20/15 na lestvicah Vzpon, Napredek, Vztrajnost (vsak največ eno nagrado) in 10 za vsaj 3 dni. pik5 vidi vedno, drugim se odpre
  4. 1. 2027 (`racuni100_config.starts`). Izklop: `update racuni100_config set starts = '2099-01-01'`.
- **Nagajivci pozimi** (noč 27. 12. 2026): četrti nagajivec Zmrzko, stopnje za vse, začetna stopnja glede na najboljšo, pečati (stopnje 2/4/6/8), naslednji cilj.
  Baza `gamifikacija/zagon-sql/29-nagajivci-zima.sql` (test `test-nagajivci-zima.mjs`): zažene se OB objavi; do 4. 1. samo pik5. Nova koda deluje tudi s staro bazo.
  Nazaj: zaženi `supabase_nagajivec.sql`.
- `navodila.html`, `listki.html`, `plakat.html`: gradiva za učitelje in tisk.
- Učiteljev list »Natisni« (poštevanke, `printSheet` v script.js): pod tabelo je **Analiza za učitelja** iz `get_class_facts`
  (najtežji računi × in ÷, pravilno a počasi, po poštevankah, po učencih z ⚠). Stolpec % in ločeni kvadratki »ne zna« (prečrtano)
  in »premalo računov« (črtkano). Nino, 10. 12. 2026, po uri v računalnici s 5.a in 5.b. Kviz v analizi ne šteje.

## Pravila in odločitve
- Nagrade izhajajo iz pravega učenja in se računajo **na strežniku** (učenec je le UUID).
- **Do 20 ne daje cekinov.** Do 20 ima svoj ljubljenček in priboljške; statistika gre v `do20_stats`, nikoli v `stats`.
- Sklopi Do 20 so samo po obsegu: `d10`, `b20`, `pr`. Nino je strateške skupine (prijatelji 10, dvojčki) zavrnil.
- Barve pri Do 20 so svetle in naravne (krem, pesek, limeta, list, gozd). Nobene temne ali neonsko zelene.
- Tekmovanja so odprta 7:00–19:00 (`COMP_CLOSE_HOUR` v script.js).
- Testna učenca sta `nik7a` in `lar4` (Ninova otroka). Pri statistiki ju loči od pravih učencev.
- Prepovedana imena (`supabase_prepovedana_imena.sql`, `..._stevilke.sql`): na lestvici '???', v bitki zavrnjeno z razlago (`btImeOk`).
  Besede z `s_stevilko` (FAK, FUK, SEX …) veljajo tudi s številko (fak1, fak23a; Nino, 13. 12. 2026, po šali z računom »fak1«).
  NE dodajaj `s_stevilko` besedam, ki so začetek pravih imen (TIT, PED, KUR, ASS): uporabniško ime = 3 črke imena + številka.
- `pik5` je Ninov testni (dummy) račun: NIKOLI ga ne kaži v dvorani slavnih ali na lestvicah, ki jih vidijo učenci (tam preizkuša nova oblačila, ki morajo ostati skrivnost). Izključen je v `get_hall_of_fame` (supabase_dvorana.sql); pri novih javnih lestvicah ga izključi tudi tam (Nino, 8. 12. 2026).
- Računi učencev: prikazno ime je samo ime. Začetnico priimka dodaš le, ko imata dva v razredu isto ime.
  Geslo sta 2 živali, vsaka dvakrat (AABB). Listki z gesli gredo v PDF na Namizje, **nikoli v repozitorij** (je javen).
- Logotip (sova) je kopiran v matematika, sola, anglescina, naravoslovje in test. Sprememba logotipa mora iti v vse.
- `manifest.json` ima namenoma `display: "browser"`.

## Objava
- Stran: commit in push na `main` → GitHub Pages (~1 min). Nino običajno potrdi objavo (»objavi«).
- SQL: Ninu ga daj v odložišče (`LANG=en_US.UTF-8 pbcopy`, brez LANG se šumniki pokvarijo).
  Ko ni za Macom (telefon, šola, claude.ai/code), mu ga pokaži v ```sql bloku.
- Predogled: `.claude/launch.json` → »brihta« (port 8766).
