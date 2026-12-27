/* Zimska zbirka (Claudio, 27. 12. 2026): tri metle in dva svetova za čarovnika. Razlog: metle so bile samo tri (najcenejša 150),
   najcenejši svet pa 120 cekinov, zato začetnik ni mogel kupiti ne metle ne ozadja. Samo 2. sezona (od 4. 1. 2027; prej le pik5).
   Naloži se za dodatki.js. Cene se MORAJO ujemati z bazo (gamifikacija/zagon-sql/28-zimska-zbirka.sql, test test-zimska-zbirka.mjs).
   zrcalo = v roki je metla obrnjena, da zmaj gleda stran od obraza.
   Metla: ročaj pri y ≈ 502 (pod copati), šop desno, levi konec je lahko za ljubljenčkom. Svet: lik stoji na sredini (x 150–365).
   Gibanje: .tw .gp .fl .iskra .plava iz lik.html (mirno, brez utripanja). Animiran element nima atributa transform. */
(() => {
  const el = (x, y, rx, ry, f, w = 0, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${w ? ` stroke="${OL}" stroke-width="${w}"` : ''}${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}/>`;
  const at = (x, y, k, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;

  /* ── Metle ── */
  // Sirkova metla: navadna domača metla, prešita z volno v barvi hiše
  function metlaSirek(P) {
    const s = 'M70 502 L396 502';
    return line(s, 16) + line(s, 9.5, '#d9a066') + line('M74 499 L392 499', 2.6, '#f3cc97')
      + part('M58 496 Q50 502 58 508 L78 508 L78 496 Z', P.col, { w: 3.5 }) + line('M56 502 q-12 -4 -14 8 q4 8 11 3', 3.5) + line('M56 502 q-12 -4 -14 8 q4 8 11 3', 1.6, P.lt)
      + broomTwigs(382, 488, 456, 546, '#efcf7d', '#c99b46')
      + line('M418 476 Q414 502 418 528', 5.5) + line('M418 476 Q414 502 418 528', 2.8, P.col)
      + line('M440 468 Q436 502 440 536', 5.5) + line('M440 468 Q436 502 440 536', 2.8, P.lt)
      + broomBand(376, 11, P.col) + broomBand(390, 8, P.lt);
  }
  // Ledena metla: ročaj iz ledu, šop iz ledenih igel, na vezi snežinka
  function metlaLed(P) {
    const sn = (x, y, r, c = '#ffffff', w = 2.6) => [0, 60, 120].map(a => `<path d="M${x} ${y - r} V${y + r} M${x - r * .35} ${y - r * .75} L${x} ${y - r * .4} L${x + r * .35} ${y - r * .75} M${x - r * .35} ${y + r * .75} L${x} ${y + r * .4} L${x + r * .35} ${y + r * .75}" transform="rotate(${a} ${x} ${y})" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`).join('');
    const igla = (y, x1, h, f) => part(`M392 ${502 + (y - 502) * .3 - h * .4} L${x1} ${y} L392 ${502 + (y - 502) * .3 + h * .4} Z`, f, { w: 3.4 });
    return `<path class="gp" d="M400 486 C440 460 480 450 512 452 V552 C480 552 440 544 400 518 Z" fill="#c8f1ff" opacity=".5"/>`
      + part('M64 495 L392 493 L392 511 L64 509 Q56 502 64 495 Z', '#a9dcf7', { w: 4, hi: 'M66 496 L392 494 L392 499 L66 501 Z', shadow: 'M60 505 L394 505 L394 514 L60 514 Z',
          inner: line('M110 494 L122 510 M176 494 L166 510 M232 494 L246 510 M306 494 L296 510 M352 494 L362 510', 2.2, '#ffffff') })
      + part('M36 502 L52 486 L70 502 L52 518 Z', P.lt, { w: 3.5, hi: 'M42 502 L52 491 L52 502 Z' })
      + [[96, 14], [140, 20], [196, 12], [330, 18]].map(([x, h]) => part(`M${x - 5} 509 L${x + 5} 509 L${x} ${509 + h} Z`, '#dff5ff', { w: 2.6 })).join('')
      + igla(462, 476, 30, '#8fcdf0') + igla(544, 476, 30, '#8fcdf0') + igla(480, 498, 30, '#bfe8fb') + igla(524, 498, 30, '#bfe8fb') + igla(502, 508, 30, '#ecfaff')
      + broomBand(384, 13, P.col) + el(390, 502, 15, 15, P.dk, 3.5) + sn(390, 502, 10)
      + `<g class="tw">${sparkle(478, 446, 7, '#ffffff')}</g><g class="tw" style="animation-delay:.9s">${sparkle(504, 540, 6, '#ffffff')}</g><g class="tw" style="animation-delay:1.7s">${sparkle(450, 556, 5, '#ffffff')}</g>`;
  }
  // Zmajeva metla: spredaj zmajeva glava, zadaj ogenj namesto šopa; zmaj je v barvi hiše
  function metlaZmaj(P) {
    const C = P.col, L = P.lt, luske = []; for (let x = 132; x < 380; x += 17) luske.push(`M${x} 495 q8 7 0 14`);
    const krilo = part('M330 494 C322 470 330 446 350 430 C352 444 360 450 372 448 C370 460 378 466 390 466 C386 480 374 492 356 496 Z', L, { w: 4, inner: line('M338 490 C340 468 344 450 350 434 M344 492 C354 474 362 460 371 449 M350 494 C364 484 376 474 388 467', 2.6, shade(L)) });
    return `<circle class="gp" cx="462" cy="502" r="48" fill="#ffb347" opacity=".35"/>`
      + part('M388 488 C412 470 420 480 430 462 C436 474 448 474 460 458 C462 474 478 476 502 470 C488 482 492 490 510 500 C492 504 490 514 504 530 C482 524 470 530 464 546 C452 532 438 532 430 540 C424 526 410 530 388 516 Z', '#ff7a2e', { w: 4 })
      + `<path class="fl" d="M396 492 C420 482 430 490 440 478 C446 488 458 488 480 484 C470 494 474 500 486 504 C468 508 466 516 470 524 C452 516 440 522 434 526 C426 516 412 518 396 512 Z" fill="#ffc94a"/><path d="M400 497 C420 492 436 498 456 500 C438 508 420 510 400 507 Z" fill="#fff3b0"/>`
      + krilo
      + part('M96 493 L392 492 Q400 502 392 512 L96 511 Z', C, { w: 4, shadow: 'M92 505 L398 505 L398 516 L92 516 Z', inner: line(luske.join(' '), 2.4, light(C)) })
      + [150, 190, 230, 270, 310].map(x => part(`M${x - 8} 494 L${x} 482 L${x + 8} 494 Z`, P.trim, { w: 3 })).join('')
      // glava
      + at(20, 100, .8, part('M112 484 C104 468 88 464 74 470 C58 474 34 484 26 496 C24 508 34 514 48 514 C64 522 96 524 112 516 Z', C, { w: 4.2, shadow: 'M24 506 L118 506 L118 526 L24 526 Z', hi: 'M80 476 C92 472 100 478 104 486 L98 488 C94 482 88 480 80 482 Z' })
      + part('M96 470 C98 456 108 448 120 448 C114 458 114 468 112 480 Z', P.trim, { w: 3.4 }) + part('M80 468 C80 456 86 450 96 448 C92 456 94 464 94 470 Z', P.trim, { w: 3.4 })
      + el(74, 486, 8, 9, '#ffffff', 3) + el(71, 487, 4, 5.4, OL) + el(69.6, 484.6, 1.6, 1.8, '#ffffff')
      + el(37, 495, 2.4, 2, OL) + line('M32 505 Q50 511 70 505', 3) + part('M46 508 L51 508 L48.5 514 Z', '#ffffff', { w: 1.8 }) + el(87, 501, 5, 3.2, '#ff9d9d'))
      + broomBand(378, 11, P.trim)
      + `<g class="iskra"><circle cx="486" cy="470" r="4" fill="#ffc94a"/></g><g class="iskra" style="animation-delay:-1.1s"><circle cx="456" cy="456" r="3.4" fill="#ff9d3a"/></g>`;
  }

  /* ── Svetova ── */
  const O = '#2b1d2e', st = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let n = 0;
  const nebo = cs => { const id = 'zzb' + (++n); return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${cs.map((c, i) => `<stop offset="${i / (cs.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect width="512" height="512" fill="url(#${id})"/>`; };
  const rnd = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const zvezde = (m, y1, seed) => { const r = rnd(seed); return Array.from({ length: m }, () => `<circle cx="${(r() * 512).toFixed(0)}" cy="${(r() * y1).toFixed(0)}" r="${(.9 + r() * 1.5).toFixed(1)}" fill="#fff" opacity="${(.45 + r() * .5).toFixed(2)}"/>`).join(''); };
  const sneg = pts => pts.map(([x, y, d, r]) => `<g class="iskra" style="animation-delay:-${d}s"><circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff"/></g>`).join('');
  const jelka = (x, y, k, a = '#2f6f63', b = '#22564f') => at(x, y, k, `<rect x="-9" y="-6" width="18" height="24" fill="#7a4a2e" ${st()}/><path d="M0 -156 L34 -98 H20 L50 -48 H30 L64 4 H-64 L-30 -48 H-50 L-20 -98 H-34 Z" fill="${a}" ${st(3.4)}/><path d="M4 -146 L34 -98 H20 L50 -48 H30 L64 4 H14 L6 -48 L12 -98 Z" fill="${b}" opacity=".75"/>`
    + `<path d="M0 -156 L22 -118 Q12 -124 6 -114 Q-2 -126 -10 -114 Q-16 -122 -22 -118 Z M-34 -98 Q-24 -92 -20 -98 Q-14 -86 -8 -96 L-20 -98 Z M-50 -48 Q-36 -40 -28 -48 Q-20 -36 -10 -46 L-30 -50 Z M50 -48 Q38 -40 30 -48 L22 -44 Z M-64 4 Q-48 12 -38 2 Q-26 14 -14 3 L-34 -4 Z M64 4 Q50 12 40 2 Q30 12 20 3 L36 -4 Z" fill="#ffffff"/>`);

  // Snežna jasa: večer, snežak s klobukom, koča s toplim oknom, sani
  const jasa = () => nebo(['#26407f', '#5273bd', '#a9b9ea', '#ffd9c4']) + zvezde(34, 210, 11)
    + `<circle class="gp" cx="122" cy="82" r="54" fill="#fff6cf" opacity=".3"/><circle cx="122" cy="82" r="32" fill="#fff6cf" ${st()}/><circle cx="112" cy="74" r="6" fill="#ecdca4"/><circle cx="132" cy="92" r="4.5" fill="#ecdca4"/>`
    + `<path d="M0 330 Q70 276 150 316 Q240 262 330 312 Q420 268 512 318 V420 H0 Z" fill="#8ea6dc"/><path d="M0 366 Q120 326 260 356 T512 346 V460 H0 Z" fill="#c1d0f0"/>`
    + jelka(178, 368, .62, '#48837f', '#356a6a') + jelka(338, 364, .66, '#48837f', '#356a6a') + jelka(28, 396, 1.02) + jelka(500, 392, .96)
    // koča
    + `<path d="M470 236 q-10 -16 0 -30 q10 -14 0 -30" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity=".55"/><rect x="456" y="240" width="26" height="52" fill="#a4604a" ${st()}/><path d="M452 242 Q469 228 486 242 Z" fill="#ffffff" ${st()}/>`
    + `<path d="M382 330 H498 V424 H382 Z" fill="#9a5f3c" ${st(4)}/><path d="M382 352 H498 M382 376 H498 M382 400 H498" stroke="#6f3f26" stroke-width="3"/><path d="M364 334 L440 262 L516 334 Z" fill="#b8493f" ${st(4)}/><path d="M360 336 L436 258 Q441 254 446 258 L522 336 Q506 350 494 336 Q482 352 468 338 Q454 356 440 338 Q426 354 412 338 Q398 352 386 338 Q374 350 360 336 Z" fill="#ffffff" ${st(3.4)}/>`
    + `<circle class="gp" cx="414" cy="378" r="34" fill="#ffd45e" opacity=".4"/><rect x="398" y="362" width="32" height="32" rx="3" fill="#ffe58a" ${st()}/><path d="M414 362 V394 M398 378 H430" ${st(2.6)}/><path d="M394 396 Q414 388 434 396 V402 H394 Z" fill="#ffffff" ${st(2.4)}/>`
    + `<path d="M450 424 V374 Q466 358 482 374 V424 Z" fill="#5f3823" ${st()}/><circle cx="475" cy="402" r="3" fill="#ffd45e"/><circle cx="466" cy="384" r="9" fill="none" stroke="#3f8a5a" stroke-width="5"/><circle cx="466" cy="393" r="3" fill="#e0453f"/>`
    + `<path d="M0 420 Q140 396 270 416 T512 412 V512 H0 Z" fill="#eaf1fd"/><path d="M0 420 Q140 396 270 416 T512 412" fill="none" stroke="#ffffff" stroke-width="5"/>`
    // snežak
    + `<ellipse cx="80" cy="474" rx="66" ry="11" fill="#b9caea"/>` + `<path d="M34 392 Q16 380 6 358 M18 378 L4 380 M124 390 Q140 380 148 360 M138 374 L152 378" fill="none" ${st(7)}/><path d="M34 392 Q16 380 6 358 M124 390 Q140 380 148 360" fill="none" stroke="#8a5a3b" stroke-width="3"/>`
    + `<circle cx="80" cy="434" r="42" fill="#ffffff" ${st(4)}/><circle cx="80" cy="378" r="32" fill="#ffffff" ${st(4)}/><circle cx="80" cy="330" r="26" fill="#ffffff" ${st(4)}/><path d="M104 404 Q116 440 92 470 Q122 462 122 434 Q120 414 104 404 Z M100 354 Q108 378 96 404 Q112 396 112 378 Q110 362 100 354 Z" fill="#ccdaf4"/>`
    + `<circle cx="71" cy="326" r="3.6" fill="${O}"/><circle cx="89" cy="326" r="3.6" fill="${O}"/><path d="M80 332 L104 338 L80 341 Z" fill="#ff8f3a" ${st(2.6)}/><path d="M68 342 Q76 350 86 346" fill="none" ${st(2.6)}/><circle cx="62" cy="336" r="4" fill="#ffb3b8"/><circle cx="80" cy="376" r="3.6" fill="${O}"/><circle cx="80" cy="392" r="3.6" fill="${O}"/>`
    + `<path d="M56 350 Q80 364 104 350 L106 360 Q80 374 54 360 Z" fill="#e0453f" ${st()}/><path d="M92 360 L106 358 L110 392 L96 394 Z" fill="#e0453f" ${st()}/><path d="M95 380 L109 378" stroke="#ffffff" stroke-width="3.5"/>`
    + `<path d="M46 310 Q80 296 114 310 Q80 324 46 310 Z" fill="#4a3aa0" ${st()}/><path d="M58 306 Q66 270 92 252 Q90 268 98 280 Q102 292 102 306 Q80 314 58 306 Z" fill="#5f4cc4" ${st()}/><path d="M59 300 Q80 308 102 300 L102 307 Q80 315 58 307 Z" fill="#ffd45e"/>`
    // sani
    + `<ellipse cx="438" cy="482" rx="62" ry="8" fill="#b9caea"/><path d="M384 478 H480 Q500 478 498 460" fill="none" ${st(9)}/><path d="M384 478 H480 Q500 478 498 460" fill="none" stroke="#cfd6de" stroke-width="4"/><path d="M402 476 V458 M462 476 V458" ${st(6)}/><path d="M386 450 H484 V460 H386 Z" fill="#e0453f" ${st()}/><path d="M386 441 H484 V450 H386 Z" fill="#ff7a62" ${st()}/>`
    + `<rect x="410" y="410" width="40" height="32" fill="#4fb0a0" ${st()}/><path d="M430 410 V442 M410 425 H450" stroke="#ffd45e" stroke-width="6"/><path d="M430 410 q-16 -14 -18 -2 q4 6 18 2 q16 -14 18 -2 q-4 6 -18 2" fill="#ffd45e" ${st(2.4)}/>`
    + `<path d="M0 494 Q150 480 300 494 T512 490 V512 H0 Z" fill="#ffffff"/>`
    + sneg([[170, 90, 0, 4.5], [206, 190, .8, 3.5], [150, 250, 1.6, 4], [352, 130, .4, 4.5], [330, 240, 2.1, 3.5], [400, 200, 1.2, 4], [44, 220, 2.6, 4], [488, 180, 1.9, 4.5], [20, 130, 1.1, 4], [260, 50, 2.3, 3.5], [440, 90, .2, 3.5], [366, 420, .9, 4], [150, 440, 1.4, 3.5]]);

  // Medenjakova vas: hišice iz medenjakov, lizike, bonboni, sladkorni sneg
  const lizika = (x, y, h, r, a, b) => `<path d="M${x} ${y} V${y - h}" ${st(9)}/><path d="M${x} ${y} V${y - h}" stroke="#ffffff" stroke-width="4.5"/><circle cx="${x}" cy="${y - h - r + 4}" r="${r}" fill="${a}" ${st(3.4)}/>` + `<path d="M${x} ${y - h - r + 4} m0 ${-r * .18} a${r * .24} ${r * .24} 0 1 1 ${-r * .2} ${r * .3} a${r * .46} ${r * .46} 0 1 0 ${r * .62} ${-r * .5} a${r * .7} ${r * .7} 0 1 0 ${-r * .3} ${r * 1.02}" fill="none" stroke="${b}" stroke-width="${r * .19}" stroke-linecap="round"/><ellipse cx="${x - r * .42}" cy="${y - h - r * 1.42 + 4}" rx="${r * .2}" ry="${r * .11}" fill="#fff" opacity=".8" transform="rotate(-35 ${x - r * .42} ${y - h - r * 1.42 + 4})"/>`;
  const hisica = (w, h, streha, vrata, luc) => { const BC = ['#ff6f91', '#ffd45e', '#6fd0ff', '#8fe08a', '#c79bff']; let s = `<path d="M${-w} 0 V${-h} L0 ${-h - w * .95} L${w} ${-h} V0 Z" fill="#c07a42" ${st(4)}/><path d="M${w * .55} 0 V${-h - w * .43} L${w} ${-h} V0 Z" fill="#9c5c2e" opacity=".55"/>`;
    // strešna glazura
    s += `<path d="M${-w - 14} ${-h + 10} L-6 ${-h - w - 8} Q0 ${-h - w - 14} 6 ${-h - w - 8} L${w + 14} ${-h + 10} Q${w + 4} ${-h + 24} ${w - 6} ${-h + 6} L${w * .66} ${-h - w * .2} Q${w * .5} ${-h + 2} ${w * .4} ${-h - w * .42} L0 ${-h - w * .76} L${-w * .4} ${-h - w * .42} Q${-w * .5} ${-h + 2} ${-w * .66} ${-h - w * .2} L${-w + 6} ${-h + 6} Q${-w - 4} ${-h + 24} ${-w - 14} ${-h + 10} Z" fill="${streha}" ${st(3.4)}/>`;
    [-.86, -.55, -.24, .24, .55, .86].forEach((k, i) => { s += `<circle cx="${(k * w).toFixed(1)}" cy="${(-h - w * (1 - Math.abs(k)) * 1.02 + 1).toFixed(1)}" r="6" fill="${BC[i % 5]}" ${st(2.4)}/>`; });
    s += `<path d="M-15 0 V-34 Q0 -56 15 -34 V0 Z" fill="${vrata}" ${st()}/><path d="M-15 -2 V-34 Q0 -56 15 -34 V-2" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/><circle cx="8" cy="-20" r="3" fill="#ffd45e" ${st(1.6)}/>`;
    if (luc) s += [-1, 1].map(d => `<circle class="gp" cx="${d * w * .62}" cy="${-h * .56}" r="19" fill="#ffe58a" opacity=".5"/><circle cx="${d * w * .62}" cy="${-h * .56}" r="12" fill="#ffe58a" ${st()}/><path d="M${d * w * .62} ${-h * .56 - 12} v24 M${d * w * .62 - 12} ${-h * .56} h24" stroke="#fff" stroke-width="3.4"/>`).join('');
    return s + `<path d="M${-w - 6} 2 Q${-w * .5} -9 -18 1 M18 1 Q${w * .5} -9 ${w + 6} 2" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`; };
  const medenjak = `<path d="M-9 -34 C-24 -34 -34 -30 -34 -22 C-34 -13 -22 -14 -13 -15 C-13 -6 -26 6 -24 14 C-21 22 -9 20 0 6 C9 20 21 22 24 14 C26 6 13 -6 13 -15 C22 -14 34 -13 34 -22 C34 -30 24 -34 9 -34 Z" fill="#c98548" ${st()}/><circle cy="-50" r="19" fill="#c98548" ${st()}/><path d="M-30 -26 q4 5 8 0 M22 -26 q4 5 8 0 M-20 12 q4 -5 8 0 M12 12 q4 -5 8 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="-7" cy="-53" r="2.8" fill="${O}"/><circle cx="7" cy="-53" r="2.8" fill="${O}"/><path d="M-8 -44 Q0 -36 8 -44" fill="none" ${st(2.4)}/><circle cx="-12" cy="-46" r="3" fill="#ff9da0"/><circle cx="12" cy="-46" r="3" fill="#ff9da0"/><circle cy="-24" r="3.4" fill="#ff6f91" ${st(1.6)}/><circle cy="-12" r="3.4" fill="#6fd0ff" ${st(1.6)}/>`;
  const medenjaki = () => nebo(['#ff9fc7', '#ffc3d6', '#ffe2cf', '#fff3df'])
    + `<g class="plava"><path d="M42 82 Q26 80 30 66 Q34 52 50 56 Q58 34 82 40 Q100 26 118 44 Q142 40 144 60 Q158 66 150 78 Q146 84 136 82 Z" fill="#ffffff" opacity=".9"/></g><g class="plava" style="animation-delay:-2s"><path d="M362 62 Q348 60 352 48 Q356 36 370 40 Q378 20 400 26 Q416 14 432 30 Q454 26 456 44 Q468 50 460 60 Q456 64 446 62 Z" fill="#ffffff" opacity=".85"/></g>`
    // sladoledne gore
    + `<path d="M-10 350 Q40 200 104 214 Q150 222 170 300 Q214 214 268 226 Q330 238 344 306 Q380 196 440 208 Q496 220 522 340 V420 H-10 Z" fill="#c9a5ec"/><path d="M50 250 Q74 206 104 214 Q136 220 152 256 Q140 276 124 258 Q108 282 92 260 Q72 278 50 250 Z M224 248 Q242 222 268 226 Q300 230 316 254 Q302 272 286 256 Q268 278 252 256 Q238 268 224 248 Z M392 240 Q412 204 440 208 Q470 214 486 244 Q472 264 458 246 Q440 270 424 248 Q408 262 392 240 Z" fill="#ffffff"/>`
    + `<path d="M0 372 Q130 330 260 358 T512 350 V470 H0 Z" fill="#ffd3e2"/>`
    + at(196, 372, .56, hisica(56, 62, '#ffffff', '#6fd0ff')) + at(326, 370, .6, hisica(56, 62, '#ffffff', '#8fe08a'))
    + `<path d="M0 404 Q140 380 270 402 T512 396 V512 H0 Z" fill="#fff4f8"/><path d="M0 404 Q140 380 270 402 T512 396" fill="none" stroke="#ffffff" stroke-width="6"/>`
    + at(70, 430, 1.12, hisica(60, 82, '#ffffff', '#ff6f91', 1)) + at(446, 428, 1.08, hisica(58, 78, '#ffe9f1', '#8a5fd0', 1))
    + lizika(150, 450, 76, 25, '#ff6f91', '#ffffff') + lizika(372, 446, 66, 23, '#6fd0ff', '#ffffff')
    // pot iz piškotov
    + [[256, 476, 100, 17], [214, 448, 26, 7], [296, 446, 26, 7], [256, 430, 24, 6]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#e3b176" ${st(3)}/>`).join('') + [[196, 474], [230, 484], [286, 482], [320, 473], [262, 468]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#7a4428"/>`).join('')
    + at(116, 486, .8, medenjak) + at(404, 484, .8, medenjak)
    // bonboni v snegu
    + [[24, 482, '#6fd0ff', -20], [470, 486, '#ff6f91', 18], [348, 494, '#8fe08a', 8], [60, 500, '#ffd45e', 12]].map(([x, y, c, r]) => at(x, y, 1, `<path d="M-12 0 L-25 -8 L-23 8 Z M12 0 L25 -8 L23 8 Z" fill="${c}" ${st(2.4)}/><ellipse rx="14" ry="10" fill="${c}" ${st(2.8)}/><path d="M-5 -8 Q1 0 -4 8 M5 -8 Q10 0 6 8" fill="none" stroke="#fff" stroke-width="3"/>`, r)).join('')
    + sneg([[170, 120, 0, 4], [210, 60, .8, 3.5], [160, 220, 1.6, 4], [352, 150, .4, 4], [330, 90, 2.1, 3.5], [390, 260, 1.2, 4], [28, 180, 2.6, 4], [490, 130, 1.9, 4], [250, 130, 1.1, 3.5]])
    + [[156, 164, 8, 0], [364, 210, 8, 1.1], [484, 74, 7, 1.9]].map(([x, y, r, d]) => `<g class="tw" style="animation-delay:-${d}s">${sparkle(x, y, r, '#ffffff')}</g>`).join('');

  Object.assign(window.Dodatki = window.Dodatki || {}, {
    'd-metla-sirek': { ime: 'Sirkova metla', acc: 'Sirkovo metlo', slot: 'metla', cena: 70, draw: () => metlaSirek(HP()) },
    'd-metla-led':   { ime: 'Ledena metla', acc: 'Ledeno metlo', slot: 'metla', cena: 210, draw: () => metlaLed(HP()) },
    'd-metla-zmaj':  { ime: 'Zmajeva metla', acc: 'Zmajevo metlo', slot: 'metla', cena: 390, zrcalo: true, draw: () => metlaZmaj(HP()) },
    'd-jasa':        { ime: 'Snežna jasa', acc: 'Snežno jaso', slot: 'ozadje', cena: 80, draw: jasa },
    'd-medenjaki':   { ime: 'Medenjakova vas', slot: 'ozadje', cena: 240, draw: medenjaki }
  });
})();
