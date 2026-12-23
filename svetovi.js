/* Čarovniški svetovi za nakup (Nino, 23. 12. 2026: »fun and enjoyable«): ozadja samo za čarovnika v 2. sezoni.
   Risbe in cene so tu; cene se MORAJO ujemati z bazo (gamifikacija/zagon-sql/20-carovniski-svetovi.sql).
   viewBox 0 0 512 512. Lik stoji na sredini (x 150–365), zato je vse zanimivo ob straneh.
   Gibanje: razredi .tw .gp .fl .iskra .plava iz lik.html (ugasnejo ob prefers-reduced-motion).
   Pozor: animiran element ne sme imeti atributa transform (CSS ga povozi); ovij ga v <g transform>. */
(() => {
  const O = '#2b1d2e', st = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let n = 0;
  const nebo = cs => { const id = 'svt' + (++n); return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${cs.map((c, i) => `<stop offset="${i / (cs.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect width="512" height="512" fill="url(#${id})"/>`; };
  const at = (x, y, k, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
  const rnd = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const zvezde = (m, y1, seed) => { const r = rnd(seed); return Array.from({ length: m }, () => `<circle cx="${(r() * 512).toFixed(0)}" cy="${(r() * y1).toFixed(0)}" r="${(.8 + r() * 1.5).toFixed(1)}" fill="#fff" opacity="${(.4 + r() * .5).toFixed(2)}"/>`).join(''); };
  const iskrica = (x, y, r, c = '#fff', d = 0) => `<path class="tw" style="animation-delay:-${d}s" d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z" fill="${c}"/>`;
  const plava = (s, d = 0) => `<g class="plava" style="animation-delay:-${d}s">${s}</g>`;
  const sveca = (x, y, h = 26) => `<circle class="gp" cx="${x}" cy="${y - 8}" r="20" fill="#ffd97a" opacity=".3"/><rect x="${x - 5}" y="${y}" width="10" height="${h}" rx="2" fill="#fff3da" ${st(2)}/><path d="M${x - 5} ${y + 3} q2 9 4 1" fill="#e9d3a8"/><path class="fl" d="M${x} ${y - 18} Q${x + 8} ${y - 6} ${x} ${y - 1} Q${x - 8} ${y - 6} ${x} ${y - 18} Z" fill="#ff9d2e"/><path d="M${x} ${y - 11} Q${x + 4} ${y - 5} ${x} ${y - 2} Q${x - 4} ${y - 5} ${x} ${y - 11} Z" fill="#fff0a0"/>`;

  /* ── 1. Gobji gozd ── */
  // goba: sredina x, tla y, polmer klobuka r, višina h
  const goba = (x, y, r, h, c, cd, kaj = '') => {
    const t = y - h, w = r * .42;
    let s = `<ellipse class="gp" cx="${x}" cy="${t + 8}" rx="${r * 1.25}" ry="${r * .75}" fill="${c}" opacity=".22"/>`
      + `<path d="M${x - w} ${y} Q${x - w * .6} ${y - h * .5} ${x - w * .8} ${t} L${x + w * .8} ${t} Q${x + w * .6} ${y - h * .5} ${x + w} ${y} Q${x} ${y + 7} ${x - w} ${y} Z" fill="#f6e6cf" ${st()}/>`
      + `<path d="M${x + w * .25} ${t} Q${x + w * .2} ${y - h * .5} ${x + w * .4} ${y + 2} L${x + w} ${y} Q${x + w * .6} ${y - h * .5} ${x + w * .8} ${t} Z" fill="#d9bfa4" opacity=".7"/>`
      + `<path d="M${x - r} ${t + 6} C${x - r} ${t - r * 1.15} ${x + r} ${t - r * 1.15} ${x + r} ${t + 6} Q${x} ${t + r * .36} ${x - r} ${t + 6} Z" fill="${c}" ${st()}/>`
      + `<path d="M${x + r * .35} ${t - r * .72} C${x + r * .9} ${t - r * .5} ${x + r} ${t - r * .2} ${x + r} ${t + 6} Q${x + r * .7} ${t + r * .16} ${x + r * .45} ${t + r * .19} Q${x + r * .75} ${t - r * .3} ${x + r * .35} ${t - r * .72} Z" fill="${cd}" opacity=".6"/>`
      + [[-.55, -.25, .15], [-.1, -.58, .17], [.45, -.32, .13], [.05, -.12, .1]].map(([a, b, q]) => `<ellipse cx="${x + a * r}" cy="${t + b * r}" rx="${q * r}" ry="${q * r * .8}" fill="#fff8e8"/>`).join('');
    if (kaj === 'obraz') s += `<path d="M${x - 11} ${y - h * .5} q4 5 8 0 M${x + 3} ${y - h * .5} q4 5 8 0" fill="none" ${st(2.5)}/><path d="M${x - 4} ${y - h * .5 + 10} q4 5 8 0" fill="none" ${st(2.2)}/><circle cx="${x - 13}" cy="${y - h * .5 + 8}" r="3.5" fill="#ff9da0" opacity=".8"/><circle cx="${x + 13}" cy="${y - h * .5 + 8}" r="3.5" fill="#ff9da0" opacity=".8"/>`;
    if (kaj === 'hisa') s += `<path d="M${x - 14} ${y + 2} L${x - 14} ${y - 30} Q${x} ${y - 50} ${x + 14} ${y - 30} L${x + 14} ${y + 2} Z" fill="#8a4f2e" ${st()}/><circle cx="${x + 8}" cy="${y - 15}" r="2.5" fill="#ffd45e"/><circle class="gp" cx="${x}" cy="${y - h * .72}" r="16" fill="#ffd45e" opacity=".4"/><circle cx="${x}" cy="${y - h * .72}" r="10" fill="#ffe58a" ${st()}/><path d="M${x} ${y - h * .72 - 10} V${y - h * .72 + 10} M${x - 10} ${y - h * .72} H${x + 10}" ${st(2)}/>`;
    return s;
  };
  const deblo = (x, w, c) => `<path d="M${x - w} 440 Q${x - w * .5} 300 ${x - w * .6} -10 L${x + w * .6} -10 Q${x + w * .5} 300 ${x + w} 440 Z" fill="${c}"/>`;
  const gozd = () => nebo(['#1a1250', '#3b2b8c', '#2c7f9b', '#5fc7b0']) + zvezde(34, 200, 11)
    + `<circle cx="256" cy="110" r="92" fill="#fff6c9" opacity=".13"/><circle cx="256" cy="110" r="66" fill="#fff3c0" opacity=".8"/>`
    + deblo(150, 18, '#2f4a86') + deblo(352, 20, '#2f4a86') + deblo(206, 11, '#3a6397') + deblo(306, 11, '#3a6397')
    + `<ellipse cx="256" cy="352" rx="330" ry="60" fill="#8fe6cf" opacity=".28"/>`
    + deblo(14, 34, '#1d1a4e') + deblo(500, 34, '#1d1a4e')
    + `<path d="M-10 -10 H522 V34 Q480 74 430 44 Q390 78 340 38 Q300 60 256 30 Q214 62 170 38 Q124 78 82 44 Q34 76 -10 36 Z" fill="#1d1a4e"/>`
    + `<path d="M70 48 Q76 90 66 118 M446 50 Q440 84 450 128" fill="none" stroke="#1d1a4e" stroke-width="4"/>`
    + plava(`<circle class="gp" cx="66" cy="130" r="22" fill="#ffd45e" opacity=".35"/><path d="M56 122 H76 L79 142 H53 Z" fill="#ffe58a" ${st()}/><path d="M54 122 L66 112 L78 122 Z" fill="#8a4f2e" ${st()}/>`)
    + plava(`<circle class="gp" cx="450" cy="140" r="22" fill="#ff9de0" opacity=".35"/><path d="M440 132 H460 L463 152 H437 Z" fill="#ffc4ee" ${st()}/><path d="M438 132 L450 122 L462 132 Z" fill="#8a4f2e" ${st()}/>`, 1.6)
    + `<path d="M0 392 Q130 352 256 384 T512 376 V512 H0 Z" fill="#2c6e6c"/>`
    + goba(66, 412, 66, 150, '#f0566b', '#b52f56', 'hisa') + goba(446, 418, 58, 116, '#a35cf0', '#6a35b8', 'obraz')
    + `<path d="M0 432 Q170 398 330 428 T512 416 V512 H0 Z" fill="#3f9476"/>`
    + goba(136, 456, 26, 50, '#38c7e8', '#1b86b8') + goba(388, 462, 28, 48, '#ffb03a', '#d97a1c') + goba(490, 474, 26, 58, '#38c7e8', '#1b86b8', 'obraz') + goba(24, 480, 24, 44, '#ff8fcf', '#cf4f9c')
    + `<path d="M0 482 Q150 462 280 480 T512 476 V512 H0 Z" fill="#2f7c64"/>`
    + [[110, 230, 0], [150, 300, .8], [390, 250, 1.5], [420, 210, .4], [120, 360, 2], [480, 300, 1.1], [30, 240, 1.7], [374, 350, .6]].map(([x, y, d]) => `<g class="iskra" style="animation-delay:-${d}s"><circle cx="${x}" cy="${y}" r="9" fill="#f8ff9a" opacity=".3"/><circle cx="${x}" cy="${y}" r="3.5" fill="#fbffc4"/></g>`).join('');

  /* ── 2. Kuhinja napojev ── */
  const steklenica = (x, y, c, k = 1, vrsta = 0) => at(x, y, k, (vrsta === 0
    ? `<path d="M-5 -34 V-22 Q-16 -16 -16 -7 Q-16 0 -9 0 H9 Q16 0 16 -7 Q16 -16 5 -22 V-34 Z" fill="#dff3f5" ${st()}/><path d="M-13 -12 H13 Q14 -2 8 -2 H-8 Q-14 -2 -13 -12 Z" fill="${c}"/>`
    : vrsta === 1 ? `<path d="M-5 -38 V-26 L-15 -3 Q-15 0 -12 0 H12 Q15 0 15 -3 L5 -26 V-38 Z" fill="#dff3f5" ${st()}/><path d="M-8 -16 H8 L12 -3 H-12 Z" fill="${c}"/>`
    : `<rect x="-10" y="-28" width="20" height="28" rx="4" fill="#dff3f5" ${st()}/><rect x="-7.5" y="-20" width="15" height="17" rx="2" fill="${c}"/>`)
    + `<rect x="-6" y="${vrsta === 2 ? -36 : vrsta ? -44 : -40}" width="12" height="8" rx="2" fill="#a8703f" ${st(2.5)}/><circle cx="-5" cy="-8" r="2" fill="#fff" opacity=".8"/>`);
  const napoji = () => { let zid = ''; for (let r = 0; r < 9; r++) for (let i = -1; i < 7; i++) if ((r * 5 + i * 3) % 4 === 0) zid += `<rect x="${i * 84 + (r % 2) * 42}" y="${r * 46 + 4}" width="76" height="38" rx="9" fill="${(r + i) % 2 ? '#6a4c8f' : '#583e7c'}"/>`;
    return nebo(['#4a3270', '#604487', '#7a5596']) + zid
    // okno
    + `<path d="M196 214 V94 Q196 26 256 26 Q316 26 316 94 V214 Z" fill="#1d2a6b" stroke="#3a2652" stroke-width="12"/><circle cx="284" cy="78" r="20" fill="#fff3c0"/>` + iskrica(224, 96, 6) + iskrica(236, 62, 5, '#fff', 1) + `<path d="M256 26 V214 M196 124 H316" stroke="#3a2652" stroke-width="6"/>`
    // police
    + `<rect x="-6" y="120" width="158" height="13" rx="3" fill="#a8683a" ${st()}/><rect x="-6" y="226" width="150" height="13" rx="3" fill="#a8683a" ${st()}/><rect x="366" y="140" width="152" height="13" rx="3" fill="#a8683a" ${st()}/>`
    + steklenica(24, 119, '#ff5f9e', 1.250) + steklenica(66, 119, '#4fd66a', 1.150, 1) + steklenica(130, 119, '#ffb52e', 1.150, 2) + steklenica(98, 119, '#4fb8ff', .9)
    + steklenica(398, 139, '#b06bff', 1.3, 1) + steklenica(440, 139, '#ff7a3c', 1.150) + steklenica(486, 139, '#38d6c4', 1.350, 2)
    // mačka na polici
    + at(62, 226, 1, `<path d="M34 -6 Q64 -2 60 26 Q58 44 70 42" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M34 -6 Q64 -2 60 26 Q58 44 70 42" fill="none" stroke="#4a4468" stroke-width="7" stroke-linecap="round"/><path d="M-30 0 Q-34 -46 0 -48 Q38 -46 36 0 Z" fill="#4a4468" ${st()}/><path d="M-28 -50 L-26 -82 L-10 -70 H10 L26 -82 L28 -50 Q24 -28 0 -28 Q-24 -28 -28 -50 Z" fill="#4a4468" ${st()}/><ellipse cx="-11" cy="-52" rx="7" ry="8" fill="#d8ff6a"/><ellipse cx="11" cy="-52" rx="7" ry="8" fill="#d8ff6a"/><ellipse cx="-10" cy="-52" rx="2.6" ry="6.5" fill="${O}"/><ellipse cx="12" cy="-52" rx="2.6" ry="6.5" fill="${O}"/><path d="M-3 -43 H3 L0 -39 Z" fill="#ff9db4"/><path d="M-6 -37 Q-3 -33 0 -37 Q3 -33 6 -37" fill="none" ${st(2)}/><path d="M-14 -28 Q0 -20 14 -28" fill="none" stroke="#ff5f7a" stroke-width="5"/><circle cx="0" cy="-22" r="4.5" fill="#ffd45e" ${st(2)}/>`)
    // pajek
    + plava(`<path d="M414 -10 V32" stroke="#e8dcf5" stroke-width="2"/><path d="M400 40 q-14 -8 -16 6 M400 46 q-14 0 -13 12 M428 40 q14 -8 16 6 M428 46 q14 0 13 12" fill="none" ${st(3)}/><circle cx="414" cy="45" r="16" fill="#7d5cc4" ${st()}/><circle cx="408" cy="42" r="5" fill="#fff"/><circle cx="420" cy="42" r="5" fill="#fff"/><circle cx="409" cy="43" r="2.4" fill="${O}"/><circle cx="419" cy="43" r="2.4" fill="${O}"/><path d="M408 51 q6 5 12 0" fill="none" ${st(2)}/>`)
    // tla
    + `<rect y="396" width="512" height="116" fill="#8a5636"/><path d="M0 396 H512 M0 432 H512 M0 472 H512" stroke="#5f3823" stroke-width="4"/><path d="M90 398 V432 M300 398 V432 M190 432 V472 M400 432 V472 M60 472 V512 M330 472 V512" stroke="#5f3823" stroke-width="3"/><ellipse cx="256" cy="468" rx="150" ry="28" fill="#c0486a"/><ellipse cx="256" cy="468" rx="128" ry="21" fill="none" stroke="#ffd48a" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>`
    // knjige in sveča levo
    + `<rect x="12" y="432" width="96" height="20" rx="4" fill="#3b8fd0" ${st()}/><rect x="20" y="436" width="84" height="11" fill="#fff3da"/><rect x="22" y="410" width="80" height="20" rx="4" fill="#e0574f" ${st()}/><rect x="28" y="414" width="70" height="11" fill="#fff3da"/>` + sveca(60, 380, 30)
    // kotel desno
    + `<ellipse cx="436" cy="474" rx="70" ry="13" fill="#3b2415" opacity=".5"/><path class="fl" d="M392 474 Q386 446 404 434 Q408 450 418 440 Q424 424 438 416 Q440 438 454 436 Q462 430 464 420 Q488 446 478 474 Z" fill="#ff7a2e"/><path class="fl" style="animation-delay:-.5s" d="M412 474 Q410 456 424 448 Q430 458 440 440 Q446 456 456 452 Q466 462 460 474 Z" fill="#ffd45e"/>`
    + `<circle class="gp" cx="436" cy="326" r="66" fill="#7dff8a" opacity=".2"/><path d="M374 344 Q358 452 436 452 Q514 452 498 344 Z" fill="#3a3550" ${st(4)}/><path d="M386 366 Q380 420 408 436" fill="none" stroke="#6f688f" stroke-width="7" stroke-linecap="round"/><ellipse cx="436" cy="344" rx="70" ry="17" fill="#4b4566" ${st(4)}/><ellipse cx="436" cy="343" rx="58" ry="11" fill="#5fe86c"/><path d="M398 344 Q396 372 404 374 Q411 372 410 350 Q440 356 456 352 Q456 390 464 390 Q472 388 470 348 Z" fill="#5fe86c"/><ellipse cx="420" cy="341" rx="13" ry="4" fill="#c4ffb8"/>`
    + `<circle cx="450" cy="338" r="9" fill="#a4ffa0" ${st(2)}/><circle cx="478" cy="340" r="6" fill="#a4ffa0" ${st(2)}/>`
    + [[410, 322, 9, 0], [440, 312, 12, .9], [466, 318, 7, 1.7], [424, 288, 7, 1.3], [456, 280, 9, 2.2]].map(([x, y, r, d]) => `<g class="iskra" style="animation-delay:-${d}s"><circle cx="${x}" cy="${y}" r="${r}" fill="#a4ffa0" opacity=".75" stroke="#2f9a45" stroke-width="2"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .25}" fill="#fff"/></g>`).join(''); };

  /* ── 3. Leteča knjižnica ── */
  const BK = ['#e0574f', '#3b8fd0', '#f2b134', '#4faf6a', '#9a5fd0', '#e87fb0', '#2fa7a0', '#d97a3c'];
  const omara = (x, w, seed) => { const r = rnd(seed); let s = `<rect x="${x}" y="-10" width="${w}" height="436" fill="#5a2f22" ${st(4)}/>`;
    for (let k = 0; k < 5; k++) { const y0 = -2 + k * 84, h = 76; s += `<rect x="${x + 8}" y="${y0}" width="${w - 16}" height="${h}" fill="#35190f"/>`;
      let bx = x + 11; while (bx < x + w - 24) { const bw = 11 + r() * 9, bh = 42 + r() * 25, c = BK[Math.floor(r() * 8)]; if (r() < .09) { bx += 14; continue; }
        s += `<rect x="${bx.toFixed(1)}" y="${(y0 + h - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${c}" stroke="${O}" stroke-width="2"/><path d="M${(bx + 3).toFixed(1)} ${(y0 + h - bh + 9).toFixed(1)} h${(bw - 6).toFixed(1)} M${(bx + 3).toFixed(1)} ${(y0 + h - 10).toFixed(1)} h${(bw - 6).toFixed(1)}" stroke="#ffe9a8" stroke-width="2.5"/>`; bx += bw + 1; }
      s += `<rect x="${x + 2}" y="${y0 + h}" width="${w - 4}" height="9" fill="#a8683a" stroke="${O}" stroke-width="2"/>`; }
    return s; };
  const krilata = (x, y, k, c, r, d) => plava(at(x, y, k, `<path d="M-20 -4 Q-46 -40 -66 -26 Q-58 -20 -62 -12 Q-52 -10 -52 0 Q-40 0 -20 10 Z M20 -4 Q46 -40 66 -26 Q58 -20 62 -12 Q52 -10 52 0 Q40 0 20 10 Z" fill="#fff" ${st()}/><path d="M0 -14 Q-14 -24 -32 -18 V16 Q-14 10 0 20 Q14 10 32 16 V-18 Q14 -24 0 -14 Z" fill="${c}" ${st()}/><path d="M0 -10 Q-13 -18 -27 -14 V10 Q-13 5 0 14 Q13 5 27 10 V-14 Q13 -18 0 -10 Z" fill="#fff8e4"/><path d="M0 -10 V14" ${st(2)}/><circle cx="-12" cy="-4" r="3" fill="${O}"/><circle cx="12" cy="-4" r="3" fill="${O}"/><path d="M-5 3 Q0 8 5 3" fill="none" ${st(2)}/>`, r), d);
  const knjiznica = () => nebo(['#2a1d5e', '#5a3a94', '#c9789a', '#ffcf8a'])
    + zvezde(30, 230, 5) + `<path d="M232 60 a34 34 0 1 0 34 46 a28 28 0 1 1 -34 -46 Z" fill="#fff3c0"/>`
    + `<path d="M130 -10 H382 V426 H352 V150 Q352 34 256 34 Q160 34 160 150 V426 H130 Z" fill="#7a4530"/><path d="M160 426 V150 Q160 34 256 34 Q352 34 352 150 V426" fill="none" stroke="#d99a55" stroke-width="7"/><path d="M256 34 V400 M160 160 H352 M160 280 H352" stroke="#7a4530" stroke-width="6"/>`
    + omara(-14, 154, 21) + omara(372, 154, 77)
    // sova z očali v vrzeli na polici
    + `<rect x="396" y="168" width="78" height="72" fill="#35190f"/>` + at(435, 241, 1, `<path d="M-27 0 Q-34 -62 -24 -66 L-14 -56 H14 L24 -66 Q34 -62 27 0 Z" fill="#b9814e" ${st()}/><path d="M-15 0 Q-17 -26 0 -27 Q17 -26 15 0 Z" fill="#f3dcb4"/><path d="M-7 -17 l4 4 l4 -4 M0 -8 l4 4 l4 -4" fill="none" stroke="#b9814e" stroke-width="2.5"/><circle cx="-12" cy="-42" r="11" fill="#fff" ${st()}/><circle cx="12" cy="-42" r="11" fill="#fff" ${st()}/><circle cx="-10" cy="-41" r="5" fill="${O}"/><circle cx="10" cy="-41" r="5" fill="${O}"/><circle cx="-8.5" cy="-43" r="1.7" fill="#fff"/><circle cx="11.5" cy="-43" r="1.7" fill="#fff"/><path d="M-4 -33 H4 L0 -25 Z" fill="#f2a02e" ${st(2)}/>`)
    // tla
    + `<path d="M0 420 H512 V512 H0 Z" fill="#8f4a3a"/><path d="M0 422 H512" ${st(4)}/><path d="M96 512 Q150 436 256 436 Q362 436 416 512 Z" fill="#4a3aa0"/><path d="M116 512 Q164 448 256 448 Q348 448 396 512" fill="none" stroke="#ffd45e" stroke-width="4"/>`
    // lestev
    + `<path d="M22 470 L62 40 M82 470 L108 40" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M61 78 H106 M56 132 H102 M51 186 H99 M46 240 H96 M41 294 H93 M36 348 H89 M31 402 H86" stroke="${O}" stroke-width="12"/><path d="M61 78 H106 M56 132 H102 M51 186 H99 M46 240 H96 M41 294 H93 M36 348 H89 M31 402 H86" stroke="#e0a566" stroke-width="6"/><path d="M22 470 L62 40 M82 470 L108 40" stroke="#e0a566" stroke-width="7" stroke-linecap="round"/>`
    // kup knjig
    + `<rect x="404" y="462" width="92" height="20" rx="4" fill="#4faf6a" ${st()}/><rect x="410" y="466" width="82" height="11" fill="#fff3da"/><rect x="412" y="440" width="74" height="20" rx="4" fill="#9a5fd0" ${st()}/><rect x="418" y="444" width="64" height="11" fill="#fff3da"/>` 
    + krilata(110, 98, .8, '#e0574f', -12, 0) + krilata(410, 62, .82, '#3b8fd0', 12, 1.3) + krilata(424, 330, .74, '#f2b134', -8, 2.2) + krilata(86, 300, .66, '#4faf6a', 10, .7)
    + plava(sveca(150, 190), .4) + plava(sveca(364, 150), 1.9) + plava(sveca(40, 180), 2.6) + plava(sveca(452, 408, 28), 9)
    + iskrica(140, 60, 9, '#ffe58a', .3) + iskrica(372, 250, 8, '#ffe58a', 1.2) + iskrica(134, 380, 8, '#ffe58a', 1.9) + iskrica(488, 270, 8, '#ffe58a', .8);

  /* ── 4. Lebdeči otoki ── */
  const oblak = (x, y, k, o = 1) => at(x, y, k, `<path d="M-50 16 Q-66 14 -62 0 Q-58 -14 -42 -10 Q-34 -32 -10 -26 Q8 -40 26 -22 Q50 -26 52 -6 Q66 0 58 12 Q54 18 44 16 Z" fill="#fff" opacity="${o}"/>`);
  const otok = (x, y, w, h) => `<path d="M${x - w} ${y} Q${x - w * .8} ${y + h * .45} ${x - w * .4} ${y + h * .55} Q${x - w * .2} ${y + h} ${x} ${y + h} Q${x + w * .15} ${y + h * .7} ${x + w * .45} ${y + h * .6} Q${x + w * .85} ${y + h * .4} ${x + w} ${y} Z" fill="#a5714f" ${st()}/><path d="M${x + w * .1} ${y + 6} Q${x + w * .1} ${y + h * .7} ${x} ${y + h} Q${x + w * .15} ${y + h * .7} ${x + w * .45} ${y + h * .6} Q${x + w * .85} ${y + h * .4} ${x + w} ${y} Z" fill="#7d4f3a" opacity=".6"/><path d="M${x - w - 3} ${y} Q${x - w * .5} ${y - 17} ${x} ${y - 13} Q${x + w * .6} ${y - 17} ${x + w + 3} ${y} Q${x + w * .7} ${y + 15} ${x + w * .45} ${y + 6} Q${x + w * .2} ${y + 18} ${x} ${y + 8} Q${x - w * .3} ${y + 19} ${x - w * .5} ${y + 7} Q${x - w * .8} ${y + 14} ${x - w - 3} ${y} Z" fill="#6fce6a" ${st()}/>`;
  const otoki = () => nebo(['#5b49c9', '#a06be0', '#ff9fc4', '#ffe0b0']) + zvezde(26, 170, 9)
    + ['#ff7a7a', '#ffb45e', '#ffe97a', '#8fe08a', '#7ac8ff', '#b99aff'].map((c, i) => `<path d="M${-30 + i * 9} 512 V420 A${286 - i * 9} ${300 - i * 9} 0 0 1 ${542 - i * 9} 420 V512" fill="none" stroke="${c}" stroke-width="9.5" opacity=".5"/>`).join('')
    + at(424, 78, 1, `<circle r="34" fill="#ffb03a" ${st()}/><path d="M-32 -8 Q0 6 33 -10 M-31 11 Q0 24 30 13" fill="none" stroke="#ff8a4a" stroke-width="7"/><path d="M-31 -14 C-74 6 -62 26 0 12 C62 -2 74 -26 31 -14" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M-31 -14 C-74 6 -62 26 0 12 C62 -2 74 -26 31 -14" fill="none" stroke="#fff0a8" stroke-width="7" stroke-linecap="round"/>`, -8)
    + oblak(256, 60, .8, .55) + oblak(170, 330, 1.2, .6) + oblak(390, 372, 1.3, .6)
    // levi otok s krivim stolpom in slapom
    + plava(`<path d="M126 262 Q136 300 130 372 L150 372 Q154 300 140 258 Z" fill="#8fe3ff"/><path d="M134 270 Q142 310 138 366" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="14 9"/><ellipse cx="140" cy="374" rx="20" ry="8" fill="#fff" opacity=".7"/>` + otok(78, 256, 72, 96)
      + `<path d="M46 250 Q58 190 44 128 L92 122 Q90 190 104 250 Z" fill="#f1e2f7" ${st()}/><path d="M76 124 Q74 190 84 250 L104 250 Q90 190 92 122 Z" fill="#c9aede" opacity=".8"/><path d="M34 132 Q56 96 48 34 Q88 80 104 122 Q70 140 34 132 Z" fill="#6a3fd0" ${st()}/><path d="M48 34 Q26 26 22 44" fill="none" ${st(4)}/>` + iskrica(20, 48, 13, '#ffe97a')
      + `<circle cx="70" cy="110" r="4" fill="#ffe97a"/><circle cx="58" cy="118" r="3" fill="#ffe97a"/><circle cx="80" cy="120" r="3" fill="#ffe97a"/><circle class="gp" cx="68" cy="166" r="17" fill="#ffd45e" opacity=".5"/><path d="M58 178 V164 Q68 148 78 164 V178 Z" fill="#ffe58a" ${st()}/><path d="M66 250 V226 Q76 208 88 226 V250 Z" fill="#8a4f2e" ${st()}/><circle cx="82" cy="236" r="2.5" fill="#ffd45e"/>`)
    // desni otok s spečim zmajčkom
    + plava(otok(438, 268, 68, 82) + at(436, 258, 1, `<path d="M36 -8 Q64 -10 54 -30 Q50 -38 42 -34" fill="none" stroke="${O}" stroke-width="15" stroke-linecap="round"/><path d="M36 -8 Q64 -10 54 -30 Q50 -38 42 -34" fill="none" stroke="#3fc9a4" stroke-width="9" stroke-linecap="round"/><path d="M-22 0 Q-22 -46 14 -46 Q48 -44 46 0 Z" fill="#3fc9a4" ${st()}/><path d="M8 -44 l6 -13 l8 12 l9 -9 l4 14 l10 -3 l-2 13" fill="#ffb03a" ${st()}/><path d="M12 -30 Q16 -62 46 -64 Q36 -48 42 -40 Q28 -40 24 -22 Z" fill="#8f6bea" ${st()}/><path d="M-32 -30 L-40 -44 L-26 -36 Z M-14 -34 L-12 -49 L-4 -34 Z" fill="#ffe0a0" ${st()}/><ellipse cx="-24" cy="-16" rx="28" ry="20" fill="#5fe0bb" ${st()}/><path d="M-38 -20 q5 6 10 0 M-18 -20 q5 6 10 0" fill="none" ${st(3)}/><circle cx="-29" cy="-8" r="1.8" fill="${O}"/><circle cx="-21" cy="-8" r="1.8" fill="${O}"/><path d="M-31 -2 q6 4 12 0" fill="none" ${st(2)}/><circle cx="-41" cy="-11" r="4" fill="#ff9db4" opacity=".8"/><circle cx="-7" cy="-11" r="4" fill="#ff9db4" opacity=".8"/>`), 2)
    + [[396, 212, 13, 0], [386, 190, 18, .9], [374, 164, 24, 1.7]].map(([x, y, s, d]) => `<path class="iskra" style="animation-delay:-${d}s" d="M${x} ${y} h${s * .7} l${-s * .7} ${s * .8} h${s * .7}" fill="none" stroke="#fff" stroke-width="${s / 5}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')
    + plava(otok(396, 398, 24, 30) + `<path d="M396 390 V372" ${st(5)}/><circle cx="396" cy="362" r="14" fill="#ff8fcf" ${st()}/><circle cx="391" cy="358" r="3.5" fill="#ffd0ec"/>`, 1)
    // otok, na katerem stoji lik
    + oblak(40, 470, 1.3, .9) + oblak(476, 474, 1.3, .9) + otok(256, 456, 172, 90)
    + [[112, 452, '#ff7ab0'], [150, 462, '#ffe97a'], [364, 460, '#7ac8ff'], [400, 452, '#ff7ab0'], [178, 452, '#fff'], [338, 450, '#fff']].map(([x, y, c]) => [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + 5 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(y + 5 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="3.8" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="3" fill="#ffb03a"/>`).join('')
    + iskrica(170, 110, 9, '#fff', .5) + iskrica(352, 140, 7, '#fff', 1.5) + iskrica(162, 226, 7, '#ffe97a', 1) + iskrica(500, 170, 8, '#fff', .2);

  /* ── 5. Beli gozd (k halji belega gozda; Nino, 23. 12. 2026) ── modrina v ozadju je namenoma temnejša, da se bela halja loči */
  const breza = (x, w, nagib = 0) => { const r = rnd(x + 7); let s = `<path d="M${x - w} 440 L${x - w * .7 + nagib} -10 L${x + w * .7 + nagib} -10 L${x + w} 440 Z" fill="#f4f7fc" ${st(3.5)}/><path d="M${x + w * .25} 440 L${x + w * .2 + nagib} -10 L${x + w * .7 + nagib} -10 L${x + w} 440 Z" fill="#c3d0e6" opacity=".8"/>`;
    for (let y = 14; y < 425; y += 24 + r() * 26) { const c = x + nagib * (1 - y / 440), lv = r() < .5; s += `<path d="M${(lv ? c - w * .8 : c + w * .8).toFixed(1)} ${y.toFixed(0)} q${lv ? w * .5 : -w * .5} 3 ${((lv ? 1 : -1) * w * (.6 + r() * .6)).toFixed(1)} 0" fill="none" stroke="#5b6480" stroke-width="${(2.5 + r() * 2.5).toFixed(1)}" stroke-linecap="round"/>`; }
    return s; };
  const jelka = (x, y, k, c1, c2) => at(x, y, k, `<path d="M0 -150 L30 -98 H18 L46 -50 H28 L58 0 H-58 L-28 -50 H-46 L-18 -98 H-30 Z" fill="${c1}"/><path d="M0 -150 L30 -98 H18 L46 -50 H28 L58 0 H16 L4 -50 L10 -98 Z" fill="${c2}" opacity=".6"/><path d="M0 -150 L30 -98 Q20 -104 12 -96 Q4 -106 -6 -96 Q-16 -106 -30 -98 Z M-46 -50 L-32 -74 Q-10 -62 6 -72 Q20 -62 32 -74 L46 -50 Q34 -58 22 -48 Q8 -60 -8 -48 Q-26 -60 -46 -50 Z" fill="#ffffff"/>`);
  const jelen = `<g ${st(3.2)}><path d="M-20 -58 L-17 0 H-7 L-4 -52 Z M8 -56 L7 0 H17 L20 -54 Z" fill="#c3d0e6"/><path d="M-32 -62 L-34 0 H-23 L-15 -52 Z M20 -54 L23 0 H34 L33 -66 Z" fill="#ffffff"/>
      <path d="M-30 -84 Q-40 -88 -42 -76 Q-36 -72 -30 -74 Z" fill="#ffffff"/><path d="M-32 -66 C-34 -92 -8 -92 8 -90 C14 -104 18 -120 24 -130 L40 -122 C38 -104 36 -82 30 -64 C22 -46 -28 -44 -32 -66 Z" fill="#ffffff"/>
      <path d="M22 -130 Q12 -138 4 -132 Q10 -122 22 -124 Z" fill="#dfe8f6"/><path d="M20 -130 Q24 -144 38 -142 Q50 -136 60 -124 Q62 -114 52 -114 L38 -116 Q24 -118 20 -130 Z" fill="#ffffff"/></g>
      <path d="M26 -142 C20 -160 8 -164 2 -180 M22 -156 C12 -156 4 -154 -4 -160 M14 -166 C14 -174 16 -180 20 -186 M36 -142 C40 -160 52 -164 56 -180 M40 -154 C50 -154 58 -152 64 -160 M47 -165 C46 -174 44 -180 40 -186" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M26 -142 C20 -160 8 -164 2 -180 M22 -156 C12 -156 4 -154 -4 -160 M14 -166 C14 -174 16 -180 20 -186 M36 -142 C40 -160 52 -164 56 -180 M40 -154 C50 -154 58 -152 64 -160 M47 -165 C46 -174 44 -180 40 -186" fill="none" stroke="#dfe9f8" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="41" cy="-130" r="3" fill="${O}"/><circle cx="58" cy="-120" r="2.8" fill="${O}"/><circle cx="44" cy="-122" r="3" fill="#ffc4d2" opacity=".9"/>`;
  const sovica = `<path d="M-24 0 C-32 -40 -22 -62 0 -62 C22 -62 32 -40 24 0 Q0 10 -24 0 Z" fill="#ffffff" ${st(3.2)}/><path d="M8 -61 C24 -58 31 -38 24 0 Q16 4 10 5 Q22 -30 8 -61 Z" fill="#c3d0e6" opacity=".8"/><path d="M-25 -34 Q-34 -12 -22 2 Q-14 -14 -18 -32 Z M25 -34 Q34 -12 22 2 Q14 -14 18 -32 Z" fill="#e4ecf8" ${st(3)}/><circle cx="-9" cy="-42" r="8.5" fill="#ffd45e" ${st(2.6)}/><circle cx="9" cy="-42" r="8.5" fill="#ffd45e" ${st(2.6)}/><circle cx="-8" cy="-42" r="4.2" fill="${O}"/><circle cx="8" cy="-42" r="4.2" fill="${O}"/><circle cx="-6.6" cy="-43.6" r="1.4" fill="#fff"/><circle cx="9.4" cy="-43.6" r="1.4" fill="#fff"/><path d="M-4 -35 H4 L0 -28 Z" fill="#8f96a8" ${st(2)}/><path d="M-6 -18 l3 4 l3 -4 l3 4 l3 -4 M-6 -9 l3 4 l3 -4 l3 4 l3 -4" fill="none" stroke="#a9b8d2" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const zajcek = `<path d="M-12 -38 C-22 -66 -16 -78 -9 -76 C-3 -74 -3 -56 -4 -42 Z M8 -40 C10 -68 20 -76 25 -70 C29 -63 20 -48 14 -36 Z" fill="#ffffff" ${st(3)}/><path d="M-11 -46 C-15 -60 -13 -68 -10 -68 C-7 -66 -7 -56 -8 -46 Z" fill="#ffc4d2"/><circle cx="-30" cy="-8" r="8" fill="#ffffff" ${st(3)}/><path d="M-30 0 C-36 -22 -18 -30 0 -28 C20 -30 32 -18 28 0 Q0 6 -30 0 Z" fill="#ffffff" ${st(3)}/><ellipse cx="2" cy="-30" rx="21" ry="17" fill="#ffffff" ${st(3)}/><circle cx="-5" cy="-32" r="3" fill="${O}"/><circle cx="11" cy="-32" r="3" fill="${O}"/><path d="M0 -26 H6 L3 -23 Z" fill="#ff9db4"/><circle cx="-10" cy="-25" r="3.2" fill="#ffc4d2"/><circle cx="16" cy="-25" r="3.2" fill="#ffc4d2"/>`;
  const beli = () => nebo(['#4f79b8', '#7ba3d8', '#b4cff0', '#e6effb']) + zvezde(26, 170, 3)
    // severni sij
    + `<g class="gp"><path d="M-10 96 C90 30 170 130 270 66 C360 10 430 90 522 40 V92 C430 140 360 62 270 118 C170 182 90 84 -10 150 Z" fill="#d6fff2" opacity=".34"/><path d="M-10 140 C100 84 190 170 290 112 C380 66 450 130 522 92 V120 C450 160 380 98 290 146 C190 204 100 118 -10 176 Z" fill="#e6d8ff" opacity=".38"/></g>`
    + `<circle cx="256" cy="96" r="80" fill="#ffffff" opacity=".16"/><circle cx="256" cy="96" r="56" fill="#ffffff" opacity=".5"/>`
    + jelka(130, 372, .95, '#8fb0da', '#7295c6') + jelka(214, 368, .75, '#9dbbe0', '#7f9fcd') + jelka(306, 368, .8, '#9dbbe0', '#7f9fcd') + jelka(384, 372, .98, '#8fb0da', '#7295c6')
    + `<path d="M0 372 Q120 340 256 366 T512 356 V512 H0 Z" fill="#c4d6ef"/>`
    + breza(20, 21, 6) + breza(494, 23, -8) + breza(118, 9, -4)
    // veja s sovico
    + `<path d="M494 214 Q452 206 418 216" fill="none" stroke="${O}" stroke-width="15" stroke-linecap="round"/><path d="M494 214 Q452 206 418 216" fill="none" stroke="#f4f7fc" stroke-width="8.5" stroke-linecap="round"/><path d="M482 206 Q452 199 422 210" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>` + at(446, 206, .98, sovica)
    // zasnežene krošnje
    + `<path d="M-10 -10 H522 V26 Q500 52 470 34 Q440 58 408 30 Q380 46 352 22 Q320 34 292 14 Q256 26 220 14 Q190 34 160 22 Q130 48 102 30 Q70 58 40 36 Q14 54 -10 28 Z" fill="#ffffff" ${st(3)}/><path d="M-10 16 Q14 38 40 20 Q70 42 102 14 Q130 32 160 8 M352 8 Q380 30 408 14 Q440 42 470 18 Q500 36 522 12" fill="none" stroke="#c3d0e6" stroke-width="4" stroke-linecap="round"/>`
    + [[60, 40, 34], [92, 40, 22], [428, 44, 28], [462, 44, 18], [148, 28, 18], [372, 32, 20]].map(([x, y, h]) => `<path d="M${x - 5} ${y - 6} L${x} ${y + h} L${x + 5} ${y - 6} Z" fill="#dff3ff" ${st(2.2)}/>`).join('')
    // jelen
    + `<circle class="gp" cx="68" cy="318" r="66" fill="#ffffff" opacity=".35"/>` + at(56, 414, .98, jelen)
    + `<path d="M0 414 Q130 392 256 418 T512 404 V512 H0 Z" fill="#e9f1fb"/><path d="M0 414 Q130 392 256 418 T512 404" fill="none" stroke="#ffffff" stroke-width="5"/>`
    + `<ellipse cx="256" cy="474" rx="176" ry="24" fill="#c9daf0"/>`
    + at(458, 458, .95, zajcek)
    // ledeni kristali
    + [[34, 474, 1], [58, 482, .7], [16, 484, .65], [492, 484, .7]].map(([x, y, k]) => at(x, y, k, `<circle class="gp" cy="-20" r="24" fill="#bfeaff" opacity=".35"/><path d="M0 -48 L12 -28 L9 4 H-9 L-12 -28 Z" fill="#c9ecff" ${st()}/><path d="M0 -48 L12 -28 L9 4 H1 L2 -26 Z" fill="#8fc4ec" opacity=".8"/><path d="M-6 -26 L-4 -4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)).join('')
    + `<path d="M0 490 Q150 474 300 490 T512 486 V512 H0 Z" fill="#ffffff"/>`
    // sneg
    + [[128, 130, 0, 4.5], [160, 220, .8, 3.5], [100, 220, 1.6, 4], [390, 170, .4, 4.5], [372, 280, 2.1, 3.5], [430, 270, 1.2, 4], [150, 330, 2.6, 4], [478, 330, 1.9, 4.5], [24, 200, 1.1, 4], [206, 60, 2.3, 3.5], [320, 70, .2, 3.5], [410, 400, .9, 4], [120, 420, 1.4, 3.5]].map(([x, y, d, r]) => `<g class="iskra" style="animation-delay:-${d}s"><circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff"/></g>`).join('')
    + iskrica(150, 70, 9, '#fff', .3) + iskrica(366, 110, 8, '#fff', 1.2) + iskrica(98, 300, 8, '#fff', 1.9);

  window.Svetovi = {
    's-beli':      { ime: 'Beli gozd', cena: 320, red: 'epski', draw: beli },
    's-gozd':      { ime: 'Gobji gozd', cena: 140, red: 'redek', draw: gozd },
    's-napoji':    { ime: 'Kuhinja napojev', acc: 'Kuhinjo napojev', cena: 200, red: 'redek', draw: napoji },
    's-knjiznica': { ime: 'Leteča knjižnica', acc: 'Letečo knjižnico', cena: 280, red: 'epski', draw: knjiznica },
    's-otoki':     { ime: 'Lebdeči otoki', acc: 'Lebdeče otoke', cena: 360, red: 'epski', draw: otoki }
  };
})();
