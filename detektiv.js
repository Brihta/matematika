/* Brihta detektiv: ploščica na začetnem zaslonu (Nino, 27. 12. 2026: »objavi, zaenkrat le za pik5«).
   Igra je v mapi detektiv/, izvirnik v ~/Documents/Desna-roka/brihta-detektiv (prenos: python3 na-brihto.py).
   Ko bo za vse, spremeni ZA_VSE tu IN v detektiv/vstop.js. Napredek je shranjen na napravi, za vsak račun posebej. */
(function () {
  const ZA_VSE = false, VIDI = ['pik5'];
  const tiles = document.querySelector('.home-tiles');
  if (!tiles) return;
  document.head.insertAdjacentHTML('beforeend', `<style>
  .home-tile.t-det { grid-column: 1 / -1; min-height: 110px; color: #3a1c12; text-decoration: none;
    background: linear-gradient(120deg, #ffe2b8, #ffb98a 70%, #ff9d7a); box-shadow: 0 6px 20px rgba(217,65,47,.25); }
  .t-det .det-sova { position: absolute !important; right: 14px; bottom: -8px; width: 104px; height: 104px;
    background: url(detektiv/sova.webp) center / contain no-repeat; }
  </style>`);
  tiles.insertAdjacentHTML('beforeend', `<a class="home-tile t-det" id="detTile" href="detektiv/" style="display:none">
    <span><small>Logične uganke</small><b>Brihta detektiv</b></span><span class="big" aria-hidden="true">🔎</span><span class="det-sova" aria-hidden="true"></span></a>`);
  const tile = document.getElementById('detTile');
  const pokazi = () => { tile.style.display = ZA_VSE || (!!profile && !teacherSession && VIDI.includes(String(profile.username).toLowerCase())) ? '' : 'none'; };
  const orig = window.saveProfile;
  window.saveProfile = function () { const r = orig.apply(this, arguments); pokazi(); return r; };
  pokazi();
})();
