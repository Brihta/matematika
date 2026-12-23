/* Čarovniška akademija (Nino, 9. in 13. 12. 2026).

   Urok števil: števila se pokažejo eno za drugim (+ in −), na koncu učenec
   vpiše rezultat. Najprej enomestna, s stopnjo večja (8 stopenj).
   ZVEZDICE IN LUČI (23. 12. 2026; Nino: 7. stopnja je bila zid, »students are going to stop using it«): vsaka stopnja ima
   3 hitrosti = 3 zvezdice. Trije krogci prinesejo zvezdico, napaka vzame enega, zvezdice se ne izgubijo. Po napaki isti urok
   še enkrat, počasneje. Za odgovor je 10 / 8 / 6 sekund (obroč, kot časovnik na telefonu), da se ne da zapisovati in računati potem.
   Prva zvezdica stopnje prižge njeno LUČ ob liku (svetloba.js, hero v lik.html); vidijo jo tudi drugi v dvorani in bitki.
   Vse odloča baza (gamifikacija/zagon-sql/13 in 19-akademija-zvezdice.sql, test test-akademija-zvezdice.mjs):
   akademija_stanje, akademija_zacni (števila), akademija_oddaj (čas, zvezdice, cekini, največ 10 plačanih urokov na dan),
   akademija_nosi, akademija_luci. Podatki stopenj pridejo iz baze (state.stopnje).
   Odprta je v sezoni čarovnikov (od 4. 1. 2027 sama od sebe), pik5 vedno.
   Ploščica na začetnem zaslonu + zavihek 🔮 Akademija v Moj lik (lik.html). */
