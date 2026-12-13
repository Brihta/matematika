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
  .aka-x { position: fixed !important; z-index: 4; }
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
  .aka-num { font-size: min(62vmin, 26rem); font-weight: 900; line-height: .9; letter-spacing: -.02em; white-space: nowrap;
    text-shadow: 0 0 40px rgba(255,210,74,.6), 0 8px 0 rgba(0,0,0,.25); animation: akaPop .22s cubic-bezier(.2,1.6,.4,1); position: relative; z-index: 1; }
  .aka-num.dve { font-size: min(46vmin, 20rem); }
  .aka-num .sg { font-size: .45em; vertical-align: .45em; margin-right: .08em; opacity: .9; }
  .aka-num.plus { color: #ffe28a; } .aka-num.minus { color: #9fd4ff; text-shadow: 0 0 40px rgba(120,190,255,.7), 0 8px 0 rgba(0,0,0,.25); }
  .aka-spell { position: fixed; inset: 0; display: grid; place-items: center; overflow: hidden; }
  .aka-ring { position: absolute; width: min(92vmin, 640px); aspect-ratio: 1; border-radius: 50%; pointer-events: none;
    background: radial-gradient(circle, rgba(255,210,74,.22) 0%, rgba(160,120,255,.18) 40%, transparent 68%);
    border: 3px dashed rgba(255,226,138,.25); animation: akaBeat var(--beat) ease-out infinite, akaSpin 24s linear infinite; }
  @keyframes akaBeat { 0% { scale: 1.08; opacity: 1; } 100% { scale: .94; opacity: .55; } }
  @keyframes akaSpin { to { rotate: 360deg; } }
  .aka-flash { position: fixed; inset: 0; pointer-events: none; background: radial-gradient(circle, rgba(255,240,180,.35), transparent 60%); animation: akaFlash .35s ease-out forwards; }
  @keyframes akaFlash { from { opacity: 1; } to { opacity: 0; } }
  .aka-orbs { position: fixed; left: 0; right: 0; bottom: 6vh; display: flex; gap: 12px; justify-content: center; z-index: 2; }
  .aka-orbs i { width: 18px; height: 18px; border-radius: 50%; background: rgba(255,255,255,.18); transition: background .2s, box-shadow .2s, transform .2s; }
  .aka-orbs i.on { background: #ffd24a; box-shadow: 0 0 14px #ffd24a; transform: scale(1.2); }
  .aka-cd { font-size: min(40vmin, 16rem); font-weight: 900; color: #fff; opacity: .9; animation: akaPop .25s ease-out; position: relative; z-index: 1; }
  .aka-niz { position: fixed; top: 18px; left: 50%; translate: -50% 0; font-weight: 900; font-size: 1.05rem; background: rgba(255,120,40,.22);
    border: 1px solid rgba(255,160,80,.5); border-radius: 999px; padding: 6px 14px; z-index: 3; }
  .aka-snd { position: fixed; top: 14px; left: 14px; width: 44px; height: 44px; border-radius: 50%; border: 0; cursor: pointer; z-index: 4;
    background: rgba(255,255,255,.14); color: #fff; font-size: 1.2rem; font-family: inherit; }
  .aka-big { font-size: min(40vmin, 15rem); font-weight: 900; line-height: 1; margin: 4px 0; animation: akaPop .35s cubic-bezier(.2,1.6,.4,1); }
  .aka-big.ok { color: #ffe28a; text-shadow: 0 0 40px rgba(255,210,74,.7); } .aka-big.no { color: #9fd4ff; text-shadow: 0 0 30px rgba(120,190,255,.6); }
  .aka-wait { font-size: min(30vmin, 9rem); animation: akaWob .5s ease-in-out infinite alternate; }
  @keyframes akaWob { from { rotate: -10deg; scale: .95; } to { rotate: 10deg; scale: 1.08; } }
  @keyframes akaPop { from { transform: scale(.4) rotate(-8deg); opacity: 0; } to { transform: none; opacity: 1; } }
  .aka-count { font-weight: 800; opacity: .8; }
  .aka-ans { font-size: min(20vmin, 6rem); font-weight: 900; min-height: 1.3em; letter-spacing: 2px; border-bottom: 3px solid #ffd24a; display: inline-block; min-width: 3ch; margin: 8px 0 14px; }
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
      <button class="aka-x" id="akaX" type="button" aria-label="Zapri">✕</button><button class="aka-snd" id="akaSnd" type="button" aria-label="Zvok"></button>
      <div id="akaView"></div></div></div>`);

  /* ── ZVOK: izviren, zgeneriran v brskalniku (Web Audio), brez datotek in brez tujih strežnikov.
     Glasba teče v taktu urokov (4 dobe na število), vsako število ima svoj zvonček (+ svetel, − nižji). ── */
  const Z = (() => {
    let ctx = null, out = null, bus = null, noiseBuf = null, tickT = null;
    let on = localStorage.getItem('brihta_aka_zvok') !== '0';
    function C() {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = .7;
        out.connect(comp); comp.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    function newBus() { const c = C(); stopBus(); bus = c.createGain(); bus.connect(out); return bus; }
    function stopBus() {
      if (!bus || !ctx) return;
      const b = bus; bus = null;
      try { b.gain.setTargetAtTime(0, ctx.currentTime, .03); setTimeout(() => b.disconnect(), 300); } catch (e) {}
    }
    function tone(f, t, d, o = {}) {
      if (!on) return;
      const c = C(), osc = c.createOscillator(), g = c.createGain(), v = o.v || .2;
      osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t);
      if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.a || .005));
      g.gain.exponentialRampToValueAtTime(.0001, t + d);
      osc.connect(g); g.connect(o.dest || bus || out); osc.start(t); osc.stop(t + d + .05);
    }
    function noise(t, d, v, hp, dest) {
      if (!on) return;
      const c = C();
      if (!noiseBuf) {
        noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
        const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      }
      const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      src.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      src.connect(f); f.connect(g); g.connect(dest || bus || out); src.start(t); src.stop(t + d + .02);
    }
    const BASS = [[110, 165], [87.3, 131], [130.8, 196], [98, 147]];          // Am F C G
    const BELL = [659, 784, 880, 988, 1175, 1319, 1568, 1760, 1976];          // navzgor: urok raste
    const t0 = () => (on ? C().currentTime : 0);
    return {
      get on() { return on; },
      toggle() { on = !on; localStorage.setItem('brihta_aka_zvok', on ? '1' : '0'); if (!on) { stopBus(); this.tickStop(); } return on; },
      /* Začetek uroka: vrne čas ure zvoka, od katerega se šteje (za usklajeno sliko). */
      begin() { if (!on) return 0; newBus(); return C().currentTime + .08; },
      stop() { stopBus(); this.tickStop(); },
      /* ritem: kick na vsako dobo, ploskanje na 2 in 4, hi-hat vmes, bas Am–F–C–G */
      music(T, beat, bars) {
        if (!on) return;
        for (let b = 0; b < bars; b++) {
          const [r, q5] = BASS[b % 4];
          for (let q = 0; q < 4; q++) {
            const t = T + (b * 4 + q) * beat;
            tone(150, t, .16, { v: .5, f2: 42 });                                // kick
            noise(t + beat / 2, .035, .05, 7500);                                 // hi-hat
            if (q % 2) noise(t, .11, .13, 1800);                                  // ploskanje
            tone(q % 2 ? q5 : r, t, beat * .5, { type: 'triangle', v: .17 });     // bas
            tone((q % 2 ? q5 : r) * 4, t + beat / 2, beat * .25, { type: 'square', v: .018 });
          }
        }
      },
      count(t, last) {                      // 3 – 2 – 1 – ✨
        if (last) [1319, 1568, 1976].forEach((f, i) => tone(f, t + i * .04, .35, { v: .12 }));
        else tone(1046, t, .09, { type: 'square', v: .07 });
      },
      number(t, i, minus) {                 // zvonček ob vsakem številu
        const f = BELL[Math.min(i, BELL.length - 1)] * (minus ? .5 : 1);
        tone(f, t, .45, { type: 'triangle', v: .22 }); tone(f * 2.01, t, .25, { v: .07 });
        if (minus) tone(900, t, .18, { type: 'sawtooth', v: .03, f2: 300 });
        noise(t, .25, .05, 9000);
      },
      end(t) { noise(t, 1.2, .14, 3000); tone(220, t, .6, { type: 'sawtooth', v: .04, f2: 880 }); },
      tick() {                              // tiho tiktakanje, dokler učenec razmišlja
        this.tickStop(); if (!on) return;
        let k = 0;
        tickT = setInterval(() => { if (on) tone(k++ % 2 ? 900 : 1200, C().currentTime, .03, { v: .035, dest: out }); }, 520);
      },
      tickStop() { if (tickT) clearInterval(tickT); tickT = null; },
      key() { if (on) tone(700, C().currentTime, .04, { v: .05, dest: out }); },
      drum(dur) {
        if (!on) return; const c = C(), T = c.currentTime; let t = 0, i = 0;
        while (t < dur) { tone(95 + (i % 2) * 14, T + t, .07, { type: 'triangle', v: .2 + i * .008, dest: out }); noise(T + t, .05, .04, 2500, out); t += Math.max(.035, .11 - i * .005); i++; }
      },
      win(coins) {
        if (!on) return; const T = C().currentTime;
        [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, T + i * .06, .5, { type: 'triangle', v: .16, dest: out }));
        noise(T, .6, .08, 8000, out);
        for (let i = 0; i < Math.min(coins, 7); i++) { tone(1976, T + .45 + i * .09, .12, { v: .09, dest: out }); tone(2637, T + .5 + i * .09, .14, { v: .07, dest: out }); }
      },
      lose() {
        if (!on) return; const T = C().currentTime;
        [[392, 370], [349, 330], [311, 233]].forEach(([a, b], i) => tone(a, T + i * .28, i === 2 ? .7 : .26, { type: 'triangle', v: .17, f2: b, dest: out }));
      },
      up() {
        if (!on) return; const T = C().currentTime + .9;
        [523, 523, 523, 659, 784, 1047].forEach((f, i) => tone(f, T + [0, .12, .24, .36, .52, .7][i], i === 5 ? .8 : .14, { type: 'square', v: .07, dest: out }));
      },
    };
  })();
  const sndBtn = () => { $('akaSnd').textContent = Z.on ? '🔊' : '🔇'; };
  sndBtn();

  let state = null, cur = null, ans = '', busy = false, timers = [], niz = 0;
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
    clearTimers(); cur = null; Z.stop();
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
    clearTimers(); Z.stop();
    view(`<div class="aka-spell"><div class="aka-wait">🔮</div></div>`);
    const r = await rpc('akademija_zacni', { p_student: me() });
    busy = false;
    if (!r || !r.open) { view(`<p>Akademija ta trenutek ni odprta.</p><button class="aka-btn soft" data-a="close">Zapri</button>`); return; }
    cur = r; ans = '';
    const beat = r.ms / 4, n = r.nums.length, gap = Math.min(200, beat * .6);
    const T = Z.begin();                                  // ura zvoka (0, če je zvok izklopljen)
    const at = (sec, fn) => later(fn, Math.max(0, sec * 1000 + 80));
    const orbs = k => `<div class="aka-orbs">${r.nums.map((_, j) => `<i class="${j < k ? 'on' : ''}"></i>`).join('')}</div>`;
    const niz2 = niz >= 2 ? `<div class="aka-niz">🔥 Niz: ${niz}</div>` : '';
    const frame = (inner, k) => `<div class="aka-spell" style="--beat:${beat}ms"><div class="aka-ring"></div>${inner}${orbs(k)}${niz2}</div>`;
    Z.music(T, beat / 1000, n + 1);
    ['3', '2', '1', '✨'].forEach((c, q) => {
      Z.count(T + q * beat / 1000, q === 3);
      at(q * beat / 1000, () => view(frame(`<div class="aka-cd">${c}</div>`, 0)));
    });
    r.nums.forEach((x, i) => {
      const s0 = (4 * beat + i * r.ms) / 1000, minus = i > 0 && x < 0, a = Math.abs(x);
      Z.number(T + s0, i, minus);
      at(s0, () => view(frame(`<div class="aka-flash"></div><div class="aka-num ${minus ? 'minus' : 'plus'} ${a > 9 ? 'dve' : ''}">${i ? `<span class="sg">${minus ? '−' : '+'}</span>` : ''}${a}</div>`, i + 1)));
      at(s0 + (r.ms - gap) / 1000, () => view(frame('', i + 1)));      // kratek premor: enaki števili zapored se ločita
    });
    const konec = (4 * beat + n * r.ms) / 1000;
    Z.end(T + konec);
    at(konec, ask);
  }

  function ask() {
    view(`<h1>Koliko je rezultat?</h1><div class="aka-ans" id="akaAns">${ans || '&nbsp;'}</div>
      <div class="aka-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}
      <button data-k="del" aria-label="Briši">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok" aria-label="Potrdi">✓</button></div>`);
    Z.tick();
  }
  function key(k) {
    if (!cur || !$('akaAns')) return;
    if (k === 'del') ans = ans.slice(0, -1);
    else if (k === 'ok') { if (ans !== '') send(); return; }
    else if (ans.length < 4) ans = (ans + k).replace(/^0+(?=\d)/, '');
    Z.key();
    $('akaAns').innerHTML = ans || '&nbsp;';
  }

  async function send() {
    if (busy || !cur) return; busy = true;
    const u = cur; cur = null;
    Z.tickStop(); Z.stop();
    // napetost: bobni, nato razkritje (kot »pause at the end« v izvirnem izzivu)
    view(`<div class="aka-spell"><div><p class="sub">Tvoj odgovor</p><div class="aka-big" style="color:#fff">${ans}</div><div class="aka-wait">🥁</div></div></div>`);
    Z.drum(1.1);
    const [r] = await Promise.all([rpc('akademija_oddaj', { p_student: me(), p_id: u.id, p_answer: parseInt(ans, 10) }),
                                   new Promise(res => setTimeout(res, 1200))]);
    busy = false;
    if (!r) { view(`<p>Povezava ni uspela. Poskusi znova.</p><button class="aka-btn" data-a="start">✨ Nov urok</button>`); return; }
    if (r.error) {
      view(`<p>${r.error === 'prepozno' ? 'Urok je trajal predolgo.' : 'Ta urok ne velja več.'}</p><button class="aka-btn" data-a="start">✨ Nov urok</button>`);
      return;
    }
    if (r.state) { state = r.state; tile(); }
    niz = r.correct ? niz + 1 : 0;
    const eq = u.nums.map((x, i) => (i ? (x < 0 ? `<span class="m">− ${-x}</span>` : `+ ${x}`) : `${x}`)).join(' ') + ` = <b>${r.sum}</b>`;
    const up = r.up ? `<div class="aka-up">🎉 Nova stopnja: <b>${rank(r.level)}</b>!</div>` : '';
    const down = r.down ? `<p><small>Vrneš se na ${r.level}. stopnjo (${rank(r.level)}), da urok utrdiš. Zmoreš!</small></p>` : '';
    if (r.correct) {
      view(`<div class="aka-big ok">${r.sum}</div><div class="aka-res">✨ Urok je uspel!</div><div class="aka-eq">${eq}</div>
        ${r.coins ? `<span class="aka-coins"><span class="aka-coin"></span>+${r.coins} ${cek(r.coins)}</span>` : `<p><small>Danes si zaslužil${g('', 'a')} že vse cekine. Stopnje še vedno štejejo!</small></p>`}
        ${niz >= 2 ? `<div class="aka-up">🔥 Niz: ${niz} zapored!</div>` : ''}
        ${up}<div class="aka-dots">${[0, 1, 2].map(i => `<i class="${i < (state ? state.ok_row : 0) ? 'on' : ''}"></i>`).join('')}</div>
        <button class="aka-btn" data-a="start">✨ Nov urok</button><button class="aka-btn soft" data-a="home">Akademija</button>`);
      Z.win(r.coins); if (r.up) Z.up();
      sparks();
    } else {
      view(`<p class="sub">Pravi rezultat je</p><div class="aka-big no">${r.sum}</div><div class="aka-res">💨 Urok se ni posrečil.</div>
        <p>Tvoj odgovor: <b>${ans}</b></p><div class="aka-eq">${eq}</div>${down}
        <button class="aka-btn" data-a="start">✨ Poskusi nov urok</button><button class="aka-btn soft" data-a="home">Akademija</button>`);
      Z.lose();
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
    clearTimers(); cur = null; Z.stop();
    $('aka').classList.remove('on'); document.body.style.overflow = '';
    if (window.albumReload) window.albumReload();   // cekini na gumbu Moj svet
  }

  $('aka').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'akaX' || b.dataset.a === 'close') return close();
    if (b.id === 'akaSnd') { Z.toggle(); return sndBtn(); }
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
