/* Čarovniška akademija (Nino, 9. in 13. 12. 2026).

   Urok števil: števila se pokažejo eno za drugim (+ in −), na koncu učenec
   vpiše rezultat. Najprej enomestna, s stopnjo večja (8 stopenj).
   Vse odloča baza (gamifikacija/zagon-sql/13-carovniska-akademija.sql):
   akademija_stanje, akademija_zacni (števila), akademija_oddaj (preveri,
   stopnja, cekini 3–7, največ 10 plačanih urokov na dan).
   Odprta je v sezoni čarovnikov (preizkuševalec s predogledom že prej).
   Ploščica na začetnem zaslonu + zavihek 🔮 Akademija v Moj lik (lik.html). */
(function () {
  const $ = id => document.getElementById(id);
  const rpc = (fn, p) => supabaseRPC(fn, p);
  const me = () => (profile && !teacherSession ? profile.id : null);
  const female = () => { try { const w = document.querySelector('iframe[src*="lik.html"]'); return w.contentWindow.S.srv.avatar.form === 'f'; } catch (e) { return false; } };
  const g = (m, f) => (female() ? f : m);
  const cek = n => (n === 1 ? 'cekin' : n === 2 ? 'cekina' : n <= 4 ? 'cekini' : 'cekinov');

  // Imena stopenj se ne smejo pokrivati s čini v albumu (Vajenec, Mojster urokov …), zato svetloba in nebo.
  const RANKS = [
    ['✨ Iskrica', '✨ Iskrica', '3 števila do 9, samo +'],
    ['🕯️ Lučka', '🕯️ Lučka', '4 števila do 9, + in −'],
    ['🔥 Plamen', '🔥 Plamen', '5 števil do 9'],
    ['⭐ Zvezda', '⭐ Zvezda', '5 števil, prvo do 20'],
    ['🌙 Luna', '🌙 Luna', '5 števil do 15'],
    ['☄️ Komet', '☄️ Komet', '6 števil do 20'],
    ['🌌 Severni sij', '🌌 Severni sij', '6 števil do 50'],
    ['🪐 Ozvezdje', '🪐 Ozvezdje', '7 števil do 99'],
  ];
  const rank = l => { const r = RANKS[Math.max(1, Math.min(8, l)) - 1]; return g(r[0], r[1]); };

  document.head.insertAdjacentHTML('beforeend', `<style>
  .t-aka { grid-column: 1 / -1; min-height: 110px !important; color: #fff6d8;
    background: radial-gradient(circle at 85% 30%, rgba(170,140,255,.45), transparent 45%),
                linear-gradient(135deg, #3b2a7a, #1d1646 70%); box-shadow: 0 6px 20px rgba(40,25,110,.35); }
  .t-aka::before { background-image: radial-gradient(#fff 1px, transparent 1.5px), radial-gradient(#ffe28a 1px, transparent 1.5px);
    background-size: 46px 46px, 70px 70px; background-position: 0 0, 23px 30px; opacity: .45; }
  .t-aka .big { font-size: 2.6rem; }
  .t-aka .aka-rank { grid-row: 2; grid-column: 2; align-self: end; font-weight: 800; font-size: .85rem;
    background: rgba(255,255,255,.14); border-radius: 999px; padding: 5px 11px; position: relative; z-index: 1; }
  .aka { position: fixed; inset: 0; z-index: 9000; display: none; overflow: auto; font-family: inherit; color: #fff6d8;
    background: radial-gradient(ellipse at 50% 0%, #4a3596 0%, #241a57 45%, #120d33 100%); }
  .aka.on { display: block; }
  .aka::before { content: ''; position: fixed; inset: 0; pointer-events: none; opacity: .55;
    background-image: radial-gradient(#fff 1px, transparent 1.6px), radial-gradient(#ffe28a 1.2px, transparent 1.8px), radial-gradient(#b9a6ff 1px, transparent 1.6px);
    background-size: 90px 90px, 140px 140px, 60px 60px; background-position: 0 0, 40px 70px, 20px 35px; animation: akaTw 6s ease-in-out infinite alternate; }
  @keyframes akaTw { to { opacity: .25; } }
  .aka-in { position: relative; max-width: 620px; margin: 0 auto; padding: 22px 18px 40px; text-align: center;
    min-height: 100%; box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; }
  .aka-x { position: fixed !important; }
  .aka-x { position: absolute; top: 14px; right: 14px; width: 44px; height: 44px; border-radius: 50%; border: 0; cursor: pointer;
    background: rgba(255,255,255,.14); color: #fff; font-size: 1.3rem; font-family: inherit; }
  .aka h1 { margin: 6px 0 2px; font-size: 1.6rem; font-weight: 900; }
  .aka .sub { opacity: .8; font-weight: 700; margin: 0 0 18px; }
  .aka-card { background: rgba(255,255,255,.08); border: 1px solid rgba(255,226,138,.35); border-radius: 24px; padding: 20px; margin: 14px 0; }
  .aka-lvl { font-size: 1.35rem; font-weight: 900; color: #ffe28a; }
  .aka-dots { display: flex; gap: 8px; justify-content: center; margin: 10px 0 4px; }
  .aka-dots i { width: 16px; height: 16px; border-radius: 50%; background: rgba(255,255,255,.18); }
  .aka-dots i.on { background: #ffd24a; box-shadow: 0 0 10px #ffd24a; }
  .aka small { opacity: .8; font-weight: 700; }
  .aka-btn { border: 0; border-radius: 18px; padding: 15px 26px; font-family: inherit; font-weight: 900; font-size: 1.15rem; line-height: 1; cursor: pointer; margin: 6px;
    background: linear-gradient(135deg, #ffd24a, #f0a500); color: #2a1a00; box-shadow: 0 6px 18px rgba(240,165,0,.35); }
  .aka-btn.soft { background: rgba(255,255,255,.14); color: #fff; box-shadow: none; }
  .aka-stage { min-height: 240px; display: grid; place-items: center; }
  .aka-num { font-size: clamp(5rem, 24vw, 9rem); font-weight: 900; line-height: 1; text-shadow: 0 0 30px rgba(255,210,74,.55); animation: akaPop .35s ease-out; }
  .aka-num.plus { color: #ffe28a; } .aka-num.minus { color: #9fd4ff; text-shadow: 0 0 30px rgba(120,190,255,.6); }
  @keyframes akaPop { from { transform: scale(.4) rotate(-8deg); opacity: 0; } to { transform: none; opacity: 1; } }
  .aka-count { font-weight: 800; opacity: .8; }
  .aka-ans { font-size: 3.4rem; font-weight: 900; min-height: 1.3em; letter-spacing: 2px; border-bottom: 3px solid #ffd24a; display: inline-block; min-width: 3ch; margin: 8px 0 14px; }
  .aka-pad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; max-width: 320px; margin: 0 auto; }
  .aka-pad button { border: 0; border-radius: 16px; padding: 16px 0; font-family: inherit; font-weight: 900; font-size: 1.5rem; line-height: 1; cursor: pointer;
    background: rgba(255,255,255,.14); color: #fff; }
  .aka-pad button.ok { background: linear-gradient(135deg, #ffd24a, #f0a500); color: #2a1a00; }
  .aka-pad button:active { transform: scale(.95); }
  .aka-res { font-size: 1.6rem; font-weight: 900; margin: 4px 0; }
  .aka-eq { font-size: 1.35rem; font-weight: 800; margin: 10px 0; word-spacing: 3px; }
  .aka-eq .m { color: #9fd4ff; } .aka-eq b { color: #ffe28a; }
  .aka-coins { display: inline-flex; align-items: center; gap: 8px; font-weight: 900; font-size: 1.25rem; background: rgba(255,210,74,.15);
    border-radius: 999px; padding: 8px 16px; margin: 6px 0; }
  .aka-coin { width: 20px; height: 20px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #fff3b0, #f4c542 60%, #d89936);
    box-shadow: inset 0 0 0 1.5px #d89936, inset 0 0 0 3px #f4c542, inset 0 0 0 4px #d89936; }
  .aka-up { font-size: 1.2rem; font-weight: 900; color: #ffe28a; margin: 8px 0; animation: akaPop .5s ease-out; }
  .aka-spark { position: fixed; pointer-events: none; font-size: 1.6rem; animation: akaFly 1.1s ease-out forwards; z-index: 9001; }
  @keyframes akaFly { to { transform: translate(var(--dx), var(--dy)) scale(.3); opacity: 0; } }
  .aka-ranks { text-align: left; display: grid; gap: 6px; margin-top: 8px; }
  .aka-ranks div { display: flex; justify-content: space-between; gap: 10px; padding: 7px 12px; border-radius: 12px; background: rgba(255,255,255,.06); font-weight: 700; }
  .aka-ranks div.me { outline: 2px solid #ffd24a; background: rgba(255,210,74,.12); }
  .aka-ranks div.lock { opacity: .5; }
  </style>`);

  // ploščica na začetnem zaslonu (za Navodili, čez celo širino)
  const tiles = document.querySelector('.home-tiles');
  if (tiles) tiles.insertAdjacentHTML('beforeend', `<button class="home-tile t-aka" id="akaTile" type="button" style="display:none">
      <span><small>Urok števil · + in −</small><b>🔮 Čarovniška akademija</b></span><span class="big">✨</span><span class="aka-rank" id="akaTileRank"></span></button>`);
  document.body.insertAdjacentHTML('beforeend', `<div class="aka" id="aka" role="dialog" aria-label="Čarovniška akademija"><div class="aka-in">
      <button class="aka-x" id="akaX" type="button" aria-label="Zapri">✕</button><div id="akaView"></div></div></div>`);

  let state = null, cur = null, ans = '', busy = false, timers = [];
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const view = h => { $('akaView').innerHTML = h; };

  function tile() {
    const t = $('akaTile');
    if (!t) return;
    t.style.display = state && state.open ? '' : 'none';
    if (state && state.open) $('akaTileRank').textContent = `${state.level}. stopnja · ${rank(state.level)}`;
  }
  let accessFor;
  async function check(force) {
    const id = me();
    if (id === accessFor && !force) return;
    accessFor = id;
    if (!id) { state = null; tile(); return; }
    const r = await rpc('akademija_stanje', { p_student: id });
    if (accessFor === id) { state = r && r.open ? r : null; tile(); }
  }

  function home() {
    clearTimers(); cur = null;
    const s = state;
    if (!s) { view(`<p>Akademija bo kmalu odprta.</p>`); return; }
    const left = Math.max(0, s.cap - s.today);
    view(`<div style="font-size:3.2rem">🧙</div><h1>Čarovniška akademija</h1>
      <p class="sub">Števila se bodo pokazala eno za drugim. Računaj v glavi!</p>
      <div class="aka-card"><small>${s.level}. stopnja od 8</small><div class="aka-lvl">${rank(s.level)}</div>
        <small>${RANKS[s.level - 1][2]}</small>
        <div class="aka-dots">${[0, 1, 2].map(i => `<i class="${i < s.ok_row ? 'on' : ''}"></i>`).join('')}</div>
        <small>${s.level < 8 ? '3 pravilni uroki zapored → višja stopnja' : 'Najvišja stopnja!'}</small></div>
      <div class="aka-card"><span class="aka-coins"><span class="aka-coin"></span>${s.coins} ${cek(s.coins)} za urok</span><br>
        <small>${left ? `Danes še ${left} ${left === 1 ? 'plačan urok' : left === 2 ? 'plačana uroka' : left <= 4 ? 'plačani uroki' : 'plačanih urokov'}` : 'Danes si zaslužil' + g('', 'a') + ' že vse cekine. Vadi naprej za stopnje!'}</small></div>
      <button class="aka-btn" data-a="start">✨ Začni urok</button>
      <div class="aka-card"><small>Stopnje</small><div class="aka-ranks">${RANKS.map((r, i) => `<div class="${i + 1 === s.level ? 'me' : i + 1 > s.best ? 'lock' : ''}"><span>${i + 1}. ${g(r[0], r[1])}</span><small>${r[2]}</small></div>`).join('')}</div></div>`);
  }

  async function start() {
    if (busy) return; busy = true;
    clearTimers();
    view(`<div class="aka-stage"><div class="aka-count">Pripravi se …</div></div>`);
    const r = await rpc('akademija_zacni', { p_student: me() });
    busy = false;
    if (!r || !r.open) { view(`<p>Akademija ta trenutek ni odprta.</p><button class="aka-btn soft" data-a="close">Zapri</button>`); return; }
    cur = r; ans = '';
    let t = 900;
    r.nums.forEach((x, i) => {
      later(() => view(`<div class="aka-stage"><div><div class="aka-num ${i && x < 0 ? 'minus' : 'plus'}">${i ? (x < 0 ? '− ' : '+ ') : ''}${Math.abs(x)}</div>
        <div class="aka-count">${i + 1} / ${r.nums.length}</div></div></div>`), t);
      t += r.ms;
      later(() => view(`<div class="aka-stage"><div class="aka-count">${i + 1} / ${r.nums.length}</div></div>`), t - 220);   // kratek premor: enaki števili zapored se ločita
    });
    later(ask, t);
  }

  function ask() {
    view(`<h1>Koliko je rezultat?</h1><div class="aka-ans" id="akaAns">${ans || '&nbsp;'}</div>
      <div class="aka-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}
      <button data-k="del" aria-label="Briši">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok" aria-label="Potrdi">✓</button></div>`);
  }
  function key(k) {
    if (!cur || !$('akaAns')) return;
    if (k === 'del') ans = ans.slice(0, -1);
    else if (k === 'ok') { if (ans !== '') send(); return; }
    else if (ans.length < 4) ans = (ans + k).replace(/^0+(?=\d)/, '');
    $('akaAns').innerHTML = ans || '&nbsp;';
  }

  async function send() {
    if (busy || !cur) return; busy = true;
    const u = cur; cur = null;
    const r = await rpc('akademija_oddaj', { p_student: me(), p_id: u.id, p_answer: parseInt(ans, 10) });
    busy = false;
    if (!r) { view(`<p>Povezava ni uspela. Poskusi znova.</p><button class="aka-btn" data-a="start">✨ Nov urok</button>`); return; }
    if (r.error) {
      view(`<p>${r.error === 'prepozno' ? 'Urok je trajal predolgo.' : 'Ta urok ne velja več.'}</p><button class="aka-btn" data-a="start">✨ Nov urok</button>`);
      return;
    }
    if (r.state) { state = r.state; tile(); }
    const eq = u.nums.map((x, i) => (i ? (x < 0 ? `<span class="m">− ${-x}</span>` : `+ ${x}`) : `${x}`)).join(' ') + ` = <b>${r.sum}</b>`;
    const up = r.up ? `<div class="aka-up">🎉 Nova stopnja: <b>${rank(r.level)}</b>!</div>` : '';
    const down = r.down ? `<p><small>Vrneš se na ${r.level}. stopnjo (${rank(r.level)}), da urok utrdiš. Zmoreš!</small></p>` : '';
    if (r.correct) {
      view(`<div style="font-size:3rem">✨</div><div class="aka-res">Urok je uspel!</div><div class="aka-eq">${eq}</div>
        ${r.coins ? `<span class="aka-coins"><span class="aka-coin"></span>+${r.coins} ${cek(r.coins)}</span>` : `<p><small>Danes si zaslužil${g('', 'a')} že vse cekine. Stopnje še vedno štejejo!</small></p>`}
        ${up}<div class="aka-dots">${[0, 1, 2].map(i => `<i class="${i < (state ? state.ok_row : 0) ? 'on' : ''}"></i>`).join('')}</div>
        <button class="aka-btn" data-a="start">✨ Nov urok</button><button class="aka-btn soft" data-a="home">Akademija</button>`);
      sparks();
    } else {
      view(`<div style="font-size:3rem">💨</div><div class="aka-res">Urok se ni posrečil.</div>
        <p>Tvoj odgovor: <b>${ans}</b></p><div class="aka-eq">${eq}</div>${down}
        <button class="aka-btn" data-a="start">✨ Poskusi nov urok</button><button class="aka-btn soft" data-a="home">Akademija</button>`);
    }
  }

  function sparks() {
    const cx = innerWidth / 2, cy = innerHeight / 3;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('span'); s.className = 'aka-spark'; s.textContent = ['✨', '⭐', '🌟'][i % 3];
      const a = Math.PI * 2 * i / 14, d = 120 + Math.random() * 120;
      s.style.left = cx + 'px'; s.style.top = cy + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      document.body.appendChild(s); setTimeout(() => s.remove(), 1200);
    }
  }

  async function open() {
    if (!me()) return;
    if (window.Svet && Svet.isOpen()) Svet.close();
    $('aka').classList.add('on'); document.body.style.overflow = 'hidden';
    await check(true);
    home();
  }
  function close() {
    clearTimers(); cur = null;
    $('aka').classList.remove('on'); document.body.style.overflow = '';
    if (window.albumReload) window.albumReload();   // cekini na gumbu Moj svet
  }

  $('aka').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'akaX' || b.dataset.a === 'close') return close();
    if (b.dataset.a === 'start') return start();
    if (b.dataset.a === 'home') return home();
    if (b.dataset.k) key(b.dataset.k);
  });
  document.addEventListener('keydown', e => {
    if (!$('aka').classList.contains('on')) return;
    if (e.key === 'Escape') return close();
    if (/^\d$/.test(e.key)) key(e.key);
    else if (e.key === 'Backspace') key('del');
    else if (e.key === 'Enter') { if ($('akaAns')) key('ok'); else { const b = document.querySelector('#akaView [data-a="start"]'); if (b) b.click(); } }
    else return;
    e.preventDefault();
  });
  if ($('akaTile')) $('akaTile').addEventListener('click', open);

  const origProfile = window.updateProfileButton;
  window.updateProfileButton = function () {
    const r = origProfile.apply(this, arguments);
    check();
    return r;
  };
  check();

  window.Akademija = { open, state: () => state, rank, RANKS, refresh: () => check(true) };
})();
