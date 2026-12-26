/* Sestavi uganko za dani tloris. Isto seme da vedno isto uganko (tudi na drugi napravi), zato šteje poskuse in ne časa.
   Vsaka ima eno samo rešitev, da se rešiti s sklepi in nima odvečnih namigov. Uporabljata jo igra in ustvari.js. */
const Generator = (() => {
  const L = typeof module !== 'undefined' ? require('./logika.js') : Logika;
  const nakljucje = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const VSI = ['lisica', 'medved', 'zajec', 'zaba', 'jez', 'raca', 'pujs'];
  const orodja = (plan, rnd) => ({ st: Math.min(3, plan.tloris.length - 4), izb: a => a[Math.floor(rnd() * a.length)],
    mesaj: a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } });
  /* Vrača naslednjo veljavno uganko { namigi, krivec, t } ali null, če je v tem poskusu ni. */
  function poskus(plan, rnd) {
    const n = plan.tloris.length, { mesaj } = orodja(plan, rnd);
    const kdo = mesaj(VSI).slice(0, n - 1).sort((a, b) => VSI.indexOf(a) - VSI.indexOf(b));
    const P0 = L.pripravi({ ...plan, namigi: Object.fromEntries(kdo.map(k => [k, []])) }), sto = mesaj([...Array(n).keys()]), m = {};
    P0.kdo.forEach((k, r) => { m[k] = P0.polja[r * n + sto[r]]; });
    const vloge = mesaj(P0.kdo), m2 = {}; P0.kdo.forEach((k, i) => { m2[k] = m[vloge[i]]; });
    if (P0.kdo.some(k => m2[k].poln) || L.krivci(P0, m2).length !== 1) return null;
    return namigiZa(plan, rnd, P0, m2);
  }
  /* Namigi za že postavljene živali. vec = dovoli več vrst namigov, kadar se s tistimi za to stopnjo ne izide. */
  function namigiZa(plan, rnd, P0, m2, vec) {
    const { st, izb, mesaj } = orodja(plan, rnd), kdo = Object.keys(P0.namigi), ena = nam => L.resitve(L.pripravi({ ...plan, namigi: nam }), 2).length === 1;
    for (let po = 0; po < 6; po++) {
      const namigi = {};
      for (const k of kdo) {
        const f = m2[k], g = [['v', { v: f.prostor }]];
        for (const o of P0.ob[f.i]) g.push(['ob', { ob: o }], ['ob', { ob: o }]);
        if (f.predmet) g.push(['na', { na: f.predmet }], ['na', { na: f.predmet }]);
        if (st < 2 || vec) g.push(['crta', rnd() < .5 ? { vrstica: f.r + 1 } : { stolpec: f.c + 1 }]);
        const drugje = Object.keys(P0.prostori).filter(q => q !== f.prostor); if (drugje.length > 1) g.push(['vali', { vali: mesaj([f.prostor, izb(drugje)]) }]);
        if (f.vogal) g.push(['vogal', { vogal: true }], ['vogal', { vogal: true }]);
        if (st > 0 || vec) {
          const d = izb(kdo.filter(x => x !== k)), e = m2[d];
          g.push(['ni', { niv: izb(Object.keys(P0.prostori).filter(q => q !== f.prostor)) }], ['rob', { rob: f.rob ? 1 : 2 }]);
          const tu = [...new Set(P0.polja.filter(x => x.prostor === f.prostor && x.poln).map(x => x.predmet))].filter(o => !P0.ob[f.i].has(o)); if (tu.length) g.push(['nob', { nob: izb(tu) }]);
          g.push(e.prostor === f.prostor ? ['skupaj', { skupaj: true, kdo: d }] : ['narazen', { narazen: true, kdo: d }]);
          if (Math.abs(f.r - e.r) === 1) g.push(['sosvr', { sosvr: true, kdo: d }]);
          if (Math.abs(f.c - e.c) === 1) g.push(['sosst', { sosst: true, kdo: d }]);
          if (st > 1) {
            g.push(['smer', { smer: rnd() < .5 ? (f.r < e.r ? 'S' : 'J') : (f.c > e.c ? 'V' : 'Z'), kdo: d }]);
            const pr = ['premik', { premik: [f.r - e.r, f.c - e.c], kdo: d }]; if (Math.abs(f.r - e.r) <= 2 && Math.abs(f.c - e.c) <= 2) g.push(pr, pr);
          }
        }
        const [v, q] = izb(g); namigi[k] = [q];
        if (rnd() < [vec ? .4 : .1, .45, .6, .95][st]) {
          const [w, y] = izb(g), par = [v, w].sort().join();
          if (w !== v && !['ni,v', 'rob,vogal', 'v,vali', 'ni,vali', 'premik,sosvr', 'premik,sosst', 'smer,sosvr', 'smer,sosst', 'premik,smer'].includes(par)) namigi[k].push(y);
        }
      }
      if (!ena(namigi)) continue;
      for (const k of mesaj(kdo)) if (namigi[k].length > 1) for (const g of mesaj(namigi[k])) { const t = { ...namigi, [k]: namigi[k].filter(x => x !== g) }; if (ena(t)) { namigi[k] = t[k]; break; } }
      if (st === 3 && Object.values(namigi).filter(g => g.length > 1).length > 4) continue;
      const kor = L.resiSSklepi(L.pripravi({ ...plan, namigi })); if (!kor) continue;
      const vrste = {}; for (const k of kdo) for (const g of namigi[k]) { const v = Object.keys(g).find(x => x !== 'kdo'); vrste[v] = (vrste[v] || 0) + 1; }
      const raz = Object.keys(vrste).length, pov = Object.values(vrste).filter(x => x > 2).length, zak = kor.filter(x => x.vrsta === 'zaklep').length, crt = kor.filter(x => x.vrsta === 'crta').length;
      return { namigi, krivec: L.krivci(P0, m2)[0], t: raz * 3 - pov * 3 + (st ? crt + Math.min(zak, st) * 2 - Math.max(0, zak - st) * 4 : crt - zak * 4) - Object.values(namigi).filter(g => g.length > 1).length };
    }
    return null;
  }
  /* Najboljša med prvimi »koliko« veljavnimi. */
  function uganka(plan, seme, koliko = 3) {
    const rnd = nakljucje(Math.imul(seme, 2654435761) ^ plan.id.length * 97); let naj = null, st = 0;
    for (let i = 0; i < 40000 && st < koliko; i++) { const u = poskus(plan, rnd); if (u) { st++; if (!naj || u.t > naj.t) naj = u; } }
    return naj;
  }
  /* Uganka iz postavitve, ki jo je sestavil učenec: m = { žival: indeks polja, …, globus: indeks }. */
  function izPostavitve(plan, m, seme) {
    const kdo = VSI.filter(k => m[k] != null), P0 = L.pripravi({ ...plan, namigi: Object.fromEntries(kdo.map(k => [k, []])) });
    const m2 = Object.fromEntries(P0.kdo.map(k => [k, P0.polja[m[k]]])), rnd = nakljucje(seme); let naj = null, st = 0;
    for (let i = 0; i < 1500 && st < (plan.tloris.length < 6 ? 3 : 1); i++) { const u = namigiZa(plan, rnd, P0, m2, i > (plan.tloris.length < 6 ? 40 : 8)); if (u) { st++; if (!naj || u.t > naj.t) naj = u; } }
    return naj;
  }
  /* Koda uganke: kraj, izgubljeni predmet in postavitev, z eno kontrolno števko. Vrstni red krajev, predmetov in živali
     se zato ne sme spreminjati, novi gredo na konec (prostora je za 24 krajev in 50 predmetov). Brez samoglasnikov in podobnih znakov. */
  const ABC = '23456789BCDFGHJKLMNPRSTVZ', KDO = [...VSI, 'globus'];
  function vKodo(kraj, plen, n, m) {
    let v = 0; const st = Array(n), kje = Array(n);
    for (const k in m) { const r = Math.floor(m[k] / n); st[r] = m[k] % n; kje[r] = KDO.indexOf(k); }
    const s = [...Array(n).keys()], z = [...KDO.keys()];
    for (let r = 0; r < n; r++) { v = v * s.length + s.indexOf(st[r]); s.splice(s.indexOf(st[r]), 1); v = v * z.length + z.indexOf(kje[r]); z.splice(z.indexOf(kje[r]), 1); }
    v = (v * 50 + plen) * 24 + kraj; v = v * 7 + (v % 7 + 3) % 7;
    let t = ''; do { t = ABC[v % 25] + t; v = Math.floor(v / 25); } while (v); return t.padStart(6, ABC[0]).replace(/(...)(?=...)/g, '$1-');
  }
  /* Vrne { kraj, plen, m, seme } ali null, če koda ni prava. krajN = velikosti krajev. */
  function izKode(koda, krajN, predmetov) {
    const t = String(koda).toUpperCase().replace(/[^0-9A-Z]/g, ''); if (t.length < 6 || t.length > 9 || [...t].some(c => !ABC.includes(c))) return null;
    let v = 0; for (const c of t) v = v * 25 + ABC.indexOf(c);
    const seme = v % 4294967291 | 0, kon = v % 7; v = Math.floor(v / 7); if ((v % 7 + 3) % 7 !== kon) return null;
    const kraj = v % 24; v = Math.floor(v / 24); const plen = v % 50; v = Math.floor(v / 50); const n = krajN[kraj]; if (!n || plen >= predmetov) return null;
    const a = []; for (let r = n - 1; r >= 0; r--) { const zq = v % (8 - r); v = Math.floor(v / (8 - r)); const sq = v % (n - r); v = Math.floor(v / (n - r)); a[r] = [sq, zq]; }
    if (v) return null;
    const s = [...Array(n).keys()], z = [...KDO.keys()], m = {};
    a.forEach(([sq, zq], r) => { m[KDO[z.splice(zq, 1)[0]]] = r * n + s.splice(sq, 1)[0]; });
    return m.globus == null ? null : { kraj, plen, m, seme };
  }
  return { nakljucje, poskus, uganka, izPostavitve, vKodo, izKode };
})();
if (typeof module !== 'undefined') module.exports = Generator;
