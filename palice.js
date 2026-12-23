/* Sestavi svojo palico (Nino, 13. 12. 2026): čarovniška palica iz treh delov —
   ROČAJ (les, zvit les, srebro, zlato, led), VRH (kristal, zvezda, luna, srce,
   plamen, pero, snežinka, kamen hiše) in OKRAS (trak, bršljan, obroči, verižica).
   Vrh ima izbiro barve (BARVE), zato iz malo delov nastane veliko palic.
   Risbe so izvirne, v slogu ostale opreme (obroba OL, senca, odsev). Brez
   utripanja in bliska: sij je miren (Nino: občutljivost na svetlobo).

   Uporablja risarske pomočnike iz lik.html (part, line, star, sparkle, light,
   shade, emblem, HP, OL), zato se naloži v lik.html. Palica stoji v desni roki
   kot ostale palice (grip 'v', pest na 326/374): os X = 332, ročaj od y 178 do 482.

   Palica.draw({ r: 'zlato', v: 'kristal', b: 0, o: 'trak' })  → SVG niz (brez <svg>)
   cena: cene v cekinih; MORAJO se ujemati z gamifikacija/zagon-sql/14-sestavi-palico.sql (baza je
   tista, ki odloča). cena 0 = začetni del, vsak čarovnik ga dobi zastonj. */
