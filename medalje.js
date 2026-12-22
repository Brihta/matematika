/* Nove medalje za vadbo (22. 12. 2026; za zdaj samo z ?vadba=1, gl. vadba.js). Izvirna risba SVG v slogu grbov hiš (grbi.js):
   debela temna obroba, kovina s svetlimi in temnimi pasovi, relief sove Brihte.
   Silhueta je pri vsaki bogatejša: lesen kolut → kovan osmerokotnik → bron s trakom → srebrna zvezda z lovorjem → zlato sonce s krono.
   Medalje.draw(i, size) → '<svg …>' (i = 0..4). Pod 56 px se nariše poenostavljena različica (debelejša obroba, manj drobnih delov). */
(function () {
  const OL = '#211620';
  let uid = 0, DEFS = [];
  const hex = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const dk = (c, t = .35) => mix(c, '#22102a', t), lt = (c, t = .4) => mix(c, '#ffffff', t);
  const f = v => +v.toFixed(1);
  const grad = (stops, x1, y1, x2, y2) => { const i = 'md' + (++uid);
    DEFS.push(`<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`); return `url(#${i})`; };
  const rad = (stops, cx, cy, r) => { const i = 'md' + (++uid);
    DEFS.push(`<radialGradient id="${i}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`); return `url(#${i})`; };
  const metal = (M, k = 1) => grad([[0, lt(M, .7 * k)], [.24, M], [.43, dk(M, .34)], [.58, lt(M, .5 * k)], [.8, M], [1, dk(M, .48)]], 38, 24, 162, 176);
  const pol = (n, r, off = 0, cx = 100, cy = 100) => Array.from({ length: n }, (_, i) => { const a = (off + i * 360 / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const poly = p => 'M' + p.map(([x, y]) => f(x) + ' ' + f(y)).join(' L') + ' Z';
  const star = (n, R, r, off = -90) => poly(Array.from({ length: 2 * n }, (_, i) => { const a = (off + i * 180 / n) * Math.PI / 180, q = i % 2 ? r : R; return [100 + q * Math.cos(a), 100 + q * Math.sin(a)]; }));
  const P = (d, fill, w = 5, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;
  const C = (r, fill, w = 5, x = 100, y = 100) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}"${w ? ` stroke="${OL}" stroke-width="${w}"` : ''}/>`;
  const L = (d, c, w, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
  const flip = s => `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;

  /* sova Brihta kot relief: čopki, velike oči, kljun */
  function owl(M, eye, w, small, k = 1) {
    const body = 'M62 66 C68 76 80 79 100 79 C120 79 132 76 138 66 C146 84 147 104 138 121 C130 136 116 143 100 145 C84 143 70 136 62 121 C53 104 54 84 62 66 Z';
    const face = grad([[0, lt(M, .62)], [.5, M], [1, dk(M, .3)]], 70, 66, 130, 146);
    let s = `<path d="${body}" fill="${dk(M, .6)}" transform="translate(3 5)" opacity=".55"/>` + P(body, face, w);
    if (!small) s += L('M66 74 C74 82 86 85 100 85', lt(M, .85), 2.4, .8) + L('M88 132 Q92 136 96 132 M104 132 Q108 136 112 132 M96 138 Q100 142 104 138', dk(M, .5), 2.2, .9);
    const er = small ? 18 : 16.5;
    s += [82, 118].map(x => C(er, eye.ring, w * .8, x, 102) + C(small ? 9.5 : 8.5, eye.dot, 0, x, 102) + C(3, '#fff', 0, x - 3, 98.5)).join('');
    s += P(small ? 'M91 113 L109 113 L100 130 Z' : 'M92 113 L108 113 L100 128 Z', eye.beak, w * .7);
    return k === 1 ? s : `<g transform="translate(100 100) scale(${k}) translate(-100 -103)">${s}</g>`;
  }
  const gem = (x, y, r, c, w) => { const o = pol(8, r, 22.5, x, y), i = pol(8, r * .52, 22.5, x - 1, y - 1);
    return P(poly(o), c, w) + o.map((p, k) => { const n = (k + 1) % 8, t = Math.cos((45 * (k + 1) + 135) * Math.PI / 180); return `<path d="${poly([p, o[n], i[n], i[k]])}" fill="${t > 0 ? lt(c, t * .6) : dk(c, -t * .5)}"/>`; }).join('') + `<path d="${poly(i)}" fill="${lt(c, .45)}"/>`
      + `<path d="${poly(o)}" fill="none" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round"/>`; };
  /* lovorova veja ob levi strani (desna je zrcalna) */
  function laurel(M, R, n, w, small) {
    const g = grad([[0, lt(M, .6)], [.5, M], [1, dk(M, .4)]], 10, 40, 60, 180); let s = '';
    s += L(`M100 ${100 + R} A${R} ${R} 0 0 1 ${f(100 - R * Math.cos(.7))} ${f(100 - R * Math.sin(.7))}`, OL, small ? 7 : 6) + (small ? '' : L(`M100 ${100 + R} A${R} ${R} 0 0 1 ${f(100 - R * Math.cos(.7))} ${f(100 - R * Math.sin(.7))}`, M, 2.5));
    for (let i = 0; i < n; i++) { const a = 108 + i * (106 / (n - 1)), A = a * Math.PI / 180, x = 100 + R * Math.cos(A), y = 100 + R * Math.sin(A), l = small ? 21 : 17;
      for (const side of small ? [1] : [1, -1]) s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a + 90 + side * 36)})">${P(`M0 0 C${l * .35} ${-l * .42} ${l * .8} ${-l * .3} ${l} 0 C${l * .8} ${l * .3} ${l * .35} ${l * .42} 0 0 Z`, g, w)}</g>`; }
    return s + flip(s);
  }
  const tails = (c, w) => { const g = grad([[0, lt(c, .2)], [1, dk(c, .35)]], 0, 130, 0, 200);
    const t = P('M70 128 L48 190 L66 183 L78 197 L98 142 Z', g, w) + L('M76 136 L57 184', lt(c, .6), 2.5, .7); return t + flip(t); };

  const DRAW = [
    /* 1 LESENA: rezina debla z lubjem in letnicami, vrezana sova, listič */
    (w, S) => { const bark = '#6b4326', W = '#d49a5c', n = 22;
      const edge = poly(pol(n, 1).map(([x, y], i) => { const r = 88 + [0, 4, -2, 3, -3, 2, 5, -1][i % 8]; return [100 + (x - 100) * r, 100 + (y - 100) * r]; }));
      let s = P(edge, grad([[0, '#9a6a3f'], [1, '#4a2c18']], 40, 20, 160, 180), w);
      if (!S) s += pol(18, 82, 6).map(([x, y], i) => L(`M${f(x)} ${f(y)} l${f((x - 100) * .05)} ${f((y - 100) * .05)}`, i % 2 ? '#3a2112' : '#b98553', 3.5)).join('');
      s += C(74, rad([[0, '#eebd80'], [.7, W], [1, '#b87b41']], 88, 84, 84), w * .7);
      s += (S ? [62] : [67, 59, 51]).map((r, i) => `<path d="M${100 - r} 100 a${r} ${r - 2} 0 1 1 ${2 * r} 0 a${r} ${r + 1} 0 1 1 ${-2 * r} 0" fill="none" stroke="#a4672f" stroke-width="${S ? 4 : 2.4}" opacity=".7"/>`).join('');
      if (!S) s += L('M174 100 L152 104 L146 101', '#6b3f1f', 3);
      s += owl('#c08548', { ring: '#f8dcae', dot: '#4a2c18', beak: '#7a4a26' }, w * .85, S, S ? 1.08 : .98);
      const leaf = P('M140 34 C146 14 168 8 184 14 C182 32 164 46 140 34 Z', grad([[0, '#9bd06a'], [1, '#4a8a3c']], 145, 10, 175, 44), w * .8) + L('M146 32 L172 20', '#2f6a2c', 2.5);
      return s + leaf; },
    /* 2 ŽELEZNA: kovan osmerokotnik z zakovicami in udrtinami kladiva */
    (w, S) => { const M = '#7d8794';
      let s = P(poly(pol(8, 93, 22.5)), metal(dk(M, .12)), w) + P(poly(pol(8, 77, 22.5)), grad([[0, '#4d5561'], [1, '#737d8b']], 50, 30, 150, 170), w * .7);
      const o = pol(8, 93, 22.5), i = pol(8, 77, 22.5);
      s += o.map((p, k) => L(`M${f(p[0])} ${f(p[1])} L${f(i[k][0])} ${f(i[k][1])}`, OL, S ? 3 : 2, .6)).join('');
      if (!S) s += [[58, 64, 9], [146, 72, 8], [52, 124, 8], [150, 130, 9], [100, 40, 7], [84, 160, 7]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .7}" fill="#3e4652" opacity=".6"/>` + L(`M${x - r * .7} ${y + r * .5} Q${x} ${y + r} ${x + r * .8} ${y + r * .3}`, '#a9b4c2', 1.8, .8)).join('');
      s += pol(8, 85, 0).map(([x, y]) => S ? C(5.5, '#c5ced9', 2.5, x, y) : C(6, '#aab4c1', 2.6, x, y) + C(2, '#fff', 0, x - 1.8, y - 1.8)).join('');
      return s + owl(M, { ring: '#d5dce5', dot: '#262b33', beak: '#3e4652' }, w * .85, S, S ? 1.06 : 1); },
    /* 3 BRONASTA: valovit rob, trak, prvi lesk */
    (w, S) => { const M = '#c4702f', n = 16;
      let d = ''; pol(n, 82).forEach(([x, y], i, a) => { const q = a[(i + 1) % n], am = (i + .5) * 360 / n * Math.PI / 180; if (!i) d = `M${f(x)} ${f(y - 8)}`; d += ` Q${f(100 + 99 * Math.cos(am))} ${f(92 + 99 * Math.sin(am))} ${f(q[0])} ${f(q[1] - 8)}`; });
      let s = tails('#2f7d6a', w * .85) + P(d + ' Z', metal(M), w) + '<g transform="translate(0 -8)">' + C(71, grad([[0, '#8a4218'], [1, '#d98a4c']], 50, 40, 150, 160), w * .7);
      if (!S) s += `<circle cx="100" cy="100" r="64" fill="none" stroke="${lt(M, .5)}" stroke-width="4" stroke-dasharray=".1 10" stroke-linecap="round"/>` + `<circle cx="100" cy="100" r="75.5" fill="none" stroke="${lt(M, .75)}" stroke-width="1.8" opacity=".8"/>`;
      return s + owl('#d07c3a', { ring: '#ffd9b0', dot: '#4a1f0c', beak: '#7a3413' }, w * .85, S, S ? 1.05 : .95) + '</g>'; },
    /* 4 SREBRNA: osmerokraka zvezda, lovor, safir */
    (w, S) => { const M = '#c3cedb';
      let s = S ? '' : laurel('#aebccd', 82, 7, 2.6, S);
      s += P(star(8, S ? 97 : 86, S ? 70 : 62, -90), metal(M), w);
      if (!S) s += pol(8, 1, -90).map((_, i) => { const a = (-90 + i * 45) * Math.PI / 180; return L(`M${f(100 + 60 * Math.cos(a))} ${f(100 + 60 * Math.sin(a))} L${f(100 + 78 * Math.cos(a))} ${f(100 + 78 * Math.sin(a))}`, '#fff', 2, .9); }).join('');
      s += C(56, grad([[0, '#23467e'], [1, '#5f92d6']], 60, 50, 140, 150), w * .7) + (S ? '' : `<circle cx="100" cy="100" r="51" fill="none" stroke="#dfe9f5" stroke-width="2"/>`);
      s += owl('#dbe4ee', { ring: '#ffffff', dot: '#1d3b70', beak: '#7f93ad' }, w * .8, S, S ? .9 : .82);
      return s + gem(100, S ? 26 : 24, S ? 15 : 13, '#2f7be0', w * .75); },
    /* 5 ZLATA: sončni žarki, lovor, krona z rubinom, trak */
    (w, S) => { const M = '#efb82c';
      let s = tails('#b8323a', w * .85);
      s += P(star(S ? 12 : 18, S ? 95 : 90, S ? 72 : 72, -90), grad([[0, '#fff2b0'], [.5, '#f6c63c'], [1, '#c27a10']], 40, 20, 160, 180), w * .85);
      if (!S) s += laurel('#f5cf55', 74, 7, 2.6, S);
      s += C(60, metal(M), w * .9) + C(50, grad([[0, '#8f1d2b'], [1, '#d9464e']], 60, 50, 140, 150), w * .65);
      if (!S) s += `<circle cx="100" cy="100" r="55" fill="none" stroke="#fff6cf" stroke-width="3.6" stroke-dasharray=".1 9.6" stroke-linecap="round"/>`;
      s += owl('#f7c945', { ring: '#fff7d6', dot: '#7a1420', beak: '#c8660f' }, w * .8, S, S ? .86 : .77);
      const cr = 'M64 46 L58 12 L80 26 L100 2 L120 26 L142 12 L136 46 Q100 56 64 46 Z';
      s += P(cr, metal('#f7c93e'), w * .85) + L('M68 40 Q100 49 132 40', '#fff3b8', 2.6, .9) + (S ? '' : [[58, 12], [142, 12], [100, 4]].map(([x, y]) => C(4.6, '#fff3b8', 2.4, x, y)).join(''));
      return s + gem(100, 32, S ? 11 : 9.5, '#e0314b', w * .55); }
  ];
  const IME = ['Lesena', 'Železna', 'Bronasta', 'Srebrna', 'Zlata'];
  function draw(i, size = 90) {
    DEFS = []; const S = size < 56, body = DRAW[i](S ? 7 : 4.5, S);
    return `<svg width="${size}" height="${size}" viewBox="0 -2 200 204" role="img" aria-label="${IME[i]} medalja" xmlns="http://www.w3.org/2000/svg"><defs>${DEFS.join('')}</defs>${body}</svg>`;
  }
  window.Medalje = { draw, IME, ROD: ['Lesene', 'Železne', 'Bronaste', 'Srebrne', 'Zlate'], MEJE: [0, 30, 80, 175, 350],
    BARVE: ['#a5713f', '#7d8794', '#c4702f', '#aebccd', '#efb82c'], SIJ: ['#dca66a', '#b9c3cf', '#f2a56a', '#eaf1fa', '#ffd95a'] };
})();
