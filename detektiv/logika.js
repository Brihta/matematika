/* Brihta detektiv: pravila, reševalnik in pomoč. Brez risanja, da se da preveriti z node (preveri.js). */
const Logika = (() => {
  const ZIVALI = {
    lisica: { ime: 'Lisica', rod: 'Lisice', toz: 'Lisico', z: true },
    medved: { ime: 'Medved', rod: 'Medveda', toz: 'Medveda', z: false },
    zajec:  { ime: 'Zajec',  rod: 'Zajca', toz: 'Zajca',  z: false },
    zaba:   { ime: 'Žaba',   rod: 'Žabe', toz: 'Žabo',   z: true },
    jez:    { ime: 'Jež',    rod: 'Ježa', toz: 'Ježa',   z: false },
    raca:   { ime: 'Raca',   rod: 'Race', toz: 'Raco',   z: true },
    pujs:   { ime: 'Pujs',   rod: 'Pujsa', toz: 'Pujsa', z: false },
  };
  /* Izgubljeni predmet (v kodi vedno pod ključem globus). or = »z globusom«, z = ženski spol. */
  const PLENI = {
    globus: { ime: 'Globus', cel: 'Brihtin globus', toz: 'globus', or: 'z globusom', z: false },
    zoga: { ime: 'Žoga', cel: 'Nogometna žoga', toz: 'žogo', or: 'z žogo', z: true },
    knjiga: { ime: 'Knjiga', cel: 'Debela knjiga', toz: 'knjigo', or: 's knjigo', z: true },
    recept: { ime: 'Recept', cel: 'Recept za medenjake', toz: 'recept', or: 'z receptom', z: false },
    torta: { ime: 'Torta', cel: 'Rojstnodnevna torta', toz: 'torto', or: 's torto', z: true },
    kuhalnica: { ime: 'Kuhalnica', cel: 'Lesena kuhalnica', toz: 'kuhalnico', or: 's kuhalnico', z: true },
    zvonec: { ime: 'Zvonec', cel: 'Kravji zvonec', toz: 'zvonec', or: 'z zvoncem', z: false },
    slamnik: { ime: 'Slamnik', cel: 'Kmetov slamnik', toz: 'slamnik', or: 's slamnikom', z: false },
    buca: { ime: 'Buča', cel: 'Največja buča', toz: 'bučo', or: 'z bučo', z: true },
    sendvic: { ime: 'Sendvič', cel: 'Brihtin sendvič', toz: 'sendvič', or: 's sendvičem', z: false },
    piscalka: { ime: 'Piščalka', cel: 'Sodnikova piščalka', toz: 'piščalko', or: 's piščalko', z: true },
    kapa: { ime: 'Kapa', cel: 'Brihtina zimska kapa', toz: 'kapo', or: 's kapo', z: true },
    rokavica: { ime: 'Rokavica', cel: 'Rdeča rokavica', toz: 'rokavico', or: 'z rokavico', z: true },
    termovka: { ime: 'Termovka', cel: 'Termovka s čajem', toz: 'termovko', or: 's termovko', z: true },
    krona: { ime: 'Krona', cel: 'Zlata krona', toz: 'krono', or: 's krono', z: true },
    scit: { ime: 'Ščit', cel: 'Viteški ščit', toz: 'ščit', or: 's ščitom', z: false },
    kost: { ime: 'Kost', cel: 'Dinozavrova kost', toz: 'kost', or: 's kostjo', z: true },
    skoljka: { ime: 'Školjka', cel: 'Velika školjka', toz: 'školjko', or: 's školjko', z: true },
    maska: { ime: 'Maska', cel: 'Potapljaška maska', toz: 'masko', or: 'z masko', z: true },
    kljuc: { ime: 'Ključ', cel: 'Ključ grajskih vrat', toz: 'ključ', or: 's ključem', z: false },
    trobenta: { ime: 'Trobenta', cel: 'Kraljeva trobenta', toz: 'trobento', or: 's trobento', z: true },
    zastava: { ime: 'Zastava', cel: 'Grajska zastava', toz: 'zastavo', or: 'z zastavo', z: true },
    ura: { ime: 'Ura', cel: 'Žepna ura', toz: 'uro', or: 'z uro', z: true },
    svetilka: { ime: 'Svetilka', cel: 'Sprevodnikova svetilka', toz: 'svetilko', or: 's svetilko', z: true },
    vozovnica: { ime: 'Vozovnica', cel: 'Zlata vozovnica', toz: 'vozovnico', or: 'z vozovnico', z: true },
    palica: { ime: 'Palica', cel: 'Čarobna palica', toz: 'palico', or: 's palico', z: true },
    napoj: { ime: 'Napoj', cel: 'Čarobni napoj', toz: 'napoj', or: 'z napojem', z: false },
    banana: { ime: 'Banana', cel: 'Banana za opice', toz: 'banano', or: 'z banano', z: true },
    fotoaparat: { ime: 'Fotoaparat', cel: 'Novi fotoaparat', toz: 'fotoaparat', or: 's fotoaparatom', z: false },
    deznik: { ime: 'Dežnik', cel: 'Pisani dežnik', toz: 'dežnik', or: 'z dežnikom', z: false },
    celada: { ime: 'Čelada', cel: 'Astronavtova čelada', toz: 'čelado', or: 's čelado', z: true },
    antena: { ime: 'Antena', cel: 'Antena postaje', toz: 'anteno', or: 'z anteno', z: true },
    meteorit: { ime: 'Meteorit', cel: 'Dragoceni meteorit', toz: 'meteorit', or: 'z meteoritom', z: false },
    klobuk: { ime: 'Klobuk', cel: 'Čarovniški klobuk', toz: 'klobuk', or: 's klobukom', z: false },
  };
  /* Predmeti: poln = na polju ne more biti nihče; sicer se nanj da sesti ali stopiti. */
  const PREDMETI = {
    miza:    { poln: true,  ime: 'miza',    ob: 'ob mizi' },
    polica:  { poln: true,  ime: 'polica',  ob: 'ob polici' },
    kos:     { poln: true,  ime: 'koš',     ob: 'ob košu' },
    drevo:   { poln: true,  ime: 'drevo',   ob: 'ob drevesu' },
    grm:     { poln: true,  ime: 'grm',     ob: 'ob grmu' },
    sencnik: { poln: true,  ime: 'senčnik', ob: 'ob senčniku' },
    skala:   { poln: true,  ime: 'skala',   ob: 'ob skali' },
    sladoled:{ poln: true,  ime: 'hladilnik s sladoledom', ob: 'ob hladilniku s sladoledom' },
    stol:    { poln: false, ime: 'stol',    na: 'na stolu' },
    blazina: { poln: false, ime: 'blazina', na: 'na blazini' },
    klop:    { poln: false, ime: 'klop',    na: 'na klopi' },
    brisaca: { poln: false, ime: 'brisača', na: 'na brisači' },
    coln:    { poln: false, ime: 'čoln',    na: 'v čolnu' },
    stedilnik:{ poln: true, ime: 'štedilnik', ob: 'ob štedilniku' },
    omara:   { poln: true,  ime: 'omara',   ob: 'ob omari' },
    sod:     { poln: true,  ime: 'sod',     ob: 'ob sodu' },
    smreka:  { poln: true,  ime: 'smreka',  ob: 'ob smreki' },
    snezak:  { poln: true,  ime: 'snežak',  ob: 'ob snežaku' },
    kamin:   { poln: true,  ime: 'kamin',   ob: 'ob kaminu' },
    oklep:   { poln: true,  ime: 'oklep',   ob: 'ob oklepu' },
    okostje: { poln: true,  ime: 'okostje dinozavra', ob: 'ob okostju dinozavra' },
    vaza:    { poln: true,  ime: 'vaza',    ob: 'ob vazi' },
    kotel:   { poln: true,  ime: 'kotel',   ob: 'ob kotlu' },
    kovcek:  { poln: true,  ime: 'kovček',  ob: 'ob kovčku' },
    krogla:  { poln: true,  ime: 'čarobna krogla', ob: 'ob čarobni krogli' },
    teleskop:{ poln: true,  ime: 'teleskop', ob: 'ob teleskopu' },
    cvetlica:{ poln: true,  ime: 'cvetlica', ob: 'ob cvetlici' },
    pec:     { poln: true,  ime: 'peč',     ob: 'ob peči' },
    zirafa:  { poln: true,  ime: 'žirafa',  ob: 'ob žirafi' },
    slon:    { poln: true,  ime: 'slon',    ob: 'ob slonu' },
    racunalnik:{ poln: true, ime: 'računalnik', ob: 'ob računalniku' },
    robot:   { poln: true,  ime: 'robot',   ob: 'ob robotu' },
    raketa:  { poln: true,  ime: 'raketa',  ob: 'ob raketi' },
    rover:   { poln: false, ime: 'vesoljsko vozilo', na: 'v vesoljskem vozilu' },
    seno:    { poln: false, ime: 'seno',    na: 'na senu' },
    traktor: { poln: false, ime: 'traktor', na: 'na traktorju' },
    sani:    { poln: false, ime: 'sani',    na: 'na saneh' },
    prestol: { poln: false, ime: 'prestol', na: 'na prestolu' },
    postelja:{ poln: false, ime: 'postelja', na: 'na postelji' },
    preproga:{ poln: false, ime: 'preproga', na: 'na preprogi' },
  };
  const SMERI = { S: 'severno', J: 'južno', V: 'vzhodno', Z: 'zahodno' };

  function pripravi(p) {
    const n = p.tloris.length, polja = [], predmet = {};
    for (const o of p.predmeti) for (const [r, c] of o.polja) predmet[r + ',' + c] = o.t;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const t = predmet[r + ',' + c];
      polja.push({ i: r * n + c, r, c, rob: !r || !c || r === n - 1 || c === n - 1, vogal: (!r || r === n - 1) && (!c || c === n - 1), prostor: p.tloris[r][c], predmet: t, poln: !!t && PREDMETI[t].poln });
    }
    const ob = polja.map(a => {
      const s = new Set();
      for (const b of polja) if (Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1 && a.prostor === b.prostor && b.poln) s.add(b.predmet);
      return s;
    });
    return { ...p, plen: PLENI[p.plen || 'globus'], plenId: p.plen || 'globus', n, polja, ob, kdo: Object.keys(p.namigi).concat('globus') };
  }
  /* Namig za eno žival; razmerja do drugih imajo kdo. */
  const enojni = (P, g, f) =>
    g.v ? f.prostor === g.v : g.vali ? g.vali.includes(f.prostor) : g.niv ? f.prostor !== g.niv : g.ob ? P.ob[f.i].has(g.ob) : g.na ? f.predmet === g.na :
    g.nob ? !P.ob[f.i].has(g.nob) : g.vogal ? f.vogal : g.rob ? f.rob === (g.rob === 1) : g.vrstica ? f.r === g.vrstica - 1 : g.stolpec ? f.c === g.stolpec - 1 : true;
  const smer = (s, a, b) => s === 'S' ? a.r < b.r : s === 'J' ? a.r > b.r : s === 'V' ? a.c > b.c : a.c < b.c;
  const dvojni = (g, a, b) =>
    g.smer ? smer(g.smer, a, b) : g.premik ? a.r - b.r === g.premik[0] && a.c - b.c === g.premik[1] : g.skupaj ? a.prostor === b.prostor : g.narazen ? a.prostor !== b.prostor : g.sosvr ? Math.abs(a.r - b.r) === 1 : g.sosst ? Math.abs(a.c - b.c) === 1 : true;

  const stevnik = (k, ednina, dvojina) => k === 1 ? 'eno ' + ednina : 'dve ' + dvojina;
  function besedilo(P, id, g) {
    const z = ZIVALI[id].z, bil = z ? 'Bila je ' : 'Bil je ', ni = z ? 'Ni bila ' : 'Ni bil ';
    const kje = x => P.prostori[x].kje, d = g.kdo && ZIVALI[g.kdo];
    if (g.v) return bil + kje(g.v) + '.';
    if (g.vali) return bil + g.vali.map(kje).join(' ali ') + '.';
    if (g.niv) return ni + kje(g.niv) + '.';
    if (g.ob) return bil + PREDMETI[g.ob].ob + '.';
    if (g.na) return bil + PREDMETI[g.na].na + '.';
    if (g.nob) return ni + PREDMETI[g.nob].ob + '.';
    if (g.vogal) return bil + 'v enem od vogalov tlorisa.';
    if (g.rob) return (g.rob === 1 ? bil : ni) + 'na robu tlorisa.';
    if (g.sosvr) return bil + 'v sosednji vrstici kot ' + d.ime + '.';
    if (g.sosst) return bil + 'v sosednjem stolpcu kot ' + d.ime + '.';
    if (g.narazen) return ni + 'v istem prostoru kot ' + d.ime + '.';
    if (g.vrstica) return bil + 'v ' + g.vrstica + '. vrstici.';
    if (g.stolpec) return bil + 'v ' + g.stolpec + '. stolpcu.';
    if (g.smer) return bil + SMERI[g.smer] + ' od ' + d.rod + '.';
    if (g.skupaj) return bil + 'v istem prostoru kot ' + d.ime + '.';
    const [r, c] = g.premik, del = [];
    if (r) del.push(stevnik(Math.abs(r), 'vrstico', 'vrstici') + ' ' + (r < 0 ? 'severno' : 'južno'));
    if (c) del.push((Math.abs(c) === 1 ? 'en stolpec' : 'dva stolpca') + ' ' + (c < 0 ? 'zahodno' : 'vzhodno'));
    return bil + 'natanko ' + del.join(' in ') + ' od ' + d.rod + '.';
  }
  const krivci = (P, m) => P.kdo.filter(k => k !== 'globus' && m[k].prostor === m.globus.prostor);

  /* Vse rešitve (do najvec), s čistim preizkušanjem. */
  function resitve(P, najvec = 2) {
    const izid = [], m = {};
    const pari = Object.keys(P.namigi).flatMap(k => P.namigi[k].filter(g => g.kdo).map(g => [k, g]));
    const vrsta = [...P.kdo].sort((a, b) => kand(a).length - kand(b).length);
    function kand(k) { return P.polja.filter(f => !f.poln && (k === 'globus' || P.namigi[k].every(g => enojni(P, g, f)))); }
    (function isci(i) {
      if (izid.length >= najvec) return;
      if (i === vrsta.length) {
        if (krivci(P, m).length === 1) izid.push({ ...m });
        return;
      }
      for (const f of kand(vrsta[i])) {
        if (Object.values(m).some(x => x.r === f.r || x.c === f.c)) continue;
        const k = vrsta[i]; m[k] = f;
        if (pari.every(([a, g]) => (a !== k && g.kdo !== k) || !m[a] || !m[g.kdo] || dvojni(g, m[a], m[g.kdo]))) isci(i + 1);
        delete m[k];
      }
    })(0);
    return izid;
  }

  /* Naslednji sklep iz že postavljenih (kdo -> indeks polja). Vrne { vrsta, kdo, polje, vrstica, stolpec }. */
  function sklepi1(P, postavljeni, brez) {
    const K = {};
    for (const k of P.kdo) K[k] = postavljeni[k] != null ? [P.polja[postavljeni[k]]]
      : P.polja.filter(f => !f.poln && (k === 'globus' || P.namigi[k].every(g => enojni(P, g, f))));
    const pusti = (k, fn) => { const n = K[k].filter(fn); if (n.length === K[k].length) return false; K[k] = n; return true; };
    function zozi() {
      let sprememba = false;
      for (const k of P.kdo) if (postavljeni[k] != null) for (const d of P.kdo) if (d !== k)
        sprememba = pusti(d, f => f.r !== K[k][0].r && f.c !== K[k][0].c) || sprememba;
      for (const k in P.namigi) for (const g of P.namigi[k]) if (g.kdo) {
        sprememba = pusti(k, a => K[g.kdo].some(b => dvojni(g, a, b))) || sprememba;
        sprememba = pusti(g.kdo, b => K[k].some(a => dvojni(g, a, b))) || sprememba;
      }
      /* Globus: v njegovem prostoru je natanko ena žival. */
      const drugi = P.kdo.filter(k => k !== 'globus');
      sprememba = pusti('globus', f => {
        const zagotovo = drugi.filter(k => K[k].length && K[k].every(x => x.prostor === f.prostor)).length;
        const mogoce = drugi.filter(k => K[k].some(x => x.prostor === f.prostor)).length;
        return zagotovo <= 1 && mogoce >= 1;
      }) || sprememba;
      return sprememba;
    }
    const prosti = P.kdo.filter(k => postavljeni[k] == null);
    const zaklepi = [], dodaj = s => zaklepi.length ? { vrsta: 'zaklep', zaklepi, kdo: s.kdo, polje: s.polje } : s;
    for (let krog = 0; krog < 40; krog++) {
      while (zozi());
      if (P.kdo.some(k => !K[k].length)) return { vrsta: 'protislovje' };
      for (const k of prosti) if (K[k].length === 1) return dodaj({ vrsta: 'edino', kdo: k, polje: K[k][0].i });
      for (const os of ['r', 'c']) for (let x = 0; x < P.n; x++) {
        if (P.kdo.some(k => postavljeni[k] != null && K[k][0][os] === x)) continue;
        const kdo = prosti.filter(k => K[k].some(f => f[os] === x));
        if (kdo.length === 1) {
          const f = K[kdo[0]].filter(f => f[os] === x);
          if (f.length === 1) return dodaj({ vrsta: 'crta', os, x, kdo: kdo[0], polje: f[0].i });
        }
      }
      let nasel = false;
      for (const k of prosti) { for (const os of ['r', 'c']) {
        const x = K[k][0][os];
        if (brez.includes(k + os) || !K[k].every(f => f[os] === x)) continue;
        for (const d of prosti) if (d !== k && pusti(d, f => f[os] !== x)) nasel = true;
        if (nasel) { zaklepi.push({ kdo: k, os, x }); break; }
      } if (nasel) break; }
      if (!nasel) return { vrsta: 'nic' };
    }
    return { vrsta: 'nic' };
  }
  /* Isti sklep brez vmesnih korakov, ki niso potrebni. */
  function sklep(P, postavljeni) {
    let s = sklepi1(P, postavljeni, []); const brez = [];
    for (const z of s.zaklepi || []) {
      const t = sklepi1(P, postavljeni, [...brez, z.kdo + z.os]);
      if (t.polje != null && (t.zaklepi || []).length < (s.zaklepi || []).length) { brez.push(z.kdo + z.os); s = t; }
    }
    return s;
  }
  /* Namigi, ki povezujejo to žival z drugimi, še ne postavljenimi: čigav namig je treba še prebrati. */
  function povezani(P, postavljeni, k) {
    const mesta = P.polja.filter(f => !f.poln && (P.namigi[k] || []).every(g => g.kdo ? postavljeni[g.kdo] == null || dvojni(g, f, P.polja[postavljeni[g.kdo]]) : enojni(P, g, f))
      && Object.keys(postavljeni).every(d => P.polja[postavljeni[d]].r !== f.r && P.polja[postavljeni[d]].c !== f.c));
    if (mesta.length === 1) return [];
    return Object.keys(P.namigi).filter(d => d !== k && (P.namigi[d].some(g => g.kdo === k) || (P.namigi[k] || []).some(g => g.kdo === d && postavljeni[d] == null)));
  }
  /* Ali se primer da rešiti samo s sklepi? Vrne seznam korakov ali null. */
  function resiSSklepi(P) {
    const m = {}, koraki = [];
    while (Object.keys(m).length < P.n) {
      const s = sklep(P, m);
      if (s.polje == null) return null;
      m[s.kdo] = s.polje; koraki.push(s);
    }
    return koraki;
  }
  /* Kaj v polni ali delni postavitvi ne drži. */
  function napake(P, postavljeni) {
    const m = {}, crte = new Set(), namigi = new Set();
    for (const k in postavljeni) m[k] = P.polja[postavljeni[k]];
    const ks = Object.keys(m);
    for (const a of ks) for (const b of ks) if (a < b && (m[a].r === m[b].r || m[a].c === m[b].c)) { crte.add(a); crte.add(b); }
    for (const k in P.namigi) if (m[k]) for (const g of P.namigi[k])
      if (g.kdo ? m[g.kdo] && !dvojni(g, m[k], m[g.kdo]) : !enojni(P, g, m[k])) namigi.add(k);
    const poln = ks.length === P.n;
    return { crte, namigi, globus: poln && krivci(P, m).length !== 1, poln, krivec: poln ? krivci(P, m)[0] : null };
  }
  return { ZIVALI, PREDMETI, PLENI, pripravi, enojni, dvojni, besedilo, resitve, sklep, povezani, resiSSklepi, napake, krivci };
})();
if (typeof module !== 'undefined') module.exports = Logika;
