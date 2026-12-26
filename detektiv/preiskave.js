/* Velike preiskave: zgodba v poglavjih. Vsako poglavje je uganka, ujeti krivec pove dokaz, dokazi na koncu pustijo enega samega storilca.
   Lastnosti so v KARTOTEKA (kar ni zapisano, žival nima). Preveri jih preveri-preiskave.js. */
const LASTNOSTI = { sesalec: 'sesalec', miruje: 'pozimi miruje', rep: 'dolg rep', kozica: 'plavalna kožica', kmetija: 'živi na kmetiji', bodice: 'bodice', usesa: 'dolga ušesa', perje: 'perje' };
const KARTOTEKA = {
  lisica: ['sesalec', 'rep'], medved: ['sesalec', 'miruje'], zajec: ['sesalec', 'usesa'], zaba: ['kozica', 'miruje'],
  jez: ['sesalec', 'bodice', 'miruje'], raca: ['kozica', 'perje', 'kmetija'], pujs: ['sesalec', 'kmetija'],
};
const PREISKAVE = [
  { id: 'pisma', ime: 'Skrivnostna pisma', raven: 'Lahka', plen: 'recept', storilec: 'zajec', vprasanje: 'Kdo piše pisma?',
    uvod: 'Vsako jutro najde Brihta na polici pismo brez podpisa. V njem piše: »Hvala, ker mi pomagaš.« Kdo ji piše?',
    konec: 'Zajec zardi do konca ušes. Brihta ga je naučila brati, pa si ji tega ni upal povedati. Zdaj si pišeta vsak teden.',
    poglavja: [
      { kraj: 'sola', plen: 'knjiga', uvod: 'V prvem pismu je zaznamek iz debele knjige. Knjige pa ni nikjer.',
        namigi: {lisica: [{stolpec: 2}], zajec: [{vogal: true}], pujs: [{vrstica: 3}]},
        konec: 'V njej je iskala isto pisavo, kot je v pismu. »Pisca sem srečala sredi januarja v snegu,« pove.', dokaz: { l: 'miruje', da: false, t: 'Pisec pozimi ne miruje.' } },
      { kraj: 'kmetija', plen: 'zvonec', uvod: 'Drugo pismo diši po senu. Na kmetiji medtem manjka kravji zvonec.',
        namigi: {lisica: [{vali: ['H', 'V']}], zajec: [{vogal: true}], raca: [{stolpec: 3}, {v: 'D'}]},
        konec: 'Z njim je klicala račke h kosilu. »Na kmetiji poznam vse,« pove. »Pisec ni od nas.«', dokaz: { l: 'kmetija', da: false, t: 'Pisec ne živi na kmetiji.' } },
      { kraj: 'dvorisce', plen: 'piscalka', uvod: 'Tretje pismo je ležalo na šolskem dvorišču. Tam je izginila piščalka.',
        namigi: {lisica: [{ob: 'polica'}, {stolpec: 4}], zajec: [{nob: 'kos'}, {v: 'I'}], zaba: [{vali: ['I', 'V']}], pujs: [{rob: 1}, {vrstica: 3}]},
        konec: 'Z njo je hotel ustaviti pisca, ko je tekel mimo. »Videl sem ga samo od zadaj,« pove. »Dolgega repa ni imel.«', dokaz: { l: 'rep', da: false, t: 'Pisec nima dolgega repa.' } },
    ] },
  { id: 'brundanje', ime: 'Brundanje v muzeju', raven: 'Srednja', plen: 'kost', storilec: 'medved', vprasanje: 'Kdo brunda ponoči?',
    uvod: 'Ponoči se iz muzeja sliši čudno brundanje. Vsi šepetajo, da je oživel dinozaver. Brihta tega ne verjame.',
    konec: 'Medved v muzeju vadi petje, ker tam tako lepo odmeva. V soboto ima prvi koncert. Dinozaver je še vedno samo okostje.',
    poglavja: [
      { kraj: 'sneg', plen: 'termovka', uvod: 'Čuvaj je ponoči pil čaj, da ne bi zaspal. Zdaj mu manjka termovka.',
        namigi: {medved: [{ob: 'smreka'}], zajec: [{stolpec: 3}, {rob: 2}], zaba: [{vrstica: 1}], raca: [{v: 'S'}]},
        konec: 'S čajem se je hotel pomiriti. »V temi sem se zaletel v nekoga,« pove. »Nič me ni zbodlo.«', dokaz: { l: 'bodice', da: false, t: 'Ponočnjak nima bodic.' } },
      { kraj: 'muzej', plen: 'kost', uvod: 'Dinozavru v muzeju manjka kost. Je res oživel?',
        namigi: {lisica: [{narazen: true, kdo: 'raca'}], zajec: [{ob: 'okostje'}], raca: [{stolpec: 2}, {v: 'K'}], pujs: [{vali: ['D', 'G']}, {rob: 1}]},
        konec: 'Samo obrisala jo je. »Ob njej je ležal šop dlake,« pove. »To je bil sesalec.«', dokaz: { l: 'sesalec', da: true, t: 'Ponočnjak je sesalec.' } },
      { kraj: 'grad', plen: 'trobenta', uvod: 'Brundanje se sliši vse do gradu. Tam je izginila kraljeva trobenta.',
        namigi: {lisica: [{v: 'H'}], medved: [{premik: [-1, 2], kdo: 'lisica'}], zaba: [{ob: 'omara'}], raca: [{smer: 'S', kdo: 'zaba'}], pujs: [{na: 'postelja'}]},
        konec: 'Z njo je hotela brundanje preglasiti. »Lani je bilo januarja v muzeju vse tiho,« pove. »Ponočnjak je takrat počival.«', dokaz: { l: 'miruje', da: true, t: 'Ponočnjak pozimi miruje.' } },
    ] },
  { id: 'zvezda', ime: 'Izginula zvezda', raven: 'Težja', plen: 'palica', storilec: 'pujs', vprasanje: 'Kdo je bil pri teleskopu?',
    uvod: 'Skozi teleskop na akademiji se najsvetlejša zvezda ne vidi več. Nekdo je bil ponoči pri teleskopu. Kdo?',
    konec: 'Zvezda sploh ni izginila! Pujs jo je gledal med malico in na steklu teleskopa pustil madež od marmelade. Steklo je že očistil.',
    poglavja: [
      { kraj: 'vlak', plen: 'svetilka', uvod: 'Brihta se z vlakom pelje na akademijo. Sprevodniku zmanjka svetilka.',
        namigi: {lisica: [{v: 'P'}], medved: [{premik: [-1, 1], kdo: 'jez'}], zajec: [{na: 'klop'}, {sosvr: true, kdo: 'jez'}], zaba: [{ob: 'omara'}], jez: [{narazen: true, kdo: 'zaba'}]},
        konec: 'Svetila si je na poti do sedeža. »Nekdo je pred mano hitel k teleskopu,« pove. »Dolgega repa ni imel, to sem dobro videla.«', dokaz: { l: 'rep', da: false, t: 'Storilec nima dolgega repa.' } },
      { kraj: 'morje', plen: 'maska', uvod: 'Je zvezda padla v morje? Na plaži je izginila potapljaška maska.',
        namigi: {lisica: [{na: 'brisaca'}], medved: [{ob: 'sladoled'}], zajec: [{v: 'O'}], jez: [{premik: [-2, -2], kdo: 'zajec'}], pujs: [{vali: ['M', 'O']}]},
        konec: 'Z njo je iskala zvezdo na dnu. »Tam je ni,« pove. »Tisti, ki ga iščeš, pa se je vso zimo sankal z mano.«', dokaz: { l: 'miruje', da: false, t: 'Storilec pozimi ne miruje.' } },
      { kraj: 'akademija', plen: 'napoj', uvod: 'Na akademiji so zvarili napoj za ostrejši vid. Steklenička je izginila.',
        namigi: {lisica: [{ob: 'polica'}], medved: [{premik: [-2, -1], kdo: 'pujs'}], zajec: [{ob: 'krogla'}], zaba: [{na: 'preproga'}], raca: [{vogal: true}], pujs: [{narazen: true, kdo: 'raca'}]},
        konec: 'Poskusil ga je in zdaj res bolje vidi. »Ob teleskopu je ležala dlaka,« pove. »Išči sesalca.«', dokaz: { l: 'sesalec', da: true, t: 'Storilec je sesalec.' } },
      { kraj: 'vesolje', plen: 'antena', uvod: 'Vesoljska postaja je ujela skrivnosten pogovor. Potem je izginila antena.',
        namigi: {lisica: [{ob: 'raketa'}], zajec: [{vogal: true}], zaba: [{smer: 'J', kdo: 'pujs'}], jez: [{v: 'H'}], raca: [{na: 'postelja'}, {sosst: true, kdo: 'pujs'}], pujs: [{ob: 'sod'}]},
        konec: 'Z njo je poslušal naprej. »Nekdo je rekel, da mora domov na kmetijo,« pove.', dokaz: { l: 'kmetija', da: true, t: 'Storilec živi na kmetiji.' } },
    ] },
];
if (typeof module !== 'undefined') module.exports = { PREISKAVE, KARTOTEKA, LASTNOSTI };
