/* Halje za nakup (Nino, 19. 12. 2026): »kdor si haljo KUPI, mora imeti proste roke«.
   Privzeta Čarovniška halja ostane v barvi hiše (lik.html: wizRobe/mageRobe). Te halje imajo
   SVOJE barve, ne glede na hišo. Navdih so slavni čarovniki in čarovnice, risbe pa so izvirne
   (ne posnemajo kostumov iz filmov in knjig, ki so zaščitene). Imena javne domene: Merlin,
   Morgana, Prospero, John Dee.

   Uporablja risarske pomočnike iz lik.html (part, line, star, sparkle, light, shade, mix,
   fluffBand, OL, DRAW_LOOK, S), zato se naloži v lik.html. Kroj sledi obliki lika kot pri
   privzeti halji: Čarovnica (form 'f') ima zvonasto krilo in zvonaste rokave, Čarovnik raven
   kroj in ravne rokave. Isti opis halje (HALJE[id]) se nariše v obeh krojih.

   Halje.draw(id) → SVG niz (brez <svg>). Halje.HALJE: ime, cena, redkost; cene se MORAJO ujemati
   z bazo (gamifikacija/zagon-sql/17-nove-halje.sql). Brez utripanja in bliska. */
(function () {
  const isF = () => (((typeof DRAW_LOOK !== 'undefined' && DRAW_LOOK) || S.look || {}).form === 'f');
  const mir = f => x => +(256 + (x - 256) * f).toFixed(1);
  const P2 = (x, y) => `${(+x).toFixed(1)} ${(+y).toFixed(1)}`;

  const guba = (d, c) => `<path d="${d}" fill="${c}"/>`;
  /* ── kroj: zgornji del in rob ── */
  const GEO = {
    f: { L: [138, 462], R: [374, 462], sag: 20,
         top: 'M210 252 Q256 242 302 252 L320 330 C338 382 356 424 374 462', back: 'C156 424 174 382 192 330 Z',
         shadow: 'M292 246 C318 340 338 410 352 500 L420 500 L420 246 Z', hi: 'M206 296 L216 298 C200 360 182 410 170 456 L160 452 C172 404 190 350 206 296 Z',
         folds: c => line('M184 392 Q172 430 168 468', 3, shade(c)) + line('M330 392 Q342 430 344 468', 3, shade(shade(c))) + line('M212 420 Q206 448 210 476', 2.5, shade(c)) + line('M300 420 Q306 448 302 476', 2.5, shade(shade(c))) },
    /* Čarovnik ima svoj kroj v plasteh: glej MOZ spodaj. */
    m: { L: [178, 430], R: [334, 430], sag: 0 }
  };
  /* Rob halje: vozlišča od leve proti desni. st: 'ravno', 'val' (valovit), 'konice', 'oblaki', 'listi'. off = zamik navzgor (trak ob robu). */
  function hemPts(st, g, off = 0) {
    const [Lx, Ly] = g.L, [Rx, Ry] = g.R;
    const base = x => { const t = (x - Lx) / (Rx - Lx); return Ly + (Ry - Ly) * t + g.sag * Math.sin(Math.PI * t) - off; };
    const N = { ravno: 1, val: 7, konice: 9, oblaki: 6, listi: 8 }[st] || 1;
    const xs = Array.from({ length: N + 1 }, (_, i) => Lx + (Rx - Lx) * i / N);
    if (st === 'konice') {   // zobčast rob (dolge konice navzdol)
      const pts = [];
      xs.forEach((x, i) => { pts.push([x, base(x) - 4]); if (i < N) { const m = (x + xs[i + 1]) / 2; pts.push([m, base(m) + 16]); } });
      return { kind: 'L', pts };
    }
    const dip = { ravno: 0, val: 12, oblaki: 15, listi: 14 }[st] || 0, lift = { val: 6, oblaki: 4, listi: 6 }[st] || 0;
    const nodes = xs.map(x => [x, base(x) - lift]);
    const ctrls = xs.slice(0, -1).map((x, i) => { const m = (x + xs[i + 1]) / 2; return st === 'ravno' ? [m, 2 * base(m) - (base(Lx) + base(Rx)) / 2] : [m, base(m) + dip]; });
    return { kind: 'Q', pts: nodes, ctrls };
  }
  const hemLR = h => `M${P2(...h.pts[0])}` + h.pts.slice(1).map((p, i) => h.kind === 'L' ? ` L${P2(...p)}` : ` Q${P2(...h.ctrls[i])} ${P2(...p)}`).join('');
  const hemRL = h => { const n = h.pts.length; let d = ''; for (let i = n - 2; i >= 0; i--) d += h.kind === 'L' ? ` L${P2(...h.pts[i])}` : ` Q${P2(...h.ctrls[i])} ${P2(...h.pts[i])}`; return d; };

  /* ── Kroj Čarovnika (Nino, 23. 12. 2026: »change the mens robe to this height with boots showing«) ──
     Plasti od zadaj: plašč, visoki škornji, spodnja obleka do sredine meč, raven odpet plašček s koničastima vogaloma spredaj.
     Skoraj raven kroj, brez razširjenega krila. w = pol širine odprtine ob robu. */
  const zrc = d => { let i = 0; return d.replace(/-?\d+(\.\d+)?/g, n => i++ % 2 ? n : String(+(512 - n).toFixed(1))); };   // zrcali pot (same velike črke ukazov)
  const oboje = d => d + ' ' + zrc(d);
  const MOZ = {
    telo: w => `M212 250 Q256 240 300 250 L312 300 L334 430 L${256 + w} 449 Q${256 + w * .55} 390 257 345 L255 345 Q${256 - w * .55} 390 ${256 - w} 449 L178 430 L200 300 Z`,
    odprto: w => oboje(`M212 250 L238 246 Q${256 - w * .7} 350 ${256 - w} 449 L178 430 L200 300 Z`),   // odpet od vratu navzdol
    rob: w => oboje(`M178 430 L${256 - w} 449 Q${256 - w * .55} 390 255 345`),
    y: (x, w) => 430 + 19 * (Math.abs(x - 256) > 78 ? 0 : (78 - Math.abs(x - 256)) / (78 - w)),
    shadow: 'M282 244 L292 300 L306 470 L440 470 L440 240 Z', hi: 'M205 304 L213 306 L192 424 L184 422 Z',
    folds: c => line('M212 392 L206 436', 2.6, shade(c)) + line('M300 392 L306 436', 2.6, shade(shade(c))) + line('M196 398 L191 430', 2.2, shade(c)) + line('M316 398 L321 430', 2.2, shade(shade(c))),
    pod: (c, inner = '') => part('M202 330 L310 330 L324 452 Q308 461 294 454 Q280 462 266 455 Q252 462 238 455 Q222 462 208 454 Q198 458 188 452 Z', c,
      { shadow: 'M264 326 L340 326 L340 470 L276 470 Z', inner: line('M240 372 L230 452', 2.4, shade(c)) + line('M272 372 L282 452', 2.4, shade(shade(c))) + line('M256 356 L256 458', 2.6, shade(shade(c))) + inner }),
    /* hlače, zatlačene v škornje (namesto spodnje obleke) */
    hlace: c => [1, -1].map(f => { const X = mir(f); return part(`M${X(200)} 330 L${X(257)} 330 L${X(255)} 392 Q${X(250)} 430 ${X(247)} 456 L${X(204)} 456 Q${X(192)} 440 ${X(195)} 412 Z`, c,
      { w: 4, shadow: f > 0 ? 'M238 326 L262 326 L262 462 L230 462 Z' : 'M284 326 L330 326 L330 462 L290 462 Z', inner: line(`M${X(204)} 446 Q${X(222)} 438 ${X(240)} 444`, 2.4, shade(c)) + line(`M${X(248)} 398 Q${X(236)} 404 ${X(228)} 414`, 2.4, shade(c)) }); }).join(''),
    /* ozek pas blaga, ki visi izpod pasu */
    trak: (c, T, w = 14) => part(`M${256 - w * .8} 340 L${256 + w * .8} 340 L${256 + w} 436 L256 448 L${256 - w} 436 Z`, c, { w: 3, shadow: 'M258 336 L290 336 L290 452 L258 452 Z', inner: line(`M${256 - w * .8} 340 L${256 - w} 436 L256 448 L${256 + w} 436 L${256 + w * .8} 340`, 7, T) }),
    /* visoki usnjeni škornji z zavihkom, jermenom in rahlo privihano konico */
    skornji(c, K = '#d9b45a', kr) {
      let o = '';
      for (const f of [1, -1]) { const X = mir(f);
        o += part(`M${X(207)} 436 L${X(246)} 436 L${X(247)} 484 Q${X(248)} 498 ${X(238)} 498 L${X(204)} 499 Q${X(184)} 499 ${X(176)} 487 Q${X(172)} 479 ${X(178)} 472 Q${X(183)} 481 ${X(194)} 478 Q${X(208)} 473 ${X(208)} 460 Z`, c,
            { w: 4, shadow: f > 0 ? 'M234 430 L252 430 L252 504 L234 504 Z' : 'M284 430 L345 430 L345 504 L290 504 Z',
              inner: line(`M${X(172)} 495 L${X(250)} 495`, 7, shade(shade(c))) + line(`M${X(206)} 474 Q${X(226)} 482 ${X(248)} 476`, 8) + line(`M${X(206)} 474 Q${X(226)} 482 ${X(248)} 476`, 4, light(c)) })
          + `<rect x="${X(227) - 4.5}" y="473.5" width="9" height="9" rx="2" fill="${K}" stroke="${OL}" stroke-width="2.2"/>`
          + (kr ? '' : part(`M${X(203)} 448 L${X(249)} 448 L${X(248)} 465 Q${X(226)} 471 ${X(204)} 465 Z`, light(c), { w: 3.5 }));
        if (kr) o += fluffBand([[X(206), 462], [X(219), 465], [X(233), 465], [X(247), 462]].sort((a, b) => a[0] - b[0]), 12, kr); }
      return o;
    },
    krzno: (w, c, h = 12) => [1, -1].map(f => fluffBand(Array.from({ length: 4 }, (_, i) => { const x = 180 + (76 - w) * i / 3; return [mir(f)(x), MOZ.y(x, w) + 1]; }).sort((a, b) => a[0] - b[0]), h, c)).join('')
  };
  const SIRINA = { trak: 24, razporek: 36, odprto: 44 };
  /* Barva škornjev: usnje, kadar so čeveljci Čarovnice pisani */
  const USNJE = { 'h-morgana': '#4a2836', 'h-vila': '#7a5a3c', 'h-sever': '#7c8ea8', 'h-vedezevalka': '#5e3626', 'h-merlin': '#6b4226', 'h-pusca': '#5e2a20', 'h-feniks': '#6e3220', 'h-zvezdoslovec': '#4e3428', 'h-sencni': '#3a3150', 'h-temna': '#343542', 'h-bela': '#d5deec', 'h-dee': '#4a3228' };
  /* ── vzorci (vezenina) ── */
  const M = {
    zvezda: (x, y, r, c) => star(x, y, r * .62, c, 1.8),
    luna: (x, y, r, c) => `<path d="M${P2(x + r * .2, y - r * .62)} a${(r * .62).toFixed(1)} ${(r * .62).toFixed(1)} 0 1 0 ${(r * .5).toFixed(1)} ${(r * 1.02).toFixed(1)} a${(r * .5).toFixed(1)} ${(r * .5).toFixed(1)} 0 1 1 ${(-r * .5).toFixed(1)} ${(-r * 1.02).toFixed(1)} Z" fill="${c}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`,
    sonce: (x, y, r, c) => Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return line(`M${P2(x + Math.cos(a) * r * .42, y + Math.sin(a) * r * .42)} L${P2(x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7)}`, 2.2, c); }).join('')
      + `<circle cx="${x}" cy="${y}" r="${(r * .3).toFixed(1)}" fill="${c}" stroke="${OL}" stroke-width="1.6"/>`,
    karo: (x, y, r, c) => `<path d="M${P2(x, y - r * .6)} L${P2(x + r * .38, y)} L${P2(x, y + r * .6)} L${P2(x - r * .38, y)} Z" fill="${c}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>`,
    list: (x, y, r, c, i = 0) => { const a = i % 2 ? 28 : -28; return `<g transform="rotate(${a} ${x} ${y})"><path d="M${P2(x, y - r * .62)} Q${P2(x + r * .42, y - r * .1)} ${P2(x, y + r * .62)} Q${P2(x - r * .42, y - r * .1)} ${P2(x, y - r * .62)} Z" fill="${c}" stroke="${OL}" stroke-width="1.6"/>${line(`M${P2(x, y - r * .4)} L${P2(x, y + r * .5)}`, 1.2, OL)}</g>`; },
    pero: (x, y, r, c, i = 0) => `<g transform="rotate(${i % 2 ? 24 : -18} ${x} ${y})"><path d="M${P2(x, y - r * .75)} Q${P2(x + r * .36, y - r * .2)} ${P2(x + r * .08, y + r * .55)} L${P2(x, y + r * .75)} L${P2(x - r * .08, y + r * .55)} Q${P2(x - r * .36, y - r * .2)} ${P2(x, y - r * .75)} Z" fill="${c}" stroke="${OL}" stroke-width="1.6"/>`
      + line(`M${P2(x, y - r * .6)} L${P2(x, y + r * .75)}`, 1.2, OL) + [-.3, 0, .3].map(k => line(`M${P2(x, y + k * r)} L${P2(x + r * .22, y + k * r - r * .16)} M${P2(x, y + k * r)} L${P2(x - r * .22, y + k * r - r * .16)}`, 1, shade(c))).join('') + '</g>',
    planet: (x, y, r, c, i = 0) => `<circle cx="${x}" cy="${y}" r="${(r * .34).toFixed(1)}" fill="${c}" stroke="${OL}" stroke-width="1.6"/>`
      + (i % 2 ? '' : `<ellipse cx="${x}" cy="${y}" rx="${(r * .62).toFixed(1)}" ry="${(r * .18).toFixed(1)}" transform="rotate(-18 ${x} ${y})" fill="none" stroke="${OL}" stroke-width="3.6"/><ellipse cx="${x}" cy="${y}" rx="${(r * .62).toFixed(1)}" ry="${(r * .18).toFixed(1)}" transform="rotate(-18 ${x} ${y})" fill="none" stroke="${c}" stroke-width="1.8"/>`),
    /* stari znaki zvezdoslovcev in alkimistov (krog s križem, trikotnik, polmesec na krogu …) */
    znak: (x, y, r, c, i = 0) => { const k = r * .44, w = 2.4;
      const g = [`<circle cx="${x}" cy="${y - k * .3}" r="${k * .55}" fill="none" stroke="${c}" stroke-width="${w}"/>` + line(`M${x} ${y + k * .25} L${x} ${y + k} M${x - k * .4} ${y + k * .62} L${x + k * .4} ${y + k * .62}`, w, c),
                 `<path d="M${x} ${y - k} L${x + k * .9} ${y + k * .6} L${x - k * .9} ${y + k * .6} Z" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>` + line(`M${x - k * .5} ${y} L${x + k * .5} ${y}`, w, c),
                 `<circle cx="${x}" cy="${y + k * .2}" r="${k * .5}" fill="none" stroke="${c}" stroke-width="${w}"/>` + `<path d="M${x - k * .6} ${y - k * .9} Q${x} ${y - k * .1} ${x + k * .6} ${y - k * .9}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`];
      return g[i % 3]; },
    snezinka: (x, y, r, c = '#ffffff') => { const k = r * .7, w = Math.max(1.3, r * .1); return [0, 60, 120, 180, 240, 300].map(a => `<path d="M${x} ${y} L${x} ${(y - k).toFixed(1)} M${(x - k * .28).toFixed(1)} ${(y - k * .9).toFixed(1)} L${x} ${(y - k * .58).toFixed(1)} L${(x + k * .28).toFixed(1)} ${(y - k * .9).toFixed(1)}" transform="rotate(${a} ${x} ${y})" fill="none" stroke="${c}" stroke-width="${w.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`).join(''); },
    /* panterjeva glava (Halja Rdečega panterja): okrogla ušesa, poševne oči, močan gobec */
    panter: (x, y, r, c) => `<g transform="translate(${x} ${y}) scale(${(r / 20).toFixed(3)})"><path d="M-15 -8 C-20 -16 -16 -22 -10 -19 Q-7 -17 -5 -14 Q0 -16 5 -14 Q7 -17 10 -19 C16 -22 20 -16 15 -8 Q18 1 12 8 Q8 18 0 18 Q-8 18 -12 8 Q-18 1 -15 -8 Z" fill="${c}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M-8 9 Q-6 3 0 3 Q6 3 8 9 Q6 16 0 16 Q-6 16 -8 9 Z" fill="${light(c)}"/><path d="M-12 -5 L-3 0 Q-7 4 -11 0 Z M12 -5 L3 0 Q7 4 11 0 Z" fill="#ffe27a" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><path d="M-3.5 5 L3.5 5 L0 9 Z" fill="${OL}"/><path d="M0 9 L0 11.5 M-5 13 Q-2 14 0 11.5 Q2 14 5 13" fill="none" stroke="${OL}" stroke-width="1.6" stroke-linecap="round"/></g>`,
    kremplji: (x, y, r, c, i = 0) => [-1, 0, 1].map(k => { const f = i % 2 ? -1 : 1, X = x + k * r * .56, h = r * (k ? .78 : 1), d = r * .24 * f; return `<path d="M${P2(X + d, y - h)} Q${P2(X + r * .34, y)} ${P2(X - d, y + h)} Q${P2(X - r * .2, y)} ${P2(X + d, y - h)} Z" fill="${c}" stroke="${shade(shade(c))}" stroke-width="1"/>`; }).join(''),
    kovanec: (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${(r * .3).toFixed(1)}" fill="${c}" stroke="${OL}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="${(r * .12).toFixed(1)}" fill="${shade(c)}"/>`
  };
  const SPOTS = {
    f: [[194, 402, 1], [312, 396, .9], [176, 444, .6], [334, 442, .62], [222, 444, .5], [292, 446, .5], [170, 362, .45], [346, 364, .45]],
    m: [[204, 416, .8], [308, 416, .8]]
  };
  SPOTS.temna = [[209, 418, 1.05], [297, 418, 1.05], [190, 420, .42], [322, 420, .42], [222, 380, .4], [290, 380, .4]];
  SPOTS.bela = [[213, 434, 1], [299, 434, 1], [226, 392, .5], [286, 392, .5], [186, 444, .5], [326, 444, .5]];
  SPOTS.temna_m = [[204, 418, .95], [308, 418, .95]];
  SPOTS.bela_m = [[204, 416, .9], [308, 416, .9]];
  SPOTS.panter = [[196, 424, .8], [318, 424, .8]];
  SPOTS.panter_m = [[202, 418, .72], [310, 418, .72]];
  const pattern = (h, F) => !h.vzorec ? '' : SPOTS[h.mesta ? h.mesta + (F ? '' : '_m') : F ? 'f' : 'm'].map(([x, y, k], i) => {
    const kind = h.vzorec[i % h.vzorec.length];
    return M[kind](x, y, 22 * k, h.vez || h.T, i);
  }).join('');

  /* ── deli halje ── */
  /* kapuca, spuščena na ramena (za vratom) */
  const kapuca = (c, inner) => part('M188 272 C180 236 210 218 256 218 C302 218 332 236 324 272 Q256 292 188 272 Z', c, { shadow: 'M292 212 L342 212 L342 300 L292 300 Z' })
    + part('M206 262 C204 238 228 229 256 229 C284 229 308 238 306 262 Q256 276 206 262 Z', inner, { w: 3 });
  /* visok ovratnik za glavo: 'pahljaca' (zaobljen) ali 'roga' (koničast) */
  function ovratnik(kind, c, lin, T) {
    const out = kind === 'roga' ? 'M204 264 C182 240 164 200 146 150 Q204 190 256 198 Q308 190 366 150 C348 200 330 240 308 264 Z'
                                : 'M204 264 C172 244 156 210 160 166 Q206 194 256 198 Q306 194 352 166 C356 210 340 244 308 264 Z';
    const inn = kind === 'roga' ? 'M216 258 C196 236 182 206 168 172 Q212 202 256 208 Q300 202 344 172 C330 206 316 236 296 258 Z'
                                : 'M216 258 C190 240 178 214 178 186 Q216 208 256 210 Q296 208 334 186 C334 214 322 240 296 258 Z';
    return part(out, c, { shadow: 'M300 140 L380 140 L380 270 L300 270 Z' })
      + part(inn, lin, { w: 3, clip: true, inner: [190, 222, 290, 322].map(x => line(`M${x} 200 L${256 + (x - 256) * .55} 256`, 1.6, shade(lin))).join('') })
      + (T ? [1, -1].map(f => { const X = mir(f); const d = kind === 'roga' ? `M${X(212)} 258 C${X(190)} 236 ${X(174)} 200 ${X(158)} 160` : `M${X(212)} 258 C${X(182)} 240 ${X(166)} 210 ${X(168)} 176`; return line(d, 3.5, T); }).join('') : '');
  }
  /* dolg plašč za hrbtom (viden ob strani halje) */
  const PLASC_M = 'M206 252 C168 262 150 310 138 380 L118 472 Q138 462 160 467 L352 467 Q374 462 394 472 L374 380 C362 310 344 262 306 252 Z';
  const REP_M = 'M118 472 Q138 462 160 467 L352 467 Q374 462 394 472', SENCA_M = 'M300 244 C340 280 356 380 368 480 L420 480 L420 244 Z';
  const gubeM = (c, d = c) => line('M150 350 L134 462', 2.6, c) + line('M362 350 L378 462', 2.6, d) + line('M164 390 L152 464', 2.2, c) + line('M348 390 L360 464', 2.2, d);
  const plascM = (c, lin) => part(PLASC_M, c, { shadow: SENCA_M, inner: gubeM(shade(c), shade(shade(c))) + (lin ? line(REP_M, 17) + line(REP_M, 12, lin) : '') });
  const plasc = (c, lin, F) => !F ? plascM(c, lin) : part('M206 252 C166 262 138 330 116 480 Q138 492 162 484 L350 484 Q374 492 396 480 C374 330 346 262 306 252 Z', c,
      { shadow: 'M300 244 C350 280 380 380 400 500 L440 500 L440 244 Z', inner: line('M150 340 Q130 410 128 478', 3, shade(c)) + line('M362 340 Q382 410 384 478', 3, shade(shade(c))) })
    + (lin ? part('M118 470 Q138 482 160 476 L162 486 Q138 494 116 482 Z', lin, { w: 3 }) + part('M394 470 Q374 482 352 476 L350 486 Q374 494 396 482 Z', lin, { w: 3 }) : '');
  /* Halja temnega gozda (Nino, 23. 12. 2026: »dark, more for boys, black dark magic robe«; izvirna risba): širok črn plašč
     z nazobčanim robom, srebrne gube kot v lesorezu in vezene vitice. */
  function plascZob(c, lin, T, F) {
    if (!F) return part('M208 252 C168 262 148 310 136 380 L104 478 L124 468 L128 486 L144 468 L154 482 L166 466 L346 466 L358 482 L368 468 L384 486 L388 468 L408 478 L376 380 C364 310 344 262 304 252 Z', c,
      { shadow: SENCA_M, inner: guba('M196 300 L166 470 L346 470 L316 300 Z', lin) + gubeM(T) });
    const L = 'M208 252 C166 264 128 336 92 456 L112 450 L106 486 L132 466 L138 494 L160 472 L176 490 L186 470';
    const R = 'M304 252 C346 264 384 336 420 456 L400 450 L406 486 L380 466 L374 494 L352 472 L336 490 L326 470';
    return part(L + ' L326 470 L336 490 L352 472 L374 494 L380 466 L406 486 L400 450 L420 456 C384 336 346 264 304 252 Z', c,
        { shadow: 'M300 244 C340 290 380 380 400 500 L440 500 L440 244 Z',
          inner: part('M196 300 C176 350 158 420 150 482 L190 500 L200 300 Z M316 300 C336 350 354 420 362 482 L322 500 L312 300 Z', lin, { w: 0 })
            + line('M170 320 C146 370 128 420 118 462 M342 320 C366 370 384 420 394 462', 1.8, T) + line('M158 372 C146 404 138 436 134 462 M354 372 C366 404 374 436 378 462', 1.4, T) });
  }
  /* Halja belega gozda (Nino, 23. 12. 2026: »the opposite, everything white«): širok mehek plašč, ki pada v valovih (nasprotje nazobčanega temnega) */
  function plascVal(c, lin, T, F) {
    if (!F) return part(PLASC_M, c, { shadow: SENCA_M, inner: guba('M196 300 L164 470 L348 470 L316 300 Z', lin) + gubeM(T) + line(REP_M, 11, T) });
    const pol = X => `M${X(208)} 252 C${X(164)} 266 ${X(124)} 340 ${X(92)} 458 Q${X(100)} 486 ${X(120)} 474 Q${X(134)} 498 ${X(156)} 482 Q${X(172)} 494 ${X(190)} 476`;
    const E = 'M92 458 Q100 486 120 474 Q134 498 156 482 Q172 494 190 476', D = 'M420 458 Q412 486 392 474 Q378 498 356 482 Q340 494 322 476';
    return part(pol(x => x) + ' L322 476 Q340 494 356 482 Q378 498 392 474 Q412 486 420 458 C388 340 348 266 304 252 Z', c,
        { shadow: 'M300 244 C340 290 380 380 400 500 L440 500 L440 244 Z',
          inner: part('M194 300 C174 350 160 420 156 490 L196 500 L200 300 Z M318 300 C338 350 352 420 356 490 L316 500 L312 300 Z', lin, { w: 0 })
            + line('M168 318 C142 372 126 424 120 470 M344 318 C370 372 386 424 392 470', 2, T) + line('M184 326 C166 374 158 430 156 478 M328 326 C346 374 354 430 356 478', 1.6, T) + line(E, 7, T) + line(D, 7, T) });
  }
  /* zavita vezena vitica */
  const vitica = (x, y, k, f, c, w = 2.2) => `<path transform="translate(${x} ${y}) scale(${k * f} ${k})" d="M0 18 C-12 12 -14 -4 -2 -8 C8 -11 13 0 5 4 C0 6 -3 1 1 -1 M0 18 C10 16 18 10 20 0 M-8 10 C-16 10 -20 4 -20 -2" fill="none" stroke="${c}" stroke-width="${w / k}" stroke-linecap="round"/>`;
  /* obutev pod robom halje */
  function obutev(F, c, T) {
    if (F) return part('M212 472 L252 474 L252 490 Q230 498 206 492 Q184 490 184 472 Q190 484 208 482 Z', c, { w: 3.5 }) + line('M212 488 Q228 492 244 486', 2.5, T)
                + part('M300 472 L260 474 L260 490 Q282 498 306 492 Q328 490 328 472 Q322 484 304 482 Z', c, { w: 3.5 }) + line('M300 488 Q284 492 268 486', 2.5, T);
    return MOZ.skornji(c, T);
  }
  /* sprednji del (v obrisu halje, zato ga rob halje sam obreže) */
  function spredaj(h, F) {
    const T = h.T, U = h.U || light(h.C);
    if (h.spredaj === 'razporek') {
      const y0 = F ? 344 : 336;
      return part(`M248 ${y0} L264 ${y0} C272 390 292 440 306 500 L206 500 C220 440 240 390 248 ${y0} Z`, U,
        { shadow: `M256 ${y0} L320 ${y0} L320 500 L256 500 Z`, inner: part(`M252 ${y0 + 2} L260 ${y0 + 2} L266 500 L246 500 Z`, h.trak || T, { w: 2.5 }) });
    }
    if (h.spredaj === 'trak' && !F) return part('M213 253 Q222 245 233 246 L256 306 L279 246 Q290 245 299 253 L268 326 L268 344 L244 344 L244 326 Z', h.DK,
        { clip: true, inner: line('M217 255 L248 327 L248 344', 3, T) + line('M295 255 L264 327 L264 344', 3, T) });
    if (h.spredaj === 'trak') return part('M213 253 Q222 245 233 246 L256 306 L279 246 Q290 245 299 253 L268 326 L271 500 L241 500 L244 326 Z', h.DK,
        { clip: true, inner: line('M217 255 L248 327 L245 500', 3, T) + line('M295 255 L264 327 L267 500', 3, T) });
    if (h.spredaj === 'odprto') {   // odprt plašč čez spodnjo obleko (U), robova z obrobo ali krznom
      const W = 64, Y = 500;
      return part(`M236 250 Q256 258 276 250 L${256 + W} ${Y} L${256 - W} ${Y} Z`, U,
        { shadow: `M256 250 L${256 + W + 10} ${Y} L256 ${Y} Z`, inner: (h.gumbi ? [284, 304, 324].map(y => `<circle cx="256" cy="${y}" r="3.6" fill="${h.gumbi}" stroke="${OL}" stroke-width="1.6"/>`).join('') : '')
          + (h.spodaj ? M[h.spodaj](256, 446, 18, h.vez || T, 1) : '') });
    }
    return '';
  }
  /* robova razporka ali odprtega plašča (čez obleko) */
  function robova(h, F) {
    if (h.spredaj === 'razporek') { const y0 = F ? 344 : 336;
      return [`M248 ${y0} C240 390 222 440 210 ${F ? 478 : 482}`, `M264 ${y0} C272 390 290 440 302 ${F ? 478 : 482}`].map(e => line(e, 7) + line(e, 3.5, h.T)).join(''); }
    if (h.spredaj === 'odprto') { const W = 64, yb = 480;
      const L = `M236 252 L${256 - W + 4} ${yb}`, R = `M276 252 L${256 + W - 4} ${yb}`;
      if (h.krzno) return fluffBand(Array.from({ length: 9 }, (_, i) => [236 - (W - 24) * i / 8, 252 + (yb - 252) * i / 8]).reverse().map(([x, y]) => [x, y]), 14, h.krzno)
                        + fluffBand(Array.from({ length: 9 }, (_, i) => [276 + (W - 24) * i / 8, 252 + (yb - 252) * i / 8]), 14, h.krzno);
      return line(L, 9) + line(L, 5, h.T) + line(R, 9) + line(R, 5, h.T); }
    return '';
  }
  /* Dvignjena desna roka za kratke paličice (Nino, 23. 12. 2026; oblika prerisana po njegovi sliki): kratka nadlaket navzdol,
     jasen pregib v komolcu, podlaket poševno navzgor, manšeta z gumbom. Pest in paličica: lik.html (POSES.dvig, pestDvig).
     C blago, LIN podloga, T obroba. Rob manšete (DVIG_ROB) je tudi meja, za katero izgine spodnji konec paličice. */
  const dvig = () => typeof DRAW_DVIG !== 'undefined' && DRAW_DVIG;
  const DVIG_ROB = 'M377 278 Q390 300 420 307';
  function rokavDvig(C, LIN, T, krzno, F) {
    const zun = `${F ? 'M298 254 C316 256 326 262 333 274' : 'M300 251 C318 254 327 262 333 273'} L356 308 L377 278 Q390 300 420 307 C411 327 402 339 393 348 C384 356 377 360 369 360 C354 360 334 346 318 331`;
    const id = 'c' + (++uid), d = zun + ' L310 329 Q311 312 303 300 L296 264 Z', S1 = shade(C), S2 = shade(S1);
    let s = part('M377 278 C379 270 388 270 397 275 C409 282 421 294 420 307 Q390 300 377 278 Z', shade(LIN), { w: 4.5 });   // notranjost rokava
    s += `<path d="${d}" fill="${C}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`
      + `<path d="M296 306 Q312 304 320 294 C322 326 342 344 366 358 L366 372 L296 372 Z" fill="${S1}"/><path d="M400 370 Q414 344 412 300 L430 300 L430 370 Z" fill="${S1}"/>`
      + `<path d="M326 268 L353 311 L350 314 C342 302 332 286 326 268 Z M377 290 L363 319 L360 317 C364 306 370 297 377 290 Z" fill="${light(C)}" opacity=".75"/></g>`
      + line(zun, 5) + `<path d="M357 307 L352.5 317 Q352 325 355 331 Q357.5 324 357.5 316 Z M318 300 Q314 316 314.5 332 L319 333 Q321 316 318 300 Z" fill="${OL}"/>`;
    if (krzno) return s + fluffBand([[375, 284], [383, 294], [393, 302], [405, 308], [417, 311]], 12, krzno);
    const cid = 'c' + (++uid), w = F ? 8 : 4.5, r = 7.5;   // Čarovnica ima širšo obrobo
    s += `<clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})"><g transform="translate(${F ? '-3 6' : '-2.4 4.6'})">` + line('M371 268 Q390 302 428 308', w + 3.5, S2) + line('M371 268 Q390 302 428 308', w, T || light(C)) + '</g></g>' + line(zun, 5) + line(DVIG_ROB, 4);
    return s + `<circle cx="385" cy="${F ? 318 : 315}" r="${r + 1.5}" fill="${T || light(C)}" stroke="${OL}" stroke-width="3.4"/><circle cx="${385 + 1}" cy="${(F ? 318 : 315) + 1}" r="${r - 1.5}" fill="${shade(T || light(C))}"/><circle cx="384" cy="${F ? 317 : 314}" r="${r - 2.6}" fill="${light(T || light(C))}"/>`;
  }
  /* rokavi: zvonasti (Čarovnica) ali ravni (Čarovnik); visi = dolg koničast del, ki visi s komolca */
  function rokavi(h, F) {
    let s = '';
    const C = h.rokav || h.C, LIN = h.podloga || h.DK;
    for (const f of [1, -1]) {
      const X = mir(f), gor = f < 0 && dvig();
      if (gor) {
        if (h.visi) s += part('M362 350 Q356 408 376 450 Q402 412 406 326 Z', LIN, { w: 4, clip: true, inner: line('M376 450 Q400 412 404 330', 5, C) })
          + (h.T ? `<circle cx="376" cy="452" r="4" fill="${h.T}" stroke="${OL}" stroke-width="2"/>` : '');
        s += rokavDvig(C, LIN, h.T, h.krzno, F);
      }
      if (h.visi && !gor) s += part(F ? `M${X(144)} 368 Q${X(132)} 404 ${X(152)} 450 Q${X(172)} 420 ${X(196)} 382 Z` : `M${X(152)} 370 Q${X(142)} 410 ${X(162)} 454 Q${X(184)} 424 ${X(204)} 386 Z`, LIN,
        { w: 4, clip: true, inner: line(F ? `M${X(152)} 450 Q${X(136)} 404 ${X(146)} 372` : `M${X(162)} 454 Q${X(146)} 410 ${X(154)} 374`, 5, C) })
        + (h.T ? `<circle cx="${F ? X(152) : X(162)}" cy="${F ? 452 : 456}" r="4" fill="${h.T}" stroke="${OL}" stroke-width="2"/>` : '');
      if (gor) { /* rokav je že narisan (rokavDvig) */ }
      else if (F) {
        const sl = `M${X(214)} 254 C${X(192)} 262 ${X(180)} 294 ${X(170)} 326 L${X(136)} 372 Q${X(178)} 392 ${X(222)} 372 L${X(220)} 318 Z`;
        s += part(sl, C, f > 0 ? { shadow: 'M130 344 L230 330 L230 400 L130 400 Z', hi: 'M196 274 L204 278 C192 300 184 322 176 344 L168 340 C176 316 186 294 196 274 Z' } : { shadow: 'M300 240 L390 240 L390 400 L330 400 Q330 300 300 240 Z' })
           + part(`M${X(142)} 372 Q${X(178)} 386 ${X(218)} 372 Q${X(182)} 362 ${X(142)} 372 Z`, LIN, { w: 2.5 });
        if (h.krzno) s += fluffBand([[X(134), 376], [X(156), 386], [X(178), 390], [X(200), 386], [X(224), 376]].sort((a, b) => a[0] - b[0]), 13, h.krzno);
        else if (h.T) s += part(`M${X(136)} 372 Q${X(178)} 392 ${X(222)} 372 L${X(222)} 384 Q${X(178)} 404 ${X(134)} 384 Z`, h.T, { w: 3.5 }) + line(`M${X(142)} 381 Q${X(178)} 398 ${X(216)} 381`, 1.8, shade(h.T));
      } else {
        const id = 'c' + (++uid);
        const sl = `M${X(212)} 250 C${X(188)} 252 ${X(174)} 266 ${X(168)} 292 L${X(146)} 374 L${X(217)} 382 L${X(213)} 316 Z`;
        s += `<path d="${sl}" fill="${C}"/><clipPath id="${id}"><path d="${sl}"/></clipPath><g clip-path="url(#${id})">`
           + (f > 0 ? `<path d="M120 356 L232 346 L232 400 L120 400 Z" fill="${shade(C)}"/><path d="M193 264 L201 268 C189 294 179 322 167 350 L159 346 C171 318 181 290 193 264 Z" fill="${light(C)}" opacity=".8"/>` + line('M200 300 L188 364', 2.5, shade(C))
                    : `<path d="M280 240 L400 240 L400 400 L318 400 Q300 300 280 240 Z" fill="${shade(C)}"/>` + line('M312 300 L324 364', 2.5, shade(shade(C))))
           + (h.puh ? `<path d="M${X(160)} 250 L${X(230)} 250 L${X(226)} 318 Q${X(196)} 330 ${X(166)} 318 Z" fill="${shade(C)}" opacity=".35"/>` : '')
           + `</g>` + line(`M${X(212)} 250 C${X(188)} 252 ${X(174)} 266 ${X(168)} 292 L${X(146)} 374 L${X(217)} 382 L${X(216)} 328 Q${X(215)} 312 ${X(224)} 302`, 5);
        if (h.krzno) s += fluffBand([[X(144), 378], [X(162), 380], [X(181), 382], [X(199), 384], [X(218), 386]].sort((a, b) => a[0] - b[0]), 13, h.krzno);
        else s += part(`M${X(146)} 374 L${X(217)} 382 L${X(217)} 395 L${X(144)} 387 Z`, LIN, { w: 3.5, clip: true, inner: h.T ? line(`M${X(146)} 378 L${X(217)} 386`, 2.5, h.T) : '' });
      }
      if (h.nadlaket && gor) s += part('M338 281 L347 295 L331 341 L318 330 Z', h.nadlaket, { w: 3.5, clip: true, inner: line('M343 287 L324 337', 2.2, h.T) });
      else if (h.nadlaket) s += part(F ? `M${X(172)} 318 L${X(221)} 322 L${X(221)} 337 L${X(165)} 332 Z` : `M${X(161)} 318 L${X(214)} 323 L${X(215)} 338 L${X(157)} 333 Z`, h.nadlaket, { w: 3.5, clip: true, inner: line(`M${X(154)} 326 L${X(222)} 331`, 2.2, h.T) });
      if (h.brezrokavnik) { const e = `M${X(160)} 300 Q${X(186)} 314 ${X(219)} 306`;
        s += part(`M${X(222)} 250 C${X(190)} 248 ${X(168)} 264 ${X(160)} 300 Q${X(186)} 314 ${X(219)} 306 Z`, h.C, { w: 4, shadow: f > 0 ? null : 'M300 240 L360 240 L360 320 L318 320 Q316 280 300 240 Z', hi: f > 0 ? 'M194 262 L202 265 C192 274 184 284 178 298 L170 295 C176 281 184 270 194 262 Z' : null, clip: true, inner: line(e, 14) + line(e, 9, h.T) }); }
      /* napihnjen rokav na rami z razporki (renesansa) */
      if (h.puh) {
        const d = `M${X(214)} 250 C${X(186)} 246 ${X(162)} 262 ${X(164)} 290 C${X(166)} 310 ${X(190)} 318 ${X(222)} 308 Z`;
        s += part(d, C, { w: 4, clip: true, inner: [0, 1, 2].map(i => `<path d="M${X(176 + i * 14)} ${262 - i * 4} Q${X(172 + i * 14)} 286 ${X(180 + i * 14)} ${310 - i * 2}" fill="none" stroke="${OL}" stroke-width="7"/><path d="M${X(176 + i * 14)} ${262 - i * 4} Q${X(172 + i * 14)} 286 ${X(180 + i * 14)} ${310 - i * 2}" fill="none" stroke="${h.puh}" stroke-width="4"/>`).join('') });
      }
    }
    return s;
  }
  /* pasovi */
  function pas(h, F) {
    const K = h.pasBarva || h.T, Mt = h.kovina || '#f4c542';
    if (h.pas === 'vrv') {   // spletena vrv z vozlom in čopki
      const d = 'M194 334 Q256 348 318 334';
      return line(d, 11) + line(d, 7, K) + `<path d="${d}" fill="none" stroke="${shade(K)}" stroke-width="7" stroke-dasharray="2 5"/>`
        + ['M236 344 Q232 372 230 398', 'M244 345 Q246 376 242 404'].map(e => line(e, 6) + line(e, 3, K)).join('')
        + [[230, 398], [242, 404]].map(([x, y]) => part(`M${x - 5} ${y - 2} L${x + 5} ${y - 2} L${x + 7} ${y + 14} L${x - 7} ${y + 14} Z`, K, { w: 2.5 })).join('')
        + `<circle cx="240" cy="345" r="7" fill="${K}" stroke="${OL}" stroke-width="3"/>`;
    }
    if (h.pas === 'sal') {   // širok blagovni pas, zavezan ob strani, konca visita
      return part('M194 324 Q256 338 318 324 L321 350 Q256 364 191 350 Z', K, { w: 4, shadow: 'M190 342 Q256 356 322 342 L322 366 L190 366 Z', inner: line('M196 332 Q256 346 316 332', 1.8, shade(K)) + line('M194 342 Q256 356 318 342', 1.8, shade(K)) })
        + (F ? '' : '<g transform="translate(0 143.5) scale(1 .59)">')   // Čarovnik: krajša konca, da ne prekrijeta vezenine
        + part('M286 350 L300 350 L306 414 L292 418 Z', K, { w: 3.5, shadow: 'M297 346 L312 346 L312 420 L297 420 Z' })
        + part('M296 350 L310 348 L322 404 L308 410 Z', shade(K), { w: 3.5 })
        + [292, 297, 302].map(x => line(`M${x} 416 L${x - 1} 426`, 3.5) + line(`M${x} 416 L${x - 1} 426`, 1.8, h.T2 || light(K))).join('') + (F ? '' : '</g>')
        + `<ellipse cx="294" cy="344" rx="11" ry="12" fill="${K}" stroke="${OL}" stroke-width="3.5"/>` + line('M288 340 Q294 346 300 340', 1.8, shade(K));
    }
    if (h.pas === 'veriga') {   // zlata verižica z obeskom
      const pts = Array.from({ length: 13 }, (_, i) => { const t = i / 12, x = 196 + 120 * t; return [x, 334 + 12 * Math.sin(Math.PI * t)]; });
      return pts.map(([x, y]) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="5.5" ry="4" fill="${Mt}" stroke="${OL}" stroke-width="2"/>`).join('')
        + (h.obesek === 'nic' ? '' : line('M256 346 L256 380', 5) + line('M256 346 L256 380', 2.5, Mt))
        + (h.obesek === 'nic' ? '' : h.obesek === 'zrcalo'
          ? `<circle cx="256" cy="394" r="15" fill="${Mt}" stroke="${OL}" stroke-width="3.5"/><circle cx="256" cy="394" r="10" fill="#2a2633" stroke="${shade(Mt)}" stroke-width="1.5"/><path d="M250 389 Q254 386 258 388" fill="none" stroke="#9aa4c8" stroke-width="2.4" stroke-linecap="round"/>`
          : `<path d="M256 378 L268 394 L256 412 L244 394 Z" fill="${h.G || '#4fd1c5'}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M252 388 L256 384 L259 390 Z" fill="#fff" opacity=".8"/>`);
    }
    if (h.pas === 'usnje') {   // širok usnjen pas z zaponko
      const LE = h.usnje || '#6b4226', J = 'M209 262 Q250 296 306 332';
      const torbica = part('M213 356 L240 357 L239 390 Q226 397 214 390 Z', '#9a6a3c', { w: 3.5, shadow: 'M228 350 L246 350 L246 400 L228 400 Z' })
        + part('M211 354 L242 355 L241 367 Q226 374 212 367 Z', '#8a5a30', { w: 3 }) + `<circle cx="226" cy="367" r="3.5" fill="${Mt}" stroke="${OL}" stroke-width="2"/>`;
      const knjiga = (x, y, a, c) => `<g transform="translate(${x} ${y}) rotate(${a})">` + line('M-8 -24 L-8 -8 M8 -24 L8 -8', 5) + line('M-8 -24 L-8 -8 M8 -24 L8 -8', 2.6, LE)
        + part('M-15 -14 L15 -14 L15 20 L-15 20 Z', c, { w: 3.5, shadow: 'M5 -18 L20 -18 L20 24 L5 24 Z', inner: line('M-15 15 L15 15', 5, '#f2e6c8') + line('M-15 12 L15 12', 1.4) }) + part('M3 -2 L18 -2 L18 6 L3 6 Z', LE, { w: 2.4 }) + `<circle cx="7" cy="2" r="2.2" fill="${Mt}"/></g>`;
      return (h.jermen ? line(J, 17) + line(J, 12, LE) + `<path d="${J}" fill="none" stroke="${light(LE)}" stroke-width="1.6" stroke-dasharray="4 4" transform="translate(-1.5 3)"/>`
            + `<circle cx="256" cy="297" r="19" fill="${Mt}" stroke="${OL}" stroke-width="3.5"/><circle cx="256" cy="297" r="15" fill="${shade(Mt)}"/>` + M[h.jermen](256, 297, 14.5, h.C) : '') + part('M196 326 Q256 338 316 326 L321 352 Q256 364 191 352 Z', LE, { w: 4, shadow: 'M190 345 Q256 357 322 345 L322 368 L190 368 Z',
            inner: `<path d="M197 331 Q256 343 315 331 M193 347 Q256 359 319 347" fill="none" stroke="${light(LE)}" stroke-width="1.6" stroke-dasharray="4 4"/>` })
        + (h.knjigi ? knjiga(232, 384, 9, h.knjigi[1]) + knjiga(217, 377, -5, h.knjigi[0]) : torbica)
        + `<rect x="239" y="327" width="34" height="30" rx="7" fill="${Mt}" stroke="${OL}" stroke-width="3.5"/><rect x="245" y="333" width="22" height="18" rx="4" fill="${light(Mt)}" stroke="${shade(Mt)}" stroke-width="1.5"/>`
        + (h.znak ? M[h.znak](256, 342, 16, shade(Mt)) : '');
    }
    // 'trak': vezen trak z medaljonom
    return part('M194 326 Q256 340 318 326 L321 346 Q256 360 191 346 Z', K, { w: 4, shadow: 'M194 340 Q256 354 320 340 L320 350 L194 350 Z' })
      + `<circle cx="256" cy="343" r="16" fill="${Mt}" stroke="${OL}" stroke-width="3.5"/><circle cx="256" cy="343" r="11.5" fill="${light(Mt)}" stroke="${shade(Mt)}" stroke-width="1.5"/>`
      + (h.znak ? M[h.znak](256, 343, 18, shade(Mt)) : '');
  }
  /* ovratniki čez ramena */
  function ogrinjalo(h) {
    const T = h.T, C = h.ogr || h.DK;
    if (h.ogrinjalo === 'konice') {
      const EDGE = 'M356 310 Q338 320 318 312 C294 306 272 296 256 282 C240 296 218 306 194 312 Q174 320 156 310';
      return part(`M214 246 Q256 232 298 246 C334 258 352 284 ${EDGE.slice(1)} C160 284 178 258 214 246 Z`, C,
          { shadow: 'M290 236 C330 256 360 290 360 324 L360 236 Z', hi: 'M196 264 Q212 254 230 250 Q208 266 190 290 Z' })
        + (T ? line(EDGE, 10) + line(EDGE, 5, T) : '');
    }
    if (h.ogrinjalo === 'krog') {   // okroglo ogrinjalce z valovitim robom
      const EDGE = 'M352 300 Q340 318 322 310 Q308 326 290 314 Q274 328 256 318 Q238 328 222 314 Q204 326 190 310 Q172 318 160 300';
      return part(`M214 246 Q256 234 298 246 C330 256 350 278 ${EDGE.slice(1)} C162 278 182 256 214 246 Z`, C,
          { shadow: 'M290 236 C330 256 360 290 360 324 L360 236 Z', hi: 'M196 264 Q212 254 230 250 Q208 266 190 290 Z' })
        + (T ? line(EDGE, 9) + line(EDGE, 4.5, T) : '');
    }
    if (h.ogrinjalo === 'naprsnik') {   // vezen trak v obliki črke V od ramen do pasu
      const d = 'M214 252 L256 318 L298 252';
      return line(d, 13) + line(d, 8, T) + [[226, 271], [241, 294], [271, 294], [286, 271]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${light(T)}"/>`).join('')
        + `<path d="M256 306 L266 320 L256 336 L246 320 Z" fill="${h.G}" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`;
    }
    if (h.ogrinjalo === 'krzno') return fluffBand([[192, 258], [200, 274], [214, 286], [234, 294], [256, 297], [278, 294], [298, 286], [312, 274], [320, 258]], 18, h.krzno || '#f6f9fd');
    if (h.ogrinjalo === 'ovratnik-krzno')   // krznen ovratnik plašča (rjav), ki se spusti v robova
      return fluffBand([[198, 254], [210, 264], [226, 270], [242, 262], [256, 258], [270, 262], [286, 270], [302, 264], [314, 254]], 16, h.krzno);
    if (h.ogrinjalo === 'golir') {   // naguban bel ovratnik (renesansa): viden pod brado
      const n = 16, cx = 256, cy = 246, rx = 66, ry = 18;
      let d = '';
      for (let i = 0; i <= n; i++) { const a = Math.PI * 2 * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        const a2 = Math.PI * 2 * (i + .5) / n, x2 = cx + Math.cos(a2) * (rx + 8), y2 = cy + Math.sin(a2) * (ry + 6);
        d += i === 0 ? `M${P2(x, y)}` : ''; if (i < n) { const a3 = Math.PI * 2 * (i + 1) / n; d += ` Q${P2(x2, y2)} ${P2(cx + Math.cos(a3) * rx, cy + Math.sin(a3) * ry)}`; } }
      return part(d + ' Z', h.golir || '#fbfaf5', { w: 3.5, clip: true, inner: Array.from({ length: n }, (_, i) => { const a = Math.PI * 2 * (i + .5) / n;
          return line(`M${P2(cx + Math.cos(a) * 20, cy + Math.sin(a) * 6)} L${P2(cx + Math.cos(a) * (rx + 4), cy + Math.sin(a) * (ry + 4))}`, 1.4, '#c9cbd6'); }).join('') });
    }
    if (h.ogrinjalo === 'ruta') {   // ruta vedeževalke s kovanci na robu
      const EDGE = 'M326 286 Q296 318 256 338 Q216 318 186 286';
      return part(`M208 248 Q256 238 304 248 C320 256 328 270 ${EDGE.slice(1)} C184 270 192 256 208 248 Z`, C,
          { shadow: 'M290 240 L340 240 L340 300 L256 340 Z', inner: [0, 1, 2, 3].map(i => star(224 + i * 22, 272 + (i % 3 ? 6 : 0), 4.5, T, 1.4)).join('') })
        + line(EDGE, 4, T) + [[190, 292], [204, 304], [220, 316], [238, 328], [256, 336], [274, 328], [292, 316], [308, 304], [322, 292]]
          .map(([x, y]) => line(`M${x} ${y} L${x} ${y + 8}`, 1.6) + `<circle cx="${x}" cy="${y + 11}" r="4.4" fill="${h.kovina || '#f4c542'}" stroke="${OL}" stroke-width="1.8"/>`).join('');
    }
    if (h.ogrinjalo === 'sal') {   // popotni šal okoli vratu, en konec spredaj
      const K = h.salBarva || T;
      return part('M286 262 L304 262 L306 340 L288 342 Z', K, { w: 4, shadow: 'M297 258 L312 258 L312 346 L297 346 Z', inner: line('M286 300 L306 300 M286 318 L306 318', 2.5, shade(K)) })
        + [290, 296, 302].map(x => line(`M${x} 340 L${x} 350`, 3.5) + line(`M${x} 340 L${x} 350`, 1.8, light(K))).join('')
        + part('M206 246 C220 238 240 240 256 242 C272 240 292 238 306 246 C312 256 310 268 302 274 C288 268 272 270 256 272 C240 270 224 268 210 274 C202 268 200 256 206 246 Z', K,
          { w: 4, shadow: 'M256 232 L320 232 L320 282 L256 282 Z', inner: line('M212 262 Q256 256 300 262', 2.5, shade(K)) });
    }
    if (h.ogrinjalo === 'listi') {   // vilinsko ogrinjalce iz cvetnih listov
      return [[184, 262, 40], [206, 276, 24], [232, 284, 8], [280, 284, -8], [306, 276, -24], [328, 262, -40]].map(([x, y, a]) =>
          `<g transform="rotate(${a} ${x} ${y})">` + part(`M${x} ${y - 14} Q${x + 19} ${y + 6} ${x} ${y + 36} Q${x - 19} ${y + 6} ${x} ${y - 14} Z`, C, { w: 3.5, clip: true, inner: line(`M${x} ${y - 6} L${x} ${y + 28}`, 1.8, shade(C)) }) + '</g>').join('')
        + part('M210 248 Q256 236 302 248 C310 258 300 272 256 278 C212 272 202 258 210 248 Z', C, { w: 3.5 });
    }
    return '';
  }
  /* zaponka na vratu */
  function zaponka(h) {
    const y = { konice: 282, krog: 280, krzno: 292, ruta: 0, golir: 0, sal: 0, listi: 272, 'ovratnik-krzno': 0 }[h.ogrinjalo];
    const yy = y == null ? 262 : y;
    if (!yy || !h.zaponka) return '';
    const Mt = h.kovina || '#f4c542';
    if (h.zaponka === 'luna') return M.luna(256, yy, 30, Mt) + `<circle cx="262" cy="${yy}" r="4" fill="${h.G || '#fff'}" stroke="${OL}" stroke-width="1.6"/>`;
    if (h.zaponka === 'sonce') return `<circle cx="256" cy="${yy}" r="15" fill="${Mt}" stroke="${OL}" stroke-width="3"/>` + M.sonce(256, yy, 22, shade(Mt)) + `<circle cx="256" cy="${yy}" r="5.5" fill="${h.G || '#ff6a5a'}" stroke="${OL}" stroke-width="2"/>`;
    if (h.zaponka === 'list') return M.list(250, yy, 26, Mt, 0) + M.list(262, yy, 26, Mt, 1) + `<circle cx="256" cy="${yy + 2}" r="5" fill="${h.G}" stroke="${OL}" stroke-width="2"/>`;
    return star(256, yy, 17, Mt, 3) + `<circle cx="256" cy="${yy}" r="7.5" fill="${h.G || '#4fd1c5'}" stroke="${OL}" stroke-width="2.5"/><circle cx="253.5" cy="${yy - 2.5}" r="2.4" fill="#fff"/>`;
  }
  /* posebnosti roba: plamenčki (feniks), meglica (senčna halja), valovi (Prospero) — v obrisu halje */
  function rob(h, F) {
    const g = GEO[F ? 'f' : 'm'];
    if (!F) {   // Čarovnik: okras sledi robu obeh polovic plaščka
      const w = SIRINA[h.spredaj] || 14, xs = n => { const a = Array.from({ length: n }, (_, i) => 184 + (66 - w) * i / (n - 1)); return a.concat(a.map(x => 512 - x)); }, y = x => MOZ.y(x, w), c = h.vez || h.T;
      if (h.rob === 'plameni') return xs(4).map((x, i) => { const hh = 28 + (i % 3) * 9, b = y(x) + 6;
        return `<path d="M${x - 8} ${b} Q${x - 9} ${b - hh * .5} ${x} ${b - hh} Q${x + 2} ${b - hh * .55} ${x + 8} ${b - hh * .7} Q${x + 10} ${b - hh * .3} ${x + 8} ${b} Z" fill="${h.plamen1}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${x - 4} ${b} Q${x - 4} ${b - hh * .35} ${x} ${b - hh * .6} Q${x + 4} ${b - hh * .35} ${x + 4} ${b} Z" fill="${h.plamen2}"/>`; }).join('');
      if (h.rob === 'meglica') return xs(3).map((x, i) => `<ellipse cx="${x}" cy="${y(x) - 9 - (i % 2) * 6}" rx="19" ry="${11 + (i % 2) * 4}" fill="${h.meglica}" opacity=".55"/><path d="M${x - 10} ${y(x) - 21 - (i % 2) * 7} q6 -7 12 -2 q4 4 9 -1" fill="none" stroke="${light(h.meglica)}" stroke-width="2" stroke-linecap="round" opacity=".8"/>`).join('');
      if (h.rob === 'valovi') return [194, 211, 301, 318].map(x => `<path d="M${x - 8} ${y(x) - 11} q5 -9 11 -3 q3 4 -1 6 q-4 0 -4 -3" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`).join('');
      if (h.rob === 'trta') return [1, -1].map(f => { const X = mir(f), d = `M${X(182)} 414 Q${X(192)} 408 ${X(200)} 420 Q${X(208)} 432 ${X(216)} 422 Q${X(222)} 412 ${X(230)} 400`; return line(d, 2.8, c) + M.list(X(194), 404, 16, c, f > 0 ? 0 : 1) + M.list(X(212), 412, 16, c, f > 0 ? 1 : 0); }).join('');
      if (h.rob === 'vitice') return line('M196 396 L190 430 M316 396 L322 430', 1.5, h.guba);
      return '';
    }
    if (h.rob === 'plameni') { const hl = hemPts('ravno', g, 0); const xs = Array.from({ length: 9 }, (_, i) => g.L[0] + 14 + (g.R[0] - g.L[0] - 28) * i / 8);
      const y = x => { const t = (x - g.L[0]) / (g.R[0] - g.L[0]); return g.L[1] + g.sag * Math.sin(Math.PI * t); };
      return xs.map((x, i) => { const hh = 34 + (i % 3) * 12, b = y(x) + 6;
        return `<path d="M${x - 13} ${b} Q${x - 14} ${b - hh * .5} ${x} ${b - hh} Q${x + 3} ${b - hh * .55} ${x + 13} ${b - hh * .7} Q${x + 15} ${b - hh * .3} ${x + 13} ${b} Z" fill="${h.plamen1}" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`
          + `<path d="M${x - 6} ${b} Q${x - 7} ${b - hh * .35} ${x} ${b - hh * .6} Q${x + 7} ${b - hh * .35} ${x + 6} ${b} Z" fill="${h.plamen2}"/>`; }).join(''); }
    if (h.rob === 'meglica') { const xs = Array.from({ length: 7 }, (_, i) => g.L[0] + 10 + (g.R[0] - g.L[0] - 20) * i / 6);
      const y = x => { const t = (x - g.L[0]) / (g.R[0] - g.L[0]); return g.L[1] + g.sag * Math.sin(Math.PI * t); };
      return xs.map((x, i) => `<ellipse cx="${x}" cy="${y(x) - 14 - (i % 2) * 8}" rx="${24 + (i % 3) * 4}" ry="${14 + (i % 2) * 4}" fill="${h.meglica}" opacity=".55"/>`).join('')
        + xs.map((x, i) => `<path d="M${x - 14} ${y(x) - 30 - (i % 2) * 10} q8 -8 16 -2 q6 5 12 -1" fill="none" stroke="${light(h.meglica)}" stroke-width="2" stroke-linecap="round" opacity=".8"/>`).join(''); }
    if (h.rob === 'valovi') { const xs = Array.from({ length: 6 }, (_, i) => g.L[0] + 18 + (g.R[0] - g.L[0] - 36) * i / 5);
      const y = x => { const t = (x - g.L[0]) / (g.R[0] - g.L[0]); return g.L[1] + g.sag * Math.sin(Math.PI * t) - 22; };
      return xs.map(x => `<path d="M${x - 18} ${y(x) + 4} q9 -14 18 -4 q4 5 -2 8 q-5 1 -5 -4" fill="none" stroke="${h.vez || h.T}" stroke-width="2.6" stroke-linecap="round"/>`).join(''); }
    if (h.rob === 'trta') {   // vezena vitica nad robom (Morgana)
      const xs = Array.from({ length: 11 }, (_, i) => g.L[0] + 8 + (g.R[0] - g.L[0] - 16) * i / 10);
      const y = x => { const t = (x - g.L[0]) / (g.R[0] - g.L[0]); return g.L[1] + g.sag * Math.sin(Math.PI * t) - 24; };
      let d = `M${P2(xs[0], y(xs[0]))}`; xs.slice(1).forEach((x, i) => { const m = (x + xs[i]) / 2; d += ` Q${P2(m, y(m) + (i % 2 ? 9 : -9))} ${P2(x, y(x))}`; });
      return line(d, 5) + line(d, 2.8, h.vez || h.T) + xs.slice(0, -1).map((x, i) => M.list((x + xs[i + 1]) / 2, y((x + xs[i + 1]) / 2) + (i % 2 ? 9 : -9) - 9 * (i % 2 ? -1 : 1), 17, h.vez || h.T, i)).join(''); }
    if (h.rob === 'vitice') {   // srebrne gube in vitice nad robom (temni gozd)
      const D = F ? 1 : 0, c = h.vez;
      return line(F ? 'M190 372 Q172 420 164 462 M322 372 Q340 420 348 462' : 'M206 372 L190 462 M306 372 L322 462', 1.6, h.guba) + line(F ? 'M206 388 Q196 430 194 470 M306 388 Q316 430 318 470' : 'M217 392 L208 470 M295 392 L304 470', 1.3, h.guba)
        + vitica(D ? 184 : 196, 448, .8, 1, c) + vitica(D ? 328 : 316, 448, .8, -1, c); }
    return '';
  }

  /* ── HALJE ── C glavna, DK temna (ogrinjalo, podloga), U spodnja obleka, T obroba, vez vezenina, G dragulj ── */
  const HALJE = {
    'h-popotnik': { ime: 'Siva popotniška halja', acc: 'Sivo popotniško haljo', cena: 200, red: 'redek',
      opis: 'Za čarovnike, ki prepotujejo ves svet: topel plašč, kapuca in šal proti burji.',
      C: '#8f969e', DK: '#5d636b', U: '#aab1b8', T: '#c9cfd6', plasc: ['#5d636b', '#7a8189'], kapuca: '#6f767e', kapucaIn: '#43484e',
      spredaj: 'trak', pas: 'vrv', pasBarva: '#c8ae7e', ogrinjalo: 'sal', salBarva: '#4c6b8a', obutev: '#6b4226', rob: 'ravno', zaplata: true },
    'h-morgana': { ime: 'Halja vile Morgane', acc: 'Haljo vile Morgane', cena: 420, red: 'epski',
      opis: 'Morgana je vila iz starih pripovedk o kralju Arturju. Visok ovratnik, dolgi rokavi in zlata vitica.',
      C: '#6b2d68', DK: '#3e1840', U: '#d9b45a', T: '#e8b84a', vez: '#f1c96a', G: '#4fd1a5', kovina: '#f1c96a',
      ovratnik: ['pahljaca', '#4a1c4a', '#9a4a8e'], ogrinjalo: 'naprsnik', spredaj: 'razporek', trak: '#6b2d68', pas: 'veriga', obesek: 'nic', visi: true, podloga: '#9a4a8e',
      rob: 'trta', hem: 'konice', obutev: '#3e1840' },
    'h-dee': { ime: 'Halja učenjaka Johna Deeja', acc: 'Haljo učenjaka Johna Deeja', cena: 380, red: 'epski',
      opis: 'John Dee je bil učenjak in zvezdoslovec na angleškem dvoru pred več kot 400 leti. Krznen plašč, nagubani ovratnik in čarobno zrcalo.',
      C: '#2c2833', DK: '#1d1a22', U: '#7a1f2b', T: '#c9a24a', vez: '#e0b85a', kovina: '#d9b45a', gumbi: '#e0b85a', spodaj: 'znak', hem: 'ravno',
      spredaj: 'odprto', krzno: '#8a6244', ogrinjalo: 'golir', pas: 'veriga', obesek: 'zrcalo', puh: '#7a1f2b', obutev: '#2a2026', rob: 'ravno' },
    'h-vajenec': { ime: 'Halja vajenca', acc: 'Haljo vajenca', cena: 120, red: 'navaden',
      opis: 'Prva prava halja mladega čarovnika. Malo zakrpana, ker vajenci veliko vadijo.',
      C: '#8a6a4a', DK: '#5e4630', U: '#c9a878', T: '#d8bf8e', kapuca: '#6e5238', kapucaIn: '#3e2c1c',
      spredaj: 'trak', pas: 'vrv', pasBarva: '#e0c896', obutev: '#4a3020', zaplata: true, hem: 'ravno' },
    'h-vila': { ime: 'Vilinska halja', acc: 'Vilinsko haljo', cena: 150, red: 'navaden',
      opis: 'Lahka kot jutranja rosa. Vile jo stkejo iz listov in cvetnih lističev.',
      C: '#9fd8b4', DK: '#6fb58a', U: '#e6d8f6', T: '#c7a8ec', vez: '#ffffff', G: '#ff9ccf', kovina: '#f6d77a', ogr: '#c7a8ec',
      vzorec: ['list', 'list', 'zvezda'], ogrinjalo: 'listi', zaponka: 'list', spredaj: 'razporek', trak: '#c7a8ec', pas: 'trak', pasBarva: '#c7a8ec', znak: 'list',
      hem: 'listi', obutev: '#8a6fb8', podloga: '#e6d8f6' },
    'h-sever': { ime: 'Halja dobre čarovnice s Severa', acc: 'Haljo dobre čarovnice s Severa', cena: 240, red: 'redek',
      opis: 'Po pravljici o Čarovniku iz Oza: dobra čarovnica s Severa nosi belo haljo, posuto z zvezdicami, ki se svetijo kot diamanti.',
      C: '#cfe6f8', DK: '#9cc6e8', U: '#ffffff', T: '#ffffff', vez: '#ffffff', G: '#8fd8ff', kovina: '#dfe6ee', ogr: '#ffffff',
      vzorec: ['zvezda', 'zvezda', 'karo'], ogrinjalo: 'krog', zaponka: 'zvezda', spredaj: 'razporek', trak: '#9cc6e8', pas: 'sal', pasBarva: '#8fb8e8', T2: '#ffffff',
      obutev: '#9cc6e8', podloga: '#ffffff' },
    'h-smaragd': { ime: 'Halja Smaragdnega mesta', acc: 'Haljo Smaragdnega mesta', cena: 240, red: 'redek',
      opis: 'Po pravljici o Čarovniku iz Oza: v Smaragdnem mestu je vse zeleno, celo očala. Za čarovnike z velikimi načrti.',
      C: '#1f8a52', DK: '#12603a', U: '#7fd6a0', T: '#f1c84a', vez: '#f1c84a', G: '#6ff0a8', kovina: '#f1c84a',
      vzorec: ['karo', 'karo', 'zvezda'], spredaj: 'trak', pas: 'usnje', usnje: '#7a4a24', znak: 'zvezda', zaponka: 'zvezda', ogrinjalo: 'konice', ogr: '#12603a',
      obutev: '#7a4a24', hem: 'ravno' },
    'h-vedezevalka': { ime: 'Halja vedeževalke', acc: 'Haljo vedeževalke', cena: 260, red: 'redek',
      opis: 'Za tiste, ki v kristalni krogli vidijo, kaj bo jutri na testu. Ruta z zlatimi kovanci žvenketa ob vsakem koraku.',
      C: '#7a2d6b', DK: '#4e1a45', U: '#f0a640', T: '#f4c542', vez: '#f4c542', G: '#4fd1c5', kovina: '#f4c542', ogr: '#2a8a8a',
      vzorec: ['luna', 'zvezda', 'zvezda'], ogrinjalo: 'ruta', spredaj: 'razporek', trak: '#2a8a8a', pas: 'sal', pasBarva: '#e8873a', T2: '#f4c542',
      obutev: '#4e1a45', podloga: '#2a8a8a' },
    'h-prospero': { ime: 'Prosperova halja', acc: 'Prosperovo haljo', cena: 280, red: 'redek',
      opis: 'Prospero je čarovnik iz Shakespearove igre Vihar. Na svojem otoku je ukazoval vetrovom in valovom.',
      C: '#2a7f8c', DK: '#1a5560', U: '#e9dcb8', T: '#e9dcb8', vez: '#bfeef2', G: '#6fe6f0', kovina: '#e8c86a',
      plasc: ['#1a4e70', '#e9dcb8'], kapuca: '#1a4e70', kapucaIn: '#0f3048', vzorec: ['zvezda', 'luna'], rob: 'valovi',
      spredaj: 'razporek', trak: '#2a7f8c', pas: 'sal', pasBarva: '#e9dcb8', T2: '#2a7f8c', zaponka: 'zvezda', ogrinjalo: 'krog', ogr: '#1a4e70', obutev: '#5a3a24', hem: 'val' },
    'h-merlin': { ime: 'Merlinova halja', acc: 'Merlinovo haljo', cena: 420, red: 'epski',
      opis: 'Merlin je najslavnejši čarovnik starih pripovedk, svetovalec kralja Arturja. Modra halja z zlatimi lunami in zvezdami.',
      C: '#3456b8', DK: '#1f3478', U: '#8fb0f0', T: '#f4c542', vez: '#f7d46a', G: '#ff8fc0', kovina: '#f4c542', ogr: '#1f3478',
      kapuca: '#1f3478', kapucaIn: '#101c48', vzorec: ['luna', 'zvezda', 'zvezda'], ogrinjalo: 'konice', zaponka: 'luna', spredaj: 'razporek', trak: '#f4c542',
      pas: 'trak', pasBarva: '#f4c542', znak: 'zvezda', obutev: '#1f3478', podloga: '#8fb0f0' },
    'h-pusca': { ime: 'Halja puščavskega svetovalca', acc: 'Haljo puščavskega svetovalca', cena: 440, red: 'epski',
      opis: 'Za modre svetovalce iz dežele peščenih sipin. Koničast ovratnik, rdeč pas in zlato kot puščavsko sonce.',
      C: '#2a2230', DK: '#16111c', U: '#9e1f2a', T: '#e8b84a', vez: '#e8b84a', G: '#ff5a6a', kovina: '#e8b84a',
      ovratnik: ['roga', '#9e1f2a', '#5e1018'], vzorec: ['karo', 'sonce'], spredaj: 'razporek', trak: '#e8b84a', pas: 'sal', pasBarva: '#b3232f', T2: '#e8b84a',
      ogrinjalo: 'naprsnik', obutev: '#9e1f2a', podloga: '#9e1f2a', hem: 'ravno' },
    'h-mojster': { ime: 'Rdeča mojstrska halja', acc: 'Rdečo mojstrsko haljo', cena: 460, red: 'epski',
      opis: 'Halja mojstra čarobnih vrat: rdeč plašč z visokim ovratnikom in zlata ogrlica s soncem.',
      C: '#23476b', DK: '#152d48', U: '#3c6a94', T: '#d9b45a', vez: '#d9b45a', G: '#6fe6a0', kovina: '#e8c86a',
      plasc: ['#b3262e', '#7a141a'], ovratnik: ['pahljaca', '#b3262e', '#7a141a'], spredaj: 'trak', pas: 'usnje', usnje: '#5a3424', znak: 'sonce', zaponka: 'sonce',
      obutev: '#3a2418', hem: 'ravno' },
    'h-sencni': { ime: 'Halja Senčnega gospodarja', acc: 'Haljo Senčnega gospodarja', cena: 480, red: 'epski',
      opis: 'Skrivnostna kot noč brez lune. Ob robu se vije srebrna meglica. Ni strašna, samo zelo skrivnostna.',
      C: '#2e2540', DK: '#1a1426', U: '#4a3e66', T: '#c9d0e0', vez: '#aeb8d8', G: '#b48cff', kovina: '#dfe6ee', meglica: '#8a7eb8',
      kapuca: '#1a1426', kapucaIn: '#0c0912', vzorec: ['znak', 'znak'], rob: 'meglica', hem: 'oblaki', visi: true, podloga: '#4a3e66',
      ovratnik: ['roga', '#1a1426', '#4a3e66'], pas: 'veriga', obesek: 'dragulj', zaponka: 'luna', obutev: '#1a1426' },
    'h-temna': { ime: 'Halja temnega gozda', acc: 'Haljo temnega gozda', cena: 500, red: 'epski',
      opis: 'Črna kot gozd opolnoči, z nazobčanim plaščem, srebrnimi lunami in modrim kristalom, ki se zasveti ob vsakem uroku.',
      C: '#24242d', DK: '#121218', U: '#3d3f4d', T: '#aeb5c6', vez: '#dfe5f2', guba: '#6d7385', G: '#58c8ff', kovina: '#d5dbe8', ogr: '#15151c',
      plascZob: ['#17171e', '#30364e', '#6d7385'], ovratnik: ['roga', '#17171e', '#30364e'], vzorec: ['luna', 'luna', 'zvezda', 'zvezda', 'zvezda', 'zvezda'], mesta: 'temna',
      ogrinjalo: 'konice', zaponka: 'luna', spredaj: 'razporek', trak: '#3a8fd8', pas: 'usnje', usnje: '#3a3c49', znak: 'zvezda', visi: true, podloga: '#30364e',
      rob: 'vitice', hem: 'konice', tanek: true, obutev: '#15151c' },
    'h-bela': { ime: 'Halja belega gozda', acc: 'Haljo belega gozda', cena: 500, red: 'epski',
      opis: 'Bela kot gozd po prvem snegu, z mehkim krznom, srebrnimi snežinkami in ledenim kristalom, ki se nikoli ne stopi.',
      C: '#f8fafe', DK: '#e4eaf4', U: '#ffffff', T: '#b9c4d8', vez: '#8fa6cc', G: '#d6f1ff', kovina: '#dbe2ee', ogr: '#ffffff',
      plascVal: ['#ffffff', '#dde6f3', '#c6d1e3'], ovratnik: ['pahljaca', '#ffffff', '#dfe8f5'], vzorec: ['snezinka'], mesta: 'bela', hladna: true,
      ogrinjalo: 'krzno', krzno: '#ffffff', zaponka: 'zvezda', spredaj: 'razporek', trak: '#c9d5e8', pas: 'veriga', obesek: 'dragulj', visi: true, podloga: '#e8eef8',
      hem: 'val', tanek: true, obutev: '#e4eaf4' },
    'h-panter': { ime: 'Halja Rdečega panterja', acc: 'Haljo Rdečega panterja', cena: 480, red: 'epski',
      opis: 'Za pogumne čarovnike, ki so hitri in tihi kot panter. Na pasu nosijo dve knjigi urokov, na prsih pa jih varuje panterjev znak.',
      C: '#a8242e', DK: '#33202a', U: '#4a2c30', T: '#d9a94a', vez: '#f0c25a', G: '#ff5a4a', kovina: '#e8c86a', kapuca: '#7c1822', kapucaIn: '#2c1218',
      rokav: '#eee4d4', podloga: '#6b4226', nadlaket: '#2f6690', brezrokavnik: true, vzorec: ['kremplji', 'kremplji'], mesta: 'panter', spredaj: 'razporek', vrat: true, hlace: '#8a6242', trak: '#a8242e',
      pas: 'usnje', usnje: '#5e3a24', knjigi: ['#2b7a80', '#8e2a30'], jermen: 'panter', znak: 'zvezda', hem: 'ravno', tanek: true, obutev: '#4a2e20' },
    'h-feniks': { ime: 'Feniksova halja', acc: 'Feniksovo haljo', red: 'nagrada', nagrada: 'pog',
      opis: 'Nagrada za pogum: kot feniks, ki vedno znova vzleti. Plameni ob robu in zlata peresa.',
      C: '#e0572a', DK: '#a8321a', U: '#ffc24a', T: '#ffd25a', vez: '#ffd25a', G: '#ff6a3a', kovina: '#ffd25a', ogr: '#a8321a',
      vzorec: ['pero', 'pero'], rob: 'plameni', plamen1: '#ffb33a', plamen2: '#fff0a0', ogrinjalo: 'konice', zaponka: 'sonce', spredaj: 'razporek', trak: '#e0572a',
      pas: 'trak', pasBarva: '#ffd25a', znak: 'pero', obutev: '#a8321a', podloga: '#ffc24a', hem: 'konice' },
    'h-zvezdoslovec': { ime: 'Halja zvezdoslovca', acc: 'Haljo zvezdoslovca', red: 'nagrada', nagrada: 'zve',
      opis: 'Nagrada za zvestobo: za tiste, ki vsak večer pogledajo v zvezde. Bakreni planeti in zvezdna karta.',
      C: '#1c2a5a', DK: '#0f1838', U: '#3a4f8f', T: '#d98a4a', vez: '#e8a060', G: '#8fd8ff', kovina: '#d98a4a', ogr: '#0f1838',
      vzorec: ['planet', 'zvezda', 'planet', 'zvezda'], ogrinjalo: 'krog', zaponka: 'zvezda', spredaj: 'razporek', trak: '#d98a4a',
      pas: 'veriga', obesek: 'dragulj', obutev: '#0f1838', podloga: '#3a4f8f' }
  };

  /* Čarovnikovo telo: škornji, spodnja obleka, odpet plašček z obrobo (kroj MOZ) */
  function telesceM(id, h) {
    const w = SIRINA[h.spredaj] || 14, od = h.spredaj === 'odprto', T = h.T, U = id === 'h-bela' ? '#dfe7f3' : h.U || light(h.C), e = MOZ.rob(w);
    let s = MOZ.skornji(USNJE[id] || h.obutev || '#5a3a2a', h.kovina || '#d9b45a', id === 'h-bela' ? h.krzno : null);
    s += h.hlace ? MOZ.hlace(h.hlace) : MOZ.pod(U);
    if (h.spredaj === 'trak') s += MOZ.trak(h.DK, T);
    if (od) s += part('M226 246 Q256 258 286 246 L300 340 L212 340 Z', U, { w: 0 }) + line('M256 260 L256 330', 2.2, shade(shade(U)))
      + [276, 296, 316].map(y => `<circle cx="256" cy="${y}" r="3.6" fill="${h.gumbi || T}" stroke="${OL}" stroke-width="1.6"/>`).join('') + (h.spodaj ? M[h.spodaj](256, 432, 16, h.vez || T, 1) : '');
    s += part(od ? MOZ.odprto(w) : MOZ.telo(w), h.C, { shadow: MOZ.shadow, hi: MOZ.hi, inner: MOZ.folds(h.C) + (h.rob === 'meglica' ? '' : pattern(h, false)) + rob(h, false) + (od ? '' : spredaj({ ...h, spredaj: h.spredaj === 'trak' || h.vrat ? 'trak' : '' }, false))
      + (T && !od ? (h.tanek ? line(e, 12) + line(e, 8, T) : line(e, 17) + line(e, 12, T)) : '')
      + (h.zaplata ? `<g transform="rotate(-8 306 416)"><rect x="295" y="406" width="22" height="19" rx="3" fill="${h.U}" stroke="${OL}" stroke-width="2.5"/><rect x="298" y="409" width="16" height="13" rx="2" fill="none" stroke="${shade(h.U)}" stroke-width="1.6" stroke-dasharray="3 3"/></g>` : '') });
    if (od && h.krzno) s += MOZ.krzno(w, h.krzno) + [1, -1].map(f => fluffBand(Array.from({ length: 8 }, (_, i) => { const t = i / 7; return [mir(f)(238 - (w - 18) * t), 254 + 190 * t]; }), 13, h.krzno)).join('');
    return s;
  }

  const draw = id => HALJE[id] && HALJE[id].hladna ? hladno(() => narisi(id)) : narisi(id);
  function narisi(id) {
    const h = HALJE[id]; if (!h) return '';
    const F = isF(), g = GEO[F ? 'f' : 'm'];
    const C = h.C;
    let s = '';
    if (h.plascZob) s += plascZob(...h.plascZob, F);
    if (h.plascVal) s += plascVal(...h.plascVal, F);
    if (h.plasc) s += plasc(h.plasc[0], h.plasc[1], F);
    if (h.ovratnik) s += ovratnik(h.ovratnik[0], h.ovratnik[1], h.ovratnik[2], h.T);
    if (h.kapuca) s += kapuca(h.kapuca, h.kapucaIn || shade(h.kapuca));
    if (!F) return s + telesceM(id, h) + rokavi(h, F) + pas(h, F) + ogrinjalo(h) + zaponka(h);
    s += obutev(F, h.obutev || '#5a3a2a', h.T);
    const hm = hemPts(h.hem || (F ? 'val' : 'ravno'), g);
    const body = g.top + hemRL(hm) + ' ' + g.back;
    s += part(body, C, { shadow: g.shadow, hi: g.hi, inner: g.folds(C) + pattern(h, F) + spredaj(h, F) + rob(h, F)
      + (h.zaplata ? `<rect x="${F ? 300 : 286}" y="420" width="26" height="22" rx="3" transform="rotate(-8 ${F ? 313 : 299} 431)" fill="${h.U}" stroke="${OL}" stroke-width="2.5"/><rect x="${F ? 303 : 289}" y="423" width="20" height="16" rx="2" transform="rotate(-8 ${F ? 313 : 299} 431)" fill="none" stroke="${shade(h.U)}" stroke-width="1.6" stroke-dasharray="3 3"/>` : '') });
    s += robova(h, F);
    // obroba ob robu halje
    if (h.T && h.spredaj !== 'odprto') { const b = hemLR(hemPts(h.hem || (F ? 'val' : 'ravno'), g, 7)); s += h.tanek ? line(b, 6) + line(b, 2.8, h.T) : line(b, 13) + line(b, 8, h.T) + line(b.replace(/(\d+\.\d) (\d+\.\d)/g, (m, x, y) => `${x} ${(+y + 1).toFixed(1)}`), 1.8, shade(h.T)); }
    else if (h.krzno) s += fluffBand(hemPts('ravno', g, 6).pts.length > 2 ? hemPts('ravno', g, 6).pts : Array.from({ length: 9 }, (_, i) => { const x = g.L[0] + (g.R[0] - g.L[0]) * i / 8, t = i / 8; return [x, g.L[1] + g.sag * Math.sin(Math.PI * t) - 6]; }), 12, h.krzno);
    s += pas(h, F) + rokavi(h, F);
    s += ogrinjalo(h) + zaponka(h);
    return s;
  }

  /* Klobuk temnega gozda (k halji h-temna; 2. različica, Nino, 23. 12. 2026: prva je bila preveč okrogla): vitek koničast
     stožec z ostro zapognjeno konico, širok krajec s koničastima koncema, svetel trak, odsevi kot v lesorezu. */
  function klobukTemni() {
    const C = '#24242d', D = '#17171e', S1 = '#aeb5c6', S2 = '#dfe5f2', G = '#58c8ff', rez = ds => ds.map(d => `<path d="${d}" fill="${S1}"/>`).join('');
    return part('M80 134 C98 112 142 102 178 104 L336 104 C372 96 412 94 438 104 C424 128 378 142 332 145 C282 151 226 151 180 147 C140 147 104 146 80 134 Z', C, { w: 5 })
      + `<path d="M94 133 C116 143 146 143 182 143 C228 147 282 147 330 141 C372 138 408 126 426 109 C398 126 362 131 326 133 C280 138 230 138 186 135 C150 135 118 137 94 133 Z" fill="${S1}"/>`
      + `<path d="M180 106 C206 122 306 122 334 106 C352 120 330 130 256 132 C182 130 160 120 180 106 Z" fill="${D}"/>`
      + rez(['M104 125 C122 113 144 109 164 109 C146 114 126 119 104 125 Z', 'M414 105 C396 102 376 103 354 108 C374 109 396 109 414 105 Z', 'M128 129 C142 122 154 119 168 118 C158 123 146 128 128 129 Z', 'M392 116 C378 113 366 114 350 117 C364 120 378 120 392 116 Z'])
      + part('M166 117 C190 104 205 80 214 57 C211 47 200 43 187 45 C169 47 156 56 140 74 C140 45 164 27 196 22 C228 17 256 18 270 30 C279 38 279 44 288 50 C294 62 301 74 309 86 C319 101 331 110 346 117 Q256 138 166 117 Z', C,
        { w: 5, shadow: 'M262 14 C284 50 300 90 306 126 L370 126 L370 14 Z',
          inner: rez(['M160 52 C172 38 188 31 208 29 C192 35 176 42 160 52 Z', 'M214 32 C228 27 244 28 256 34 C242 33 228 33 214 32 Z', 'M216 58 C226 54 236 46 242 38 C240 50 230 58 216 62 Z', 'M214 68 C226 68 240 64 250 57 C242 69 228 74 212 74 Z',
              'M205 84 C212 82 218 78 222 74 C218 84 210 90 200 92 Z', 'M288 52 C278 58 272 66 270 78 C276 68 282 62 291 58 Z', 'M298 70 C290 74 286 80 285 88 C290 82 295 79 302 77 Z', 'M262 36 C258 46 258 56 262 66 C264 56 266 46 270 40 Z'])
            + M.zvezda(246, 78, 10, S2) })
      + part('M196 86 Q256 102 311 87 C318 98 328 107 340 114 Q256 134 172 114 C182 107 190 97 196 86 Z', '#cfd5e2', { w: 4, shadow: 'M282 80 L350 80 L350 130 L270 130 Z',
          inner: line('M190 94 Q256 111 317 95', 2, '#7f879b') + line('M181 105 Q256 123 330 105', 2, '#7f879b') })
      + `<circle class="gp" cx="256" cy="110" r="21" fill="${G}" opacity=".25"/>` + part('M256 93 L269 110 L256 127 L243 110 Z', D, { w: 3 })
      + `<path d="M256 99 L264 110 L256 121 L248 110 Z" fill="${G}"/><path d="M256 99 L264 110 L256 110 Z" fill="#d8f4ff"/>`
      + `<g class="tw">${sparkle(126, 88, 7, '#bfeaff')}</g><g class="tw" style="animation-delay:.9s">${sparkle(344, 56, 7, '#bfeaff')}</g>` + sparkle(150, 34, 4, '#bfeaff');
  }
  /* Palica temnega gozda (Nino, 23. 12. 2026: »naj bo impozantna«): debela zvita korenina, na vrhu rogovje vej, ki objema
     velik moder kristal. Vse je risano okoli osi x = 326 in skupaj nagnjeno za 13° okoli pesti (gripRot 13), da rogovje ne sega čez obraz. */
  function palicaTemna() {
    const W = '#5a5270', S1 = '#aeb5c6', G = '#58c8ff', L = '#bfeaff';
    const oba = f => f + `<g transform="translate(652 0) scale(-1 1)">${f}</g>`;
    const obroc = (y, h) => part(`M311 ${y} L341 ${y} L339 ${y + h} L313 ${y + h} Z`, S1, { w: 3, shadow: `M328 ${y - 2} L346 ${y - 2} L346 ${y + h + 2} L328 ${y + h + 2} Z` });
    const runa = (y, d, dl) => `<g class="gp" style="animation-delay:${dl}s"><path transform="translate(326 ${y})" d="${d}" fill="none" stroke="${G}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const drobec = (x, y, k, dl) => `<g class="plava" style="animation-delay:${dl}s">${part(`M${x} ${y - 11 * k} L${x + 6 * k} ${y} L${x} ${y + 11 * k} L${x - 6 * k} ${y} Z`, G, { w: 2.5, shadow: `M${x} ${y - 14 * k} L${x + 9 * k} ${y - 14 * k} L${x + 9 * k} ${y + 14 * k} L${x} ${y + 14 * k} Z` })}</g>`;
    return `<g transform="rotate(13 326 374)">`
      + `<circle class="gp" cx="326" cy="98" r="78" fill="${G}" opacity=".2"/><circle class="gp" cx="326" cy="98" r="50" fill="${G}" opacity=".3" style="animation-delay:.6s"/>`
      // korenina z grčami in zavitimi gubami
      + part('M313 176 C318 200 308 214 314 238 C319 262 311 282 315 306 C319 332 313 350 316 374 C319 400 312 420 316 446 L317 478 L335 478 L336 446 C341 424 334 402 337 376 C340 350 334 332 338 306 C342 284 334 264 338 238 C343 214 334 200 340 176 Z', W,
          { w: 4.5, shadow: 'M328 170 L350 170 L350 482 L328 482 Z',
            inner: [196, 222, 262, 288, 330, 394, 420].map(y => line(`M308 ${y + 16} C320 ${y + 12} 332 ${y + 4} 346 ${y - 8}`, 2.4, '#2e283c') + line(`M310 ${y + 11} C320 ${y + 8} 326 ${y + 4} 332 ${y}`, 1.4, '#8f86a8')).join('') })
      + obroc(244, 10) + obroc(434, 11)
      + part('M315 474 L337 474 L334 486 L326 502 L318 486 Z', S1, { w: 3.5, shadow: 'M327 470 L342 470 L342 504 L327 504 Z' })
      + runa(212, 'M0 -9 L0 9 M-6 -7 L0 0 L6 -7', 0) + runa(278, 'M-4 -9 L4 -3 L-4 3 L4 9', .7) + runa(312, 'M0 -9 L6 0 L0 9 L-6 0 Z', 1.4) + runa(414, 'M0 9 L0 -9 M-6 7 L0 0 L6 7', 2)
      // zadnje veje (rogovje)
      + oba(part('M322 182 C284 172 260 140 268 100 C271 80 264 64 246 50 C272 54 289 74 287 102 C285 130 304 150 332 158 Z', W, { w: 4, clip: true, inner: line('M318 172 C290 160 274 134 278 102 C280 84 274 70 262 60', 1.8, '#8f86a8') })
          + part('M272 128 C256 122 247 110 243 92 C254 104 264 108 277 109 Z', W, { w: 3.5 }) + part('M279 84 C284 70 283 58 276 44 C292 56 297 72 289 92 Z', W, { w: 3.5 }))
      // kristal
      + part('M326 36 L346 66 L342 124 L326 152 L310 124 L306 66 Z', G, { w: 4, shadow: 'M326 30 L352 62 L348 128 L326 156 Z', hi: 'M313 70 L319 60 L319 118 L315 120 Z' })
      + line('M306 66 L326 80 L346 66 M326 80 L326 150', 2.2, L)
      // kremplji, ki držijo kristal, in grča pod njim
      + oba(part('M316 172 C294 154 290 124 303 96 C302 120 312 138 330 150 Z', W, { w: 4 }))
      + part('M308 158 Q326 146 344 158 Q350 172 340 184 Q326 192 312 184 Q302 172 308 158 Z', W, { w: 4, shadow: 'M328 146 L356 146 L356 194 L328 194 Z', inner: line('M314 166 Q326 158 338 166', 1.8, '#8f86a8') })
      + `<circle cx="326" cy="172" r="6.5" fill="${L}" stroke="${OL}" stroke-width="2.5"/><circle class="gp" cx="326" cy="172" r="11" fill="${G}" opacity=".35"/>`
      + drobec(398, 150, .9, 0) + drobec(414, 122, .6, 1.4)
      + `<g class="tw">${sparkle(326, 24, 9, L)}</g><g class="tw" style="animation-delay:.8s">${sparkle(228, 74, 6, L)}</g><g class="tw" style="animation-delay:1.5s">${sparkle(420, 84, 7, L)}</g></g>`;
  }
  /* Klobuk belega gozda (k halji h-bela): visok gladek stožec z mehko gubo, srebrn trak, ki se vije navzgor, in snežinka na traku. */
  function klobukBeli() {
    const C = '#fbfcff', S1 = '#b9c4d8', S2 = '#dbe3f0', G = '#c9ecff';
    return part('M84 128 C104 108 146 101 180 103 L334 103 C368 101 410 108 430 128 C408 146 340 152 256 152 C172 152 106 146 84 128 Z', C,
        { w: 5, shadow: 'M84 134 C140 148 200 146 256 146 C330 146 390 142 430 126 L430 160 L84 160 Z', inner: line('M104 129 C150 142 206 143 256 143 C312 143 368 140 410 128', 2, S2) })
      + `<path d="M176 106 C204 124 308 124 338 106 C356 122 330 132 256 133 C182 132 158 122 176 106 Z" fill="#c4cfe2"/>`
      + part('M168 118 C186 100 198 74 206 52 C208 40 200 32 188 24 C214 14 244 14 262 28 C280 42 288 58 300 74 C314 94 328 108 344 118 Q256 138 168 118 Z', C,
        { w: 5, shadow: 'M262 14 C278 50 296 88 300 126 L370 126 L370 14 Z', hi: 'M206 84 C214 68 220 54 224 40 L232 42 C228 58 220 76 212 92 Z',
          inner: line('M206 52 C222 54 240 48 252 36', 2.6, S1) + line('M204 62 C220 66 236 62 246 54', 2, S2) + line('M278 60 C270 72 268 82 272 92', 2.2, S1)
            // srebrn trak, ki se vije navzgor
            + line('M186 98 C226 100 270 88 296 68', 6, S1) + line('M186 98 C226 100 270 88 296 68', 2.4, '#ffffff') + line('M204 66 C226 70 250 60 268 34', 5, S1) + line('M204 66 C226 70 250 60 268 34', 1.8, '#ffffff') })
      + part('M192 92 Q256 108 314 91 C322 101 332 109 344 116 Q256 136 168 116 C178 109 186 102 192 92 Z', S1, { w: 4, shadow: 'M284 84 L352 84 L352 132 L272 132 Z', inner: line('M186 100 Q256 117 322 99', 2, '#eef3fb') + line('M176 109 Q256 127 334 108', 2, '#8e9bb5') })
      // ledeni kristal visi s konice
      + line('M190 25 Q180 30 178 42', 4) + line('M190 25 Q180 30 178 42', 1.8, S1)
      + part('M178 40 L185 51 L178 66 L171 51 Z', G, { w: 2.8, shadow: 'M178 38 L188 38 L188 68 L178 68 Z' })
      + `<circle class="gp" cx="256" cy="112" r="23" fill="#ffffff" opacity=".55"/><circle cx="256" cy="112" r="16.5" fill="#7f9cc8" stroke="${OL}" stroke-width="3.2"/>` + M.snezinka(256, 112, 18, '#ffffff')
      + `<g class="tw">${sparkle(130, 84, 7, '#ffffff')}</g><g class="tw" style="animation-delay:.9s">${sparkle(330, 48, 7, '#ffffff')}</g>` + sparkle(152, 50, 4, '#ffffff');
  }
  /* Palica belega gozda: ravna bela breza s srebrnim trakom, na vrhu srebrni veji v obliki lire držita ledeno kroglo s snežinko.
     Kot temna: vse okoli osi x = 326, skupaj nagnjeno za 13° (gripRot 13). */
  function palicaBela() {
    const W = '#f6f8fc', S1 = '#b9c4d8', S2 = '#e6ecf6', G = '#a9dcff', L = '#ffffff';
    const oba = f => f + `<g transform="translate(652 0) scale(-1 1)">${f}</g>`;
    const obroc = (y, h) => part(`M312 ${y} L340 ${y} L339 ${y + h} L313 ${y + h} Z`, S1, { w: 3, shadow: `M328 ${y - 2} L346 ${y - 2} L346 ${y + h + 2} L328 ${y + h + 2} Z` });
    const list = (x, y, a, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${part('M0 0 C-9 -8 -9 -20 0 -30 C9 -20 9 -8 0 0 Z', S2, { w: 3, inner: line('M0 -2 L0 -22', 1.6, S1) })}</g>`;
    return `<g transform="rotate(13 326 374)">`
      + `<circle class="gp" cx="326" cy="100" r="76" fill="${L}" opacity=".35"/><circle class="gp" cx="326" cy="100" r="52" fill="${G}" opacity=".35" style="animation-delay:.6s"/>`
      + part('M316 176 L336 176 L335 478 L317 478 Z', W, { w: 4.5, shadow: 'M329 170 L346 170 L346 482 L329 482 Z',
          inner: [[206, 0], [232, 1], [268, 0], [296, 1], [330, 0], [400, 1], [424, 0], [454, 1]].map(([y, d]) => line(d ? `M336 ${y} L327 ${y + 1}` : `M316 ${y} L324 ${y + 1}`, 3, '#8b93a6')).join('')
            + [218, 282, 318, 412].map(y => line(`M312 ${y + 12} C322 ${y + 10} 332 ${y + 4} 342 ${y - 6}`, 5, S1) + line(`M312 ${y + 11} C322 ${y + 9} 332 ${y + 3} 342 ${y - 7}`, 1.6, L)).join('') })
      + obroc(248, 10) + obroc(434, 11)
      + part('M316 474 L336 474 L333 488 L326 504 L319 488 Z', S1, { w: 3.5, shadow: 'M327 470 L342 470 L342 506 L327 506 Z' })
      // srebrni veji (lira) z listi; vse skupaj .9, da ne sega čez oko
      + `<g transform="translate(326 184) scale(.9) translate(-326 -184)">` + oba(part('M324 184 C286 176 266 146 268 108 C269 82 282 66 276 42 C272 30 260 26 252 32 C262 34 264 42 262 52 C258 72 248 86 250 114 C253 154 280 188 322 196 Z', S1, { w: 4, hi: 'M258 100 C258 84 266 70 270 54 L274 56 C272 74 264 86 264 102 Z' })
          + list(254, 130, -62) + list(253, 92, -48, .9) + `<circle cx="253" cy="33" r="5.5" fill="${L}" stroke="${OL}" stroke-width="3"/>`)
      // ledena krogla s snežinko
      + `<circle cx="326" cy="104" r="40" fill="${G}" stroke="${OL}" stroke-width="4.5"/><path d="M326 66 A38 38 0 0 1 326 142 A52 52 0 0 0 326 66 Z" fill="#6fb2e6" opacity=".55"/><path d="M298 92 Q303 76 318 71" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`
      + `<g class="gp">${M.snezinka(326, 105, 36, L)}</g>`
      // srebrn nosilec pod kroglo in zvezda na vrhu
      + part('M298 146 Q326 160 354 146 Q350 170 338 180 Q326 186 314 180 Q302 170 298 146 Z', S1, { w: 4, shadow: 'M328 140 L360 140 L360 190 L328 190 Z', inner: line('M306 156 Q326 167 346 156', 2, L) })
      + star(326, 48, 15, L, 3.2) + '</g>'
      + `<g class="tw">${sparkle(326, 22, 9, L)}</g><g class="tw" style="animation-delay:.8s">${sparkle(226, 62, 6, L)}</g><g class="tw" style="animation-delay:1.5s">${sparkle(424, 92, 7, L)}</g></g>`;
  }
  window.Halje = { rokavDvig, MOZ, HALJE, draw, klobukTemni, palicaTemna, klobukBeli, palicaBela };
})();
