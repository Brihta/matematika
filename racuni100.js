/* Računi do 100 – VZPON (noč 27. 12. 2026), igra za 5. razred.

   90 sekund plezaš na goro. Vsak pravilen račun je nekaj metrov, težji računi so vredni več. Računi se sproti
   prilagajajo: 3 pravilni zapored → tabor više, 2 napačna zapored → tabor niže (8 taborov), zato ima vsak svojo
   mero in počasnejši niso kaznovani. Tri lestvice na teden: vzpon (najboljši), napredek (glede na sebe) in vztrajnost.
   Metri se seštevajo v vrhove (Šmarna gora … Mount Everest).
   Vse odloča baza (gamifikacija/zagon-sql/30-racuni-do-100.sql, test test-racuni-100.mjs): racuni100_stanje, _zacni (računi),
   _oddaj (samo odgovori; baza vzpon ponovi po istih pravilih, glej korak spodaj) in _lestvica.
   Vidi jo, komur baza reče open: pik5 vedno, učenci od 5. razreda naprej od 4. 1. 2027. */
(function () {
  const $ = id => document.getElementById(id);
  const me = () => (profile && !teacherSession ? profile.id : null);
  const cek = n => { const m = n % 100; return m === 1 ? 'cekin' : m === 2 ? 'cekina' : m === 3 || m === 4 ? 'cekini' : 'cekinov'; };
  const mnoz = (n, a, b, c, d) => { const m = n % 100; return m === 1 ? a : m === 2 ? b : m === 3 || m === 4 ? c : d; };
  const st = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const TABOR = ['Enostavni računi', 'Čez desetico', 'Dvomestna števila', 'Dvomestna čez desetico', 'Manjkajoče število', 'Tri števila', 'Poštevanka in + −', 'Oklepaji in deljenje'];
  const LEST = {
    vzpon: ['⛰️', 'Vzpon', 'Najboljši vzpon tega tedna.'],
    napredek: ['📈', 'Napredek', 'Za koliko metrov si boljši/-a od svojega najboljšega vzpona prejšnjega tedna. Kdor začne na novo, se primerja s svojim prvim vzponom.'],
    vztrajnost: ['🥾', 'Vztrajnost', 'Vsi metri tega tedna. Štejejo najboljši 5 vzponov na dan.']
  };
  const VODA = { vzpon: 'najvišji vzpon', napredek: 'napredek', vztrajnost: 'vztrajnost', sodelovanje: 'vztrajno plezanje' };
  const PRAV = 180, NAP = 1600;      // ms do naslednjega računa

  document.head.insertAdjacentHTML('beforeend', `<style>
  .t-r100 { grid-column: 1 / -1; min-height: 110px !important; color: #fff; background: linear-gradient(160deg, #1d5c94, #3f97cf 60%, #a9dbf5); box-shadow: 0 6px 20px rgba(29,92,148,.32); }
  .t-r100::before { background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 110' preserveAspectRatio='none'%3E%3Cpath d='M120 110 L215 38 L250 66 L310 12 L400 80 V110 Z' fill='%23fff' fill-opacity='.28'/%3E%3Cpath d='M0 110 L70 60 L130 92 L200 70 L290 110 Z' fill='%23fff' fill-opacity='.16'/%3E%3C/svg%3E") bottom / 100% 100% no-repeat !important; -webkit-mask-image: none !important; mask-image: none !important; opacity: 1 !important; }
  .t-r100 .big { font-size: 2.6rem; }
  .t-r100 .r-rank { grid-row: 2; grid-column: 2; align-self: end; font-weight: 800; font-size: .85rem; background: rgba(10,45,80,.42); border-radius: 999px; padding: 5px 11px; position: relative; z-index: 1; }
  .r100 { position: fixed; inset: 0; z-index: 9000; display: none; overflow: auto; color: #12324f; font-family: inherit;
    background: linear-gradient(#cfe8fa, #eef7fd 45%, #fff); }
  .r100.on { display: block; }
  .r-in { max-width: 980px; margin: 0 auto; padding: 18px 16px 36px; box-sizing: border-box; }
  .r-x { position: fixed; top: 12px; right: 12px; width: 44px; height: 44px; border-radius: 50%; border: 0; cursor: pointer; background: #fff; color: #12324f; font-family: inherit; font-weight: 900; font-size: 1.2rem; box-shadow: 0 2px 10px rgba(18,50,79,.18); z-index: 5; }
  .r100 h1 { font-size: 1.7rem; font-weight: 900; margin: 2px 52px 2px 0; }
  .r100 .pod { margin: 0 52px 14px 0; font-weight: 700; color: #40617f; }
  .r-dom { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 16px; align-items: start; }
  .r-kar { background: #fff; border-radius: 22px; padding: 16px; box-shadow: 0 3px 16px rgba(18,50,79,.1); }
  .r-kar + .r-kar { margin-top: 16px; }
  .r-kar h2 { font-size: 1.12rem; font-weight: 900; margin: 0 0 8px; }
  .r-gora { width: 100%; display: block; border-radius: 16px; }
  .r-odr { position: relative; } .r-odr .lik { position: absolute; width: 17%; max-width: 92px; transform: translate(-50%, -96%); transition: left .5s ease-out, top .5s ease-out; pointer-events: none; }
  .r-odr .lik svg { width: 100%; display: block; } .r-odr .lik i { font-style: normal; font-size: 2.2rem; }
  .r-btn { display: block; width: 100%; border: 0; border-radius: 18px; padding: 16px; font-family: inherit; font-weight: 900; font-size: 1.2rem; cursor: pointer; color: #fff; background: linear-gradient(135deg, #f58a2e, #e2620e); box-shadow: 0 6px 18px rgba(226,98,14,.3); margin-top: 12px; }
  .r-btn.soft { background: #e4f0fa; color: #12324f; box-shadow: none; font-size: 1rem; padding: 12px; }
  .r-btn:disabled { opacity: .55; }
  .r100 :focus-visible { outline: 3px solid #1d5c94; outline-offset: 2px; }
  .r-kako { display: grid; gap: 7px; margin: 0; padding: 0; list-style: none; font-weight: 700; line-height: 1.35; font-size: .95rem; }
  .r-kako li { display: grid; grid-template-columns: 30px 1fr; align-items: start; } .r-kako li span { font-size: 1.15rem; line-height: 1.2; }
  .r-tri { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 12px; text-align: center; }
  .r-tri div { background: #eef6fc; border-radius: 14px; padding: 8px 4px; font-size: .76rem; font-weight: 700; color: #40617f; } .r-tri b { display: block; font-size: 1.15rem; color: #12324f; }
  .r-tabi { display: flex; gap: 6px; margin-bottom: 8px; } .r-tabi button { flex: 1; min-width: 0; border: 0; border-radius: 12px; min-height: 44px; padding: 8px 4px; font-family: inherit; font-weight: 800; font-size: .88rem; cursor: pointer; background: #eaf3fa; color: #12324f; }
  .r-tabi button.on { background: #1d5c94; color: #fff; }
  .r-opis { font-size: .84rem; font-weight: 600; color: #40617f; margin: 0 0 8px; line-height: 1.35; }
  .r-l { display: grid; gap: 5px; } .r-l div { display: grid; grid-template-columns: 34px 1fr auto; align-items: center; padding: 7px 12px; border-radius: 12px; background: #f3f8fc; font-weight: 800; }
  .r-l div.jaz { background: #ffeeda; box-shadow: inset 0 0 0 2px #f58a2e; } .r-l span { overflow: hidden; text-overflow: ellipsis; }
  .r-moj { margin: 10px 0 0; font-weight: 800; background: #ffeeda; border-radius: 12px; padding: 9px 12px; }
  .r-skup { margin: 10px 0 0; font-weight: 700; font-size: .88rem; color: #40617f; }
  .r-vrhovi { display: grid; grid-template-columns: repeat(auto-fill, minmax(128px, 1fr)); gap: 6px; } .r-vrhovi div { border-radius: 12px; padding: 7px 9px; background: #f0f4f7; font-weight: 700; font-size: .82rem; color: #6a8096; }
  .r-vrhovi div.da { background: #dff3e2; color: #1f5a2c; } .r-vrhovi div.zdaj { background: #ffeeda; color: #7a3a05; } .r-vrhovi small { display: block; font-weight: 700; }
  .r-igra { max-width: 620px; margin: 0 auto; text-align: center; }
  .r-hud { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 8px; margin: 0 52px 8px 0; font-weight: 900; }
  .r-hud .m { text-align: left; font-size: 1.5rem; } .r-hud .cas { font-size: 1.5rem; background: #fff; border-radius: 999px; padding: 4px 16px; font-variant-numeric: tabular-nums; } .r-hud .cas.malo { background: #ffd9c2; } .r-hud .niz { text-align: right; font-size: .95rem; color: #c04d06; min-height: 1.3em; }
  .r-tab { display: flex; justify-content: center; gap: 5px; margin: 8px 0 2px; } .r-tab i { flex: 0 0 24px; height: 7px; border-radius: 9px; background: #c9dceb; } .r-tab i.on { background: #1d5c94; }
  .r-ime { font-weight: 800; font-size: .88rem; color: #40617f; min-height: 1.4em; }
  .r-q { font-size: clamp(2rem, 9vw, 3.3rem); font-weight: 900; margin: 6px 0; white-space: nowrap; }
  .r-ans { display: inline-block; min-width: 3.2ch; min-height: 1.25em; line-height: 1.25; font-size: 2.3rem; font-weight: 900; border-radius: 14px; background: #fff; box-shadow: inset 0 0 0 3px #1d5c94; padding: 0 14px; margin-bottom: 10px; }
  .r-ans.ok { background: #dff3e2; box-shadow: inset 0 0 0 3px #3b9b52; } .r-ans.no { background: #fff; box-shadow: inset 0 0 0 3px #d9632a; font-size: 1.35rem; line-height: 2.1; } .r-ans.no s { color: #a34a1c; } .r-ans.no b { color: #1f7a37; }
  .r-pad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; max-width: 330px; margin: 0 auto; }
  .r-pad button { border: 0; border-radius: 14px; min-height: 54px; font-family: inherit; font-weight: 900; font-size: 1.5rem; cursor: pointer; background: #fff; color: #12324f; box-shadow: 0 2px 8px rgba(18,50,79,.12); touch-action: manipulation; }
  .r-pad button.ok { background: #3b9b52; color: #fff; } .r-pad button:active { transform: scale(.96); }
  .r-cd { font-size: min(38vmin, 13rem); font-weight: 900; text-align: center; color: #1d5c94; line-height: 1.2; }
  .r-rez { max-width: 560px; margin: 0 auto; text-align: center; } .r-rez .vel { font-size: 3.6rem; font-weight: 900; line-height: 1; margin: 6px 0; }
  .r-zn { display: inline-block; border-radius: 999px; padding: 7px 14px; font-weight: 800; margin: 4px 3px; background: #ffeeda; color: #7a3a05; } .r-zn.z { background: #dff3e2; color: #1f5a2c; } .r-zn.c { background: #fff3cf; color: #6b4a00; }
  .r-c { display: inline-block; width: 16px; height: 16px; vertical-align: -2px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #fff3b0, #f4c542 60%, #d89936); box-shadow: inset 0 0 0 1.5px #d89936; }
  .r-crta { position: relative; height: 16px; border-radius: 99px; background: #e4eef6; overflow: hidden; margin: 10px 0 4px; } .r-crta i { position: absolute; inset: 0 auto 0 0; border-radius: 99px; background: linear-gradient(90deg, #3f97cf, #1d5c94); }
  .r-graf { display: flex; align-items: flex-end; justify-content: center; gap: 5px; height: 74px; margin: 12px 0 2px; } .r-graf i { flex: 0 1 26px; border-radius: 6px 6px 0 0; background: #a9cfe8; } .r-graf i:last-child { background: #f58a2e; }
  @media (max-width: 760px) { .r-dom { grid-template-columns: 1fr; } .r-in { padding: 14px 12px 30px; } .r-odr .lik { width: 19%; } .r100.igra .r-in { padding-top: 10px; } .r100.igra .r-odr { max-width: 49vh; margin: 0 auto; } .r-rez { margin-top: 48px; } }
  @media (max-height: 760px) { .r-pad button { min-height: 46px; } .r100.igra .r-odr { max-width: 430px; margin: 0 auto; } }
  @media (min-width: 900px) { .home-tiles.has-r100 .t-r100, .home-tiles.has-r100.has-nag .t-aka { grid-column: 1 / -1; } }
  @media (prefers-reduced-motion: reduce) { .r100 *, .t-r100 * { animation: none !important; transition: none !important; } }
  </style>`);

  const tiles = document.querySelector('.home-tiles');
  if (tiles) tiles.insertAdjacentHTML('beforeend', `<button class="home-tile t-r100" id="r100Tile" type="button" style="display:none">
      <span><small>90 sekund · 5. razred</small><b>Računi do 100: Vzpon</b></span><span class="big">🏔️</span><span class="r-rank" id="r100Rank"></span></button>`);
  document.body.insertAdjacentHTML('beforeend', `<div class="r100" id="r100" role="dialog" aria-label="Računi do 100: Vzpon"><button class="r-x" id="r100X" type="button" aria-label="Zapri">✕</button><div class="r-in" id="r100V"></div></div>`);

  let S = null, G = null, tab = 'vzpon', T = [];
  const later = (f, ms) => { const t = setTimeout(f, ms); T.push(t); return t; };
  const stop = () => { T.forEach(clearTimeout); T = []; if (G) { clearInterval(G.ura); G = null; } };
  const view = (h, igra) => { $('r100V').innerHTML = h; $('r100').classList.toggle('igra', !!igra); $('r100').scrollTop = 0; };
  const slaba = r => r == null || r === (typeof RPC_UNREACHABLE === 'undefined' ? undefined : RPC_UNREACHABLE) || r.unreachable;

  /* ── gora: pot od doline do vrha; k = 0–1 ── */
  const POT = [[26, 176], [120, 150], [86, 122], [196, 104], [150, 78], [226, 58], [204, 34], [238, 16]];
  const DOLZ = POT.slice(1).map((p, i) => Math.hypot(p[0] - POT[i][0], p[1] - POT[i][1])), VSE = DOLZ.reduce((a, b) => a + b, 0);
  function tocka(k) {
    let d = Math.max(0, Math.min(1, k)) * VSE;
    for (let i = 0; i < DOLZ.length; i++) { if (d <= DOLZ[i] || i === DOLZ.length - 1) { const u = Math.min(1, d / DOLZ[i]); return [POT[i][0] + (POT[i + 1][0] - POT[i][0]) * u, POT[i][1] + (POT[i + 1][1] - POT[i][1]) * u]; } d -= DOLZ[i]; }
  }
  const zastava = (x, y, c, t) => `<path d="M${x} ${y} V${y - 22}" stroke="#12324f" stroke-width="2" stroke-linecap="round"/><path d="M${x} ${y - 22} L${x + 15} ${y - 17} L${x} ${y - 12} Z" fill="${c}" stroke="#12324f" stroke-width="1.4" stroke-linejoin="round"/>${t ? `<text x="${x + 19}" y="${y - 13}" font-size="9.5" font-weight="800" fill="#12324f" stroke="#fff" stroke-width="3" paint-order="stroke">${t}</text>` : ''}`;
  function gora(k, znaki = '') {
    const [x, y] = tocka(k);
    return `<div class="r-odr"><svg class="r-gora" viewBox="0 -14 400 204" aria-hidden="true">
      <rect y="-14" width="400" height="204" fill="#bfe0f6"/><circle cx="346" cy="38" r="17" fill="#fff4c9"/>
      <path d="M210 190 L322 62 L350 88 L372 70 L400 96 V190 Z" fill="#9cc6e2"/><path d="M322 62 L300 87 L316 82 L326 92 L338 80 L350 88 Z" fill="#fff"/>
      <path d="M-20 190 L60 128 L120 96 L158 62 L200 26 L238 8 L262 30 L290 78 L330 118 L380 190 Z" fill="#5f8fb4"/>
      <path d="M238 8 L262 30 L290 78 L330 118 L380 190 H262 L246 120 L254 70 Z" fill="#4a7699"/>
      <path d="M238 8 L200 26 L170 52 L190 50 L198 62 L216 48 L232 62 L246 46 L262 58 L276 54 L262 30 Z" fill="#fff"/>
      <path d="M0 190 V172 Q60 158 130 172 T270 176 T400 168 V190 Z" fill="#fff"/>
      <g fill="#2f6b4f"><path d="M330 178 l10 -26 l10 26 Z M352 182 l8 -20 l8 20 Z M306 182 l7 -18 l7 18 Z"/></g>
      <polyline points="${POT.map(p => p.join()).join(' ')}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>
      <polyline points="${POT.map(p => p.join()).join(' ')}" fill="none" stroke="#d9632a" stroke-width="2" stroke-dasharray="5 5" stroke-linejoin="round" stroke-linecap="round"/>
      ${znaki}</svg><div class="lik" style="left:${x / 4}%;top:${(y + 14) / 2.04}%">${lik()}</div></div>`;
  }
  /* Čarovnik ali čarovnica (Nino, 28. 12. 2026); če lika še ne poznamo, obe obliki. */
  const sp = (m, z) => { const f = window.albumForm ? albumForm() : ''; return f === 'f' ? z : f === 'm' ? m : `${m}/${z}`; };
  let likS = '';
  function lik() { if (!likS) { try { likS = window.albumHero ? albumHero() : ''; } catch (e) { /* lik se še nalaga */ } } return likS || '<i>🧗</i>'; }
  function premakni(k) { const l = document.querySelector('#r100 .r-odr .lik'); if (!l) return; const [x, y] = tocka(k); l.style.left = x / 4 + '%'; l.style.top = (y + 14) / 2.04 + '%'; }
  const vrhZdaj = () => { const v = S.vrhovi, i = v.findIndex(x => S.total < x[2]); return i < 0 ? null : { i, ime: v[i][0], m: v[i][1], od: v[i][2] - v[i][1], prej: S.total - (v[i][2] - v[i][1]) }; };

  /* ── DOMAČI ZASLON ── */
  function dom() {
    stop(); const v = vrhZdaj(), pl = S.cap - S.danes;
    const nag = (S.nagrade || []).map(n => `<div class="r-kar" style="margin-bottom:14px;background:#fff3cf"><h2>🎁 Nagrada za prejšnji teden: +${n.coins} ${cek(n.coins)}</h2><b>${n.place ? `${n.place}. mesto – ${VODA[n.kind]}. Čestitke!` : `Bravo za ${VODA[n.kind]}!`}</b></div>`).join('');
    view(`<h1>Vzpon do 100</h1><p class="pod">Vsak pravilen račun te dvigne više. Kako visoko prideš v 90 sekundah?</p>${nag}
      <div class="r-dom"><div><div class="r-kar"><h2>${v ? `${v.ime} · ${st(v.prej)} od ${st(v.m)} m` : 'Vsi vrhovi so osvojeni! 👑'}</h2>${gora(v ? v.prej / v.m : 1, zastava(238, 16, '#f58a2e'))}
        <button class="r-btn" id="rZacni" type="button">Začni vzpon</button>
        <div class="r-tri"><div><b>${st(S.record)} m</b>tvoj rekord</div><div><b>${st(S.teden)} m</b>najboljši ta teden</div><div><b>${S.dni} od 3</b>dni ta teden</div></div>
        <p class="r-skup">${pl > 0 ? `Danes prinesejo cekine še ${pl} ${mnoz(pl, 'vzpon', 'vzpona', 'vzponi', 'vzponov')} (3 cekine vsak, vsaj 5 pravilnih).` : 'Današnji cekini za vzpone so zbrani. Metri, rekord in lestvica pa še štejejo!'}</p></div>
        <div class="r-kar"><h2>Kako igraš</h2><ul class="r-kako"><li><span>🧮</span>Reši račun, vpiši rezultat in potrdi s ✓ ali z Enter.</li><li><span>⛺</span>Trije pravilni zapored: greš v višji tabor. Tam so računi težji in vredni več metrov.</li><li><span>🔥</span>Vsakih 5 pravilnih zapored je +10 m.</li><li><span>🪨</span>Napaka ti metrov ne vzame. Po dveh zapored dobiš lažje račune.</li></ul></div></div>
      <div><div class="r-kar" id="rLest"><h2>Lestvice tega tedna</h2><p class="r-opis">Nalagam …</p></div>
        <div class="r-kar"><h2>Tvoji vrhovi</h2><div class="r-vrhovi">${S.vrhovi.map((x, i) => `<div class="${S.total >= x[2] ? 'da' : v && v.i === i ? 'zdaj' : ''}">${S.total >= x[2] ? '✅ ' : v && v.i === i ? '🧗 ' : ''}${x[0]}<small>${st(x[1])} m</small></div>`).join('')}</div><p class="r-skup">Vsak nov vrh prinese 10 cekinov.</p></div></div></div>`);
    $('rZacni').addEventListener('click', zacni);
    lestvica();
  }
  async function lestvica() {
    const L = await supabaseRPC('racuni100_lestvica', { p_student: me() }), el = $('rLest'); if (!el) return;
    if (slaba(L) || !L.open) { el.querySelector('p').textContent = 'Lestvica trenutno ni dosegljiva.'; return; }
    const risi = () => {
      const x = (L.lestvice || {})[tab] || {}, vr = x.vrh || [], j = x.jaz, enota = tab === 'napredek' ? '+' : '';
      const med = ['🥇', '🥈', '🥉'];
      el.innerHTML = `<h2>Lestvice tega tedna</h2><div class="r-tabi" role="tablist">${Object.entries(LEST).map(([k, l]) => `<button type="button" role="tab" aria-selected="${k === tab}" data-l="${k}" class="${k === tab ? 'on' : ''}">${l[0]} ${l[1]}</button>`).join('')}</div>
        <p class="r-opis">${LEST[tab][2]}</p><div class="r-l">${vr.length ? vr.map((r, i) => `<div class="${r.jaz ? 'jaz' : ''}"><b>${med[i] || i + 1 + '.'}</b><span>${esc(r.ime)}</span><b>${enota}${st(r.x)} m</b></div>`).join('') : `<p class="r-opis">Tu še ni nikogar. Bodi ${sp('prvi', 'prva')}!</p>`}</div>
        ${j && j.manjka > 0 ? `<p class="r-moj">Tvoj rezultat: ${enota}${st(j.x)} m. Do naslednjega mesta še ${st(j.manjka)} m!</p>` : ''}
        <p class="r-skup">${S.total ? `Skupaj si ${sp('preplezal', 'preplezala')} ${st(S.total)} m${S.total >= 5728 ? `, kot bi ${sp('šel', 'šla')} ${Math.floor(S.total / 2864)}-krat na Triglav` : ''}.` : ''} Nagrade ob koncu tedna: 25, 20 in 15 cekinov za prva tri mesta, 10 cekinov za vse, ki plezate vsaj 3 dni.</p>`;
      el.querySelectorAll('[data-l]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.l; risi(); el.querySelector(`[data-l=${tab}]`).focus(); }));
    };
    risi();
  }

  /* ── VZPON ── */
  async function zacni() {
    stop(); try { SFX.click(); } catch (e) { /* brez zvoka */ }
    const b = $('rZacni') || $('rSe'); if (b) { b.disabled = true; b.textContent = 'Pripravljam …'; }
    const z = await supabaseRPC('racuni100_zacni', { p_student: me() });
    if (!$('r100').classList.contains('on')) return;
    if (slaba(z) || !z.open || !z.naloge) { view(`<div class="r-rez r-kar"><h1 style="margin:0">Ni povezave</h1><p>Vzpona ni bilo mogoče začeti. Preveri internet in poskusi znova.</p><button class="r-btn" id="rNaz">Nazaj</button></div>`); $('rNaz').addEventListener('click', dom); return; }
    let n = 3; const cd = () => { if (n === 0) return igra(z); view(`<div class="r-igra"><p class="pod" style="margin:9vh 0 0">Začneš v ${z.level}. taboru: ${TABOR[z.level - 1]}</p><div class="r-cd">${n}</div></div>`, true); try { SFX.click(); } catch (e) { /* tiho */ } n--; later(cd, 800); };
    cd();
  }
  /* Enaka pravila kot _r100_ponovi v bazi. */
  function korak(g, prav) {
    if (prav) {
      g.prav++; g.niz++; g.gor++; g.dol = 0; const b = g.niz % 5 === 0 ? 10 : 0, m = S.metri[g.l - 1] + b; g.m += m;
      const gor = g.gor === 3 && g.l < 8; if (gor) { g.l++; g.gor = 0; } g.top = Math.max(g.top, g.l);
      return { m, b, gor };
    }
    g.nap++; g.niz = 0; g.gor = 0; g.dol++; const dol = g.dol === 2 && g.l > 1; if (dol) { g.l--; g.dol = 0; }
    return { m: 0, dol };
  }
  function igra(z) {
    const vrh = Math.max(200, S.record * 1.2);
    G = { z, l: z.level, ix: Array(9).fill(0), m: 0, prav: 0, nap: 0, niz: 0, gor: 0, dol: 0, top: z.level, odg: [], in: '', caka: true, konec: Date.now() + z.sekund * 1000, vrh, ura: null };
    const zn = S.record ? (() => { const [x, y] = tocka(S.record / vrh); return zastava(x, y, '#f58a2e', 'rekord'); })() : '';
    view(`<div class="r-igra"><div class="r-hud"><span class="m" id="rM">0 m</span><span class="cas" id="rC">${z.sekund}</span><span class="niz" id="rN"></span></div>${gora(0, zn)}
      <div class="r-tab" id="rT"></div><div class="r-ime" id="rI" aria-live="polite"></div><div class="r-q" id="rQ"></div><div><span class="r-ans" id="rA"></span></div>
      <div class="r-pad">${[7, 8, 9, 4, 5, 6, 1, 2, 3].map(d => `<button type="button" data-k="${d}">${d}</button>`).join('')}<button type="button" data-k="del" aria-label="Zbriši">⌫</button><button type="button" data-k="0">0</button><button type="button" class="ok" data-k="ok" aria-label="Potrdi">✓</button></div></div>`, true);
    document.querySelectorAll('#r100 [data-k]').forEach(b => b.addEventListener('click', () => tipka(b.dataset.k)));
    G.ura = setInterval(tik, 200); racun();
  }
  function tik() { if (!G) return; const s = Math.max(0, Math.ceil((G.konec - Date.now()) / 1000)), c = $('rC'); if (c && c.textContent !== String(s)) { c.textContent = s; c.classList.toggle('malo', s <= 10); } if (s <= 0) konec(); }
  function racun() {
    const g = G; if (!g) return; const k = g.z.naloge[g.l]; g.cur = k[g.ix[g.l] % k.length]; g.lc = g.l; g.in = ''; g.caka = false;
    $('rQ').textContent = g.cur[0]; const a = $('rA'); a.className = 'r-ans'; a.textContent = '';
    $('rT').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map(i => `<i class="${i <= g.l ? 'on' : ''}"></i>`).join('');
    if (!g.sporIt || Date.now() > g.sporIt) $('rI').textContent = `${g.l}. tabor · ${TABOR[g.l - 1]} · ${S.metri[g.l - 1]} m`;
    $('rN').textContent = g.niz >= 2 ? `🔥 ${g.niz} zapored` : '';
  }
  const spor = t => { $('rI').textContent = t; G.sporIt = Date.now() + 1500; };
  function tipka(k) {
    const g = G; if (!g || g.caka) return; const a = $('rA');
    if (k === 'del') g.in = g.in.slice(0, -1);
    else if (k !== 'ok') { if (g.in.length < 3) g.in += k; }
    else if (g.in) {
      const o = +g.in, ok = o === g.cur[1]; g.caka = true; g.odg.push(o); g.ix[g.lc]++;
      const r = korak(g, ok);
      if (ok) { try { SFX.correct(); } catch (e) { /* tiho */ } a.classList.add('ok'); $('rM').textContent = `${st(g.m)} m`; premakni(g.m / g.vrh);
        if (r.gor) spor(`⛺ ${g.l}. tabor! ${TABOR[g.l - 1]}`); else if (r.b) spor('🔥 5 zapored: +10 m!'); }
      else { try { SFX.wrong(); } catch (e) { /* tiho */ } a.classList.add('no'); a.innerHTML = `<s>${o}</s> → <b>${g.cur[1]}</b>`; if (r.dol) spor('Pravi rezultat je zelen. Zdaj sledijo lažji računi.'); else spor('Poglej pravi rezultat, metri ostanejo.'); }
      later(() => { if (G === g) racun(); }, ok ? PRAV : NAP); return;
    }
    a.textContent = g.in;
  }
  async function konec() {
    const g = G; if (!g) return; clearInterval(g.ura); T.forEach(clearTimeout); T = []; G = null;
    view(`<div class="r-rez r-kar"><h1 style="margin:0">Čas je potekel!</h1><div class="vel">${st(g.m)} m</div><p class="pod" style="margin:0">Shranjujem vzpon …</p></div>`);
    let r = null;
    for (let i = 0; i < 4; i++) { r = await supabaseRPC('racuni100_oddaj', { p_student: me(), p_id: g.z.id, p_odgovori: g.odg }); if (!slaba(r) && r.error !== 'prehitro') break; await new Promise(f => setTimeout(f, 2500)); }
    if (!$('r100').classList.contains('on')) return;
    if (slaba(r) || r.error || !r.state) { view(`<div class="r-rez r-kar"><h1 style="margin:0">${st(g.m)} m</h1><p>Vzpona ni bilo mogoče shraniti (povezava). Ta vzpon ne šteje, a vaja ostane tvoja. Poskusi še enkrat!</p><button class="r-btn" id="rNaz">Nazaj</button></div>`); $('rNaz').addEventListener('click', dom); return; }
    S = r.state; rezultat(r); if (window.albumReload) albumReload();
  }
  function rezultat(r) {
    const c = r.coins + r.rekord_coins + r.vrh_coins, v = vrhZdaj(), vse = r.correct + r.wrong, t = vse ? Math.round(r.correct / vse * 100) : 0;
    const pov = r.rekord ? 'Nov osebni rekord!' : !r.prej ? 'Prvi vzpon je za tabo. To je tvoje izhodišče.' : r.meters === r.prej ? 'Izenačen rekord!' : r.meters >= r.prej * .85 ? `Zelo blizu! Do rekorda je manjkalo ${st(r.prej - r.meters)} m.` : t >= 90 && vse ? 'Zelo natančno računaš. Hitrost pride z vajo.' : 'Vsak vzpon te okrepi. Metri se seštevajo naprej!';
    const zad = S.zadnji || [], mx = Math.max(1, ...zad);
    view(`<div class="r-rez r-kar"><h1 style="margin:0">${pov}</h1><div class="vel">${st(r.meters)} m</div>
      <div>${r.rekord ? `<span class="r-zn">🏅 prej ${st(r.prej)} m</span>` : ''}<span class="r-zn z">✅ ${r.correct} pravilnih · ${t} %</span><span class="r-zn">⛺ ${r.top}. tabor</span>${c ? `<span class="r-zn c"><i class="r-c"></i> +${c} ${cek(c)}</span>` : ''}</div>
      ${r.vrhovi.length ? `<p style="font-weight:900;font-size:1.15rem;margin:12px 0 0">🏔️ Osvojen vrh: ${r.vrhovi.join(', ')}!</p>` : ''}
      ${v ? `<div class="r-crta"><i style="width:${Math.max(3, v.prej / v.m * 100)}%"></i></div><b>${v.ime}: še ${st(v.m - v.prej)} m do vrha</b>` : ''}
      ${zad.length > 1 ? `<div class="r-graf" role="img" aria-label="Zadnji vzponi: ${zad.join(', ')} m">${zad.map(m => `<i style="height:${Math.max(6, m / mx * 100)}%"></i>`).join('')}</div><small>Tvoji zadnji vzponi</small>` : ''}
      ${!r.coins && r.correct < 5 ? '<p class="r-skup">Za cekine potrebuješ vsaj 5 pravilnih.</p>' : ''}
      <button class="r-btn" id="rSe" type="button">Še en vzpon</button><button class="r-btn soft" id="rNaz" type="button">Lestvice in vrhovi</button></div>`);
    try { (r.rekord || r.vrhovi.length ? SFX.victory : SFX.levelUp)(); } catch (e) { /* tiho */ }
    if (window.albumPuh && (r.rekord || r.vrhovi.length)) { const b = document.querySelector('#r100 .vel').getBoundingClientRect(); albumPuh(b.left + b.width / 2, b.top + b.height / 2, 34); }
    $('rSe').addEventListener('click', zacni); $('rNaz').addEventListener('click', dom);
  }

  /* ── odpiranje, tipkovnica, dostop ── */
  async function open() {
    if (!S) return; likS = ''; $('r100').classList.add('on'); document.body.style.overflow = 'hidden'; dom();
    const r = await supabaseRPC('racuni100_stanje', { p_student: me() });
    if (!slaba(r) && r.open && !G && $('rZacni') && !$('rZacni').disabled) { S = r; dom(); }
  }
  function close() {
    if (G && G.odg.length && !confirm('Končaš vzpon? Ta vzpon se ne bo shranil.')) return;
    stop(); $('r100').classList.remove('on'); document.body.style.overflow = ''; $('r100V').innerHTML = ''; ploscica(); if ($('r100Tile')) $('r100Tile').focus();
  }
  $('r100X').addEventListener('click', close);
  document.addEventListener('keydown', e => {
    if (!$('r100').classList.contains('on')) return;
    if (e.key === 'Escape') { e.preventDefault(); return close(); }
    if (!G) return;
    const k = /^\d$/.test(e.key) ? e.key : e.key === 'Backspace' ? 'del' : e.key === 'Enter' || e.key === ' ' ? 'ok' : null;
    if (k) { e.preventDefault(); if (!e.repeat || k === 'del') tipka(k); }
  });
  function ploscica() {
    const da = !!(S && S.open), t = $('r100Tile'); if (!t) return;
    t.style.display = da ? '' : 'none'; if (tiles) tiles.classList.toggle('has-r100', da);
    if (da) $('r100Rank').textContent = (S.nagrade || []).length ? '🎁 Nagrada te čaka!' : S.record ? `Rekord: ${st(S.record)} m` : 'Novo!';
  }
  let zaKoga = null;
  async function check() {
    const id = me(); if (id === zaKoga) return; zaKoga = id; S = null; ploscica(); if (!id) return;
    const r = await supabaseRPC('racuni100_stanje', { p_student: id });
    if (zaKoga === id && !slaba(r) && r.open) { S = r; ploscica(); }
  }
  if ($('r100Tile')) $('r100Tile').addEventListener('click', open);
  const orig = window.updateProfileButton;
  window.updateProfileButton = function () { const r = orig.apply(this, arguments); check(); return r; };
  check();
  window.Racuni100 = { open, korak, __stanje: () => ({ S, G }) };
})();