(function () {
  const $ = id => document.getElementById(id);
  const rpc = (fn, p) => supabaseRPC(fn, p);
  const me = () => (profile && !teacherSession ? profile.id : null);
  const cek = n => { const m = n % 100; return m === 1 ? 'cekin' : m === 2 ? 'cekina' : m === 3 || m === 4 ? 'cekini' : 'cekinov'; };

  const IME = Svetloba.IME, TEMPO = ['Počasi', 'Srednje', 'Hitro'];
  const rank = l => IME[Math.max(1, Math.min(8, l)) - 1];
  const stev = n => (n === 3 || n === 4 ? 'števila' : 'števil'), opis = l => { const s = state.stopnje[l - 1]; return `${s.n} ${stev(s.n)} do ${s.hi}${s.minus ? ', + in −' : ', samo +'}`; };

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
  .aka-x {  top: 14px; right: 14px; width: 44px; height: 44px; border-radius: 50%; border: 0; cursor: pointer;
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
    text-shadow: 0 0 24px rgba(255,210,74,.35), 0 8px 0 rgba(0,0,0,.25); animation: akaPop .22s cubic-bezier(.2,1.6,.4,1); position: relative; z-index: 1; }
  .aka-num.dve { font-size: min(46vmin, 20rem); }
  .aka-num .sg { font-size: .45em; vertical-align: .45em; margin-right: .08em; opacity: .9; }
  .aka-num.plus { color: #ffe28a; } .aka-num.minus { color: #9fd4ff; text-shadow: 0 0 24px rgba(120,190,255,.4), 0 8px 0 rgba(0,0,0,.25); }
  .aka-spell { position: fixed; inset: 0; display: grid; place-items: center; overflow: hidden; }
  /* Krog je miren: brez utripanja in bliska (Nino, 13. 12. 2026: nevarno za ljudi, občutljive na svetlobo). */
  .aka-ring { position: absolute; width: min(92vmin, 640px); aspect-ratio: 1; border-radius: 50%; pointer-events: none;
    background: radial-gradient(circle, rgba(160,120,255,.14) 0%, transparent 65%); border: 2px dashed rgba(255,226,138,.18); }
  @media (prefers-reduced-motion: reduce) { .aka *, .aka::before, .aka-spark { animation: none !important; transition: none !important; } }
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
  /* zvezdice, luči in obroč (prej poskus gamifikacija/akademija-poskus.html) */
  .aka-in { max-width: 1080px; justify-content: flex-start; } 
  .aka.igra .aka-in { justify-content: center; }
  .aka .dom { display: grid; grid-template-columns: 330px minmax(0, 1fr); gap: 26px; align-items: start; text-align: center; }
  .aka .oder { background: linear-gradient(rgba(120,95,220,.35), rgba(60,45,130,.35)); border: 1px solid rgba(255,226,138,.35); border-radius: 26px; padding: 10px 10px 14px; } .aka .oder .lik svg { width: 100%; display: block; }
  .aka .oder b { font-size: 1.2rem; color: #ffe28a; display: block; } .aka .stolp { min-width: 0; }
  .aka .pot { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; } .aka .pot button { font: inherit; color: inherit; background: rgba(255,255,255,.08); border: 2px solid transparent; border-radius: 20px; padding: 10px 4px 9px; cursor: pointer; }
  .aka .pot button svg.zn { width: 72px; height: 72px; display: block; margin: 0 auto 4px; } .aka .pot button b { display: block; font-size: .98rem; } .aka .pot button.izb { border-color: #ffd24a; background: rgba(255,210,74,.14); } .aka .pot button:disabled { cursor: default; } .aka .pot button:disabled .zn { opacity: .28; filter: grayscale(1); } .aka .pot button:disabled b { opacity: .6; } .aka .pot .nima .zn { filter: grayscale(.85) brightness(.75); }
  .aka .aka-zv { display: flex; justify-content: center; gap: 3px; height: 20px; margin-top: 3px; } .aka .aka-zv svg { width: 20px; height: 20px; }
  .aka .kar { background: rgba(255,255,255,.08); border: 1px solid rgba(255,226,138,.35); border-radius: 24px; padding: 16px 18px; margin-top: 16px; } .aka .kar h2 { margin: 0; font-size: 1.35rem; color: #ffe28a; } .aka .kar > p { margin: 3px 0 12px; font-weight: 700; opacity: .9; }
  .aka .tempi { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; } .aka .tempi button { font: inherit; color: #fff6d8; background: rgba(255,255,255,.08); border: 2px solid rgba(255,255,255,.22); border-radius: 18px; padding: 11px 6px; cursor: pointer; } .aka .tempi button.izb { border-color: #ffd24a; background: rgba(255,210,74,.18); } .aka .tempi b { display: block; font-size: 1.08rem; } .aka .tempi small { display: block; font-size: .85rem; }
  .aka .pike { display: flex; gap: 7px; justify-content: center; margin-top: 7px; } .aka .pike i { width: 13px; height: 13px; border-radius: 50%; background: rgba(255,255,255,.22); } .aka .pike i.on { background: #ffd24a; }
  .aka p.kako { font-size: .92rem; font-weight: 600; opacity: .9; margin: 12px 0 0; } .aka-btn { display: inline-block; } .aka :focus-visible { outline: 3px solid #7fd3ff; outline-offset: 2px; }
  .aka .ura { position: relative; width: min(230px, 34vh); aspect-ratio: 1; margin: 10px auto 16px; } .aka .ura svg { width: 100%; height: 100%; display: block; overflow: visible; } .aka .ura > div { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .aka .ura .aka-ans { font-size: min(76px, 11vh); line-height: 1; min-height: 1em; min-width: 0; margin: 0; border: 0; letter-spacing: 0; } .aka #casS { font-size: 1.05rem; opacity: .85; font-variant-numeric: tabular-nums; margin-top: 4px; }
  .aka .nova { display: flex; flex-direction: column; align-items: center; } .aka .nova .lik { width: min(380px, 76vw, 52vh); } .aka .nova .lik svg { width: 100%; display: block; } .aka .nova .luc { animation: prid 1.1s ease-out both; transform-box: fill-box; transform-origin: center; } @keyframes prid { from { opacity: 0; transform: translateY(-90px) scale(.4); } }
  .aka .nova h1 { font-size: 2rem; } .aka-eq { line-height: 1.5; }
  @media (max-width: 800px) { .aka .dom { grid-template-columns: 1fr; gap: 12px; } .aka .oder { display: grid; grid-template-columns: 130px 1fr; align-items: center; padding: 6px 12px; } .aka .pot { gap: 8px; } .aka .pot button svg.zn { width: 54px; height: 54px; } .aka .pot button b { font-size: .8rem; } .aka .aka-zv svg { width: 16px; } .aka-in { padding: 16px 12px 30px; } .aka h1 { font-size: 1.35rem; } .aka .dom { margin-top: 12px; } .aka:not(.igra) .sub { display: none; } .aka:not(.igra) h1 { padding: 0 44px; font-size: 1.2rem; } .aka .kar { padding: 14px 12px; } }
  @media (prefers-reduced-motion: reduce) { .aka .nova .luc { animation: none; } }
  .aka-znak:empty { display: none; } .aka-znak { display: inline-block; vertical-align: middle; line-height: 0; } #akaTileLuc svg { display: block; }
  </style>`);

  // ploščica na začetnem zaslonu (za Navodili, čez celo širino)
  const tiles = document.querySelector('.home-tiles');
  if (tiles) tiles.insertAdjacentHTML('beforeend', `<button class="home-tile t-aka" id="akaTile" type="button" style="display:none">
      <span><small>Urok števil · + in −</small><b>🔮 Čarovniška akademija</b></span><span class="big" id="akaTileLuc">✨</span><span class="aka-rank" id="akaTileRank"></span></button>`);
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

  let state = null, izbL = 0, izbT = 1, cur = null, zadnji = null, ans = '', busy = false, timers = [], niz = 0, tek = 0;
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const view = (h, igra) => { $('aka').classList.toggle('igra', !!igra); $('akaView').innerHTML = h; $('aka').scrollTop = 0; };
  const luc = () => (state && state.luc) || null, naj = () => state.zv.reduce((m, z, i) => (z ? i + 1 : m), 0), skupaj = () => state.zv.reduce((x, y) => x + y, 0);
  /* Lik z opremo in lučjo (album.js); brez lika samo velika luč. */
  const lik = l => { let s = ''; try { s = window.albumHero ? albumHero(l) : ''; } catch (e) { /* lik se še nalaga */ } return s || (l ? Svetloba.znacka(l[0], l[1], 180) : ''); };

  const zvz = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.700 7.200.700-5.400 4.800 1.600 7.100L12 17.600l-6.400 3.700 1.600-7.100L1.800 9.400 9 8.700z" fill="${on ? '#ffd23f' : 'rgba(255,255,255,.14)'}" stroke="${on ? '#211620' : 'rgba(255,255,255,.35)'}" stroke-width="1.800" stroke-linejoin="round"/></svg>`;
  const zvezdice = n => `<span class="aka-zv" role="img" aria-label="${n} od 3 zvezdic">${[1, 2, 3].map(k => zvz(k <= n)).join('')}</span>`;
  const pike = (l, t) => { const k = state.pike[l - 1][t - 1]; return state.zv[l - 1] >= t ? zvezdice(t) : `<span class="pike" role="img" aria-label="${k} od 3">${[0, 1, 2].map(i => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</span>`; };
  function tile() {
    const t = $('akaTile');
    if (!t) return;
    t.style.display = state && state.open ? '' : 'none';
    if (!state || !state.open) return;
    const l = luc();
    $('akaTileRank').textContent = l ? `${rank(l[0])} · ${skupaj()} od 24 zvezdic` : 'Osvoji prvo luč!';
    $('akaTileLuc').innerHTML = l ? Svetloba.znacka(l[0], l[1], 78) : '✨';
  }
  let accessFor;
  async function check(force) {
    const id = me();
    if (id === accessFor && !force) return;
    accessFor = id;
    izbL = 0; if (!id) { state = null; tile(); return; }
    const r = await rpc('akademija_stanje', { p_student: id });
    if (accessFor !== id) return;
    /* zv manjka, dokler 19. korak v bazi ni zagnan; zunaj sezone ostane samo luč na liku */
    state = r && (r.zv || r.luc) ? r : null; tile(); if (window.albumRisi) albumRisi();
  }

  function home() {
    clearTimers(); cur = null; busy = false; tek++; Z.stop();
    if (!state || !state.open || !state.zv) { view('<h1>Čarovniška akademija</h1><p>Akademija ta trenutek ni odprta.</p>'); return; }
    if (!izbL || izbL > state.level) { izbL = state.level; izbT = Math.min(3, state.zv[izbL - 1] + 1); }
    const n = luc(), l = izbL, z = state.zv[l - 1], left = Math.max(0, state.cap - state.today);
    view(`<h1>Čarovniška akademija</h1><p class="sub">Števila se pokažejo eno za drugim. Računaj v glavi!</p><div class="dom">
      <div class="oder"><div class="lik">${lik(n)}</div><div>${n ? `<b>${rank(n[0])}</b><small>${n[0] !== naj() ? 'izbrana luč' : 'najvišja luč'}</small>` : '<b>Še brez luči</b><small>Osvoji prvo zvezdico!</small>'}<br><small>${skupaj()} od 24 zvezdic · ${state.total} ${cek(state.total)}</small></div></div>
      <div class="stolp"><div class="pot">${IME.map((_, i) => { const k = i + 1, od = k <= state.level; return `<button type="button" data-l="${k}" class="${k === l ? 'izb' : ''} ${state.zv[i] ? '' : 'nima'}" ${od ? '' : 'disabled'} aria-label="${k}. ${IME[i]}${od ? '' : ', zaprto'}">${Svetloba.znacka(k, 0, 72).replace('<svg', '<svg class="zn"')}<b>${IME[i]}</b>${od ? zvezdice(state.zv[i]) : '<span class="aka-zv">🔒</span>'}</button>`; }).join('')}</div>
      <div class="kar"><h2>${l}. ${IME[l - 1]}</h2><p>${opis(l)}</p><div class="tempi">${TEMPO.map((x, i) => `<button type="button" data-t="${i + 1}" class="${izbT === i + 1 ? 'izb' : ''}"><b>${x}</b><small>${(state.stopnje[l - 1].ms[i] / 1000).toFixed(1).replace('.', ',')} s na število</small>${pike(l, i + 1)}</button>`).join('')}</div>
      <button class="aka-btn" data-a="start" style="margin-top:14px">✨ Začni urok</button>${z && (!n || l !== n[0]) ? `<button class="aka-btn soft" data-a="nosi">Nosi to luč</button>` : ''}
      <p class="kako">Trije polni krogci prinesejo zvezdico. Napaka vzame samo enega. Osvojene zvezdice ostanejo tvoje.<br>Računaj sproti: za odgovor imaš ${state.odgovor[izbT - 1]} sekund.<br>${left ? `Danes lahko cekine zaslužiš še ${left}-krat.` : 'Cekini za danes so zasluženi, zvezdice še vedno štejejo.'}</p></div></div></div>`);
  }

  async function start(ponovi) {
    if (busy) return; busy = true;
    clearTimers(); Z.stop(); const moj = ++tek;
    view(`<div class="aka-spell"><div class="aka-wait">🔮</div></div>`, 1);
    const r = await rpc('akademija_zacni', ponovi ? { p_student: me(), p_ponovi: ponovi } : { p_student: me(), p_level: izbL, p_tempo: izbT });
    busy = false; if (moj !== tek) return;                   // medtem je zaprl akademijo
    if (!r || !r.nums) { view(`<p>${r && r.error ? 'Tega uroka ni več mogoče začeti.' : 'Povezava ni uspela. Poskusi znova.'}</p><button class="aka-btn" data-a="home">Moje luči</button>`, 1); return; }
    cur = r; ans = ''; const v = r.nums, n = v.length, ms = r.ms;
    /* dve taktovski hitrosti: pri počasnih urokih 8 dob na število. Baza računa odštevanje 3-2-1 enako (akademija_oddaj). */
    const dob = ms > 2500 ? 8 : 4, beat = ms / dob, gap = Math.min(200, beat * .6), T = Z.begin(), at = (sec, fn) => later(fn, Math.max(0, sec * 1000 + 80));
    const orbs = k => `<div class="aka-orbs">${v.map((_, j) => `<i class="${j < k ? 'on' : ''}"></i>`).join('')}</div>`, frame = (inner, k) => `<div class="aka-spell"><div class="aka-ring"></div>${inner}${orbs(k)}${niz >= 2 ? `<div class="aka-niz">🔥 Niz: ${niz}</div>` : ''}</div>`;
    Z.music(T, beat / 1000, n * dob / 4 + 1);
    ['3', '2', '1', '✨'].forEach((c, q) => { Z.count(T + q * beat / 1000, q === 3); at(q * beat / 1000, () => view(frame(`<div class="aka-cd">${c}</div>`, 0), 1)); });
    v.forEach((x, i) => { const s0 = (4 * beat + i * ms) / 1000, m = i > 0 && x < 0, a = Math.abs(x); Z.number(T + s0, i, m);
      at(s0, () => view(frame(`<div class="aka-num ${m ? 'minus' : 'plus'} ${a > 9 ? 'dve' : ''}">${i ? `<span class="sg">${m ? '−' : '+'}</span>` : ''}${a}</div>`, i + 1), 1));
      at(s0 + (ms - gap) / 1000, () => view(frame('', i + 1), 1)); });
    const konec = (4 * beat + n * ms) / 1000; Z.end(T + konec); at(konec, ask);
  }
  function ask() {
    view(`<h1>Koliko je rezultat?</h1><div class="ura"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="90" fill="rgba(18,13,51,.45)" stroke="rgba(255,255,255,.14)" stroke-width="12"/><g transform="rotate(-90 100 100)"><circle id="casG" cx="100" cy="100" r="90" fill="none" stroke-width="22" pathLength="100" stroke-dasharray="100 100" stroke-linecap="round" opacity=".22"/><circle id="casC" cx="100" cy="100" r="90" fill="none" stroke-width="12" pathLength="100" stroke-dasharray="100 100" stroke-linecap="round"/></g></svg><div><div class="aka-ans" id="akaAns">&nbsp;</div><b id="casS" role="timer"></b></div></div><div class="aka-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button data-k="del" aria-label="Briši">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok" aria-label="Potrdi">✓</button></div>`, 1); Z.tick();
    const s = cur.odgovor, do_ = Date.now() + s * 1000;
    /* obroč se enakomerno prazni kot časovnik na telefonu, barva počasi preide iz zlate v oranžno; brez utripanja */
    const mir = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const id of ['casC', 'casG']) $(id).animate([{ strokeDashoffset: 0, stroke: '#ffd24a' }, { stroke: '#ffd24a', offset: .5 }, { strokeDashoffset: 100, stroke: '#ff8a4a' }], { duration: s * 1000, fill: 'forwards', easing: mir ? `steps(${Math.round(s)})` : 'linear' });
    const tik = () => { if (!cur || !$('casS')) return; const o = do_ - Date.now(); if (o <= 0) return send(true); $('casS').textContent = Math.ceil(o / 1000) + ' s'; later(tik, Math.min(200, o)); }; tik();
  }
  function key(k) {
    if (!cur || !$('akaAns')) return;
    if (k === 'del') ans = ans.slice(0, -1); else if (k === 'ok') { if (ans !== '') send(); return; } else if (ans.length < 4) ans = (ans + k).replace(/^0+(?=\d)/, '');
    Z.key(); $('akaAns').innerHTML = ans || '&nbsp;';
  }
  async function send(iztek) {
    if (busy || !cur) return; busy = true;
    const u = cur, moj = tek; cur = null; zadnji = u; clearTimers(); u.iztek = !!iztek && ans === ''; u.odg = ans; Z.tickStop(); Z.stop();
    // napetost: bobni, nato razkritje
    view(`<div class="aka-spell"><div><p class="sub">Tvoj odgovor</p><div class="aka-big" style="color:#fff">${ans || '…'}</div><div class="aka-wait">🥁</div></div></div>`, 1); Z.drum(1.1);
    const [r] = await Promise.all([rpc('akademija_oddaj', { p_student: me(), p_id: u.id, p_answer: ans === '' ? null : parseInt(ans, 10) }), new Promise(res => setTimeout(res, 1200))]);
    busy = false; if (r && r.state) { state = r.state; tile(); } if (moj !== tek) return;
    if (!r || typeof r.correct !== 'boolean') { view(`<p>${!r || !r.error ? 'Povezava ni uspela. Urok ne šteje.' : r.error === 'prepozno' ? 'Odgovor je prišel prepozno. Urok ne šteje.' : 'Ta urok ne velja več.'}</p><button class="aka-btn" data-a="start">✨ Nov urok</button><button class="aka-btn soft" data-a="home">Moje luči</button>`, 1); return; }
    u.vsota = r.sum; if (!u.ponovitev || !r.correct) niz = r.correct ? niz + 1 : 0;
    if (r.correct) { Z.win(r.coins); if (r.zvezda) Z.up(); sparks(); } else Z.lose();
    if (r.nova) novaLuc(u, r); else rezultat(u, r);
    if (r.correct) { const b = $('akaView').querySelector('.aka-big, .nova .luc'); if (b && window.albumPuh) { const k = b.getBoundingClientRect(); later(() => albumPuh(k.left + k.width / 2, k.top + k.height / 2, 34), 250); } }   // urok palice
  }
  const racun = u => u.nums.map((x, i) => (i ? (x < 0 ? `<span class="m">− ${-x}</span>` : `+ ${x}`) : x)).join(' ') + ` = <b>${u.vsota}</b>`;
  const cekini = r => r.coins ? `<span class="aka-coins"><span class="aka-coin"></span>+${r.coins} ${cek(r.coins)}</span>` : r.capped ? '<p><small>Cekini za danes so zasluženi. Zvezdice še vedno štejejo!</small></p>' : '';
  const stanje = u => u.ponovitev ? '' : `<div class="aka-card"><small>${IME[u.level - 1]} · ${TEMPO[u.tempo - 1]}</small>${pike(u.level, u.tempo)}</div>`;
  function rezultat(u, r) {
    if (r.correct) return view(`<div class="aka-big ok">${u.vsota}</div><div class="aka-res">${u.ponovitev ? '✨ Zdaj pa je uspelo!' : '✨ Urok je uspel!'}</div><div class="aka-eq">${racun(u)}</div>${cekini(r)}${r.zvezda ? `<div class="aka-up">Nova zvezdica: ${TEMPO[u.tempo - 1].toLowerCase()}!</div>` : ''}${niz >= 2 ? `<div class="aka-up">🔥 Niz: ${niz} zapored!</div>` : ''}${stanje(u)}
      <div><button class="aka-btn" data-a="start">✨ Nov urok</button><button class="aka-btn soft" data-a="home">Moje luči</button></div>`, 1);
    if (u.ponovitev) return resitev(u);
    view(`<div class="aka-big no">${u.iztek ? '⏳' : u.odg}</div><div class="aka-res">${u.iztek ? 'Čas je potekel. Seštevaj sproti, že med urokom.' : 'Ta urok še ni pravi.'}</div><p>Poglej isti urok še enkrat, počasneje. Če ti uspe, dobiš 2 cekina.</p>${stanje(u)}<div><button class="aka-btn" data-a="pon">🐢 Še enkrat, počasneje</button><button class="aka-btn soft" data-a="res">Pokaži rešitev</button></div>`, 1);
  }
  function resitev(u) {
    let s = 0; const vm = u.nums.map((x, i) => { s += x; return i ? `<div class="aka-eq" style="margin:4px 0">${s - x} ${x < 0 ? `<span class="m">− ${-x}</span>` : `+ ${x}`} = <b>${s}</b></div>` : ''; }).join('');
    view(`<h1>Korak za korakom</h1>${vm}<div style="margin-top:14px"><button class="aka-btn" data-a="start">✨ Nov urok</button><button class="aka-btn soft" data-a="home">Moje luči</button></div>`, 1);
  }
  function novaLuc(u, r) {
    view(`<div class="nova"><h1>Nova luč: ${IME[u.level - 1]}!</h1><div class="lik">${lik([u.level, u.tempo])}</div><p class="sub">${u.level < 8 ? `Odprla se je tudi ${u.level + 1}. stopnja.` : 'To je najvišja luč akademije!'}</p>${cekini(r)}<button class="aka-btn" data-a="${u.level < 8 ? 'naprej' : 'home'}">${u.level < 8 ? 'Naprej' : 'Moje luči'}</button></div>`, 1);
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
    if (state && state.open && state.zv) home(); else view('<div class="aka-wait">🔮</div>');
    const moj = tek; await check(true); if (moj === tek || !state) home();
  }
  function close() {
    clearTimers(); cur = null; tek++; Z.stop();
    $('aka').classList.remove('on'); document.body.style.overflow = '';
    if (window.albumReload) window.albumReload();   // cekini na gumbu Moj svet
  }

  $('aka').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'akaX' || b.dataset.a === 'close') return close();
    if (b.id === 'akaSnd') { Z.toggle(); return sndBtn(); }
    const d = b.dataset;
    if (d.k) key(d.k);
    else if (d.l) { izbL = +d.l; izbT = Math.min(3, state.zv[izbL - 1] + 1); home(); }
    else if (d.t) { izbT = +d.t; home(); }
    else if (d.a === 'start') start();
    else if (d.a === 'pon') start(zadnji.id);
    else if (d.a === 'res') resitev(zadnji);
    else if (d.a === 'naprej') { izbL = zadnji.level + 1; izbT = Math.min(3, state.zv[izbL - 1] + 1); home(); }
    else if (d.a === 'home') home();
    else if (d.a === 'nosi') rpc('akademija_nosi', { p_student: me(), p_level: izbL === naj() ? null : izbL }).then(r => { if (r && r.zv) { state = r; tile(); home(); } });
  });
  document.addEventListener('keydown', e => {
    if (!$('aka').classList.contains('on')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') return $('aka').classList.contains('igra') ? home() : close();   // iz uroka nazaj na luči, z luči ven
    if (/^\d$/.test(e.key)) { if (!$('akaAns')) return; key(e.key); }
    else if (e.key === 'Backspace') key('del');
    else if (e.key === 'Enter') { if ($('akaAns')) key('ok'); else if (document.activeElement && document.activeElement.closest('#akaView button')) return; else { const b = document.querySelector('#akaView .aka-btn:not(.soft)'); if (b) b.click(); } }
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

  /* Luči drugih (dvorana slavnih, čakalnica bitke): baza vrne samo stopnjo in zvezdice po uporabniškem imenu. */
  const LUCI = {}; let cakajo = new Set(), cakT = 0;
  async function naloziLuci(imena) {
    const nova = [...new Set(imena.map(x => String(x).toLowerCase()))].filter(x => !(x in LUCI)).slice(0, 100);
    if (!nova.length) return;
    const r = await rpc('akademija_luci', { p_names: nova });
    if (r && typeof r === 'object' && !Array.isArray(r)) nova.forEach(x => { LUCI[x] = r[x] || null; });
  }
  const lucOd = ime => LUCI[String(ime).toLowerCase()] || null;
  const znak = l => (l ? Svetloba.znacka(l[0], l[1], 34) : '');
  /* Značka ob imenu: vrne prazen okvir in ga napolni, ko pride odgovor. */
  function znacka(ime) {
    const k = String(ime).toLowerCase();
    if (!(k in LUCI)) { cakajo.add(k); clearTimeout(cakT); cakT = setTimeout(async () => { const x = [...cakajo]; cakajo = new Set(); await naloziLuci(x);
      document.querySelectorAll('[data-luc]').forEach(e => { if (!e.innerHTML) e.innerHTML = znak(lucOd(e.dataset.luc)); }); }, 60); }
    const varno = k.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
    return `<span class="aka-znak" data-luc="${varno}">${znak(lucOd(k))}</span>`;
  }
  window.Akademija = { open, state: () => (state && state.open && state.zv ? state : null), luc, rank, IME, naloziLuci, lucOd, znacka, refresh: () => check(true) };
})();
