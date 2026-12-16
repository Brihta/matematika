/* Bitka hiš (načrt Nino, 1. 11. 2026; baza gamifikacija/zagon-sql/16-bitka-his.sql, narejeno 17. 12. 2026).
   - Hiše vsak teden (pon–ned) zbirajo točke: vsak pravilen račun v Tekmovanju, največ 200 na učenca na dan.
   - Na začetnem zaslonu: trak s točkami štirih hiš ta teden, koliko je prinesel otrok sam, gumb »Tekmuj za svojo hišo«.
   - Po tekmovanju v oknu »Konec!«: »+57 točk za Volkove«.
   - Nagrada: ves naslednji teden je Brihta v barvi in z grbom zmagovalne hiše (za vse obiskovalce, tudi neprijavljene):
     <html class="hz hz-volkovi"> in pasica nad ploščicami.
   Bitka se za vse odpre v ponedeljek, 11. 1. 2027; preizkuševalec (pik5) jo vidi že zdaj. Brez bliska in utripanja. */
(function () {
  const H = {
    medvedi: { dat: 'Medvedom', n: 'Medvedi', d: 'Medvede', e: '🐻', c: '#2f7d4a', l: '#e6f3ea', ink: '#fff' },
    volkovi: { dat: 'Volkovom', n: 'Volkovi', d: 'Volkove', e: '🐺', c: '#2c4a8c', l: '#e5ebf7', ink: '#fff' },
    gamsi:   { dat: 'Gamsom', n: 'Gamsi',   d: 'Gamse',   e: '🐐', c: '#b8323a', l: '#f8dadc', ink: '#fff' },
    orli:    { dat: 'Orlom', n: 'Orli',    d: 'Orle',    e: '🦅', c: '#e0aa24', l: '#fcf1cc', ink: '#2a1e08' }
  };
  const KEYS = Object.keys(H);
  const rpc = (fn, p) => supabaseRPC(fn, p);
  const me = () => (profile && !teacherSession ? profile.id : null);
  const tock = n => { const m = n % 100; return m === 1 ? 'točka' : m === 2 ? 'točki' : m === 3 || m === 4 ? 'točke' : 'točk'; };
  const ok = r => r && typeof r === 'object' && !r.unreachable;

  document.head.insertAdjacentHTML('beforeend', `<style>
  .bh { display: none; margin-top: 16px; border-radius: 22px; padding: 14px 18px 16px; background: #fffef8; border: 1px solid #ecd9bc;
    box-shadow: 0 6px 18px rgba(80,50,30,.08); color: #2b2233; text-align: left; }
  .bh.on { display: block; }
  .bh-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }
  .bh-top h3 { margin: 0; font-size: 1.05rem; }
  .bh-top small { color: #7a7184; font-weight: 700; }
  .bh-rows { display: grid; gap: 6px; }
  .bh-row { display: grid; grid-template-columns: 30px 92px minmax(0, 1fr) 64px; gap: 8px; align-items: center; font-weight: 800; font-size: .9rem; }
  .bh-row img { width: 30px; height: 30px; display: block; }
  .bh-row i { height: 14px; border-radius: 999px; background: #efe6d6; overflow: hidden; }
  .bh-row i em { display: block; height: 100%; border-radius: 999px; transition: width .6s; }
  .bh-row b { text-align: right; font-variant-numeric: tabular-nums; }
  .bh-row.me span { text-decoration: underline; text-underline-offset: 3px; }
  .bh-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-top: 12px; }
  .bh-foot p { margin: 0; font-size: .9rem; }
  .bh-go { border: 0; border-radius: 14px; padding: 10px 16px; font: 800 .95rem/1 inherit; font-family: inherit; cursor: pointer; }
  .bh-tease { font-size: .92rem; margin: 0; }
  .bh-tease b { font-size: 1rem; }
  /* zmagovalna hiša prejšnjega tedna (za vse) */
  .hz-pas { display: none; align-items: center; gap: 12px; margin-top: 16px; border-radius: 22px; padding: 10px 16px; font-weight: 800; }
  .hz-pas.on { display: flex; }
  .hz-pas img { width: 54px; height: 54px; flex-shrink: 0; filter: drop-shadow(0 2px 4px rgba(0,0,0,.25)); }
  .hz-pas small { display: block; font-weight: 700; opacity: .85; font-size: .8rem; }
  .hz-pas .hz-pred { margin-left: auto; font-size: .7rem; background: rgba(255,255,255,.2); border-radius: 999px; padding: 2px 9px; }
  html.hz .home-hi { box-shadow: 0 0 0 4px var(--hz-c), 0 10px 26px rgba(0,0,0,.18); }
  html.hz .hi-owl::after { content: ''; position: absolute; right: -6px; bottom: -6px; width: 46%; height: 46%;
    background: var(--hz-grb) center / contain no-repeat; filter: drop-shadow(0 2px 4px rgba(0,0,0,.35)); }
  html.hz .hi-owl { position: relative; }
  html.hz .topbar { box-shadow: inset 0 -3px 0 var(--hz-c); }
  .al-hisa { display: flex; align-items: center; gap: 10px; border-radius: 14px; padding: 8px 12px; margin: 8px 0; text-align: left; }
  .al-hisa img { width: 38px; height: 38px; }
  .al-hisa b { display: block; font-size: 1rem; } .al-hisa small { font-size: .8rem; opacity: .9; }
  .bh-dlg { position: fixed; inset: 0; z-index: 950; display: none; place-items: center; background: rgba(10,8,16,.55); padding: 18px; }
  .bh-dlg.on { display: grid; }
  .bh-dlg > div { max-width: 420px; width: 100%; border-radius: 24px; padding: 22px 22px 18px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,.4); }
  .bh-dlg img { width: 120px; height: 120px; filter: drop-shadow(0 4px 10px rgba(0,0,0,.35)); }
  .bh-dlg h2 { margin: 8px 0 6px; font-size: 1.4rem; } .bh-dlg p { margin: 0 0 14px; line-height: 1.45; }
  .bh-dlg button { border: 0; border-radius: 14px; padding: 12px 22px; font: 800 1rem/1 inherit; font-family: inherit; cursor: pointer; background: #fff; color: #2b2233; }
  @media (max-width: 520px) { .bh { padding: 12px 12px 14px; } .bh-row { grid-template-columns: 24px 74px minmax(0, 1fr) 52px; font-size: .82rem; } .bh-row img { width: 24px; height: 24px; } }
  </style>`);

  const tiles = document.querySelector('#homeScreen .home-tiles');
  if (!tiles) return;
  const pas = document.createElement('section'); pas.className = 'hz-pas'; pas.id = 'hzPas';
  const box = document.createElement('section'); box.className = 'bh'; box.id = 'bhBox'; box.setAttribute('aria-label', 'Bitka hiš');
  tiles.insertAdjacentElement('beforebegin', pas);
  tiles.insertAdjacentElement('afterend', box);   // pod ploščicami: glavni gumbi ostanejo zgoraj
  const grb = k => `grbi/${k}-scit.png`;

  let data = null, javno = null;
  const fmtD = s => { const d = new Date(s + 'T12:00:00'); return `${d.getDate()}. ${d.getMonth() + 1}.`; };

  /* Brihta v barvi zmagovalca: javni zmagovalec (vsi) ali predogled preizkuševalca */
  function zmaga() {
    const w = javno ? { house: javno.house, pts: javno.points, pred: false }
      : data && data.open && data.last_winner ? { house: data.last_winner, pts: data.last_points[data.last_winner], pred: !!data.pred } : null;
    const root = document.documentElement;
    KEYS.forEach(k => root.classList.remove('hz-' + k));
    root.classList.toggle('hz', !!w);
    if (!w) { pas.classList.remove('on'); return; }
    const h = H[w.house];
    root.classList.add('hz-' + w.house);
    root.style.setProperty('--hz-c', h.c);
    root.style.setProperty('--hz-grb', `url("${grb(w.house)}")`);
    pas.style.background = `linear-gradient(135deg, ${h.c}, ${h.c}dd)`; pas.style.color = h.ink;
    pas.innerHTML = `<img src="${grb(w.house)}" alt=""><div>🏆 Zmagovalci prejšnjega tedna: ${h.n}!<small>${w.pts} ${tock(w.pts)} v Tekmovanju. Ta teden je Brihta v njihovih barvah.</small></div>${w.pred ? '<span class="hz-pred">predogled</span>' : ''}`;
    pas.classList.add('on');
  }

  function draw() {
    const d = data;
    if (!d || !d.house || !H[d.house]) { box.classList.remove('on'); zmaga(); return; }
    const mine = H[d.house];
    if (!d.open) {   // hiše so, bitka še ne: napoved
      box.innerHTML = `<p class="bh-tease">⚔️ <b>Bitka hiš</b> se začne v ponedeljek, ${fmtD(d.starts)}. Vsak pravilen račun v Tekmovanju bo prinesel točko ${mine.dat} ${mine.e}. Pripravi se!</p>`;
      box.classList.add('on'); zmaga(); return;
    }
    const p = d.points || {}, max = Math.max(1, ...KEYS.map(k => +p[k] || 0));
    const lead = KEYS.filter(k => (+p[k] || 0) === max && max > 0);
    const rows = KEYS.slice().sort((a, b) => (+p[b] || 0) - (+p[a] || 0)).map(k => `<div class="bh-row ${k === d.house ? 'me' : ''}"><img src="${grb(k)}" alt="">
      <span>${H[k].n}</span><i><em style="width:${(+p[k] || 0) / max * 100}%;background:${H[k].c}"></em></i><b>${+p[k] || 0}</b></div>`).join('');
    const left = Math.max(0, d.cap - d.mine_today);
    box.innerHTML = `<div class="bh-top"><h3>⚔️ Bitka hiš</h3><small>${fmtD(d.week_from)} – ${fmtD(d.week_to)} · ${lead.length === 1 ? `vodijo ${H[lead[0]].n} ${H[lead[0]].e}` : max > 0 ? 'izenačeno na vrhu!' : 'nov teden, vse hiše na 0'}</small></div>
      <div class="bh-rows">${rows}</div>
      <div class="bh-foot"><p>${mine.e} Tvoj prispevek ${mine.dat} ta teden: <b>${d.mine} ${tock(d.mine)}</b>.${left ? ` Danes lahko še ${left}.` : ' Za danes so vse tvoje točke zbrane. Bravo!'}</p>
      <button class="bh-go" type="button" style="background:${mine.c};color:${mine.ink}">Tekmuj za svojo hišo</button></div>`;
    box.querySelector('.bh-go').addEventListener('click', () => { const t = document.querySelector('.home-tile[data-home="tekmovanje"]'); if (t) t.click(); });
    box.classList.add('on');
    zmaga();
  }

  /* Ponedeljek: enkrat na teden okno o zmagovalcu prejšnjega tedna (člani zmagovalne hiše: čestitka; drugi: spodbuda). */
  const dlg = document.createElement('div'); dlg.className = 'bh-dlg'; dlg.setAttribute('role', 'dialog'); document.body.appendChild(dlg);
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('button')) dlg.classList.remove('on'); });
  function tedenOnce() {
    const d = data, id = me();
    if (!d || !d.open || !d.house || !d.last_winner || !H[d.last_winner] || !id) return;
    const key = `brihta_bh_teden_${d.week_from}_${id}`;
    try { if (localStorage.getItem(key)) return; localStorage.setItem(key, '1'); } catch (e) { return; }
    const w = H[d.last_winner], mine = d.house === d.last_winner, pts = d.last_points[d.last_winner];
    dlg.innerHTML = `<div style="background:linear-gradient(160deg, ${w.c}, ${w.c}cc);color:${w.ink}"><img src="${grb(d.last_winner)}" alt="">
      <h2>${mine ? `🏆 Tvoja hiša je zmagala!` : `🏆 Zmagali so ${w.n}!`}</h2>
      <p>${mine ? `Prejšnji teden ste ${w.n} zbrali <b>${pts} ${tock(pts)}</b>. Ves ta teden je Brihta v vaših barvah. Hvala za tvoj prispevek!`
        : `${w.n} so prejšnji teden zbrali <b>${pts} ${tock(pts)}</b> in ta teden obarvali Brihto. Nov teden, nova priložnost: vsak pravilen račun v Tekmovanju šteje za ${H[d.house].d} ${H[d.house].e}!`}</p>
      <button type="button">${mine ? 'Juhu!' : 'Gremo!'}</button></div>`;
    dlg.classList.add('on');
  }

  let za;
  async function check() {
    const id = me();
    za = id;
    let r = null;
    if (id) { try { r = await rpc('hise_bitka', { p_student: id }); } catch (e) { r = null; } }
    if (za !== id) return;
    data = ok(r) ? r : null;
    if (data) { try { data.pred = localStorage.getItem('brihta_zima_pz') === '1'; } catch (e) {} }
    draw();
    if (data && typeof screen !== 'undefined' && screen === 'home') tedenOnce();
  }
  async function javnoCheck() {
    try { const r = await rpc('hise_zmagovalec', {}); javno = ok(r) && r.house && H[r.house] ? r : null; } catch (e) { javno = null; }
    zmaga();
  }

  /* Po tekmovanju (script.js, add_comp_round): koliko je igra prinesla hiši. */
  async function poKrogu() {
    if (!data || !data.open || !data.house) return;
    const prej = data.mine_today;
    await check();
    if (!data || !data.open) return;
    const plus = data.mine_today - prej, h = H[data.house], end = document.querySelector('.comp-end-box');
    if (!end) return;
    const card = document.createElement('div');
    card.className = 'al-hisa'; card.style.background = h.c; card.style.color = h.ink;
    card.innerHTML = `<img src="${grb(data.house)}" alt=""><div><b>${plus > 0 ? `+${plus} ${tock(plus)} za ${h.d}!` : 'Za danes so vse tvoje točke za hišo že zbrane.'}</b><small>Ta teden skupaj: ${data.mine} · ${h.n}: ${data.points[data.house]}</small></div>`;
    end.insertBefore(card, end.querySelector('.comp-name-prompt') || end.querySelector('#compSaveBtn'));
  }

  const origProfile = window.updateProfileButton;
  window.updateProfileButton = function () { const r = origProfile.apply(this, arguments); check(); return r; };
  check(); javnoCheck();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { check(); javnoCheck(); } });
  window.BitkaHis = { refresh: check, poKrogu, H, state: () => data };
})();
