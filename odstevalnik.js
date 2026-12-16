/* Odštevalnik do sezone čarovnikov na začetnem zaslonu (Nino, 16. 12. 2026).
   Zadnjih 10 dni pred novo sezono teče ura do ponedeljka, 4. 1. 2027, ob 7.00 (ljubljanski čas).
   Vidijo ga tudi neprijavljeni, ker je na začetnem zaslonu.

   Kdo ga vidi:
   - preizkuševalec s predogledom 2. sezone (pik5) takoj, ves čas do začetka;
   - ?odstevalnik=1 na koncu naslova: predogled na tej napravi (do zaprtja zavihka), ?odstevalnik=0 ga ugasne;
   - VSI učenci od OD_ZA_VSE naprej, a samo, če je ZA_VSE = true. Nino še odloča (16. 12. 2026): dokler je false,
     ga vidi samo pik5. Ker se od 24. 12. na strani ne spreminja nič, je treba to odločiti pred tem.
   Brez bliska in utripanja: števila se samo zamenjajo, nič ne skače (Nino, 13. 12. 2026). */
(function () {
  const CILJ = new Date('2027-01-04T07:00:00+01:00');   // ponedeljek, 4. 1. 2027, 7.00 (CET)
  const OD_ZA_VSE = new Date('2026-12-25T00:00:00+01:00');   // 10 dni pred ciljem
  const ZA_VSE = false;

  let pred = false;
  try {
    const q = new URLSearchParams(location.search).get('odstevalnik');
    if (q === '1') sessionStorage.setItem('brihta_odst', '1');
    if (q === '0') sessionStorage.removeItem('brihta_odst');
    pred = sessionStorage.getItem('brihta_odst') === '1';
  } catch (e) { /* brez shrambe: samo datum */ }
  const preizkus = () => { try { return localStorage.getItem('brihta_zima_pz') === '1'; } catch (e) { return false; } };   // zima.js
  const vidi = now => now < CILJ && (pred || preizkus() || (ZA_VSE && now >= OD_ZA_VSE));

  document.head.insertAdjacentHTML('beforeend', `<style>
  .odst { position: relative; overflow: hidden; display: none; grid-template-columns: auto minmax(0, 1fr); gap: 6px 18px; align-items: center;
    margin-top: 16px; padding: 16px 20px; border-radius: 22px; color: #fff6d8; text-align: left;
    background: radial-gradient(circle at 88% 20%, rgba(150,200,255,.35), transparent 42%),
                radial-gradient(circle at 10% 110%, rgba(170,140,255,.40), transparent 50%),
                linear-gradient(135deg, #24306e, #171339 72%);
    box-shadow: 0 6px 20px rgba(30,25,90,.35); }
  .odst.on { display: grid; }
  .odst::before { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .4;
    background-image: radial-gradient(#fff 1px, transparent 1.5px), radial-gradient(#cfe3ff 1px, transparent 1.5px);
    background-size: 52px 52px, 80px 80px; background-position: 0 0, 26px 34px; }
  .odst > * { position: relative; }
  .odst-grbi { grid-row: span 2; display: grid; grid-template-columns: repeat(2, 44px); gap: 4px; }
  .odst-grbi img { width: 44px; height: 44px; display: block; filter: drop-shadow(0 2px 4px rgba(0,0,0,.35)); }
  .odst-nad { font-weight: 800; font-size: .95rem; color: #d9e4ff; }
  .odst-nad b { color: #fff; font-size: 1.15rem; }
  .odst-ura { display: flex; gap: 8px; flex-wrap: wrap; align-items: stretch; }
  .odst-ura div { min-width: 64px; text-align: center; background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.18);
    border-radius: 14px; padding: 6px 8px 5px; }
  .odst-ura b { display: block; font-size: 1.9rem; line-height: 1.05; font-variant-numeric: tabular-nums; color: #fff; }
  .odst-ura small { font-size: .68rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #c9d6f5; }
  .odst-pod { grid-column: 1 / -1; font-size: .85rem; color: #d9e4ff; margin: 2px 0 0; }
  .odst-pod i { font-style: normal; background: rgba(255,255,255,.14); border-radius: 999px; padding: 2px 9px; font-weight: 800; font-size: .74rem; margin-left: 6px; }
  @media (max-width: 520px) {
    .odst { padding: 14px; gap: 6px 12px; }
    .odst-grbi { grid-template-columns: repeat(2, 30px); } .odst-grbi img { width: 30px; height: 30px; }
    .odst-ura { gap: 5px; } .odst-ura div { min-width: 0; flex: 1; padding: 5px 4px; } .odst-ura b { font-size: 1.45rem; }
  }
  </style>`);

  const box = document.createElement('section');
  box.className = 'odst';
  box.id = 'odstevalnik';
  box.setAttribute('aria-label', 'Odštevanje do sezone čarovnikov');
  box.innerHTML = `<div class="odst-grbi">${['medvedi', 'volkovi', 'gamsi', 'orli'].map(h => `<img src="grbi/${h}-scit.png" alt="" width="44" height="44">`).join('')}</div>
    <div class="odst-nad">🔮 <b>Sezona čarovnikov</b> se začne čez</div>
    <div class="odst-ura" role="timer" aria-live="off">
      <div><b id="odstD">0</b><small id="odstDl">dni</small></div><div><b id="odstH">0</b><small>ur</small></div>
      <div><b id="odstM">0</b><small>min</small></div><div><b id="odstS">0</b><small>s</small></div></div>
    <p class="odst-pod">V ponedeljek, 4. januarja, ob 7.00. Stari Čarovnik Brihta te bo razvrstil v hišo.<i id="odstPred" hidden>predogled</i></p>`;
  const tiles = document.querySelector('#homeScreen .home-tiles');
  if (!tiles) return;
  tiles.insertAdjacentElement('beforebegin', box);

  const $ = id => document.getElementById(id);
  const dniW = n => n === 1 ? 'dan' : n === 2 ? 'dneva' : n === 3 || n === 4 ? 'dnevi' : 'dni';
  const urW = n => { const m = n % 100; return m === 1 ? 'ura' : m === 2 ? 'uri' : m === 3 || m === 4 ? 'ure' : 'ur'; };
  let zadnji = '';
  function tick() {
    const now = new Date(), on = vidi(now);
    box.classList.toggle('on', on);
    if (!on) return;
    const t = Math.max(0, Math.floor((CILJ - now) / 1000));
    const d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
    const k = `${d}|${h}|${m}|${s}`;
    if (k === zadnji) return;
    zadnji = k;
    $('odstD').textContent = d; $('odstDl').textContent = dniW(d);
    $('odstH').textContent = h; $('odstH').nextElementSibling.textContent = urW(h);
    $('odstM').textContent = String(m).padStart(2, '0'); $('odstS').textContent = String(s).padStart(2, '0');
    $('odstPred').hidden = ZA_VSE && now >= OD_ZA_VSE;   // »predogled«, dokler ga ne vidijo vsi
    box.setAttribute('aria-label', `Do sezone čarovnikov še ${d} ${dniW(d)} in ${h} ${urW(h)}`);
  }
  tick();
  setInterval(tick, 1000);
  window.Odstevalnik = { CILJ, ZA_VSE, OD_ZA_VSE, tick };
})();