(function () {
  const X = 332, T = 178, B = 482;

  /* ── barve vrha (kamni, kristali, plamen, pero) ── */
  const BARVE = [
    { id: 'modra',     ime: 'Modra čarovnija',     acc: 'Modro čarovnijo',     c: '#5fc8ff', cena: 0 },
    { id: 'roza',      ime: 'Roza čarovnija',      acc: 'Roza čarovnijo',      c: '#ff8ccf', cena: 30 },
    { id: 'zelena',    ime: 'Zelena čarovnija',    acc: 'Zeleno čarovnijo',    c: '#6fe09a', cena: 30 },
    { id: 'vijolicna', ime: 'Vijolična čarovnija', acc: 'Vijolično čarovnijo', c: '#b48cff', cena: 30 },
    { id: 'zlata',     ime: 'Zlata čarovnija',     acc: 'Zlato čarovnijo',     c: '#ffd25a', cena: 50 },
    { id: 'rdeca',     ime: 'Rdeča čarovnija',     acc: 'Rdečo čarovnijo',     c: '#ff6a5a', cena: 30 },
  ];
  const col = b => (BARVE[b] || BARVE[0]).c;
  const G = '#f4c542', S = '#cfd6de';
  const halo = (y, r, c, o = .22) => `<circle cx="${X}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`;
  const ovratnica = (c = G, y = T) => part(`M${X - 13} ${y - 10} L${X + 13} ${y - 10} L${X + 10} ${y + 16} L${X - 10} ${y + 16} Z`, c,
    { w: 3.5, shadow: `M${X + 2} ${y - 14} L${X + 18} ${y - 14} L${X + 18} ${y + 20} L${X + 2} ${y + 20} Z` });

  /* ── ROČAJI ── */
  const shaft = (fill, o = {}) => part(`M${X - 7} ${B} L${X + 7} ${B} L${X + 6} ${T} L${X - 6} ${T} Z`, fill,
    { w: 4, shadow: `M${X + 1} ${T - 4} L${X + 12} ${T - 4} L${X + 12} ${B + 4} L${X + 1} ${B + 4} Z`, hi: `M${X - 5} ${T + 10} L${X - 2} ${T + 10} L${X - 2} ${B - 10} L${X - 5} ${B - 10} Z`, ...o });
  const konica = c => part(`M${X - 9} ${B - 8} L${X + 9} ${B - 8} L${X + 6} ${B + 12} L${X - 6} ${B + 12} Z`, c, { w: 3.5 });
  const ROCAJI = {
    les: { ime: 'Hrastov ročaj', acc: 'Hrastov ročaj', cena: 0, draw: () => shaft('#8a5a3b', { inner: [[226, 6], [262, 5], [318, 7], [410, 6], [450, 5]].map(([y, w]) => line(`M${X - w / 2} ${y} Q${X} ${y + 4} ${X + w / 2} ${y + 1}`, 2, '#6b4425')).join('') }) + konica('#6b4425') },
    zvit: { ime: 'Zvit ročaj', acc: 'Zvit ročaj', cena: 60, draw: () => {
      const L = [], R = [];
      for (let y = T; y <= B; y += 12) { const k = Math.sin((y - T) / 300 * 4 * Math.PI) * 3.5; L.push(`${(X - 7 + k).toFixed(1)} ${y}`); R.unshift(`${(X + 7 + k).toFixed(1)} ${y}`); }
      const d = `M${L.join(' L')} L${R.join(' L')} Z`;
      return part(d, '#7a4a2c', { w: 4, shadow: `M${X + 2} ${T - 4} L${X + 14} ${T - 4} L${X + 14} ${B + 4} L${X + 2} ${B + 4} Z`,
        inner: `<path d="M${X - 8} ${T + 20} ${Array.from({ length: 11 }, (_, i) => `Q${X + 10} ${T + 34 + i * 26} ${X - 8} ${T + 46 + i * 26}`).join(' ')}" fill="none" stroke="#5a341c" stroke-width="2.5"/>` })
        + [[238, -1], [300, 1], [432, -1]].map(([y, f]) => `<ellipse cx="${X + f * 3}" cy="${y}" rx="4" ry="3" fill="#4d2c17"/>`).join('')
        + line(`M${X - 6} 268 Q${X - 18} 262 ${X - 22} 252`, 5) + line(`M${X - 6} 268 Q${X - 18} 262 ${X - 22} 252`, 2.5, '#7a4a2c')
        + konica('#5a341c');
    } },
    srebro: { ime: 'Srebrni ročaj', acc: 'Srebrni ročaj', cena: 100, draw: () => shaft(S) + [[232, 8], [300, 7], [420, 8]].map(([y, h]) => part(`M${X - 10} ${y} L${X + 10} ${y} L${X + 10} ${y + h} L${X - 10} ${y + h} Z`, '#eef2f6', { w: 3 })).join('') + konica('#9aa4b0') },
    zlato: { ime: 'Zlati ročaj', acc: 'Zlati ročaj', cena: 160, draw: () => shaft(G, { inner: `<path d="M${X - 7} ${B - 16} ${Array.from({ length: 12 }, (_, i) => `L${X + 7} ${B - 28 - i * 24} L${X - 7} ${B - 40 - i * 24}`).join(' ')}" fill="none" stroke="#c98a1a" stroke-width="2.5"/>` }) + konica('#c98a1a') },
    led: { ime: 'Ledeni ročaj', acc: 'Ledeni ročaj', cena: 140, draw: () => shaft('#bfeeff', { inner: [[214, 1], [258, -1], [306, 1], [418, -1], [456, 1]].map(([y, f]) => line(`M${X - 6} ${y} L${X + 6} ${y + f * 8}`, 2, '#7fcff0')).join('') })
      + part(`M${X - 10} ${B - 8} L${X + 10} ${B - 8} L${X} ${B + 18} Z`, '#e6faff', { w: 3.5 })
      + sparkle(X - 2, 246, 5, '#ffffff') + sparkle(X + 3, 440, 4, '#ffffff') },
  };

  /* ── VRHOVI (vsak ima svojo ovratnico na vrhu ročaja) ── */
  const VRHOVI = {
    kristal: { ime: 'Kristalna krogla', acc: 'Kristalno kroglo', cena: 0, draw: c => {
      const Y = 128;
      return halo(Y, 50, c)
        + part(`M${X} ${Y - 28} C${X + 17} ${Y - 28} ${X + 29} ${Y - 16} ${X + 29} ${Y} C${X + 29} ${Y + 17} ${X + 17} ${Y + 29} ${X} ${Y + 29} C${X - 17} ${Y + 29} ${X - 29} ${Y + 17} ${X - 29} ${Y} C${X - 29} ${Y - 16} ${X - 17} ${Y - 28} ${X} ${Y - 28} Z`, c,
            { w: 4, shadow: `M${X + 8} ${Y - 32} L${X + 34} ${Y - 32} L${X + 34} ${Y + 34} L${X - 22} ${Y + 34} Z`, hi: `M${X - 18} ${Y - 10} Q${X - 16} ${Y - 22} ${X - 4} ${Y - 22} Q${X - 12} ${Y - 14} ${X - 14} ${Y - 4} Z` })
        + `<circle cx="${X - 11}" cy="${Y - 13}" r="4" fill="#fff" opacity=".9"/>`
        + [-1, 1].map(f => part(`M${X + f * 8} ${T - 6} C${X + f * 32} ${T - 18} ${X + f * 38} ${Y + 8} ${X + f * 30} ${Y - 14} C${X + f * 26} ${Y + 4} ${X + f * 22} ${T - 26} ${X + f * 5} ${T - 16} Z`, G, { w: 3 })).join('')
        + ovratnica();
    } },
    zvezda: { ime: 'Zvezdni vrh', acc: 'Zvezdni vrh', cena: 90, draw: c => {
      const Y = 118;
      return halo(Y, 52, c, .2)
        + `<circle cx="${X}" cy="${Y}" r="40" fill="none" stroke="${OL}" stroke-width="7"/><circle cx="${X}" cy="${Y}" r="40" fill="none" stroke="${G}" stroke-width="3.5"/>`
        + part(`M${X - 4} ${T - 10} L${X + 4} ${T - 10} L${X + 3} ${Y + 20} L${X - 3} ${Y + 20} Z`, G, { w: 3 })
        + star(X, Y, 34, c, 4) + star(X, Y + 1, 16, light(c), 2.5)
        + sparkle(X + 44, Y - 34, 6, '#fff6b0') + sparkle(X - 46, Y + 26, 5, '#fff6b0')
        + ovratnica();
    } },
    luna: { ime: 'Lunin vrh', acc: 'Lunin vrh', cena: 120, draw: c => {
      const Y = 124;
      return halo(Y - 4, 50, c, .18)
        + part(`M${X - 34} ${Y - 18} C${X - 40} ${Y + 18} ${X - 18} ${Y + 38} ${X} ${Y + 38} C${X + 18} ${Y + 38} ${X + 40} ${Y + 18} ${X + 34} ${Y - 18} C${X + 28} ${Y + 8} ${X + 14} ${Y + 22} ${X} ${Y + 22} C${X - 14} ${Y + 22} ${X - 28} ${Y + 8} ${X - 34} ${Y - 18} Z`, '#f6eec8',
            { w: 4, shadow: `M${X + 4} ${Y - 24} L${X + 46} ${Y - 24} L${X + 46} ${Y + 44} L${X + 4} ${Y + 44} Z`, hi: `M${X - 30} ${Y - 6} C${X - 32} ${Y + 14} ${X - 18} ${Y + 28} ${X - 8} ${Y + 32} L${X - 10} ${Y + 26} C${X - 20} ${Y + 20} ${X - 28} ${Y + 8} ${X - 30} ${Y - 6} Z` })
        + `<circle cx="${X}" cy="${Y - 2}" r="15" fill="${c}" stroke="${OL}" stroke-width="3.5"/><circle cx="${X - 5}" cy="${Y - 7}" r="4" fill="#fff" opacity=".85"/>`
        + part(`M${X - 5} ${T - 10} L${X + 5} ${T - 10} L${X + 4} ${Y + 36} L${X - 4} ${Y + 36} Z`, G, { w: 3 })
        + star(X - 40, Y - 30, 6, '#fff6b0', 2) + star(X + 42, Y - 26, 5, '#fff6b0', 2)
        + ovratnica();
    } },
    srce: { ime: 'Srčni vrh', acc: 'Srčni vrh', cena: 90, draw: c => {
      const Y = 126;
      const heart = (k, dy = 0) => `M${X} ${Y + 30 * k + dy} C${X - 12 * k} ${Y + 18 * k + dy} ${X - 34 * k} ${Y + 6 * k + dy} ${X - 34 * k} ${Y - 12 * k + dy} C${X - 34 * k} ${Y - 28 * k + dy} ${X - 18 * k} ${Y - 34 * k + dy} ${X} ${Y - 20 * k + dy} C${X + 18 * k} ${Y - 34 * k + dy} ${X + 34 * k} ${Y - 28 * k + dy} ${X + 34 * k} ${Y - 12 * k + dy} C${X + 34 * k} ${Y + 6 * k + dy} ${X + 12 * k} ${Y + 18 * k + dy} ${X} ${Y + 30 * k + dy} Z`;
      return halo(Y, 50, c, .2)
        + part(heart(1.18, 2), G, { w: 4 })
        + part(heart(.92), c, { w: 3.5, shadow: `M${X + 4} ${Y - 40} L${X + 40} ${Y - 40} L${X + 40} ${Y + 40} L${X + 4} ${Y + 40} Z`, hi: `M${X - 22} ${Y - 12} Q${X - 22} ${Y - 24} ${X - 10} ${Y - 22} Q${X - 18} ${Y - 16} ${X - 18} ${Y - 6} Z` })
        + part(`M${X - 4} ${T - 10} L${X + 4} ${T - 10} L${X + 3} ${Y + 32} L${X - 3} ${Y + 32} Z`, G, { w: 3 })
        + ovratnica();
    } },
    plamen: { ime: 'Plamenski vrh', acc: 'Plamenski vrh', cena: 180, draw: c => {
      const Y = 150;
      const flame = (k, f) => `<path d="M${X} ${Y - 86 * k} C${X + 10 * k} ${Y - 62 * k} ${X + 36 * k} ${Y - 46 * k} ${X + 30 * k} ${Y - 14 * k} C${X + 26 * k} ${Y} ${X + 12 * k} ${Y + 4} ${X} ${Y + 4} C${X - 12 * k} ${Y + 4} ${X - 26 * k} ${Y} ${X - 30 * k} ${Y - 14 * k} C${X - 36 * k} ${Y - 40 * k} ${X - 18 * k} ${Y - 50 * k} ${X - 12 * k} ${Y - 64 * k} C${X - 6 * k} ${Y - 52 * k} ${X - 2 * k} ${Y - 48 * k} ${X} ${Y - 44 * k} C${X + 2 * k} ${Y - 62 * k} ${X - 4 * k} ${Y - 74 * k} ${X} ${Y - 86 * k} Z" fill="${f}" stroke="${OL}" stroke-width="${k > .7 ? 3.5 : 0}" stroke-linejoin="round"/>`;
      return halo(Y - 36, 54, c, .22)
        + flame(1, c) + flame(.7, light(c)) + flame(.42, '#fffbe6')
        + part(`M${X - 28} ${Y - 2} Q${X} ${Y + 40} ${X + 28} ${Y - 2} Z`, G, { w: 4, shadow: `M${X} ${Y - 6} L${X + 34} ${Y - 6} L${X + 34} ${Y + 40} L${X} ${Y + 40} Z` })
        + ovratnica();
    } },
    pero: { ime: 'Sovje pero', acc: 'Sovje pero', cena: 140, draw: c => {
      const Y = 112;
      return halo(Y + 6, 46, c, .16)
        + part(`M${X} ${T - 12} C${X - 30} ${Y + 40} ${X - 30} ${Y - 30} ${X} ${Y - 62} C${X + 30} ${Y - 30} ${X + 30} ${Y + 40} ${X} ${T - 12} Z`, c,
            { w: 4, shadow: `M${X + 4} ${Y - 70} L${X + 36} ${Y - 70} L${X + 36} ${T} L${X + 4} ${T} Z`,
              inner: line(`M${X} ${T - 12} L${X} ${Y - 60}`, 3, shade(c))
                + [0, 1, 2, 3, 4, 5].map(i => line(`M${X - 1} ${Y + 44 - i * 18} L${X - 16} ${Y + 34 - i * 18} M${X + 1} ${Y + 42 - i * 18} L${X + 14} ${Y + 30 - i * 18}`, 2, shade(c))).join('') })
        + line(`M${X - 9} ${T - 14} L${X + 9} ${T - 20} M${X - 9} ${T - 6} L${X + 9} ${T - 12}`, 3.5, '#8a5a3b')
        + ovratnica('#8a5a3b');
    } },
    snezinka: { ime: 'Snežinka', acc: 'Snežinko', cena: 120, draw: c => {
      const Y = 118, R = 34;
      let arms = '';
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
        const P = (r, s) => `${(X + ca * r - sa * s).toFixed(1)} ${(Y + sa * r + ca * s).toFixed(1)}`;
        arms += `M${P(0, 0)} L${P(R, 0)} M${P(R * .55, 0)} L${P(R * .78, -10)} M${P(R * .55, 0)} L${P(R * .78, 10)}`;
      }
      return halo(Y, 52, c, .2)
        + part(`M${X - 4} ${T - 10} L${X + 4} ${T - 10} L${X + 3} ${Y + R} L${X - 3} ${Y + R} Z`, S, { w: 3 })
        + `<path d="${arms}" fill="none" stroke="${OL}" stroke-width="10" stroke-linecap="round"/><path d="${arms}" fill="none" stroke="${light(c)}" stroke-width="5" stroke-linecap="round"/>`
        + part(`M${X} ${Y - 11} L${X + 10} ${Y - 5} L${X + 10} ${Y + 5} L${X} ${Y + 11} L${X - 10} ${Y + 5} L${X - 10} ${Y - 5} Z`, c, { w: 3 })
        + `<circle cx="${X - 3}" cy="${Y - 4}" r="2.5" fill="#fff"/>`
        + ovratnica(S);
    } },
    hisa: { ime: 'Kamen hiše', acc: 'Kamen hiše', cena: 250, draw: () => {
      const P = HP(), Y = 124;
      return halo(Y, 50, P.lt, .22)
        + `<circle cx="${X}" cy="${Y}" r="36" fill="${P.metal}" stroke="${OL}" stroke-width="4"/>`
        + `<circle cx="${X}" cy="${Y}" r="27" fill="${P.pale}" stroke="${OL}" stroke-width="3"/>`
        + emblem(X, Y + 1, 17, P.col)
        + part(`M${X} ${Y - 50} L${X + 9} ${Y - 38} L${X} ${Y - 28} L${X - 9} ${Y - 38} Z`, P.gem, { w: 3 }) + `<circle cx="${X - 2}" cy="${Y - 41}" r="2" fill="#fff"/>`
        + part(`M${X - 5} ${T - 10} L${X + 5} ${T - 10} L${X + 4} ${Y + 34} L${X - 4} ${Y + 34} Z`, P.metal, { w: 3 })
        + ovratnica(P.metal);
    } },
  };

  /* ── OKRASI (front = čez vrh in ročaj) ── */
  const OKRASI = {
    nic: { ime: 'Brez okrasa', draw: () => '' },
    trak: { ime: 'Trak hiše', acc: 'Trak hiše', cena: 40, draw: () => {
      const c = HP().col;
      return part(`M${X + 6} ${T + 8} C${X + 30} ${T + 20} ${X + 26} ${T + 56} ${X + 44} ${T + 82} C${X + 30} ${T + 80} ${X + 22} ${T + 74} ${X + 18} ${T + 66} C${X + 14} ${T + 44} ${X + 4} ${T + 30} ${X + 2} ${T + 18} Z`, c, { w: 3, shadow: `M${X + 20} ${T} L${X + 50} ${T} L${X + 50} ${T + 90} L${X + 20} ${T + 90} Z` })
        + part(`M${X - 4} ${T + 10} C${X - 26} ${T + 26} ${X - 20} ${T + 52} ${X - 34} ${T + 74} C${X - 20} ${T + 74} ${X - 14} ${T + 66} ${X - 12} ${T + 58} C${X - 8} ${T + 40} ${X} ${T + 28} ${X + 2} ${T + 18} Z`, c, { w: 3 })
        + `<circle cx="${X}" cy="${T + 12}" r="7" fill="${c}" stroke="${OL}" stroke-width="3"/>`;
    } },
    listi: { ime: 'Bršljan', acc: 'Bršljan', cena: 50, draw: () => {
      const d = `M${X + 6} ${T + 20} C${X - 14} ${T + 34} ${X + 16} ${T + 52} ${X - 6} ${T + 68} C${X - 18} ${T + 80} ${X + 14} ${T + 96} ${X - 4} ${T + 112} C${X - 14} ${T + 124} ${X + 10} ${T + 138} ${X - 2} ${T + 152}`;
      const leaf = (x, y, f, c) => part(`M${x} ${y} C${x + f * 12} ${y - 4} ${x + f * 18} ${y - 14} ${x + f * 14} ${y - 22} C${x + f * 4} ${y - 18} ${x - f * 2} ${y - 10} ${x} ${y} Z`, c, { w: 2.5 });
      return line(d, 6) + line(d, 3, '#5fae48')
        + leaf(X - 6, T + 44, -1, '#7cc35d') + leaf(X + 8, T + 66, 1, '#5fae48') + leaf(X - 8, T + 96, -1, '#5fae48') + leaf(X + 6, T + 124, 1, '#7cc35d') + leaf(X - 4, T + 148, -1, '#7cc35d');
    } },
    obroci: { ime: 'Zlati obroči', acc: 'Zlate obroče', cena: 100, draw: () => [[T + 44, 10], [T + 96, 8], [B - 56, 10]].map(([y, h]) => part(`M${X - 11} ${y} L${X + 11} ${y} L${X + 11} ${y + h} L${X - 11} ${y + h} Z`, G,
        { w: 3, inner: `<path d="M${X - 11} ${y + h / 2} L${X + 11} ${y + h / 2}" stroke="#c98a1a" stroke-width="1.5"/>`, clip: true })
        + `<circle cx="${X}" cy="${y + h / 2}" r="2.6" fill="#ff6a5a" stroke="${OL}" stroke-width="1.2"/>`).join('') },
    verizica: { ime: 'Verižica z obeskom', acc: 'Verižico z obeskom', cena: 80, draw: () => {
      const pts = [[X - 10, T + 14], [X - 16, T + 26], [X - 20, T + 38], [X - 22, T + 50], [X - 22, T + 62]];
      return pts.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.5" ry="5" fill="none" stroke="${OL}" stroke-width="4.5"/><ellipse cx="${x}" cy="${y}" rx="3.5" ry="5" fill="none" stroke="${G}" stroke-width="2"/>`).join('')
        + part(`M${X - 22} ${T + 66} C${X - 34} ${T + 66} ${X - 36} ${T + 86} ${X - 22} ${T + 92} C${X - 28} ${T + 84} ${X - 28} ${T + 72} ${X - 22} ${T + 66} Z`, G, { w: 3 })
        + star(X - 24, T + 80, 5, '#fff6b0', 1.8);
    } },
  };

  /* ── UROKI (Nino, 13. 12. 2026): ob pravilnem odgovoru iz vrha palice mirno odletijo drobni delci.
     Brez bliska in utripanja: vsak delec se enkrat počasi pokaže, dvigne in zbledi. Pri »zmanjšaj
     gibanje« se ne pokažejo. Oblike so samostojne (brez part/line), da delujejo v kateremkoli oknu. */
  const O = '#3a2a3a';
  const UROKI = {
    zvezdice: { ime: 'Zvezdice', acc: 'Zvezdice', cena: 100, oblika: i => {
      const c = ['#ffd25a', '#fff2a8', '#ffb84a'][i % 3], p = [];
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 3.6 : 8.5; p.push((r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1)); }
      return `<path d="M${p.join(' L')} Z" fill="${c}" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`; } },
    srcki: { ime: 'Srčki', acc: 'Srčke', cena: 120, oblika: i => {
      const c = ['#ff6f9f', '#ff9cc4', '#ff4f6d'][i % 3];
      return `<path d="M0 7.5 C-3 4.5 -8.5 1.5 -8.5 -3 C-8.5 -7 -4.5 -8.5 0 -4.5 C4.5 -8.5 8.5 -7 8.5 -3 C8.5 1.5 3 4.5 0 7.5 Z" fill="${c}" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="-4" cy="-3.5" r="1.5" fill="#fff" opacity=".8"/>`; } },
    mehurcki: { ime: 'Mehurčki', acc: 'Mehurčke', cena: 150, oblika: i => {
      const r = [7, 5, 8.5][i % 3];
      return `<circle r="${r}" fill="#bfeaff" fill-opacity=".45" stroke="#5aa9d6" stroke-width="1.4"/><path d="M${-r * .5} ${-r * .2} A${r * .55} ${r * .55} 0 0 1 ${-r * .1} ${-r * .6}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`; } },
    listki: { ime: 'Listki', acc: 'Listke', cena: 150, oblika: i => {
      const c = ['#7cc35d', '#5fae48', '#e0a43a'][i % 3];
      return `<path d="M-7 6 C-8 -2 -2 -8 8 -7 C7 2 1 8 -7 6 Z" fill="${c}" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/><path d="M-6 5 C-1 1 3 -2 6 -5" fill="none" stroke="${O}" stroke-width="1" stroke-linecap="round"/>`; } },
    snezinke: { ime: 'Snežinke', acc: 'Snežinke', cena: 200, oblika: () => {
      let d = '';
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, x = (8 * Math.cos(a)).toFixed(1), y = (8 * Math.sin(a)).toFixed(1); d += `M0 0 L${x} ${y} `; }
      return `<path d="${d}" stroke="#4f8fc0" stroke-width="3.6" stroke-linecap="round"/><path d="${d}" stroke="#e8f8ff" stroke-width="1.8" stroke-linecap="round"/><circle r="2" fill="#bfeaff" stroke="#4f8fc0" stroke-width="1"/>`; } },
    note: { ime: 'Notice', acc: 'Notice', cena: 250, oblika: i => {
      const c = ['#b48cff', '#7f9cff', '#ff8ccf'][i % 3];
      return `<path d="M-1 4 L-1 -8 L7 -10 L7 1" fill="none" stroke="${O}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="-4" cy="5" rx="4" ry="3" fill="${c}" stroke="${O}" stroke-width="1.3"/><ellipse cx="4" cy="2" rx="4" ry="3" fill="${c}" stroke="${O}" stroke-width="1.3"/>`; } },
  };
  /* Delci, mirujoči (kartica v trgovini): okoli točke x, y v risbi lika. */
  const urokSlika = (id, x = X, y = 118) => { const u = UROKI[id]; if (!u) return '';
    return [[-44, -30, 1.3], [40, -40, 1.1], [-30, 34, 1], [46, 20, 1.2], [4, -66, 1], [-58, 0, .9]].map(([dx, dy, k], i) =>
      `<g transform="translate(${x + dx} ${y + dy}) scale(${k})">${u.oblika(i)}</g>`).join(''); };
  /* Delci, ki odletijo (enkrat): v dokumentu doc z mesta x, y na zaslonu (px). size = velikost delca v px. */
  function puh(doc, id, x, y, size = 22, n = 7) {
    const u = UROKI[id]; if (!u || !doc || !doc.body) return;
    try { if (doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {}
    if (!doc.getElementById('palicaPuhCss')) {
      const st = doc.createElement('style'); st.id = 'palicaPuhCss';
      st.textContent = `.pal-puh { position: fixed; pointer-events: none; z-index: 9002; opacity: 0; animation: palPuh var(--t) ease-out var(--d) forwards; }
        .pal-puh svg { width: 100%; height: 100%; display: block; overflow: visible; }
        @keyframes palPuh { 0% { opacity: 0; transform: translate(0, 0) scale(.5) rotate(0deg); } 18% { opacity: 1; }
          70% { opacity: .9; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(1) rotate(var(--r)); } }`;
      doc.head.appendChild(st);
    }
    for (let i = 0; i < n; i++) {
      const e = doc.createElement('span'); e.className = 'pal-puh';
      const sz = size * (.75 + Math.random() * .5), a = -Math.PI / 2 + (i / (n - 1) - .5) * 2.2 + (Math.random() - .5) * .3, d = size * (2.4 + Math.random() * 2);
      Object.assign(e.style, { left: (x - sz / 2) + 'px', top: (y - sz / 2) + 'px', width: sz + 'px', height: sz + 'px' });
      e.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px'); e.style.setProperty('--dy', (Math.sin(a) * d - size).toFixed(0) + 'px');
      e.style.setProperty('--r', ((Math.random() - .5) * 60).toFixed(0) + 'deg');
      e.style.setProperty('--t', (1.4 + Math.random() * .5).toFixed(2) + 's'); e.style.setProperty('--d', (i * .05).toFixed(2) + 's');
      e.innerHTML = `<svg viewBox="-11 -11 22 22">${u.oblika(i)}</svg>`;
      doc.body.appendChild(e); setTimeout(() => e.remove(), 2600);
    }
  }
  /* Vrh palice v risbi lika (viewBox 0 0 512 512): od tu letijo delci. */
  const VRH = { x: X, y: 118 };

  function draw(cfg = {}) {
    const r = ROCAJI[cfg.r] || ROCAJI.les, v = VRHOVI[cfg.v] || VRHOVI.kristal, o = OKRASI[cfg.o] || OKRASI.nic;
    return r.draw() + v.draw(col(cfg.b)) + o.draw();
  }

  /* ── PALIČICE (Nino, 23. 12. 2026: »little wands … not big sticks for walking … different sizes and shapes and colors«):
     kratke čarovniške paličice, ki jih lik drži v pesti in z njimi kaže navzgor in ven. Izvirne risbe, ne filmske.
     Vsaka je narisana navpično na osi x = 326 (pest na y 374, konica zgoraj) in vsa skupaj, s konico in sijem vred,
     zavrtena za `kot`; gripRot v lik.html je isti kot. Cene se MORAJO ujemati z gamifikacija/zagon-sql/26-palicice.sql. */
  const PX = 326, PY = 374, f1 = n => n.toFixed(1);
  /* Zožen les od y0 (spodaj) do y1 (zgoraj), širok w0 → w1; os(t) odmik osi, deb(t) dodatna debelina. */
  function lesen(y0, y1, w0, w1, fill, o = {}) {
    const n = 28, L = [], R = [], S = [], os = o.os || (() => 0), deb = o.deb || (() => 0);
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = f1(y0 + (y1 - y0) * t), w = (w0 + (w1 - w0) * t) / 2 + deb(t), x = PX + os(t);
      L.push(`${f1(x - w)} ${y}`); R.unshift(`${f1(x + w)} ${y}`); S.push(`${f1(x + w * .15)} ${y}`);
    }
    return part(`M${L.join(' L')} L${R.join(' L')} Z`, fill, { w: 3.6, shadow: `M${S.join(' L')} L${PX + 40} ${y1} L${PX + 40} ${y0} Z`, inner: o.inner });
  }
  const obrocek = (y, w, h, c) => part(`M${PX - w} ${y} Q${PX} ${y + 4} ${PX + w} ${y} L${PX + w} ${y + h} Q${PX} ${y + h + 4} ${PX - w} ${y + h} Z`, c, { w: 2.8, shadow: `M${PX + 2} ${y - 4} L${PX + w + 4} ${y - 4} L${PX + w + 4} ${y + h + 8} L${PX + 2} ${y + h + 8} Z` });
  /* Miren sij in iskrice okoli konice (x, y). */
  const konicaSij = (x, y, c, c2 = '#ffffff', r = 26) => `<circle class="gp" cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".28"/><circle class="gp" cx="${x}" cy="${y}" r="${r * .5}" fill="${c}" opacity=".55" style="animation-delay:.5s"/>`
    + sparkle(x, y, 13, c2) + `<g class="tw">${sparkle(x + 24, y - 14, 6, c)}</g><g class="tw" style="animation-delay:.8s">${sparkle(x - 22, y - 18, 5, c)}</g><g class="tw" style="animation-delay:1.5s">${sparkle(x + 5, y - 32, 4.5, c)}</g>`;
  const PALCKE = {
    /* kratka in čokata: svetel hrast, na koncu želod, nad pestjo hrastova lista */
    'palcka-hrast': { ime: 'Hrastova paličica', acc: 'Hrastovo paličico', red: 'navaden', cena: 90, kot: 30, risba: () => {
      const list = f => part(`M${PX + f * 4} 344 C${PX + f * 9} 346 ${PX + f * 14} 342 ${PX + f * 15} 336 C${PX + f * 22} 336 ${PX + f * 25} 329 ${PX + f * 21} 325 C${PX + f * 25} 319 ${PX + f * 21} 313 ${PX + f * 15} 315 C${PX + f * 10} 316 ${PX + f * 4} 330 ${PX + f * 4} 344 Z`, f < 0 ? '#7cc35d' : '#5fae48', { w: 2.6, inner: line(`M${PX + f * 5} 342 Q${PX + f * 9} 330 ${PX + f * 18} 321`, 1.6, '#3f8a35'), clip: true });
      return konicaSij(PX, 250, '#ffd76a', '#fffbe0', 24)
        + lesen(408, 256, 19, 10, '#b9824f', { inner: line('M322 330 L323 272 M329 340 L328 296 M325 318 Q321 310 325 302', 2, '#8a5a30') })
        + list(-1) + list(1)
        + part(`M314 412 C313 430 320 440 326 444 C332 440 339 430 338 412 Z`, '#d9a35f', { w: 3.2, shadow: 'M328 408 L344 408 L344 446 L328 446 Z' })
        + part(`M310 402 Q326 394 342 402 L340 414 Q326 420 312 414 Z`, '#7a4e2a', { w: 3.2, inner: line('M316 400 L322 416 M326 398 L332 416 M336 400 L330 408 M322 398 L316 412', 1.6, '#55341a'), clip: true });
    } },
    /* dolga in tanka: svetla vrba, rahlo valovita, ročaj ovit z zeleno vrvico */
    'palcka-vrba': { ime: 'Vrbova paličica', acc: 'Vrbovo paličico', red: 'navaden', cena: 120, kot: 24, risba: () => {
      const os = t => Math.sin(t * Math.PI * 2.1) * 4.5 * (1 - t * .25), x1 = PX + os(1);
      return konicaSij(x1, 186, '#a6f08a', '#f6ffe9')
        + lesen(424, 192, 14, 6, '#f0dcae', { os, inner: line('M325 300 Q328 270 324 240 M330 336 Q333 322 331 308', 1.8, '#c9a968') })
        + lesen(424, 330, 17, 14, '#6fae5a', { os: t => os(t * .405), inner: [418, 408, 398, 350, 341, 332].map(y => line(`M312 ${y + 5} L342 ${y - 4}`, 2.4, '#3f7a38')).join('') })
        + `<circle cx="${PX}" cy="430" r="8" fill="#f0dcae" stroke="${OL}" stroke-width="3"/>`
        + part(`M325 264 C335 263 343 254 342 244 C332 245 325 253 325 264 Z`, '#8fd06f', { w: 2.4, inner: line('M326 263 Q331 254 338 248', 1.4, '#4f9440'), clip: true });
    } },
    /* grčasta in zlomljena kot trn: temna, s trni in vijoličnim sijem */
    'palcka-trn': { ime: 'Trnova paličica', acc: 'Trnovo paličico', red: 'redek', cena: 180, kot: 32, risba: () => {
      const P = [[0, 0], [.3, 0], [.45, 5], [.62, -5], [.8, 4], [1, 0]];
      const os = t => { for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const [a, x] = P[i - 1], [b, y] = P[i]; return x + (y - x) * (t - a) / (b - a); } return 0; };
      const trn = (x, y, f) => part(`M${x} ${y + 7} L${x + f * 14} ${y - 7} L${x} ${y - 5} Z`, '#4a3f5c', { w: 2.6 });
      return konicaSij(PX, 220, '#b47cff', '#f3e8ff', 28)
        + trn(PX + 7, 322, 1) + trn(PX - 7, 296, -1) + trn(PX + 5, 268, 1)
        + lesen(414, 226, 18, 7, '#4a3f5c', { os, deb: t => [.45, .62, .8].reduce((s, k) => s + 2.6 * Math.exp(-(((t - k) / .035) ** 2)), 0), inner: line('M322 334 L329 318 M324 300 L320 288 M329 262 L326 246', 2, '#7d6b9c') })
        + obrocek(342, 11, 7, '#a9b2c4') + obrocek(400, 12, 7, '#a9b2c4')
        + part(`M${PX} 408 L${PX + 11} 420 L${PX} 438 L${PX - 11} 420 Z`, '#9a5cf0', { w: 3, shadow: `M${PX} 404 L${PX + 14} 404 L${PX + 14} 442 L${PX} 442 Z` }) + `<circle cx="${PX - 4}" cy="417" r="2.2" fill="#fff"/>`;
    } },
    /* rdeča, ročaj z luskami, zlat krempelj drži žareč kamen, konica kot žerjavica */
    'palcka-zmaj': { ime: 'Zmajeva paličica', acc: 'Zmajevo paličico', red: 'redek', cena: 240, kot: 34, risba: () => {
      const luske = [404, 394, 384, 352, 343, 334].map((y, i) => [-9, 0, 9].map(d => `<path d="M${PX + d + (i % 2 ? 4.5 : 0) - 5} ${y} q5 9 10 0" fill="none" stroke="#7a1f22" stroke-width="2"/>`).join('')).join('');
      return konicaSij(PX, 214, '#ff9a3c', '#fff3c4', 28)
        + lesen(334, 220, 13, 7, '#c23a34', { inner: `<path d="M318 330 ${[0, 1, 2, 3, 4].map(i => `L334 ${320 - i * 22} L319 ${309 - i * 22}`).join(' ')}" fill="none" stroke="#f4c542" stroke-width="2.6"/>` })
        + lesen(410, 328, 22, 18, '#d8483f', { inner: luske })
        + obrocek(322, 12, 8, G)
        + `<circle cx="${PX}" cy="424" r="12" fill="#ffb13d" stroke="${OL}" stroke-width="3"/><circle cx="${PX - 4}" cy="420" r="3" fill="#fff" opacity=".9"/>`
        + [-1, 0, 1].map(f => part(`M${PX + f * 9 - 4} 408 L${PX + f * 9 + 4} 408 Q${PX + f * 13 + 1} 422 ${PX + f * 7} 434 Q${PX + f * 9 - 3} 420 ${PX + f * 9 - 4} 408 Z`, G, { w: 2.4 })).join('')
        + obrocek(402, 13, 7, G);
    } },
    /* zavita kot samorogov rog: turkizna, biser v školjki */
    'palcka-morje': { ime: 'Morska paličica', acc: 'Morsko paličico', red: 'redek', cena: 240, kot: 26, risba: () => {
      const vijak = Array.from({ length: 9 }, (_, i) => `M${PX - 12} ${336 - i * 15} Q${PX} ${338 - i * 15} ${PX + 12} ${324 - i * 15}`).join(' ');
      return konicaSij(PX, 198, '#7fe6ff', '#ffffff')
        + part(`M${PX - 9} 346 Q${PX - 8} 270 ${PX} 200 Q${PX + 8} 270 ${PX + 9} 346 Z`, '#8fe3dc', { w: 3.6, shadow: `M${PX + 1} 196 L${PX + 14} 196 L${PX + 14} 350 L${PX + 2} 350 Z`, inner: line(vijak, 2.6, '#3aa5a8') })
        + lesen(408, 344, 17, 15, '#2f8fa6', { inner: line('M316 404 Q326 396 336 404 M316 350 Q326 342 336 350', 2.2, '#bff3ee') })
        + part(`M${PX} 352 C${PX - 10} 354 ${PX - 20} 344 ${PX - 19} 332 Q${PX - 14} 326 ${PX - 9} 331 Q${PX - 5} 322 ${PX} 328 Q${PX + 5} 322 ${PX + 9} 331 Q${PX + 14} 326 ${PX + 19} 332 C${PX + 20} 344 ${PX + 10} 354 ${PX} 352 Z`, '#ffb7a6', { w: 3, shadow: `M${PX + 6} 320 L${PX + 24} 320 L${PX + 24} 358 L${PX + 4} 358 Z`, inner: line(`M${PX} 350 L${PX - 12} 332 M${PX} 350 L${PX} 330 M${PX} 350 L${PX + 12} 332`, 1.8, '#d97a6c') })
        + `<circle cx="${PX}" cy="420" r="12" fill="#fdf6ff" stroke="${OL}" stroke-width="3"/><path d="M${PX + 3} 410 A10.5 10.5 0 0 1 ${PX - 6} 429 A13 13 0 0 0 ${PX + 3} 410 Z" fill="#d8cdee"/><circle cx="${PX - 4}" cy="416" r="3" fill="#fff"/>`;
    } },
    /* najdaljša in vitka: polnočno modra s srebrnim ozvezdjem, na konici majhen brušen kristal, na ročaju srebrna luna */
    'palcka-zvezda': { ime: 'Zvezdna paličica', acc: 'Zvezdno paličico', red: 'epski', cena: 320, kot: 28, risba: () => {
      const T = [[323, 316], [329, 295], [324, 274], [328, 253], [325, 234], [327, 216]];
      return konicaSij(PX, 180, '#9fc4ff', '#ffffff', 30)
        + lesen(408, 194, 15, 6, '#2f3a78', { inner: line('M' + T.map(p => p.join(' ')).join(' L'), 1.3, '#9fb4ec') + T.map(([x, y], i) => sparkle(x, y, i % 2 ? 4 : 5.5, '#ffffff')).join('') })
        + part(`M${PX} 172 L${PX + 6} 183 L${PX + 4} 196 L${PX - 4} 196 L${PX - 6} 183 Z`, '#d9eaff', { w: 2.6, inner: line(`M${PX - 6} 183 L${PX + 6} 183 M${PX} 183 L${PX} 196`, 1.3, '#7fa4dc'), clip: true })
        + obrocek(194, 5.5, 5, S) + obrocek(336, 10, 5, S) + obrocek(345, 11, 5, S) + obrocek(400, 11, 6, S)
        + `<circle cx="${PX}" cy="421" r="13" fill="#3c4a94" stroke="${OL}" stroke-width="3"/><path d="M${PX + 3} 411.5 A10 10 0 1 0 ${PX + 8} 427 A8.5 8.5 0 0 1 ${PX + 3} 411.5 Z" fill="#ffe9a8"/>` + sparkle(PX + 5, 419, 4, '#ffffff');
    } },
  };
  const palcka = id => `<g transform="rotate(${PALCKE[id].kot} ${PX} ${PY})">${PALCKE[id].risba()}</g>`;

  window.Palica = { draw, ROCAJI, VRHOVI, OKRASI, BARVE, UROKI, urokSlika, puh, VRH, X, PALCKE, palcka };
})();
