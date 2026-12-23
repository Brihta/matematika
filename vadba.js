/* Arena: nov videz vadbe poštevanke (Nino, 22. 12. 2026: »this type of play is outdated … more modern and slicker«; izbral je smer Arena).
   ZA VSE OD 4. 1. 2027 (OD_ZA_VSE, skupaj s sezono čarovnikov; Nino, 23. 12. 2026: »Yes, same day«). Prej jo samodejno vidi samo
   Ninov preizkusni račun pik5. ?vadba=1 na koncu naslova jo vklopi (do zaprtja zavihka), ?vadba=0 izklopi.
   Ta datoteka je samo preobleka. Računi, časi, beleženje odgovorov, seja in cekini ostanejo v script.js: tu ovijemo
   njegove funkcije (kot album.js), obstoječe elemente #quizArea in #keypadArea le premaknemo in preoblečemo.
   Velja samo za kviz in tipkovnico pri poštevanki (body.arena); Do 20, Tekmovanje in Bitka ostanejo, kot so.
   Barve: zmagovalna hiša (html.hz-…, bitka-his.js), sicer vijolična; zima po html.zima. Nove medalje: medalje.js.
   Brez utripanja in bliska; pri prefers-reduced-motion ni gibanja. */
(function () {
  const VIDI = ['pik5'], OD_ZA_VSE = Date.parse('2027-01-04T00:00:00+01:00');
  const naj = () => Date.now() >= OD_ZA_VSE || (!!profile && !teacherSession && VIDI.includes(String(profile.username).toLowerCase()));
  let izbira = null;    // '1' = vklopljeno, '0' = izklopljeno, null = odloča račun
  try {
    const q = new URLSearchParams(location.search).get('vadba');
    if (q === '1' || q === '0') sessionStorage.setItem('brihta_vadba', q);
    izbira = sessionStorage.getItem('brihta_vadba');
  } catch (e) { const m = /[?&]vadba=([01])\b/.exec(location.search); izbira = m && m[1]; }
  const vklop = izbira ? izbira === '1' : naj();
  /* Pred 4. 1. ob prijavi ali odjavi pik5: stran se enkrat naloži znova (sekundo pozneje, da se statistika prej shrani). */
  if (!izbira) {
    const origSave = window.saveProfile; let caka = 0;
    window.saveProfile = function () { const r = origSave.apply(this, arguments);
      clearTimeout(caka); if (naj() !== vklop) caka = setTimeout(() => { if (naj() !== vklop) location.reload(); }, 1000); return r; };
  }
  if (!vklop || !window.Medalje) return;

  const $ = id => document.getElementById(id), MIR = matchMedia('(prefers-reduced-motion: reduce)');
  const HISE = ['medvedi', 'volkovi', 'gamsi', 'orli'];
  const arena = () => subject === 'post' && screen === 'play' && (mode === 'quiz' || mode === 'keypad');
  const root = document.documentElement;

  /* ── nove medalje (za vse zaslone, dokler je vklopljeno) ── */
  RANKS.forEach((r, i) => { r.color = Medalje.BARVE[i]; r.glow = Medalje.SIJ[i]; });
  window.getMedalSVG = (name, size) => Medalje.draw(Math.max(0, RANKS.findIndex(r => r.name === name)), size || 60);

  /* ── pokrajina ── */
  const NEBO = { _: ['#141a4a', '#4a4aa0', '#b9b2ea'], medvedi: ['#0d2b26', '#2f7466', '#cfe8c4'], volkovi: ['#0e1a44', '#2d569c', '#b4d2f5'], gamsi: ['#3a1034', '#a8405c', '#ffc79c'], orli: ['#17306e', '#4b87d6', '#ffe9ae'] };
  const smreka = (x, y, h, c, sneg) => { const w = h * .3, t = (a, b, k) => `M${x} ${y - h * a} L${x - w * k} ${y - h * b} L${x + w * k} ${y - h * b} Z`; return `<g stroke="#211620" stroke-width="4" stroke-linejoin="round"><rect x="${x - h * .04}" y="${y - h * .12}" width="${h * .08}" height="${h * .12}" fill="#5a3a24"/><path d="${t(.62, .08, 1)}" fill="${c}"/><path d="${t(.8, .32, .8)}" fill="${c}"/><path d="${t(1, .58, .58)}" fill="${c}"/></g>` + (sneg ? `<path d="M${x} ${y - h * .98} L${x - w * .3} ${y - h * .76} Q${x - w * .1} ${y - h * .7} ${x} ${y - h * .76} Q${x + w * .1} ${y - h * .7} ${x + w * .3} ${y - h * .76} Z M${x - w * .8} ${y - h * .33} L${x - w * .5} ${y - h * .48} L${x + w * .1} ${y - h * .42} Q${x - w * .3} ${y - h * .3} ${x - w * .8} ${y - h * .33} Z M${x - w} ${y - h * .09} L${x - w * .65} ${y - h * .25} L${x} ${y - h * .2} Q${x - w * .4} ${y - h * .06} ${x - w} ${y - h * .09} Z" fill="#f6faff"/>` : ''); };
  function prizor(z, hisa) { const n = z ? NEBO[hisa] : hisa === '_' ? ['#4a3a9a', '#d06a8a', '#ffd9a0'] : NEBO[hisa], tla = z ? ['#eef5ff', '#c4d8f0', '#a9c2e2'] : ['#7fb457', '#4f8a45', '#3b6d43'], g1 = z ? '#8fa8d6' : '#7a86b8', g2 = z ? '#5e79b4' : '#4f6f7a';
    const stolp = (x, y, w, h, k = 1) => `<path d="M${x} ${y} V${y - h} H${x + w} V${y} Z" fill="#4a4670"/><path d="M${x + w * .62} ${y} V${y - h} H${x + w} V${y} Z" fill="#363259"/><path d="M${x - 7} ${y - h} L${x + w / 2} ${y - h - w * 1.5 * k} L${x + w + 7} ${y - h} Z" fill="var(--va-c)"/>${z ? `<path d="M${x + w / 2 - w * .3} ${y - h - w * .72 * k} L${x + w / 2} ${y - h - w * 1.5 * k} L${x + w / 2 + w * .3} ${y - h - w * .72 * k} Q${x + w / 2} ${y - h - w * .55 * k} ${x + w / 2 - w * .3} ${y - h - w * .72 * k} Z" fill="#f6faff"/>` : ''}<path d="M${x + w * .3} ${y - h * .55} v-16 a7 7 0 0 1 14 0 v16 Z" fill="#ffd977"/>`;
    return `<svg class="va-svet" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="vaNebo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n[0]}"/><stop offset=".5" stop-color="${n[1]}"/><stop offset=".8" stop-color="${n[2]}"/></linearGradient><linearGradient id="vaSij" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dffd0" stop-opacity="0"/><stop offset=".7" stop-color="#7dffd0" stop-opacity=".34"/><stop offset="1" stop-color="#7dffd0" stop-opacity="0"/></linearGradient></defs><rect width="1600" height="900" fill="url(#vaNebo)"/>
    ${Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 397) % 1600}" cy="${(i * 211) % 420}" r="${1.4 + i % 3}" fill="#fff" opacity="${.35 + i % 4 * .15}"/>`).join('')}
    <circle cx="1340" cy="170" r="118" fill="#fff8dc" opacity=".14"/><circle cx="1340" cy="170" r="70" fill="#fff8dc"/><circle cx="1318" cy="152" r="13" fill="#e8dcb8"/><circle cx="1362" cy="192" r="18" fill="#e8dcb8"/><circle cx="1366" cy="146" r="8" fill="#e8dcb8"/>
    ${z ? '<path d="M-20 90 C260 10 420 210 760 120 S1240 40 1640 130 L1640 330 C1240 210 1080 330 740 310 S240 210 -20 330 Z" fill="url(#vaSij)"/>' : ''}
    <path d="M0 620 L150 430 L250 520 L420 330 L560 500 L680 410 L840 560 L1010 370 L1170 520 L1300 420 L1460 540 L1600 440 V900 H0 Z" fill="${g1}"/>${z ? '<path d="M420 330 L346 413 L388 402 L412 430 L440 396 L478 401 Z M1010 370 L940 440 L984 428 L1012 452 L1040 424 L1066 422 Z M150 430 L98 496 L138 480 L166 496 L190 466 Z M1300 420 L1240 465 L1290 458 L1316 474 L1340 450 Z" fill="#f2f7ff"/>' : ''}
    <path d="M0 690 C200 590 380 600 560 660 S960 570 1180 620 S1460 640 1600 590 V900 H0 Z" fill="${g2}"/>
    <g stroke="#211620" stroke-width="4" stroke-linejoin="round"><g transform="translate(-1086 30)">${stolp(1120, 640, 46, 130)}${stolp(1240, 640, 46, 118)}${stolp(1172, 640, 62, 190, .9)}${stolp(1290, 640, 34, 78)}<path d="M1190 640 v-34 a13 13 0 0 1 26 0 v34 Z" fill="#241d3f"/></g></g>
    <path d="M0 730 C260 650 520 690 800 720 S1340 640 1600 690 V900 H0 Z" fill="${tla[2]}"/>${smreka(60, 770, 250, z ? '#2a5a5a' : '#3f7a44', z)}${smreka(1540, 770, 280, z ? '#2a5a5a' : '#3f7a44', z)}${smreka(1455, 760, 180, z ? '#35706a' : '#5a9450', z)}
    <path d="M0 790 C300 730 640 770 900 780 S1400 730 1600 770 V900 H0 Z" fill="${tla[1]}"/><path d="M0 840 C360 790 700 830 960 830 S1400 800 1600 820 V900 H0 Z" fill="${tla[0]}"/></svg>`; }
  
  const zvezda = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.7 7.2.7-5.4 4.8 1.600 7.1L12 17.6l-6.400 3.700 1.600-7.100L1.800 9.400 9 8.700z" fill="${on ? '#ffd35c' : 'rgba(33,22,32,.16)'}" stroke="#211620" stroke-width="2" stroke-linejoin="round"/></svg>`;

  document.head.insertAdjacentHTML('beforeend', `<style>
  #vaOzadje, #vaJunak, #vaCilj, #vaNiz, #vaNizT { display: none; } #vaTabla { display: contents; }
  body.arena { --ol: #211620; --va-c: #5b46b8; --va-on: #fff; background: #2a2a60 !important; }
  body.arena.va-medvedi { --va-c: #2f7d4a; } body.arena.va-volkovi { --va-c: #2c5aa8; } body.arena.va-gamsi { --va-c: #b8323a; } body.arena.va-orli { --va-c: #e0aa24; --va-on: #2a1a08; }
  .arena #vaOzadje { display: block; position: fixed; inset: 0; z-index: 0; } .va-svet { width: 100%; height: 100%; display: block; }
  .arena .al-buddy.on { display: none; } .arena #scoreHUD { display: none !important; }
  .arena .container { position: relative; z-index: 1; max-width: 1560px; min-height: 100vh; min-height: 100dvh; padding: 10px 24px 18px; display: flex; flex-direction: column; }
  .arena .toolbar { background: none; box-shadow: none; padding: 0; position: relative; top: 0; } html .arena .topbar { background: none; box-shadow: none; padding: 0; }
  .arena .brand { color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,.5); }
  .arena .back-btn, .arena #topbar > .summary-chip, .arena .profile-btn, .arena .sv-chip { background: #fff4dc; border: 3px solid var(--ol); color: var(--ol); min-height: 40px; }
  .arena .back-btn:hover, .arena #topbar > .summary-chip:hover, .arena .profile-btn:hover, .arena .sv-chip:hover { background: #fff; }
  .arena .topbar .profile-name, .arena .sv-chip * { color: var(--ol); } .arena .summary-arrow { color: var(--ol); }
  .arena .stage { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(420px, 500px) minmax(0, 1fr); gap: 24px; align-items: center; padding: 0; }
  .arena #vaTabla { display: flex; flex-direction: column; align-items: center; gap: 8px; background: #fff4dc; color: #2a1a2e; border: 5px solid var(--ol); border-radius: 28px; padding: 26px 26px 20px; box-shadow: inset 0 0 0 7px var(--va-c), inset 0 0 0 10px var(--ol), 0 14px 0 rgba(20,10,30,.28); }
  .arena #vaTabla > div { width: 100%; margin: 0; }
  .arena #vaNiz { display: flex; justify-content: center; gap: 7px; } #vaNiz b { width: 22px; height: 22px; } #vaNiz svg, .zv svg, .va-delec svg { width: 100%; height: 100%; display: block; }
  .arena #vaNizT { display: block; text-align: center; font-weight: 800; font-size: 15px; min-height: 20px; }
  .arena .quiz-area, .arena .keypad-area { gap: 10px; padding: 0; } .arena .streak-badge, .arena .quiz-advance-bar-wrap { display: none !important; }
  .arena .va-racun { display: flex; align-items: center; justify-content: center; gap: .2em; font-size: 72px; line-height: 1; font-variant-numeric: tabular-nums; }
  .arena .quiz-question { all: unset; font-weight: 800; white-space: nowrap; color: #2a1a2e; }
  .arena .keypad-display { position: relative; min-width: 1.72em; min-height: 0; height: 1.22em; padding: 0 .1em; border: 4px solid var(--ol); border-radius: .2em; background: #fff; font-size: 1em; letter-spacing: 0; gap: 0; color: #2a1a2e; }
  .arena .keypad-display-text, .arena .keypad-display-correct { font-size: 1em; font-weight: 800; color: #2a1a2e; min-width: 0; }
  .arena .keypad-display.prazno .keypad-display-text { color: transparent; width: .07em; height: .7em; border-radius: 9px; background: rgba(33,22,32,.35); overflow: hidden; }
  .arena .keypad-display.correct { background: #bfe8b0; } .arena .keypad-display.wrong { background: #ffe3b0; } .arena .keypad-display-arrow { display: none; }
  .arena .keypad-strike { position: absolute; left: 50%; top: -1.22em; transform: translateX(-50%); font-size: .33em; padding: .18em .5em; border-radius: 1em; background: #fff; color: #b23b2e; opacity: 1; box-shadow: 0 0 0 2px #b23b2e; line-height: 1.2; }
  .arena .va-racun.va-l > * { font-size: .82em; } .arena .va-racun.va-xl > * { font-size: .72em; }
  .arena .va-prej { min-height: 24px; font-weight: 700; font-size: 17px; color: #6b4a2c; font-variant-numeric: tabular-nums; text-align: center; }
  .arena .quiz-options { grid-template-columns: 1fr 1fr; }
  .arena .keypad-grid, .arena .quiz-options { max-width: none; width: 100%; gap: 10px; }
  .arena .keypad-btn, .arena .quiz-opt-btn { background: #fffdf6 !important; color: #2a1a2e !important; border: 3.5px solid var(--ol) !important; border-radius: 16px; box-shadow: 0 5px 0 #cdb48a, 0 5px 0 3.5px var(--ol); margin-bottom: 5px; padding: 0; height: 62px; font-size: 28px !important; font-weight: 800; opacity: 1 !important; transition: transform .06s; transform: none; font-variant-numeric: tabular-nums; }
  .arena .quiz-opt-btn { height: 92px; font-size: 36px !important; }
  .arena .keypad-btn:active, .arena .keypad-btn.va-p, .arena .quiz-opt-btn:active { transform: translateY(4px); box-shadow: 0 1px 0 #cdb48a, 0 1px 0 3.5px var(--ol); }
  .arena .keypad-ok { background: var(--va-c) !important; color: var(--va-on) !important; } .arena .keypad-back { background: #ecdcbc !important; }
  .arena .quiz-opt-btn.correct { background: #bfe8b0 !important; } .arena .quiz-opt-btn.wrong { background: #ffd9a0 !important; text-decoration: line-through; }
  .arena .quiz-empty { color: #6b4a2c; font-weight: 700; padding: 60px 10px; }
  .arena .mode-switch button { background: #fff4dc; border: 3px solid var(--ol); color: var(--ol); font-size: .9rem; }
  .arena #vaJunak { display: block; align-self: end; justify-self: center; height: min(66vh, 620px); max-width: 100%; aspect-ratio: 440/540; margin-bottom: 1vh; } #vaJunak svg { width: 100%; height: 100%; display: block; overflow: visible; }
  .arena #vaJunak.sova { align-self: center; height: min(34vh, 300px); aspect-ratio: 1; } #vaJunak img { width: 100%; height: 100%; object-fit: contain; }
  #vaJunak.hop { animation: vaHop .38s ease-out; } @keyframes vaHop { 40% { transform: translateY(-14px); } }
  .arena #vaCilj { display: flex; flex-direction: column; align-items: center; gap: 10px; background: none; border: 0; font: inherit; cursor: pointer; justify-self: center; }
  #vaCilj .ob { position: relative; display: block; width: min(20vw, 260px); aspect-ratio: 1; } #vaCilj .ob > svg { width: 100%; height: 100%; display: block; overflow: visible; } #vaKrog { transition: stroke-dasharray .45s ease-out; }
  #vaMed { position: absolute; inset: 14%; } #vaMed svg { width: 100%; height: 100%; display: block; }
  #vaCilj .t { background: #fff4dc; color: var(--ol); border: 4px solid var(--ol); border-radius: 18px; padding: 9px 20px; text-align: center; } #vaCilj b { font-size: 21px; font-weight: 800; } #vaCilj small { display: block; font-size: 15px; font-weight: 700; color: #6b4a2c; } #vaStej i { font-style: normal; margin: 0 3px; } #vaStej .da { color: #1f7a3a; } #vaStej .ne { color: #b0402f; }
  .va-delec { position: fixed; z-index: 60; pointer-events: none; }
  .va-slavje { background: rgba(24,15,42,.93) !important; cursor: pointer; } .va-slavje .k { text-align: center; color: #fff; display: flex; flex-direction: column; align-items: center; gap: 10px; } .va-slavje .m { animation: vaPridi .5s cubic-bezier(.2,.9,.3,1); } .va-slavje .m svg { width: min(260px, 56vw); height: auto; display: block; } .va-slavje h2 { font-size: clamp(30px, 5vw, 42px); } .va-slavje p { font-size: 18px; font-weight: 600; } .va-slavje button { margin-top: 10px; background: #fff4dc; color: #211620; border: 4px solid #211620; border-radius: 18px; padding: 13px 34px; font: 800 20px system-ui, sans-serif; cursor: pointer; } .va-slavje small { font-size: 15px; font-weight: 600; opacity: .85; }
  @keyframes vaPridi { from { transform: translateY(46px) scale(.8); opacity: 0; } }
  /* izbira: samo poštevanka (pri Do 20 okno ostane, kot je) */
  .table-btn .zv, .table-btn small { display: none; } .va-pod { display: none; } .table-btn b { font: inherit; }
  .arena .pick-sheet { background: rgba(20,12,36,.35); padding: 0 10px 10px; } .arena .pick-sheet.on ~ .stage #vaTabla, .arena .pick-sheet.on ~ .stage #vaCilj { visibility: hidden; }
  .arena .pick-box { background: #fff4dc; color: #2a1a2e; border: 5px solid var(--ol); border-radius: 28px; padding: 30px 32px 28px; box-shadow: inset 0 0 0 7px var(--va-c), inset 0 0 0 10px var(--ol); gap: 14px; }
  .arena .pick-head h3 { font-size: 26px; } .arena .pick-x { background: #ecdcbc; border: 3px solid var(--ol); } .arena .va-pod { display: block; font-weight: 600; margin-top: -10px; }
  .arena .pick-box .ctrl-label { color: #6b4a2c; } .arena .quick-btn { color: #2a1a2e; background: #fffdf6; border: 3px solid var(--ol); border-radius: 13px; padding: 8px 14px; font-size: 15px; font-weight: 800; }
  .arena .pick-box .filter-row { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; padding-top: 10px; }
  .arena .pick-box .table-btn { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; height: 112px; padding: 6px 4px 6px 16px; border: 4px solid var(--ol); border-radius: 8px 12px 12px 8px; color: #fff; box-shadow: none; background: linear-gradient(90deg, rgba(0,0,0,.28) 0 12px, transparent 12px), var(--bk); filter: saturate(.55) brightness(.92); transition: transform .15s; }
  .arena .table-btn b { font-size: 36px; font-weight: 800; line-height: 1; } .arena .table-btn .zv { display: flex; gap: 2px; } .arena .table-btn .zv:empty { display: none; } .zv svg { width: 17px; height: 17px; } .arena .table-btn small { display: block; font-size: 13px; font-weight: 700; } .arena .table-btn small:empty { display: none; }
  .arena .pick-box .table-btn.active { filter: none; transform: translateY(-7px); box-shadow: 0 7px 0 rgba(33,22,32,.3); }
  .arena .table-btn.active::after { content: '✓'; position: absolute; left: -10px; top: -11px; width: 28px; height: 28px; border-radius: 50%; background: #fff; border: 3.5px solid var(--ol); color: var(--ol); font: 900 15px/21px system-ui; text-align: center; }
  .table-btn[data-n="1"] { --bk: #c2504a; } .table-btn[data-n="2"] { --bk: #d07c2e; } .table-btn[data-n="3"] { --bk: #3f8f6a; } .table-btn[data-n="4"] { --bk: #3a78b8; } .table-btn[data-n="5"] { --bk: #8a55b8; } .table-btn[data-n="6"] { --bk: #b8426e; } .table-btn[data-n="7"] { --bk: #4a62c0; } .table-btn[data-n="8"] { --bk: #2f8a92; } .table-btn[data-n="9"] { --bk: #a8662e; } .table-btn[data-n="10"] { --bk: #5a7a34; }
  .arena .pick-box .btn-group { background: none; padding: 0; gap: 8px; } .arena .pick-box #opBtnGroup .seg-btn { background: #fffdf6; border: 3px solid var(--ol); color: #2a1a2e; border-radius: 14px; font-weight: 800; box-shadow: none; } .arena .pick-box #opBtnGroup .seg-btn.active { background: var(--va-c); color: var(--va-on); }
  .arena .pick-start { background: var(--va-c); color: var(--va-on); border: 4px solid var(--ol); border-radius: 18px; font-size: 22px; }
  .arena :focus-visible { outline: 3px solid #1e88ff; outline-offset: 2px; }
  @media (min-width: 900px) { .arena .pick-sheet { justify-content: flex-end; padding: 70px max(24px, calc(50vw - 640px)) 20px 24px; } }
  @media (min-width: 900px) and (max-height: 800px) { .arena .keypad-btn { height: 50px; } .arena .va-racun { font-size: 60px; } .arena #vaTabla { padding: 22px 24px 16px; gap: 5px; } .arena .quiz-area, .arena .keypad-area { gap: 6px; } .arena .pick-box { padding: 24px 28px 22px; gap: 9px; } .arena .pick-box .table-btn { height: 88px; } }
  @media (min-width: 900px) and (max-width: 1150px) { .arena .va-racun { font-size: 54px; } .arena .stage { grid-template-columns: minmax(0, 1fr) 400px minmax(0, .8fr); gap: 12px; } .arena .container { padding: 10px 16px 14px; } }
  @media (max-width: 899px) {
    .arena .container { max-width: 640px; padding: 8px 10px 10px; } .arena .stage { grid-template-columns: 1fr 1fr; grid-template-rows: minmax(130px, 1fr) auto; gap: 6px 0; }
    .arena #vaJunak { grid-row: 1; grid-column: 1; height: 100%; max-height: 380px; width: 100%; aspect-ratio: auto; min-height: 0; margin: 0; } .arena #vaJunak.sova { height: 70%; }
    .arena #vaCilj { grid-row: 1; grid-column: 2; gap: 4px; } #vaCilj .ob { width: min(27vw, 17vh, 210px); } #vaCilj .t { padding: 3px 11px; border-width: 3px; } #vaCilj b { font-size: 16px; } #vaCilj small { font-size: 13px; } #vaIma { display: none !important; }
    .arena #vaTabla { grid-column: 1 / 3; grid-row: 2; padding: 18px 16px 12px; border-width: 4px; border-radius: 24px; gap: 4px; } .arena .quiz-area, .arena .keypad-area { gap: 6px; } .arena .va-racun { font-size: 58px; } .arena .va-prej { font-size: 15px; min-height: 20px; }
    .arena .keypad-btn { height: 54px; font-size: 25px !important; } .arena .quiz-opt-btn { height: 80px; }
    .arena .pick-sheet { align-items: flex-end; } .arena .pick-box { padding: 20px 20px 18px; gap: 9px; border-radius: 24px; border-width: 4px; } .arena .pick-head h3 { font-size: 22px; } .arena .va-pod { font-size: 14px; margin-top: -6px; } .arena .pick-box .filter-row { gap: 9px; } .arena .pick-box .table-btn { height: 80px; } .arena .table-btn b { font-size: 28px; } .arena .quick-btn { padding: 7px 10px; font-size: 14px; }
  }
  @media (max-width: 599px) and (min-height: 721px) { .arena .va-racun { font-size: 49px; } }
  @media (max-width: 599px) { .arena #topbar > .brand { display: none; } .arena .pick-box .table-btn { padding: 5px 2px 5px 9px; background: linear-gradient(90deg, rgba(0,0,0,.28) 0 7px, transparent 7px), var(--bk); } .zv svg { width: 13px; height: 13px; } .arena .pick-box #pickLabel { display: none; } }
  @media (min-width: 700px) and (max-width: 899px) and (min-height: 1000px) { .arena .keypad-btn { height: 72px; } .arena .va-racun { font-size: 84px; } }
  @media (max-width: 899px) and (max-height: 720px) { .arena .keypad-btn { height: 44px; } .arena .va-racun { font-size: 46px; } .arena #vaNizT { display: none; } .arena .pick-box .table-btn { height: 66px; } .arena .stage { grid-template-rows: minmax(100px, 1fr) auto; } .arena #vaTabla { padding-bottom: 10px; } }
  @media (max-width: 899px) and (max-height: 600px) { .arena .keypad-btn { height: 38px; } .arena .quiz-opt-btn { height: 40px; font-size: 26px !important; } .arena .stage { grid-template-rows: 82px auto; } .arena .va-racun { font-size: 40px; } .arena .va-prej { min-height: 18px; font-size: 13px; } #vaStej { display: none !important; } .arena #vaTabla { padding: 16px 14px 10px; } .arena #vaNiz b { width: 17px; } #vaCilj .ob { width: 46px; } #vaCilj b { font-size: 14px; } .arena .pick-box .table-btn { height: 56px; } .arena .va-pod { display: none; } .arena .mode-switch button { padding: 4px 12px; } }
  @media (prefers-reduced-motion: reduce) { #vaJunak.hop, .va-slavje .m, .arena .pick-box { animation: none; } #vaKrog, .arena .keypad-btn, .arena .table-btn { transition: none !important; } }
  </style>`);

  /* ── ogrodje: tabla (kviz, tipkovnica, preklop), lik in cilj ── */
  const stage = document.querySelector('.stage'), tabla = document.createElement('section');
  tabla.id = 'vaTabla';
  tabla.innerHTML = '<div id="vaNiz" aria-hidden="true"></div><div id="vaNizT"></div>';
  stage.insertBefore(tabla, $('quizPanel'));
  tabla.append($('quizPanel'), $('keypadPanel'), $('modeSwitch'));
  tabla.insertAdjacentHTML('beforebegin', '<div id="vaJunak" aria-hidden="true"></div>');
  tabla.insertAdjacentHTML('afterend', `<button id="vaCilj" type="button" title="Klikni za seznam medalj"><span class="ob"><svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="98" fill="rgba(33,22,32,.45)" stroke="#211620" stroke-width="24"/><circle cx="110" cy="110" r="98" fill="none" stroke="#574a72" stroke-width="15"/><circle id="vaKrog" cx="110" cy="110" r="98" fill="none" stroke="#ffc93c" stroke-width="15" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 110 110)"/></svg><span id="vaMed"></span></span><span class="t"><b id="vaDo"></b><small id="vaIma"></small><small id="vaStej"></small></span></button>`);
  document.body.insertAdjacentHTML('afterbegin', '<div id="vaOzadje" aria-hidden="true"></div>');
  $('vaCilj').addEventListener('click', () => { $('vaCilj').blur(); openMedalModal(); });

  let podpis = '';
  function ozadje() {
    const h = HISE.find(k => root.classList.contains('hz-' + k)) || '_', z = root.classList.contains('zima'), p = h + z;
    if (p === podpis) return; podpis = p;
    HISE.forEach(k => document.body.classList.toggle('va-' + k, k === h));
    $('vaOzadje').innerHTML = prizor(z, h);
  }
  new MutationObserver(() => { if (arena()) ozadje(); }).observe(root, { attributes: true, attributeFilter: ['class'] });

  /* Lik prijavljenega učenca z njegovo opremo (album.js); gost, učitelj in čas med sezonama: sova Brihta. */
  function lik() {
    let s = ''; try { s = window.albumHero ? albumHero() : ''; } catch (e) { /* lik se še nalaga */ }
    const j = $('vaJunak'); j.classList.toggle('sova', !s);
    j.innerHTML = s || '<img src="Brihta.png" alt="">';
  }
  window.vadbaLik = () => { if (arena()) lik(); };

  function sync() {
    const on = arena(), prej = document.body.classList.contains('arena');
    document.body.classList.toggle('arena', on);
    if (on) { ozadje(); if (!prej) lik(); }
  }
  const origPanel = window.showPanel;
  window.showPanel = function () { const r = origPanel.apply(this, arguments); sync(); return r; };

  /* ── račun: polje za odgovor stoji v isti vrsti kot račun ── */
  let zapis = '', zadnji = null;    // »Zapomni si: 6 × 8 = 48« ostane do naslednjega odgovora
  const trenutni = () => mode === 'quiz' ? qQueue[qIdx] : kQueue[kIdx];
  function sestavi(area) {
    const q = area.querySelector('.quiz-question'); if (!q) return;
    const r = document.createElement('div'); const n = q.textContent.trim().length; r.className = 'va-racun' + (n > 9 ? ' va-xl' : n > 8 ? ' va-l' : ''); area.prepend(r); r.append(q);
    let d = area.querySelector('.keypad-display');
    if (!d) { d = document.createElement('div'); d.className = 'keypad-display'; d.innerHTML = '<span class="keypad-display-text">?</span>'; }
    r.append(d); d.classList.toggle('prazno', mode === 'keypad');
    r.insertAdjacentHTML('afterend', `<div class="va-prej" aria-live="polite">${zapis}</div>`);
  }
  for (const [fn, id] of [['renderKeypadQ', 'keypadArea'], ['renderQuizQ', 'quizArea']]) {
    const orig = window[fn];
    window[fn] = function () { const r = orig.apply(this, arguments); if (arena()) sestavi($(id)); return r; };
  }
  const origInput = window.handleKeypadInput;
  window.handleKeypadInput = function (d) {
    const r = origInput.apply(this, arguments);
    if (arena()) {
      const p = $('keypadDisplay'); if (p) p.classList.toggle('prazno', !kInput);
      const b = document.querySelector(`#keypadGrid [data-d="${d}"]`);
      if (b) { b.classList.add('va-p'); setTimeout(() => b.classList.remove('va-p'), 90); }
    }
    return r;
  };

  /* ── napredek: niz, obroč do naslednje medalje, števci ── */
  const origHud = window.updateScoreHUD;
  window.updateScoreHUD = function (ok, no, streak) {
    const r = origHud.apply(this, arguments);
    const i = RANKS.indexOf(getRank(ok)), n = i + 1 < RANKS.length ? i + 1 : null, next = n && RANKS[n];
    if (next) $('hudMedalNext').textContent = `še ${next.minScore - ok} do ${Medalje.ROD[n]}`;
    $('vaNiz').innerHTML = Array.from({ length: 10 }, (_, k) => `<b>${zvezda(k < (streak || 0))}</b>`).join('');
    const m = getMultiplier(streak || 0);
    $('vaNizT').textContent = streak >= 2 ? `Niz ${streak}${m > 1 ? ` · množilnik ×${m}` : ''}` : '';
    $('vaKrog').setAttribute('stroke-dasharray', `${next ? (ok - RANKS[i].minScore) / (next.minScore - RANKS[i].minScore) * 100 : 100} 100`);
    const med = $('vaMed'), k = n == null ? 4 : n;
    if (med.dataset.k !== String(k)) { med.dataset.k = k; med.innerHTML = Medalje.draw(k, 200); }
    $('vaDo').textContent = next ? `Še ${next.minScore - ok} do ${Medalje.ROD[n]}` : 'Najvišja medalja!';
    $('vaIma').textContent = `Imaš: ${Medalje.IME[i]}`;
    $('vaStej').innerHTML = `<i class="da">✔ ${ok}</i> <i class="ne">✘ ${no}</i>${ok + no ? ` <i>${Math.round(ok / (ok + no) * 100)} %</i>` : ''}`;
    return r;
  };

  /* ── odziv na odgovor (recordTableStat se kliče natanko enkrat na odgovor) ── */
  const origRecord = window.recordTableStat;
  window.recordTableStat = function (question, prav) {
    if (arena()) try { odziv(prav); } catch (e) { /* videz ne sme ustaviti beleženja */ }
    return origRecord.apply(this, arguments);
  };
  function odziv(prav) {
    const c = trenutni(); if (!c) return;
    zapis = prav ? '' : `Zapomni si: ${c.question} ${c.answer}`;
    const area = $(mode === 'quiz' ? 'quizArea' : 'keypadArea'), p = area.querySelector('.va-prej'); if (p) p.textContent = zapis;
    if (mode === 'quiz') { const d = area.querySelector('.keypad-display'); d.classList.add(prav ? 'correct' : 'wrong'); d.innerHTML = `<span class="keypad-display-text">${c.answer}</span>`; }
    if (!prav) return;
    const j = $('vaJunak'); j.classList.remove('hop'); void j.offsetWidth; j.classList.add('hop');
    const a = j.getBoundingClientRect(), b = $('vaMed').getBoundingClientRect(); if (!a.width) return;
    const x = a.left + a.width * .673, y = a.top + a.height * .244;    // vrh palice (332, 118) v risbi lika
    if (window.albumPuh) albumPuh(x, y, 24);
    zvezdice(x, y, b.left + b.width / 2, b.top + b.height / 2);
  }
  function zvezdice(x1, y1, x2, y2) {
    if (MIR.matches || !Element.prototype.animate) return;
    for (let i = 0; i < 7; i++) {
      const d = document.createElement('div'), s = 14 + i % 3 * 6, dx = x2 - x1, dy = y2 - y1, u = (i - 3) * 16;
      d.className = 'va-delec'; d.innerHTML = zvezda(true); d.style.cssText = `width:${s}px;left:${x1 - s / 2}px;top:${y1 - s / 2}px`;
      document.body.appendChild(d);
      d.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: `translate(${dx * .4}px, ${dy * .4 - 80 + u}px)`, opacity: 1, offset: .45 }, { transform: `translate(${dx}px, ${dy + u * .3}px) scale(.5)`, opacity: 0 }],
        { duration: 850 + i * 40, easing: 'ease-in-out' }).onfinish = () => d.remove();
    }
  }

  /* ── osvojena medalja: zapre jo gumb, dotik ali katera koli tipka ── */
  const origMedal = window.showMedalEarnedOverlay;
  window.showMedalEarnedOverlay = function (rank, score, naprej) {
    if (!arena()) return origMedal.apply(this, arguments);
    removeOverlay();
    const i = RANKS.indexOf(rank), div = document.createElement('div'), od = Date.now();
    div.className = 'timed-overlay va-slavje';       // .timed-overlay: album.js ve, da mora počakati z ovojnico
    div.setAttribute('role', 'dialog'); div.setAttribute('aria-label', rank.name);
    div.innerHTML = `<div class="k"><div class="m">${Medalje.draw(i, 260)}</div><h2 style="color:${Medalje.SIJ[i]}">${rank.name}!</h2><p>${score} pravilnih odgovorov. Bravo!</p><button type="button">Naprej</button><small>ali pritisni katero koli tipko</small></div>`;
    const zapri = () => { document.removeEventListener('keydown', tipka, true); if (activeOverlay !== div) return; removeOverlay(); if (naprej) naprej(); };
    /* prvih 500 ms ne: otrok morda še tipka in medalje sploh ne bi videl */
    const tipka = e => { if (activeOverlay !== div) return document.removeEventListener('keydown', tipka, true);
      if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab') return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && Date.now() - od > 500) zapri(); };
    document.addEventListener('keydown', tipka, true);
    div.addEventListener('click', () => { if (Date.now() - od > 500) zapri(); });
    document.body.appendChild(div); activeOverlay = div;
  };

  /* ── Kaj vadim?: knjige z zvezdicami znanja ──
     Račun (npr. 6 × 8) šteje kot znan, ko je vsaj 2-krat pravilen in vsaj v 80 % poskusov (× in ÷ skupaj, brez kviza).
     Podatke vrne obstoječa get_my_facts; gost in učitelj vidita knjige brez zvezdic. */
  const box = document.querySelector('#pickSheet .pick-box'), knjige = [...document.querySelectorAll('#filterRow .table-btn')];
  knjige.forEach(b => { b.innerHTML = `<b>${b.dataset.n}</b><span class="zv"></span><small></small>`; });
  const pod = document.createElement('p'); pod.className = 'va-pod'; box.querySelector('.pick-head').after(pod);
  const predlog = document.createElement('button'); predlog.type = 'button'; predlog.className = 'quick-btn'; predlog.id = 'vaPredlog'; predlog.textContent = 'Predlagaj mi';
  box.querySelector('.quick-group').prepend(predlog);
  let znam = null;    // { 1: 10, … 10: 3 } ali null
  function pokaziZnanje() {
    knjige.forEach(b => { const n = znam && znam[b.dataset.n];
      b.querySelector('.zv').innerHTML = znam ? [1, 5, 10].map(m => zvezda(n >= m)).join('') : '';
      b.querySelector('small').textContent = !znam ? '' : n === 10 ? 'znam' : n + '/10';
      b.setAttribute('aria-label', `Poštevanka ${b.dataset.n}${znam ? `, znam ${n} od 10 računov` : ''}`); });
    pod.textContent = znam ? 'Zvezdice na knjigah kažejo, kako dobro že znaš.' : 'Izberi eno ali več poštevank.';
    predlog.style.display = znam && subject === 'post' ? '' : 'none';
  }
  async function naloziZnanje() {
    const id = profile && !teacherSession ? profile.id : null;
    if (id !== zadnji) { znam = null; zadnji = id; }
    pokaziZnanje(); if (!id) return;
    const rows = await supabaseRPC('get_my_facts', { p_student: id });
    if (!Array.isArray(rows) || id !== zadnji) return;
    const a = {}; rows.forEach(r => { const k = r.table_n + '_' + r.factor, f = a[k] || (a[k] = { t: r.table_n, c: 0, w: 0 }); f.c += +r.correct || 0; f.w += +r.wrong || 0; });
    znam = {}; for (let t = 1; t <= 10; t++) znam[t] = Object.values(a).filter(f => f.t === t && f.c >= 2 && f.c / (f.c + f.w) >= .8).length;
    pokaziZnanje();
  }
  predlog.addEventListener('click', () => { if (!znam) return;
    /* do 3 poštevanke, ki jih zna najslabše; pri izenačenju najprej lažje */
    const TEZA = [1, 10, 2, 5, 3, 4, 6, 9, 7, 8], w = TEZA.filter(t => znam[t] < 10).sort((x, y) => znam[x] - znam[y] || TEZA.indexOf(x) - TEZA.indexOf(y)).slice(0, 3);
    tables = new Set(w.length ? w : [6, 7, 8]); applyUIFromState(); triggerRestart(); });
  const origExpand = window.expandToolbar;
  window.expandToolbar = function () { const r = origExpand.apply(this, arguments); naloziZnanje(); document.body.classList.toggle('va-izbor', subject === 'post'); return r; };

  sync();
  if (arena()) { updateScoreHUD(0, 0, 0); triggerRestart(); }    // povezava učiteljice (?p=7) odpre vajo pred to datoteko
})();
