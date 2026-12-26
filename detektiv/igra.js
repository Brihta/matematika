{
  const $ = s => document.querySelector(s), { ZIVALI, PREDMETI } = Logika;
  const pripravi = p => { const P = Logika.pripravi(p); P.res = Logika.resitve(P, 1)[0]; P.kor = Logika.resiSSklepi(P); return P; };
  const PP = PRIMERI.map(pripravi);
  /* Na Brihti ima vsak račun svoj napredek (BRIHTA_IGRALEC nastavi vstop.js), da se na šolskih iPadih ne meša. */
  const KLJUC = 'brihta-detektiv-v2' + (window.BRIHTA_IGRALEC ? ':' + window.BRIHTA_IGRALEC : ''), prazno = () => ({ m: {}, moz: {}, x: [], resen: false });
  /* Nazivi so namenoma brez spola. */
  const NAZIVI = [[0, 'Bistro oko'], [3, 'Dober nos'], [8, 'Ostra lupa'], [15, 'Brihtna glava'], [24, 'Zlata lupa'], [36, 'Brihtina desna roka']];
  let shr = {}; try { shr = JSON.parse(localStorage.getItem(KLJUC)) || {}; } catch {}
  shr.st = shr.st || {};
  /* Napredek iz prve različice (trije primeri). */
  if (!Object.keys(shr.st).length) try { const v1 = JSON.parse(localStorage.getItem('brihta-detektiv-v1'))?.st || {}; for (const k in v1) shr.st[k + '-1'] = v1[k]; } catch {}
  let ip = 0, P, S, izbran, orodje, zgod, pomoc, sij, preveri;
  const shrani = () => { shr.st[P.id] = S; const x = Object.keys(shr.st).filter(k => /^[xk]-/.test(k)); if (x.length > 60) delete shr.st[x.find(k => k !== P.id)]; try { localStorage.setItem(KLJUC, JSON.stringify(shr)); } catch {} };
  const jeResen = id => !!shr.st[id]?.resen, resenih = () => PP.filter(p => jeResen(p.id)).length;
  const naziv = n => NAZIVI.filter(x => x[0] <= n).pop()[1];
  /* Podatki o živali ali o izgubljenem predmetu te uganke. */
  const Z = k => k === 'globus' ? P.plen : ZIVALI[k], sp = (k, m, z) => Z(k).z ? z : m;
  const slika = (r, raz = '') => `<svg class="gl ${raz}" viewBox="0 0 100 100" aria-hidden="true">${r}</svg>`;
  const glava = (k, r) => slika(k === 'globus' ? PLEN[P.plenId] : GLAVE[k], r);
  const krizec = '<svg class="kr" viewBox="0 0 100 100" aria-hidden="true"><path d="M30 30 70 70M70 30 30 70"/></svg>';
  const zvezda = '<svg class="zv" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7.1.8-5.3 4.8 1.5 7-6.3-3.6-6.3 3.6 1.5-7L1.9 9.4 9 8.6Z"/></svg>';
  const reci = t => { $('#pove').textContent = t; };

  /* Dodatne uganke: ista številka in stopnja dasta vsem isto uganko. Uganka dneva ima številko 10000 + dan. */
  const danes = () => { const d = new Date(); return 10000 + Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5); };
  const datum = st => { const d = new Date(Date.UTC(2026, 0, 1 + st - 10000)); return `${d.getUTCDate()}. ${d.getUTCMonth() + 1}.`; };
  const KONCI = [(z, p) => `${z ? 'Hotela' : 'Hotel'} ${p ? 'jo' : 'ga'} je samo malo očistiti.`, (z, p) => `${z ? 'Mislila' : 'Mislil'} je, da ${p ? 'je' : 'ga'} nihče ne pogreša.`,
    (z, p) => `${z ? 'Hotela' : 'Hotel'} ${p ? 'jo' : 'ga'} je pokazati babici.`, z => `${z ? 'Vadila' : 'Vadil'} je čarovniški trik. Uspel je samo prvi del, izginotje.`,
    (z, p) => `${z ? 'Hotela' : 'Hotel'} je preveriti, kako hitro ${p ? 'jo' : 'ga'} Brihta najde.`, (z, p) => `Brez očal ${p ? 'jo' : 'ga'} je ${z ? 'zamenjala' : 'zamenjal'} za svojo malico.`];
  const osnova = (n, st) => {
    const rnd = Generator.nakljucje(st * 31 + n), izb = a => a[Math.floor(rnd() * a.length)], k = izb(KRAJI.filter(q => q.tloris.length === n));
    return { ...k, uganke: undefined, kraj: k.id, id: `x-${n}-${st}`, st, dodatna: true, plen: izb(Object.keys(Logika.PLENI)), kon: Math.floor(rnd() * KONCI.length) };
  };
  function odpriDodatno(n, st) {
    const p = osnova(n, st), u = Generator.uganka(p, st, n < 6 ? 3 : 1);
    odpri(-1, pripravi({ ...p, namigi: u.namigi, konec: KONCI[p.kon](ZIVALI[u.krivec].z, Logika.PLENI[p.plen].z) }));
  }
  /* Uganka, ki jo je sestavil učenec: koda pove kraj, predmet in postavitev, namige pa iz nje vedno enako napiše Generator. */
  const VEL = KRAJI.map(k => k.tloris.length), PLENI = Object.keys(Logika.PLENI);
  function izKode(koda) {
    const d = Generator.izKode(koda, VEL, PLENI.length); if (!d) return null;
    const k = KRAJI[d.kraj], plan = { ...k, uganke: undefined, kraj: k.id, plen: PLENI[d.plen], dodatna: true }, id = Generator.vKodo(d.kraj, d.plen, VEL[d.kraj], d.m);
    const kdo = Object.keys(d.m), P0 = Logika.pripravi({ ...plan, namigi: Object.fromEntries(kdo.filter(q => q !== 'globus').map(q => [q, []])) }), m2 = Object.fromEntries(kdo.map(q => [q, P0.polja[d.m[q]]]));
    if (kdo.some(q => m2[q].poln) || Logika.krivci(P0, m2).length !== 1) return null;
    const u = Generator.izPostavitve(plan, d.m, d.seme); if (!u) return null;
    return pripravi({ ...plan, id: 'k-' + id, koda: id, st: 0, namigi: u.namigi, konec: KONCI[Math.abs(d.seme) % KONCI.length](ZIVALI[u.krivec].z, Logika.PLENI[plan.plen].z) });
  }
  const nakljucna = n => odpriDodatno(n, 1 + Math.floor(Math.random() * 9999));

  /* Velike preiskave: poglavja so uganke p-<preiskava>-<poglavje>, vsako da en dokaz, na koncu igralec pokaže storilca. */
  const poglavij = q => q.poglavja.filter((_, i) => jeResen(`p-${q.id}-${i + 1}`)).length;
  function odpriPoglavje(q, i) {
    const g = q.poglavja[i], k = KRAJI.find(x => x.id === g.kraj);
    odpri(-1, pripravi({ ...k, uganke: undefined, kraj: k.id, id: `p-${q.id}-${i + 1}`, st: i + 1, plen: g.plen, namigi: g.namigi, konec: g.konec, dokaz: g.dokaz, uvod: g.uvod, preiskava: q }));
  }
  const nadaljujPreiskavo = q => { const i = q.poglavja.findIndex((_, i) => !jeResen(`p-${q.id}-${i + 1}`)); i < 0 ? razkrij(q) : odpriPoglavje(q, i); };
  let raz;
  const dokazi = (q, n) => q.poglavja.slice(0, n).map(g => `<li>${g.dokaz.t}</li>`).join('');
  function razkrij(q) {
    raz = q; const konec = !!shr.pr?.[q.id];
    $('#rNaslov').textContent = konec ? q.ime : q.vprasanje; $('#rDokazi').innerHTML = dokazi(q);
    $('#rOsumljenci').innerHTML = Object.keys(KARTOTEKA).map(k => `<button type="button" data-k="${k}">${slika(GLAVE[k])}<span><b>${ZIVALI[k].ime}</b>${KARTOTEKA[k].map(l => LASTNOSTI[l]).join(', ')}</span></button>`).join('');
    $('#rPove').textContent = 'Preberi dokaze in izloči vse, ki se z njimi ne ujemajo. Česar pri živali ni zapisanega, tega nima.';
    $('#rPovabilo').hidden = false; $('#rKonec').hidden = true; if (konec) pokaziStorilca(q);
    if (!$('#razkritje').open) $('#razkritje').showModal(); $('#razkritje').scrollTop = 0;
  }
  function pokaziStorilca(q) {
    $('#rPovabilo').hidden = true; $('#rKonec').hidden = false; $('#rNaslov').textContent = 'Skrivnost je razkrita!';
    $('#rGlava').innerHTML = slika(GLAVE[q.storilec]) + slika(PLEN[q.plen]); $('#rZgodba').textContent = q.konec;
  }
  $('#rOsumljenci').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k;
    if (k === raz.storilec) { (shr.pr = shr.pr || {})[raz.id] = true; try { localStorage.setItem(KLJUC, JSON.stringify(shr)); } catch {} pokaziStorilca(raz); return $('#razkritje').scrollTop = 0; }
    const g = raz.poglavja.find(g => KARTOTEKA[k].includes(g.dokaz.l) !== g.dokaz.da); b.classList.add('ne');
    $('#rPove').textContent = `${ZIVALI[k].ime} se ne ujema z dokazom: »${g.dokaz.t}« Kdo pa se?`;
  });
  $('#rZapri').onclick = () => { $('#razkritje').close(); domov(); };
  function preiskave() {
    $('#preiskave').innerHTML = PREISKAVE.map((q, i) => {
      const n = poglavij(q), v = q.poglavja.length, konec = !!shr.pr?.[q.id];
      return `<article class="${konec ? 'resen' : ''}">${slika(PLEN[q.plen])}<div><h3>${q.ime}</h3><small>${q.raven}, ${v} poglavja</small></div><p>${konec ? q.konec : q.uvod}</p>${n && !konec ? `<ul>${dokazi(q, n)}</ul>` : ''}<button type="button" data-pr="${i}" class="${konec ? '' : 'gl1'}">${konec ? 'Rešeno' : n === v ? 'Pokaži storilca' : n ? `Nadaljuj s ${n + 1}. poglavjem` : 'Začni preiskavo'}</button></article>`;
    }).join('');
  }
  $('#preiskave').addEventListener('click', e => { const b = e.target.closest('[data-pr]'); if (b) nadaljujPreiskavo(PREISKAVE[+b.dataset.pr]); });

  /* Začetna stran: vsi kraji po težavnosti, pri vsakem tri uganke. */
  function domov() {
    document.body.classList.remove('gradi'); document.body.classList.add('doma'); utihni(); if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    const n = resenih(), nasl = NAZIVI.find(x => x[0] > n);
    $('#naziv').innerHTML = `<div><b>${naziv(n)}</b><span>${n ? `Rešenih ugank: ${n} od ${PP.length}.` : `Čaka te ${PP.length} ugank.`} ${nasl ? `Do naziva ${nasl[1]} jih manjka še ${nasl[0] - n}.` : 'Najdeno je vse, kar je izginilo!'}</span></div>${n < PP.length ? `<button type="button" class="gl1" id="zacni">${n ? 'Nadaljuj' : 'Začni'}</button>` : ''}<div class="crta"><i style="width:${n / PP.length * 100}%"></i></div>`;
    const st = {}; KRAJI.forEach(k => (st[k.tezavnost] = st[k.tezavnost] || []).push(k));
    const d = danes();
    $('#dneva').innerHTML = [[4, 'Lahka'], [5, 'Srednja'], [6, 'Težja']].map(([n, t]) => { const p = osnova(n, d), r = jeResen(p.id); return `<button type="button" data-n="${n}" class="${r ? 'resen' : ''}">${slika(PLEN[p.plen])}<span>${r ? 'Rešeno' : t}</span><small>${p.ime}</small></button>`; }).join('');
    $('#dan').textContent = datum(d); preiskave();
    $('#kraji').innerHTML = Object.entries(st).map(([t, ks]) => `<h2>${{ Lahek: 'Lahke uganke', Srednji: 'Srednje težke', 'Težji': 'Težje', Mojstrski: 'Za mojstre' }[t]} <small>${ks[0].tloris.length} × ${ks[0].tloris.length}</small></h2><div class="kartice">${ks.map(k => {
      const u = PP.map((p, i) => [p, i]).filter(([p]) => p.kraj === k.id);
      return `<article><div class="mini">${tloris(u[0][0], true)}</div><h3>${k.ime}</h3><div class="uganke">${u.map(([p, i]) => {
        const r = jeResen(p.id), zac = !r && Object.keys(shr.st[p.id]?.m || {}).length;
        return `<button type="button" data-p="${i}" class="${r ? 'resen' : ''}" aria-label="${k.ime}, ${p.st}. uganka: ${p.plen.cel}${r ? ', rešena' : zac ? ', začeta' : ''}${shr.st[p.id]?.zvezda ? ', brez pomoči' : ''}">${slika(PLEN[p.plenId])}<span>${r ? 'Rešeno' : zac ? 'Nadaljuj' : p.st + '. uganka'}</span>${shr.st[p.id]?.zvezda ? zvezda : ''}</button>`;
      }).join('')}</div></article>`;
    }).join('')}</div>`).join('');
  }
  function odpri(i, dod) {
    document.body.classList.remove('doma', 'gradi'); utihni();
    ip = i; P = dod || PP[i]; S = shr.st[P.id] || prazno(); izbran = naslednji(); orodje = 'm'; zgod = []; pocisti();
    try { history.replaceState(null, '', '#' + P.id); } catch {}
    $('#uIme').textContent = P.preiskava ? `${P.preiskava.ime}, ${P.st}. poglavje` : P.koda ? `${P.ime}, koda ${P.koda}` : !P.dodatna ? `${P.ime}, ${P.st}. uganka` : P.st >= 10000 ? `${P.ime}, uganka dneva ${datum(P.st)}` : `${P.ime}, številka ${P.st}`; $('#uPlen').innerHTML = glava('globus'); $('#uKaj').textContent = `${P.plen.cel} je ${sp('globus', 'izginil', 'izginila')}!`;
    $('#samo').checked = shr.samo?.[P.kraj] ?? P.krizci;
    if (P.uvod) $('#uKaj').textContent = P.uvod;
    plosca();
    shrani(); narisi(); scrollTo(0, 0);
    if (!vodic()) reci(S.resen ? 'Ta uganka je že rešena. Lahko jo rešiš še enkrat.' : `Kdo je vzel ${P.plen.toz}? Izberi žival, preberi njen namig in tapni polje, kjer je bila.`);
  }
  function plosca() {
    $('#plosca').style.setProperty('--n', P.n); $('#risba').innerHTML = tloris(P); $('#napisi').innerHTML = napisi(P);
    $('#stolpci').innerHTML = P.tloris.map((_, c) => `<span>${c + 1}</span>`).join('');
    $('#vrstice').innerHTML = P.tloris.map((_, r) => `<span>${r + 1}</span>`).join('');
    $('#polja').innerHTML = P.polja.map(f => `<button type="button" data-i="${f.i}" tabindex="${f.i ? -1 : 0}"></button>`).join('');
  }
  const pocisti = () => { pomoc = null; sij = new Set(); preveri = null; };
  const naslednji = () => (vodim() ? ['zaba', 'lisica', 'medved', 'globus'] : P.kdo).find(k => S.m[k] == null) || P.kdo[0];

  /* Prva uganka je vodena, dokler ni rešena še nobena. */
  const vodim = () => P.id === 'sola-1' && !resenih();
  function vodic() {
    if (!vodim()) return false;
    const k = naslednji(), prav = P.kdo.every(q => S.m[q] == null || S.m[q] === P.res[q].i);
    if (!prav || S.m[k] != null) return false;
    izbran = k; sij = new Set(k === 'globus' ? [P.res.globus.i] : k === 'zaba' ? [4] : k === 'lisica' ? [3] : [8]); narisi();
    reci({ zaba: 'Prvo uganko rešiva skupaj. Namig pravi, da je bila Žaba na stolu. Poišči stol in ga tapni.',
      lisica: 'Odlično! V vsaki vrstici in v vsakem stolpcu je lahko samo eden, zato so se pojavili križci. Lisica je bila ob polici, torej na sosednjem polju. Katero je še prosto?',
      medved: 'Tako je. Medved je bil ob košu. Katero polje ob košu še nima križca?',
      globus: 'Ostalo je samo še eno polje brez križca. Tam je bil globus. Tapni ga.' }[k]);
    return true;
  }

  function tloris(P, mini) {
    const n = P.n, N = n * 100; let s = '';
    for (const f of P.polja) {
      s += `<rect x="${f.c * 100}" y="${f.r * 100}" width="100" height="100" fill="${P.prostori[f.prostor].tla}"/>`;
      if ((f.r + f.c) % 2) s += `<rect x="${f.c * 100}" y="${f.r * 100}" width="100" height="100" fill="#fff" opacity=".2"/>`;
      const x = f.c * 100, y = f.r * 100, vz = P.prostori[f.prostor].vzorec;
      if (vz === 'voda') s += `<path d="M${x + 18} ${y + 26}q9-7 18 0t18 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
      if (vz === 'deske') s += `<path d="M${x} ${y + 33}h100M${x} ${y + 66}h100" stroke="#a87c4f" stroke-width="3" opacity=".7"/>`;
      if (vz === 'led') s += `<path d="M${x + 16} ${y + 34}l18-14M${x + 62} ${y + 84}l22-17M${x + 74} ${y + 88}l12-9" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
      if (vz === 'sneg') s += `<g fill="#c4dcef"><circle cx="${x + 20}" cy="${y + 22}" r="4"/><circle cx="${x + 78}" cy="${y + 40}" r="3"/><circle cx="${x + 34}" cy="${y + 78}" r="3.5"/></g>`;
      if (vz === 'trava') s += `<path d="M${x + 14} ${y + 26}l4-9 4 9M${x + 76} ${y + 88}l4-9 4 9" fill="none" stroke="#8abf6a" stroke-width="3.5" stroke-linecap="round"/>`;
      if (f.poln) s += `<rect x="${f.c * 100}" y="${f.r * 100}" width="100" height="100" fill="${R}" opacity=".13"/>`;
    }
    for (let i = 1; i < n; i++) s += `<path d="M${i * 100} 0V${N}M0 ${i * 100}H${N}" stroke="${R}" stroke-width="1.6" opacity=".35"/>`;
    for (const q of P.predmeti) s += `<g transform="translate(${q.polja[0][1] * 100} ${q.polja[0][0] * 100})">${STVARI[q.t](q.polja.length * 100)}</g>`;
    let z = '';
    for (const f of P.polja) {
      if (f.c < n - 1 && P.tloris[f.r][f.c + 1] !== f.prostor) z += `M${f.c * 100 + 100} ${f.r * 100}v100`;
      if (f.r < n - 1 && P.tloris[f.r + 1][f.c] !== f.prostor) z += `M${f.c * 100} ${f.r * 100 + 100}h100`;
    }
    s += `<path d="${z}" stroke="${R}" stroke-width="${n * 1.7}" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 ${N} ${N}" ${mini ? 'aria-hidden="true"' : `role="img" aria-label="Tloris: ${P.ime}"`}>${s}</svg>`;
  }
  function napisi(P) {
    const n = P.n, N = n * 100, v = n * 4; let t = '';
    for (const k in P.prostori) {
      const { ime, nap: [x, y] } = P.prostori[k], w = ime.length * v * .56 + v;
      t += `<rect x="${x * 100 - w / 2}" y="${y * 100 - v * .75}" width="${w}" height="${v * 1.5}" rx="${v * .75}" fill="#fff" stroke="${R}" stroke-width="3"/><text x="${x * 100}" y="${y * 100 + v * .34}" text-anchor="middle" font-size="${v}" font-weight="800" fill="${R}">${ime}</text>`;
    }
    return `<svg viewBox="0 0 ${N} ${N}" aria-hidden="true">${t}</svg>`;
  }
  const namig = k => k === 'globus' ? sp(k, 'Bil', 'Bila') + ' je v prostoru samo s krivcem.' : P.namigi[k].map(g => Logika.besedilo(P, k, g)).join(' ');
  const naPolju = i => P.kdo.find(k => S.m[k] === i);
  const samoKriz = f => $('#samo').checked && Object.values(S.m).some(i => P.polja[i].r === f.r || P.polja[i].c === f.c);

  function narisi() {
    const nap = Logika.napake(P, S.m), tozba = nap.poln && !nap.crte.size && !nap.namigi.size && !nap.globus;
    document.querySelectorAll('#polja button').forEach((b, i) => {
      const f = P.polja[i], k = naPolju(i), moz = (S.moz[i] || []).filter(z => S.m[z] == null), x = S.x.includes(i);
      b.className = (f.poln ? 'poln ' : '') + (sij.has(i) ? 'sij ' : '') + (k && nap.crte.has(k) ? 'narobe' : '');
      b.innerHTML = k ? glava(k) : f.poln ? '' : x ? krizec : samoKriz(f) ? krizec.replace('kr"', 'kr sam"') : moz.length ? `<span class="moz">${moz.map(z => glava(z)).join('')}</span>` : '';
      b.setAttribute('aria-label', `${f.r + 1}. vrstica, ${f.c + 1}. stolpec, ${P.prostori[f.prostor].ime}` + (f.predmet ? ', ' + PREDMETI[f.predmet].ime : '') + (k ? ': ' + Z(k).ime : x ? ': križec' : ''));
    });
    $('#namigi').innerHTML = P.kdo.map(k => {
      const g = k === 'globus', slab = nap.poln && (nap.namigi.has(k) || (g && nap.globus)) || preveri === k;
      return `<button type="button" data-k="${k}" class="${[k === izbran && !tozba ? 'izbran' : '', S.m[k] != null ? 'postavljen' : '', slab ? 'slab' : '', g ? 'iskan' : ''].join(' ')}" ${tozba ? '' : `aria-pressed="${k === izbran}"`} ${tozba && g ? 'disabled' : ''}>
        ${glava(k)}<span><b>${Z(k).ime}</b>${namig(k)}</span></button>`;
    }).join('');
    $('#pot').hidden = !S.resen;
    if (S.resen) $('#koraki').innerHTML = P.kor.map(q => {
      const f = P.polja[q.polje], kje = `${f.r + 1}. vrstica, ${f.c + 1}. stolpec`, za = (q.zaklepi || []).map(z => `${Z(z.kdo).ime} je zagotovo v ${imeCrte(z.os, z.x, 2)}, zato tam ni nihče drug. `).join('');
      return `<li>${za}${q.vrsta === 'crta' ? `V ${imeCrte(q.os, q.x, 2)} je lahko samo še ${Z(q.kdo).ime}` : q.kdo === 'globus' ? `Za ${Z(q.kdo).toz} ostane samo eno primerno mesto` : `Po namigih ima ${Z(q.kdo).ime} samo eno mesto`}: ${kje}.</li>`;
    }).join('');
    $('#naslovNamigov').textContent = tozba ? `Kdo je vzel ${P.plen.toz}?` : 'Kaj vemo';
    $('#namigi').classList.toggle('tozba', tozba);
    document.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === orodje));
    $('#ikM').innerHTML = glava(izbran); $('#ikP').innerHTML = glava(izbran); $('#ikX').innerHTML = krizec;
    $('#nazaj').disabled = !zgod.length;
    return { nap, tozba };
  }
  function sprememba(fn) { zgod.push(JSON.stringify(S)); fn(); pocisti(); shrani(); po(); }
  function po() {
    const { nap, tozba } = narisi();
    if (nap.crte.size) return reci('V isti vrstici ali stolpcu sta dva. V vsaki vrstici in v vsakem stolpcu je lahko samo eden.');
    if (tozba) return reci('Vsi so na svojih mestih! Kdo je bil v prostoru sam ' + P.plen.or + '? Tapni krivca.');
    if (nap.poln) return reci(nap.namigi.size ? 'Nekaj še ne drži. Preveri označene namige.' : oGlobusu());
    if (vodic()) return;
    const brez = slepa(); if (brez) return reci(brez + ' Nekdo mora biti drugje. Tapni Pomoč.');
    if (nauk()) return;
    if (orodje === 'm' && S.m.globus == null && Object.keys(S.m).length && Object.keys(S.m).length < P.n - 1 && P.kdo.every(k => S.m[k] == null || S.m[k] === P.res[k].i)) {
      const n = Logika.sklep(P, S.m); if (n.vrsta !== 'zaklep' && n.kdo === 'globus') return reci(`Zdaj poišči ${P.plen.toz}. V istem prostoru je bila natanko ena žival. V kateri prostor ne more nobena?`);
    }
    const m = Object.keys(S.m).length; reci(m ? `Na mestu: ${m} od ${P.n}. ` + (S.m[izbran] == null ? `${Z(izbran).ime}: ${namig(izbran)}` : 'Kaj lahko zdaj izločiš?') : `${Z(izbran).ime}: ${namig(izbran)}`);
  }
  /* Nauk (Nino, 27. 12. 2026: »I have no idea how to continue«): ko ima žival vsa mogoča polja v isti vrstici ali stolpcu, tam ne more biti
     nihče drug. Sova to pove sama in brez izgube zvezdice, če je igralec označil VSA polja in ima v tej vrstici še koga drugega.
     Prvi trije nauki povejo vse, pozneje sova samo vpraša. */
  const oznake = k => Object.keys(S.moz).map(Number).filter(i => S.moz[i].includes(k) && !S.x.includes(i) && prosta(k).includes(i));
  const skupne = a => ['r', 'c'].map(os => [os, P.polja[a[0]][os]]).find(([os, x]) => a.every(i => P.polja[i][os] === x));
  function nauk() {
    if (orodje !== 'p') return false;
    const kdo = P.kdo.filter(k => S.m[k] == null), mora = {};
    for (const k of kdo) mora[k] = (k === 'globus' ? prosta(k) : ustreza(k).filter(i => prosta(k).includes(i)));
    for (let sprem = true; sprem;) {
      sprem = false;
      for (const k of kdo) { const l = mora[k].length && skupne(mora[k]); if (l) for (const q of kdo) if (q !== k) { const n = mora[q].filter(i => P.polja[i][l[0]] !== l[1]); if (n.length < mora[q].length) { mora[q] = n; sprem = true; } } }
    }
    for (const k of kdo) {
      const a = oznake(k), l = a.length > 1 && mora[k].length && mora[k].every(i => a.includes(i)) && skupne(a); if (!l) continue;
      const drugi = kdo.filter(q => q !== k && oznake(q).some(i => P.polja[i][l[0]] === l[1])); if (!drugi.length) continue;
      const id = P.id + ':' + k, znani = shr.nauk = shr.nauk || []; if (!znani.includes(id) && znani.length < 3) { znani.push(id); shrani(); }
      if (!znani.includes(id)) { reci(`Vsa mogoča polja za ${Z(k).toz} so v ${l[0] === 'r' ? 'isti vrstici' : 'istem stolpcu'}. Kaj to pove o drugih?`); return true; }
      const q = drugi[0], polja = oznake(q).filter(i => P.polja[i][l[0]] === l[1]);
      sij = new Set(polja); narisi();
      reci(`${Z(k).ime} je zagotovo v ${imeCrte(l[0], l[1], 2)}, zato tam ne more biti nihče drug. Izberi ${Z(q).toz} in tapni ${polja.length > 1 ? 'polja, ki se svetijo' : 'polje, ki se sveti'}, da oznako zbrišeš.`);
      return true;
    }
    return false;
  }
  /* Slepa ulica: za koga med še nepostavljenimi ni več nobenega mesta. */
  function slepa() {
    const prosti = P.kdo.filter(k => S.m[k] == null), k = prosti.find(q => !ustreza(q).some(i => prosta(q).includes(i)));
    if (!k) return '';
    const f = prosti.length === 1 && P.polja.find(f => !P.kdo.some(q => S.m[q] != null && (P.polja[S.m[q]].r === f.r || P.polja[S.m[q]].c === f.c)));
    return f && f.poln ? `Za ${Z(k).toz} je ostalo samo polje, kjer stoji ${PREDMETI[f.predmet].ime}. Tja ne more.` : `Za ${Z(k).toz} ni več nobenega mogočega mesta.`;
  }
  /* Vsi so postavljeni, a z globusom ni natanko ene živali. */
  function oGlobusu() {
    const q = P.polja[S.m.globus].prostor, st = P.kdo.filter(k => k !== 'globus' && P.polja[S.m[k]].prostor === q).length;
    const Or = P.plen.or[0].toUpperCase() + P.plen.or.slice(1);
    return st ? `${Or} je ${P.prostori[q].kje} več živali. Biti mora natanko ena, sicer ne vemo, kdo je krivec.` : `${P.plen.ime} je ${P.prostori[q].kje} ${sp('globus', 'sam', 'sama')}. V istem prostoru mora biti natanko ena žival, krivec.`;
  }
  const moreVProstor = (k, q) => P.polja.some(f => !f.poln && f.prostor === q && P.namigi[k].every(g => Logika.enojni(P, g, f)));
  function tapni(i) {
    const f = P.polja[i], k = naPolju(i);
    if (f.poln) return reci(`Tu stoji ${PREDMETI[f.predmet].ime}, zato tu ni mogel biti nihče.`);
    if (k && (k !== izbran || orodje !== 'm')) { izbran = k; orodje = 'm'; narisi(); return reci(`Tu je ${Z(k).ime}. Če ${Z(k).z ? 'jo' : 'ga'} želiš odstraniti, tapni še enkrat.`); }
    if (orodje === 'x') return sprememba(() => { S.x = S.x.includes(i) ? S.x.filter(q => q !== i) : [...S.x, i]; delete S.moz[i]; });
    if (orodje === 'p') {
      if (S.m[izbran] != null) return reci(`${Z(izbran).ime} že ima zagotovo mesto. Izberi drugo žival.`);
      const brisem = (S.moz[i] || []).includes(izbran);
      sprememba(() => { const a = S.moz[i] || []; S.x = S.x.filter(q => q !== i); S.moz[i] = brisem ? a.filter(q => q !== izbran) : [...a, izbran]; });
      const ost = oznake(izbran); if (brisem && ost.length === 1 && !sij.size) { sij = new Set(ost); narisi(); reci(`Za ${Z(izbran).toz} je ostalo samo eno polje. Če je res edino, izberi »Zagotovo« in ga tapni.`); }
      return;
    }
    sprememba(() => {
      if (k === izbran) { delete S.m[izbran]; return; }
      S.m[izbran] = i; S.x = S.x.filter(q => q !== i);
      izbran = P.kdo.find(q => S.m[q] == null) || izbran;
    });
  }
  const crta = (os, x) => P.polja.filter(f => f[os] === x).map(f => f.i), imeCrte = (os, x, skl) => `${x + 1}. ${os === 'r' ? ['vrstica', 'vrstico', 'vrstici'][skl] : ['stolpec', 'stolpec', 'stolpcu'][skl]}`;
  function namigni() {
    if (!S.resen) S.pom = (S.pom || 0) + 1, shrani();
    const nap = Logika.napake(P, S.m);
    sij = new Set(); preveri = null;
    const kazi = (t, k, polja = []) => { preveri = k; sij = new Set(polja); narisi(); reci(t); };
    if (nap.crte.size) return kazi('Najprej popravi rdeči polji: v isti vrstici ali stolpcu sta dva.');
    if (nap.namigi.size) { const k = [...nap.namigi][0]; return kazi(`Še enkrat preberi namig za ${Z(k).toz}. Mesto se z njim ne ujema.`, k); }
    if (nap.globus) {
      const q = P.polja[S.m.globus].prostor, tam = P.polja.filter(f => f.prostor === q).map(f => f.i);
      if (!Object.keys(P.namigi).some(k => moreVProstor(k, q))) return kazi(`Po namigih ${P.prostori[q].kje} ni mogla biti nobena žival. Zato tudi ${P.plen.ime.toLowerCase()} ne more biti tam. Najprej prestavi ${P.plen.toz}, potem popravi še druge.`, 'globus', tam);
      if (S.m.globus !== P.res.globus.i) return kazi(oGlobusu() + ` Poskusi ${P.plen.toz} prestaviti drugam.`, 'globus', tam);
    }
    const kr = P.kor.find(q => S.m[q.kdo] != null && S.m[q.kdo] !== P.res[q.kdo].i);
    if (kr) {
      const zac = `${Z(kr.kdo).ime} še ni na pravem mestu. `;
      return kr.vrsta === 'crta' ? kazi(zac + `Poglej ${imeCrte(kr.os, kr.x, 1)}. Nekdo mora biti tudi tam. Kdo je lahko?`, kr.kdo, crta(kr.os, kr.x))
        : kazi(zac + 'Obarvana polja se ujemajo z namigom. Katero še pride v poštev?', kr.kdo, ustreza(kr.kdo));
    }
    if (nap.poln) return po();
    const s = Logika.sklep(P, S.m), id = JSON.stringify(s); pomoc = pomoc && pomoc.id === id ? { id, n: pomoc.n + 1 } : { id, n: 0 };
    const k = s.kdo, n = pomoc.n;
    /* Zadnja pomoč pokaže polje, da nihče ne obtiči. */
    if (s.polje != null && n >= (s.vrsta === 'zaklep' ? 2 * s.zaklepi.length + 1 : k === 'globus' ? 3 : 2)) { izbran = k; orodje = 'm'; return kazi(`${Z(k).ime} je ${sp(k, 'bil', 'bila')} na polju, ki se sveti. Tapni ga.`, k, [s.polje]); }
    if (k === 'globus' && n === 2 && s.vrsta !== 'zaklep') return kazi(`V istem prostoru je bila natanko ena žival. Izloči prostore, kamor ne more nobena ali kjer jih je več.`, k, s.vrsta === 'crta' ? crta(s.os, s.x) : prosta(k));
    if (s.vrsta === 'edino') {
      if (k === 'globus') return kazi(n ? 'Obarvana polja so v vrsticah in stolpcih, ki so še prosti. ' + P.plen.ime + ' je tam, kjer je v prostoru ena sama žival.' : 'Zdaj lahko najdeš ' + P.plen.toz + '. Kje je še prosta vrstica in kje prost stolpec?', k, n ? prosta(k) : []);
      const d = Logika.povezani(P, S.m, k);
      if (d.length) return kazi(`${Z(k).ime} ima samo še eno mogoče mesto. Preberi tudi namig za ${Z(d[0]).toz}, saj sta povezana.`, k, n ? ustreza(k) : []);
      return kazi(n ? 'Obarvana polja se ujemajo z namigom. Izloči tista, kjer je v vrstici ali stolpcu že kdo.' : `Za ${Z(k).toz} je ostalo samo eno mesto. Dobro preberi namig.`, k, n ? ustreza(k) : []);
    }
    if (s.vrsta === 'crta') return kazi(n ? `Zagotovo je to ${Z(k).ime}. Nihče drug ne more biti v ${imeCrte(s.os, s.x, 2)}.` : `Poglej ${imeCrte(s.os, s.x, 1)}. Kdo je sploh lahko tam?`, n ? k : null, crta(s.os, s.x));
    if (s.vrsta === 'zaklep') {
      const j = n >> 1, q = s.zaklepi[j];
      if (!q) return kazi(`Zdaj ima ${Z(k).ime} samo še eno mogoče mesto.`, k);
      const d = Logika.povezani(P, S.m, q.kdo)[0];
      if (n % 2 === 0) return kazi(`Kje vse je ${Z(q.kdo).z ? 'lahko bila' : 'lahko bil'} ${Z(q.kdo).ime}?` + (d ? ` Preberi tudi namig za ${Z(d).toz}.` : '') + ' Kaj imajo ta polja skupnega?', q.kdo);
      return kazi(`${Z(q.kdo).ime} je zagotovo v ${imeCrte(q.os, q.x, 2)}, zato tam ne more biti nihče drug.`, q.kdo, crta(q.os, q.x));
    }
    kazi('Preglej namige še enkrat in prekrižaj polja, ki ne pridejo v poštev.');
  }
  const prosta = k => P.polja.filter(f => !f.poln && !P.kdo.some(q => q !== k && S.m[q] != null && (P.polja[S.m[q]].r === f.r || P.polja[S.m[q]].c === f.c))).map(f => f.i);
  const ustreza = k => P.polja.filter(f => !f.poln && (P.namigi[k] || []).every(g => g.kdo ? S.m[g.kdo] == null || Logika.dvojni(g, f, P.polja[S.m[g.kdo]]) : Logika.enojni(P, g, f))).map(f => f.i);

  function obtozi(k) {
    const kr = Logika.napake(P, S.m).krivec, kje = P.prostori[P.polja[S.m.globus].prostor].kje;
    if (k !== kr) return reci(`${Z(k).ime} ni ${sp(k, 'bil', 'bila')} v istem prostoru kot ${P.plen.ime.toLowerCase()}. Poglej, kdo je bil ${kje}.`);
    const prej = resenih(), nov = !S.resen; S.resen = true; if (nov && !S.pom) S.zvezda = true; shrani(); narisi();
    const n = resenih(), visji = naziv(n) !== naziv(prej);
    $('#kGlava').innerHTML = glava(k) + glava('globus');
    $('#kBesedilo').textContent = `${P.plen.toz[0].toUpperCase() + P.plen.toz.slice(1)} je ${sp(k, 'vzel', 'vzela')} ${Z(k).ime}. ${P.konec} Zdaj je ${P.plen.ime.toLowerCase()} spet na svojem mestu.`;
    if (nov && P.dodatna) { shr.dod = (shr.dod || 0) + 1; shrani(); }
    $('#kDosezek').innerHTML = P.preiskava ? `Novi dokaz: <b>${P.dokaz.t}</b>` : (S.zvezda && nov ? zvezda + ' Rešeno brez pomoči!<br>' : '') + (visji && nov ? `Tvoj novi naziv je <b>${naziv(n)}</b>.` : P.dodatna ? `Rešenih dodatnih ugank: ${shr.dod || 1}.` : `Rešenih ugank: ${n} od ${PP.length}.`);
    $('#naprej').hidden = !P.dodatna && !P.preiskava && neresena() < 0; $('#naprej').textContent = P.preiskava ? (poglavij(P.preiskava) < P.preiskava.poglavja.length ? 'Naslednje poglavje' : 'Pokaži storilca') : P.dodatna ? 'Še ena taka' : 'Naslednja uganka'; $('#konec').showModal(); reci('Uganka je rešena!');
  }
  /* Naslednja še neresena uganka, najprej za to, potem od začetka. */
  const neresena = () => { for (let d = 1; d < PP.length; d++) { const i = (ip + d) % PP.length; if (!jeResen(PP[i].id)) return i; } return -1; };

  /* Branje namigov na glas: samo, če ima naprava slovenski glas. */
  const govor = window.speechSynthesis, glasSl = () => govor && govor.getVoices().find(v => /^sl/i.test(v.lang));
  const utihni = () => { try { govor && govor.cancel(); } catch {} $('#beri')?.setAttribute('aria-pressed', 'false'); };
  function pokaziBranje() { $('#beri').hidden = !glasSl(); }
  if (govor) { pokaziBranje(); govor.addEventListener?.('voiceschanged', pokaziBranje); }
  $('#beri').onclick = () => {
    if (govor.speaking) return utihni();
    $('#beri').setAttribute('aria-pressed', 'true');
    const t = P.kdo.map(k => Z(k).ime + '. ' + namig(k));
    t.forEach((b, i) => { const u = new SpeechSynthesisUtterance(b); u.lang = 'sl-SI'; u.voice = glasSl(); u.rate = .92; if (i === t.length - 1) u.onend = utihni; govor.speak(u); });
  };
  /* Sestavi svojo uganko: učenec postavi živali in predmet, sova napiše namige in da kodo. */
  let G;
  const gradim = () => document.body.classList.contains('gradi'), gN = () => P.n - 1, gZivali = () => Object.keys(G.m).filter(k => k !== 'globus').length;
  const gShrani = () => { shr.gr = G; try { localStorage.setItem(KLJUC, JSON.stringify(shr)); } catch {} };
  function gradi(kraj, ohrani) {
    const k = KRAJI.find(q => q.id === kraj);
    if (!ohrani || G?.kraj !== kraj) G = { kraj, plen: PLENI[Math.floor(Math.random() * PLENI.length)], m: {} };
    P = Logika.pripravi({ ...k, uganke: undefined, id: 'gradnja', plen: G.plen, namigi: Object.fromEntries(Object.keys(ZIVALI).map(q => [q, []])) });
    document.body.classList.remove('doma'); document.body.classList.add('gradi'); utihni();
    history.replaceState(null, '', location.pathname + location.search); pocisti();
    izbran = gNaslednji();
    $('#uIme').textContent = `Tvoja uganka: ${P.ime}`; $('#uKaj').textContent = `Postavi ${['', '', '', 'tri', 'štiri', 'pet', 'šest'][gN()]} živali in izgubljeni predmet.`; $('#naslovNamigov').textContent = 'Kdo je kje bil?';
    plosca(); gNarisi(); gPovej(); scrollTo(0, 0);
  }
  const gNaslednji = () => (gZivali() < gN() && P.kdo.find(q => G.m[q] == null)) || (G.m.globus == null ? 'globus' : null);
  const gProsto = f => !f.poln && !Object.values(G.m).some(i => P.polja[i].r === f.r || P.polja[i].c === f.c);
  function gStanje() {
    const st = Object.keys(G.m).length, zdaj = Object.fromEntries(Object.entries(G.m).map(([k, i]) => [k, P.polja[i]]));
    const zraven = G.m.globus == null ? [] : Object.keys(zdaj).filter(k => k !== 'globus' && zdaj[k].prostor === zdaj.globus.prostor);
    return { st, zraven, dobro: st === P.n && zraven.length === 1 };
  }
  function gNarisi() {
    const poln = gZivali() >= gN(), { dobro } = gStanje();
    $('#uPlen').innerHTML = glava('globus');
    document.querySelectorAll('#polja button').forEach((b, i) => {
      const f = P.polja[i], k = Object.keys(G.m).find(q => G.m[q] === i);
      b.className = f.poln ? 'poln' : ''; b.innerHTML = k ? glava(k) : !f.poln && !gProsto(f) ? krizec.replace('kr"', 'kr sam"') : '';
      b.setAttribute('aria-label', `${f.r + 1}. vrstica, ${f.c + 1}. stolpec, ${P.prostori[f.prostor].ime}` + (f.predmet ? ', ' + PREDMETI[f.predmet].ime : '') + (k ? ': ' + Z(k).ime : ''));
    });
    $('#namigi').classList.remove('tozba');
    $('#namigi').innerHTML = P.kdo.map(k => {
      const i = G.m[k], f = P.polja[i], ne = i == null && k !== 'globus' && poln;
      return `<button type="button" data-k="${k}" class="${[k === izbran ? 'izbran' : '', i != null ? 'postavljen' : '', k === 'globus' ? 'iskan' : ''].join(' ')}" aria-pressed="${k === izbran}" ${ne ? 'disabled' : ''}>${glava(k)}<span><b>${Z(k).ime}</b>${f ? P.prostori[f.prostor].kje[0].toUpperCase() + P.prostori[f.prostor].kje.slice(1) : ne ? 'Tokrat počiva.' : 'Še ni na tlorisu.'}</span></button>`;
    }).join('');
    $('#gNamigi').disabled = !dobro;
  }
  /* Zamenjava pomaga samo, če sta v katerem prostoru zasedeni natanko dve polji. */
  const gParPolj = () => Object.keys(P.prostori).some(q => Object.values(G.m).filter(i => P.polja[i].prostor === q).length === 2);
  function gPovej(zac = '') {
    if (gStanje().st < P.n && !izbran) izbran = gNaslednji(), gNarisi();
    const { st, zraven, dobro } = gStanje();
    if (dobro) return reci(zac + `Odlično! Krivec je ${Z(zraven[0]).ime}. Tapni »Napiši namige« in uganka bo nared.`);
    if (st === P.n) return reci(`V prostoru ${P.plen.or} mora biti natanko ena žival, krivec. ${zraven.length ? 'Zdaj jih je tam več.' : 'Zdaj tam ni nobene.'} ${gParPolj() ? 'Tapni enega in nato še drugega, da se zamenjata.' : 'Odstrani dve živali in ju postavi drugam.'}`);
    if (!P.polja.some(gProsto)) return reci('Prostih polj je zmanjkalo. Dvakrat tapni eno žival, da gre stran, in jo postavi na drugo polje.');
    if (gZivali() >= gN() && G.m[izbran] == null && izbran !== 'globus') izbran = 'globus', gNarisi();
    reci(st ? `${Z(izbran).ime}: tapni prosto polje.` : `Izberi žival in tapni polje, kjer je bila. V vsaki vrstici in v vsakem stolpcu je lahko samo eden.`);
  }
  function gIzberi(k) { izbran = k; gNarisi(); $(`#namigi [data-k="${k}"]`).focus({ preventScroll: true }); reci(G.m[k] == null ? `${Z(k).ime}: tapni prosto polje.` : `${Z(k).ime} je na tlorisu. Tapni nekoga drugega, da se zamenjata, ali pa še enkrat ${Z(k).toz}, da gre stran.`); if ($('#plosca').getBoundingClientRect().top < -40) $('#vrh').scrollIntoView(); }
  function gTapni(i) {
    const f = P.polja[i], k = Object.keys(G.m).find(q => G.m[q] === i);
    if (f.poln) return reci(`Tu stoji ${PREDMETI[f.predmet].ime}, zato tu ne more biti nihče.`);
    if (k && k !== izbran && G.m[izbran] != null) { G.m[k] = G.m[izbran]; G.m[izbran] = i; izbran = null; gShrani(); gNarisi(); return gPovej('Zamenjano. '); }
    if (k && k !== izbran) return gIzberi(k);
    if (k) { delete G.m[k]; gShrani(); gNarisi(); return gPovej(); }
    if (!izbran) return reci('Najprej izberi, koga želiš prestaviti.');
    if (izbran !== 'globus' && G.m[izbran] == null && gZivali() >= gN()) return reci('Živali je dovolj. Če želiš drugo, najprej katero odstrani.');
    const prej = G.m[izbran]; delete G.m[izbran];
    if (!gProsto(f)) { const z = Object.keys(G.m).find(q => P.polja[G.m[q]].r === f.r || P.polja[G.m[q]].c === f.c); if (prej != null) G.m[izbran] = prej; return reci(`V tej vrstici ali v tem stolpcu je že ${Z(z).ime}. Izberi polje brez križca.`); }
    G.m[izbran] = i; izbran = gNaslednji(); gShrani(); gNarisi(); gPovej();
  }
  $('#gPredmet').onclick = () => { G.plen = PLENI[(PLENI.indexOf(G.plen) + 1) % PLENI.length]; gShrani(); gradi(G.kraj, true); };
  $('#gPrazno').onclick = () => { G.m = {}; gShrani(); gradi(G.kraj, true); };
  $('#gNamigi').onclick = () => {
    reci('Pišem namige …'); $('#gNamigi').disabled = true;
    setTimeout(() => {
      const koda = Generator.vKodo(KRAJI.findIndex(k => k.id === G.kraj), PLENI.indexOf(G.plen), P.n, G.m);
      if (!izKode(koda)) { gNarisi(); return reci('Za to postavitev ne najdem dobrih namigov. Prestavi eno žival in poskusi še enkrat.'); }
      gNarisi(); gPovej(); $('#mojaKoda').textContent = koda; $('#koda').showModal();
    }, 60);
  };
  $('#kodaResi').onclick = () => { $('#koda').close(); odpri(-1, izKode($('#mojaKoda').textContent)); };
  $('#kodaZapri').onclick = () => $('#koda').close();
  $('#sestavi').innerHTML = [4, 5, 6].map(n => `<optgroup label="${n} × ${n}">${KRAJI.filter(k => k.tloris.length === n).map(k => `<option value="${k.id}">${k.ime}</option>`).join('')}</optgroup>`).join('');
  if (shr.gr && KRAJI.some(k => k.id === shr.gr.kraj && k.tloris.length < 7)) { G = shr.gr; $('#sestavi').value = G.kraj; }
  $('#mojaUganka').addEventListener('submit', e => { e.preventDefault(); gradi($('#sestavi').value, true); });
  $('#poKodi').addEventListener('submit', e => {
    e.preventDefault(); const u = izKode($('#vpisKode').value);
    $('#kodaNapaka').textContent = u ? '' : 'Te kode ne poznam. Preveri vsak znak.'; u ? odpri(-1, u) : $('#vpisKode').focus();
  });
  $('#polja').addEventListener('click', e => { const b = e.target.closest('button'); if (b) (gradim() ? gTapni : tapni)(+b.dataset.i); });
  $('#polja').addEventListener('keydown', e => {
    const d = { ArrowUp: -P.n, ArrowDown: P.n, ArrowLeft: -1, ArrowRight: 1 }[e.key], i = +e.target.dataset.i; if (!d) return;
    e.preventDefault(); if (Math.abs(d) === 1 && Math.floor((i + d) / P.n) !== Math.floor(i / P.n)) return;
    const b = $(`#polja [data-i="${i + d}"]`); if (b) { e.target.tabIndex = -1; b.tabIndex = 0; b.focus(); }
  });
  $('#namigi').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; if (gradim()) return gIzberi(k);
    if ($('#namigi').classList.contains('tozba')) return obtozi(k);
    izbran = k; if (orodje === 'x') orodje = 'm'; preveri = null; narisi(); $(`#namigi [data-k="${k}"]`).focus({ preventScroll: true });
    reci(S.m[k] == null ? `${Z(k).ime}: ${namig(k)}` : `${Z(k).ime} že ima svoje mesto. Tapni drugo polje, če ${sp(k, 'ga', 'jo')} želiš prestaviti.`);
    /* Telefon: namigi so pod tlorisom, zato se po izbiri vrni k tlorisu. */
    if ($('#plosca').getBoundingClientRect().top < -40) $('#vrh').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  });
  $('#orodja').addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b) { orodje = b.dataset.o; narisi(); reci({ m: 'Tapni polje, kjer je žival zagotovo bila.', p: 'Tapni vsa polja, kjer bi žival lahko bila.', x: 'Tapni polja, kjer ni mogel biti nihče.' }[orodje]); } });
  const nazaj = () => { if (gradim() || !zgod?.length) return; const st = S; S = JSON.parse(zgod.pop()); for (const q of ['resen', 'zvezda', 'pom']) S[q] = st[q]; pocisti(); shrani(); narisi(); reci('Zadnja poteza je razveljavljena.'); };
  $('#nazaj').onclick = nazaj;
  addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key === 'z') { e.preventDefault(); nazaj(); } });
  $('#pomoc').onclick = namigni;
  $('#znova').onclick = () => { const st = S; sprememba(() => { S = prazno(); for (const q of ['resen', 'zvezda', 'pom']) S[q] = st[q]; }); izbran = naslednji(); orodje = 'm'; narisi(); if (!vodic()) reci('Začni znova. Za prejšnje stanje tapni Razveljavi.'); };
  $('#samo').onchange = e => { (shr.samo = shr.samo || {})[P.kraj] = e.target.checked; shrani(); narisi(); };
  $('#kraji').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) odpri(+b.dataset.p); });
  $('#naprej').onclick = () => { $('#konec').close(); P.preiskava ? nadaljujPreiskavo(P.preiskava) : P.dodatna ? nakljucna(P.n) : odpri(neresena()); };
  $('#zapri').onclick = () => $('#konec').close();
  $('#vse').onclick = domov; $('#kVse').onclick = () => { $('#konec').close(); domov(); };
  $('#natisni').onclick = () => print();
  if (self !== top) $('#natisni').hidden = true; // v okvirju tiskanje ne deluje
  $('#naziv').addEventListener('click', e => { if (e.target.id === 'zacni') odpri(PP.findIndex(p => !jeResen(p.id))); });
  $('#dneva').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) odpriDodatno(+b.dataset.n, danes()); });
  $('#poStevilki').addEventListener('submit', e => { e.preventDefault(); const st = Math.round(+$('#stevilka').value); st >= 1 && st <= 9999 ? odpriDodatno(+$('#stopnja').value, st) : ($('#stevilka').value = '', $('#stevilka').focus()); });
  $('#presenecenje').onclick = () => nakljucna(+$('#stopnja').value);
  function izHash() {
    const x = location.hash.match(/^#x-([456])-([1-9]\d{0,4})$/), i = PP.findIndex(p => '#' + p.id === location.hash);
    const kd = location.hash.match(/^#k-([0-9A-Z-]{6,12})$/i), ku = kd && izKode(kd[1]); if (ku && ku.id !== P?.id) return odpri(-1, ku);
    const pg = location.hash.match(/^#p-([a-z]+)-(\d)$/), pq = pg && PREISKAVE.find(q => q.id === pg[1]); if (pq && pq.poglavja[pg[2] - 1] && poglavij(pq) >= pg[2] - 1 && P?.id !== pg[0].slice(1)) return odpriPoglavje(pq, pg[2] - 1);
    if (P && location.hash === '#' + P.id && !document.body.classList.contains('doma')) return;
    x ? odpriDodatno(+x[1], +x[2]) : i >= 0 ? odpri(i) : domov();
  }
  addEventListener('hashchange', izHash); izHash();
}
