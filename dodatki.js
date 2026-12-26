/* Čarovnikovi dodatki (Claudio, 26. 12. 2026, na Ninovo naročilo »more items for the shop«): klobuki, krila, ogrinjalo in
   predmeti za levo roko. Razlog: naprodaj je bilo 17 halj, a samo 4 klobuki, 2 ogrinjali in 2 predmeta za drugo roko,
   in zelo malo stvari do 100 cekinov. Samo čarovnik, samo 2. sezona (od 4. 1. 2027; prej jih vidi le pik5).
   Risbe in cene so tu; cene se MORAJO ujemati z bazo (gamifikacija/zagon-sql/27-dodatki.sql, test test-dodatki.mjs).
   Izvirne risbe, platno 512 × 512, isti pomočniki kot lik.html (part, line, star, shade …).
   Klobuki so NATAKNJENI: lasje nad robom se ne rišejo (hairClip); venec, rogovje in krona sedijo NA laseh.
   Gibanje: .tw .gp .fl .iskra iz lik.html (mirno, brez utripanja). Animiran element nima atributa transform. */
(() => {
  const pre = (id, cs, x2 = 0, y2 = 1) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${cs.map((c, i) => `<stop offset="${i / (cs.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
  const gid = () => 'dod' + (++uid);
  const el = (x, y, rx, ry, f, w = 0, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${w ? ` stroke="${OL}" stroke-width="${w}"` : ''}${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}/>`;
  const zrcali = s => `<g transform="translate(512 0) scale(-1 1)">${s}</g>`;

  // Čarovnik (m) stoji 18 točk višje: vse na glavi mora biti pod y ≈ 20, sicer ga rob platna odreže.
  const nizje = (s, k, y = 118, x = 1) => `<g transform="translate(256 ${y}) scale(${x} ${k}) translate(-256 ${-y})">${s}</g>`;

  /* ── Klobuki ── */
  // Pletena kapa s cofom v barvah hiše
  function kapa(P) {
    const cof = [], r = 17, cy = 43; for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; cof.push(`${i ? 'Q' + (256 + Math.cos(a - .224) * (r + 7)).toFixed(1) + ' ' + (cy + Math.sin(a - .224) * (r + 7)).toFixed(1) + ' ' : 'M'}${(256 + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`); }
    const cofD = cof.join(' ') + ` Q${256 + Math.cos(-.224) * (r + 7)} ${cy + Math.sin(-.224) * (r + 7)} ${256 + r} ${cy} Z`;
    const zig = (y, h, c, w) => { let d = `M150 ${y}`; for (let x = 150, k = 0; x <= 362; x += 13, k++) d += ` L${x} ${y + (k % 2 ? -h : 0) - 10 * (1 - ((x - 256) / 106) ** 2)}`; return line(d, w, c); };
    const robid = [];
    for (let x = 168; x <= 344; x += 16) robid.push(line(`M${x} ${(96 + 5 * (1 - ((x - 256) / 96) ** 2)).toFixed(1)} L${x} ${(121 + 9 * (1 - ((x - 256) / 96) ** 2)).toFixed(1)}`, 3, shade(P.trim)));
    return nizje(part('M156 112 C152 52 204 30 256 30 C308 30 360 52 356 112 Q256 132 156 112 Z', P.col, { shadow: 'M276 28 C330 40 340 84 336 122 L372 120 L372 20 Z', hi: 'M176 92 C178 64 200 50 222 44 L226 54 C206 60 192 74 190 94 Z',
        inner: zig(92, 11, P.pale, 4.5) + zig(74, 9, P.trim, 4) + line('M200 60 l6 7 l6 -7 M250 52 l6 7 l6 -7 M300 60 l6 7 l6 -7', 3.5, P.pale) })
      + part('M152 96 Q256 118 360 96 C366 104 366 116 361 124 Q256 146 151 124 C146 116 146 104 152 96 Z', P.trim, { clip: true, inner: robid.join(''), shadow: 'M300 90 L372 90 L372 132 L300 140 Z' }), .86, 122)
      + part(cofD, P.pale, { w: 4, shadow: 'M260 44 L300 14 L300 76 L244 76 Z' }) + line('M247 38 q3 -5 8 -5 M260 49 q5 -1 7 -5 M248 51 q3 3 6 3', 2.5, shade(P.pale));
  }
  // Zimski venec: smrekove vejice, rdeče jagode, storža
  function venec() {
    const N = 15, pts = Array.from({ length: N }, (_, i) => { const t = i / (N - 1), x = 158 + t * 196; return [x, 118 - 34 * Math.sin(t * Math.PI), (t - .5) * 70]; });
    const vejica = (x, y, r, c) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)})">` + part('M-19 5 L-12 -4 L-14 -13 L-5 -9 L0 -21 L5 -9 L14 -13 L12 -4 L19 5 L8 7 L0 12 L-8 7 Z', c, { w: 3 }) + line('M0 8 L0 -12 M-10 1 L0 3 L10 1', 1.8, light(c)) + '</g>';
    const jagode = (x, y) => el(x - 6, y, 6.5, 6.5, '#d93a3f', 2.6) + el(x + 6, y - 1, 6.5, 6.5, '#d93a3f', 2.6) + el(x, y + 8, 6.5, 6.5, '#c22b33', 2.6) + [[x - 8, y - 2], [x + 4, y - 3], [x - 2, y + 6]].map(([a, b]) => el(a, b, 1.8, 1.8, '#fff')).join('');
    const storz = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">` + part('M0 -17 C12 -13 14 5 0 17 C-14 5 -12 -13 0 -17 Z', '#9a6a40', { w: 3 }) + line('M-8 -6 Q0 -1 8 -6 M-10 1 Q0 7 10 1 M-7 8 Q0 13 7 8', 2, '#5f3d22') + '</g>';
    return pts.map(([x, y, r], i) => i % 2 ? '' : vejica(x, y + 3, r + 8, '#2f6d47')).join('') + pts.map(([x, y, r], i) => i % 2 ? vejica(x, y - 1, r - 6, '#4a9463') : '').join('')
      + storz(206, 90, -34) + storz(306, 90, 34) + jagode(256, 82) + jagode(172, 111) + jagode(340, 111)
      + [[190, 82], [230, 68], [284, 68], [324, 84]].map(([x, y]) => el(x, y, 3.4, 3.4, '#ffffff')).join('') + `<g class="tw">${sparkle(228, 56, 7, '#ffffff')}</g>`;
  }
  // Gobji klobuk: rdeča mušnica
  function goba() {
    const lis = []; for (let i = -9; i <= 9; i++) lis.push(`M256 104 L${256 + i * 18} ${138 - Math.abs(i) * 2.3}`);
    return nizje(part('M98 118 C104 146 408 146 414 118 C380 104 132 104 98 118 Z', '#f6e6cf', { clip: true, inner: line(lis.join(' '), 2.4, '#cfae8c'), w: 4.5 })
      + part('M94 120 C84 60 160 -2 256 0 C352 -2 428 60 418 120 C404 132 372 116 348 116 C320 116 306 126 256 126 C206 126 192 116 164 116 C140 116 108 132 94 120 Z', '#e2433f',
          { shadow: 'M300 -4 C372 34 384 84 372 128 L440 128 L440 -4 Z', hi: 'M122 92 C128 56 164 28 204 20 L208 30 C174 40 146 62 138 96 Z',
            inner: [[256, 48, 27, 19, 0], [184, 60, 18, 14, -24], [330, 58, 20, 15, 24], [138, 98, 13, 10, -20], [222, 96, 15, 10, 0], [298, 98, 16, 10, 0], [376, 98, 14, 11, 20], [218, 18, 13, 7, -10], [300, 18, 12, 7, 12]].map(([x, y, a, b, r]) => el(x, y, a, b, '#fff8e8', 2.6, r)).join('') }), .83, 122)
      + `<g class="tw">${sparkle(398, 44, 7)}</g>` + sparkle(112, 40, 5);
  }
  // Klobuk z gnezdom: rjav potepuški klobuk, v gnezdu ptiček
  function gnezdo() {
    const F = '#8a6242', T = '#4a9463';
    const sib = (y, w, c) => line(Array.from({ length: 6 }, (_, i) => `M${256 - w + i * w * .36} ${y - (i % 2) * 5} q${w * .2} ${i % 2 ? 9 : -7} ${w * .42} ${i % 2 ? 1 : 4}`).join(' '), 3, c);
    return part('M104 124 C104 92 408 92 408 124 C408 150 104 150 104 124 Z', shade(F)) + part('M140 124 C150 108 362 108 372 124 C362 132 150 132 140 124 Z', shade(shade(F)), { w: 0 })
      // ptiček sedi v gnezdu
      + `<g transform="translate(256 74) scale(.92) translate(-256 -44)">` + part('M226 40 C218 14 236 -4 256 -4 C278 -4 294 14 286 42 Z', '#5fb0dc', { shadow: 'M264 -6 L300 -6 L300 46 L268 46 Z', inner: el(252, 34, 18, 16, '#ffe9c4') }) + line('M254 -4 q-3 -9 -10 -9 M257 -4 q3 -8 9 -7', 3.5)
      + el(244, 14, 3.4, 4, OL) + el(266, 14, 3.4, 4, OL) + part('M249 20 L262 20 L255.5 29 Z', '#f4a53a', { w: 2.6 }) + el(237, 21, 4, 2.6, '#ff9d9d') + el(273, 21, 4, 2.6, '#ff9d9d')
      + '</g>' + part('M162 118 C164 96 176 82 196 74 L316 74 C336 82 348 96 350 118 Q256 138 162 118 Z', F, { shadow: 'M300 70 C322 82 328 104 326 130 L364 130 L364 70 Z' })
      + `<g transform="translate(256 74) scale(.92) translate(-256 -44)">` + part('M190 46 C190 34 322 34 322 46 C320 66 296 74 256 74 C216 74 192 66 190 46 Z', '#c79a5c', { clip: true, inner: sib(50, 62, '#8f6532') + sib(60, 54, '#e6c388') + sib(68, 42, '#8f6532') })
      + line('M194 44 l-14 -8 M318 44 l15 -9 M206 60 l-15 5 M306 60 l14 6', 3.5) + line('M194 44 l-13 -7 M318 44 l14 -8', 1.6, '#e6c388') + '</g>'
      + part('M162 98 Q256 118 350 98 L352 116 Q256 136 160 116 Z', T, { w: 4 })
      + `<g transform="translate(322 104) rotate(18)">${part('M0 4 C-10 -14 -4 -34 12 -44 C22 -28 18 -8 0 4 Z', '#6cc08a', { w: 3 })}${line('M1 2 Q8 -18 11 -36', 1.8, '#2f6d47')}</g>` + el(310, 108, 6, 6, '#d93a3f', 2.6) + el(320, 113, 6, 6, '#d93a3f', 2.6);
  }
  // Gozdno rogovje: jelenovi rogovi z listi in lučkami
  function rogovje() {
    const W = '#d3a873';
    const rog = part('M196 104 C190 78 170 66 158 46 C150 32 150 14 158 -2 C162 -6 168 -4 168 2 C164 16 166 28 172 36 C176 24 184 14 194 8 C200 5 204 11 200 16 C190 26 186 38 186 50 C194 58 200 66 206 76 C210 68 216 62 224 58 C230 56 233 62 229 66 C220 74 215 86 217 102 Z', W,
      { w: 4.5, shadow: 'M204 60 L236 50 L236 110 L204 110 C204 90 196 76 180 60 Z', inner: line('M202 98 C196 78 178 62 166 44 M168 40 C162 28 161 16 163 4', 2.4, light(W)) });
    const list = (x, y, r, c) => `<g transform="translate(${x} ${y}) rotate(${r})">${part('M0 0 C-10 -8 -9 -22 0 -30 C9 -22 10 -8 0 0 Z', c, { w: 3 })}${line('M0 -3 L0 -22', 1.6, light(c))}</g>`;
    const luc = (x, y, c, d) => `<circle class="gp" style="animation-delay:-${d}s" cx="${x}" cy="${y}" r="14" fill="${c}" opacity=".4"/>` + el(x, y, 5, 5, c, 2.2) + el(x - 1.4, y - 1.6, 1.5, 1.5, '#fff');
    return nizje(rog + zrcali(rog) + luc(163, -1 + 8, '#ffe07a', 0) + luc(349, 7, '#ffe07a', .8) + luc(200, 14, '#a8f0c8', 1.2) + luc(312, 14, '#a8f0c8', .4) + luc(229, 63, '#ffe07a', 1.6) + luc(283, 63, '#ffe07a', 2), .8, 108, 1.06)
      + part('M160 112 Q256 78 352 112 L350 122 Q256 90 162 122 Z', '#7a5232', { w: 4 })
      + [[176, 113, -62, '#4a9463'], [194, 107, -28, '#6cc08a'], [214, 102, -46, '#4a9463'], [236, 98, -14, '#6cc08a'], [276, 98, 14, '#6cc08a'], [298, 102, 46, '#4a9463'], [318, 107, 28, '#6cc08a'], [336, 113, 62, '#4a9463']].map(a => list(...a)).join('')
      + [[204, 104], [308, 104]].map(([x, y]) => el(x, y, 5.5, 5.5, '#d93a3f', 2.4)).join('') + star(256, 96, 13, '#f4d36b', 3);
  }
  // Krona severnega sija: ledeni kristali, v njih se preliva sij
  function kronaSij() {
    const a = gid(), b = gid(), kr = (x, y, w, h, r, f) => `<g transform="translate(${x} ${y}) rotate(${r})">` + part(`M${-w} 0 L${-w * .8} ${-h * .72} L0 ${-h} L${w * .8} ${-h * .72} L${w} 0 Z`, f, { w: 4 }) + `<path d="M${-w * .8} ${-h * .72} L${-w * .15} ${-h * .55} L0 ${-h} Z M${-w * .15} ${-h * .55} L${-w * .3} 0 L${-w} 0 L${-w * .8} ${-h * .72} Z" fill="#ffffff" opacity=".42"/>` + line(`M${-w * .15} ${-h * .55} L${w * .8} ${-h * .72} M${-w * .15} ${-h * .55} L0 ${-h} M${-w * .15} ${-h * .55} L${-w * .3} 0`, 1.6, '#ffffff') + '</g>';
    return pre(a, ['#b99cff', '#6fd0ff', '#5ff0c0']) + pre(b, ['#5ff0c0', '#6fd0ff', '#b99cff'])
      + nizje(kr(176, 112, 14, 54, -26, `url(#${b})`) + kr(336, 112, 14, 54, 26, `url(#${b})`) + kr(203, 104, 16, 78, -14, `url(#${a})`) + kr(309, 104, 16, 78, 14, `url(#${a})`) + kr(232, 98, 13, 66, -6, `url(#${b})`) + kr(280, 98, 13, 66, 6, `url(#${b})`) + kr(256, 98, 20, 106, 0, `url(#${a})`), .8, 106)
      + part('M158 108 Q256 72 354 108 L351 126 Q256 92 161 126 Z', '#dfeaf6', { w: 4.5, shadow: 'M270 70 L372 92 L372 140 L270 112 Z', inner: line('M164 118 Q256 84 348 118', 2, '#ffffff') })
      + [[186, 109], [220, 100], [292, 100], [326, 109]].map(([x, y]) => el(x, y, 4.6, 4.6, '#8d7bf0', 2.2)).join('') + part('M256 82 L267 95 L256 108 L245 95 Z', '#5ff0c0', { w: 3 }) + el(253, 92, 2.4, 3.4, '#fff')
      + `<g class="tw">${sparkle(150, 40, 8, '#d8fff2')}</g><g class="tw" style="animation-delay:.9s">${sparkle(364, 34, 8, '#e6dcff')}</g>`;
  }

  /* ── Hrbet (za likom) ── */
  // Vilinska krila: prosojna, z žilicami in bleščicami
  function krilaVila() {
    const a = gid(), b = gid();
    const Z = 'M232 300 C196 214 128 118 58 112 C22 110 10 148 26 192 C44 242 118 290 232 316 Z', S = 'M232 312 C170 304 96 316 64 356 C44 384 60 424 96 430 C152 438 208 382 236 326 Z';
    const eno = `<path d="${Z}" fill="url(#${a})" fill-opacity=".88" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><path d="${S}" fill="url(#${b})" fill-opacity=".88" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>`
      + line('M226 298 C176 226 116 160 62 138 M208 272 C150 236 90 206 36 192 M190 250 C160 196 128 152 92 126 M224 322 C170 330 116 350 82 386 M210 340 C170 360 134 388 108 418', 2.6, '#ffffff')
      + [[66, 160, 10], [106, 196, 7], [52, 188, 6], [96, 372, 9], [126, 402, 6], [142, 226, 6]].map(([x, y, r]) => el(x, y, r, r, '#ffffff')).join('').replace(/fill="#ffffff"/g, 'fill="#ffffff" opacity=".6"');
    return pre(a, ['#ffc4ea', '#c9b2ff', '#9fe6ff'], 1, 1) + pre(b, ['#9fe6ff', '#b6f5dc'], 1, 1) + eno + zrcali(eno)
      + `<g class="tw">${sparkle(48, 92, 9, '#fff')}</g><g class="tw" style="animation-delay:.7s">${sparkle(462, 100, 9, '#fff')}</g><g class="tw" style="animation-delay:1.4s">${sparkle(44, 330, 7, '#fff')}</g><g class="tw" style="animation-delay:2s">${sparkle(470, 334, 7, '#fff')}</g>`;
  }
  // Zmajeva krila v barvi hiše: kožica med prsti, kremplji
  function krilaZmaj(P) {
    const M = mix(P.col, P.lt, .55), K = P.dk, R = P.trim;
    const KOZA = 'M236 318 C196 262 150 176 96 96 C66 128 34 182 14 252 C40 240 62 246 78 268 C96 254 118 262 130 288 C150 276 174 290 184 316 C202 306 222 314 236 340 Z';
    const eno = part(KOZA, M, { shadow: 'M96 96 C80 170 82 220 78 268 L14 262 L14 200 Z M130 288 C124 226 116 160 96 96 L160 190 C172 240 180 290 184 316 Z', inner: line('M98 104 C88 170 82 220 79 264 M100 104 C116 170 126 232 131 284 M104 104 C140 180 172 250 185 312', 2, light(M)) })
      + line('M238 326 C196 262 150 176 96 96', 17) + line('M238 326 C196 262 150 176 96 96', 9, K) + line('M96 98 C64 132 34 184 15 250 M97 98 C86 160 80 214 78 266 M98 98 C116 162 126 228 130 286 M100 100 C138 176 170 246 184 314', 9) + line('M96 98 C64 132 34 184 15 250 M97 98 C86 160 80 214 78 266 M98 98 C116 162 126 228 130 286 M100 100 C138 176 170 246 184 314', 3.6, K)
      + part('M88 102 C78 86 80 68 92 56 C92 70 98 80 110 90 C106 100 96 106 88 102 Z', R, { w: 4 });
    return eno + zrcali(eno);
  }
  // Snežni plašč: dolg, bel z obrobo iz kožuščka in snežinkami; podloga v barvi hiše
  function plascSneg(P) {
    const C = 'M204 250 L308 250 C362 316 412 396 438 458 Q256 500 74 458 C100 396 150 316 204 250 Z';
    const sn = (x, y, r) => [0, 60, 120].map(a => `<path d="M${x} ${y - r} L${x} ${y + r} M${x - r * .3} ${y - r * .7} L${x} ${y - r * .4} L${x + r * .3} ${y - r * .7} M${x - r * .3} ${y + r * .7} L${x} ${y + r * .4} L${x + r * .3} ${y + r * .7}" transform="rotate(${a} ${x} ${y})" stroke="${P.lt}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`).join('');
    return hladno(() => part(C, '#eef5fd', { shadow: 'M300 250 C350 330 380 400 392 490 L450 490 L450 240 Z', hi: 'M196 272 C160 326 132 380 112 440 L100 436 C122 376 152 322 188 270 Z',
        inner: sn(122, 418, 13) + sn(156, 356, 10) + sn(392, 418, 13) + sn(358, 356, 10) + sn(180, 440, 8) + sn(334, 440, 8) + sn(182, 306, 7) + sn(332, 306, 7) }))
      + fluffBand([[78, 456], [106, 464], [136, 471], [166, 476], [196, 480], [226, 482], [256, 483], [286, 482], [316, 480], [346, 476], [376, 471], [406, 464], [434, 456]], 24)
      + `<g class="tw">${sparkle(98, 384, 7, '#ffffff')}</g><g class="tw" style="animation-delay:1s">${sparkle(416, 384, 7, '#ffffff')}</g>`;
  }
  const plascSnegSpredaj = P => fluffBand([[202, 250], [216, 258], [234, 264], [256, 267], [278, 264], [296, 258], [310, 250]], 25) + el(256, 268, 11, 11, P.metal, 3.5) + el(256, 268, 6.5, 6.5, P.gem);

  /* ── Druga roka (leva na sliki): sredina x 184, dno y ~ 376 ── */
  const X = 184;
  function kakav(P) {
    const par = (x, d) => `<g class="iskra" style="animation-delay:-${d}s"><path d="M${x} 296 q-7 -10 0 -19 q7 -9 0 -18" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".8"/></g>`;
    return line(`M${X - 32} 330 C${X - 62} 326 ${X - 60} 364 ${X - 28} 360`, 14) + line(`M${X - 32} 330 C${X - 62} 326 ${X - 60} 364 ${X - 28} 360`, 6, P.col) + par(X - 12, 0) + par(X + 12, 1.2)
      + part(`M${X - 34} 314 L${X + 34} 314 C${X + 35} 344 ${X + 28} 374 ${X + 20} 378 L${X - 20} 378 C${X - 28} 374 ${X - 35} 344 ${X - 34} 314 Z`, P.col, { shadow: `M${X + 8} 310 L${X + 40} 310 L${X + 40} 382 L${X + 4} 382 Z`, hi: `M${X - 26} 324 L${X - 19} 324 L${X - 14} 366 L${X - 19} 366 Z` })
      + el(X, 314, 34, 10, '#6b3f26', 4.5) + part(`M${X - 20} 313 l0 -9 l12 -3 l5 8 l-4 7 Z`, '#fff3f0', { w: 2.8 }) + part(`M${X + 2} 315 l1 -10 l13 0 l3 8 l-6 6 Z`, '#ffd9e2', { w: 2.8 }) + star(X, 347, 13, P.trim, 3);
  }
  function kotlicek() {
    const G = '#7be06a';
    return `<circle class="gp" cx="${X}" cy="318" r="50" fill="${G}" opacity=".3"/>`
      + [[X - 16, 296, 7, 0], [X + 10, 286, 9, .9], [X + 24, 300, 5, 1.7], [X - 4, 276, 5, 2.3]].map(([x, y, r, d]) => `<g class="iskra" style="animation-delay:-${d}s">${el(x, y, r, r, '#b6f5a4', 2.6)}${el(x - r * .3, y - r * .3, r * .28, r * .28, '#fff')}</g>`).join('')
      + part(`M${X - 37} 326 C${X - 50} 356 ${X - 30} 380 ${X} 380 C${X + 30} 380 ${X + 50} 356 ${X + 37} 326 Z`, '#4b4a5e', { shadow: `M${X + 6} 320 L${X + 52} 320 L${X + 52} 386 L${X - 6} 386 C${X + 20} 372 ${X + 22} 346 ${X + 6} 320 Z`, hi: `M${X - 32} 340 C${X - 36} 354 ${X - 28} 366 ${X - 18} 370 L${X - 21} 374 C${X - 36} 368 ${X - 42} 352 ${X - 38} 338 Z` })
      + el(X, 324, 42, 12, '#6a6980', 4.5) + el(X, 324, 33, 7.5, G, 3) + el(X - 10, 322, 6, 3, '#d4ffc8') + part(`M${X + 14} 329 C${X + 14} 340 ${X + 13} 346 ${X + 18} 350 C${X + 25} 348 ${X + 24} 338 ${X + 25} 328 Z`, G, { w: 2.8 }) + star(X - 6, 354, 9, '#f4d36b', 2.6);
  }
  function snezna() {
    const a = gid(), c = 'sk' + (++uid);
    return pre(a, ['#a9d8f7', '#e6f6ff']) + `<clipPath id="${c}"><circle cx="${X}" cy="322" r="40"/></clipPath><circle class="gp" cx="${X}" cy="322" r="56" fill="#cfeeff" opacity=".35"/><circle cx="${X}" cy="322" r="40" fill="url(#${a})"/>`
      + `<g clip-path="url(#${c})"><path d="M${X - 44} 344 Q${X - 10} 330 ${X + 44} 342 L${X + 44} 370 L${X - 44} 370 Z" fill="#ffffff"/>`
      + part(`M${X + 17} 304 L${X + 32} 324 L${X + 26} 324 L${X + 36} 342 L${X - 2} 342 L${X + 8} 324 L${X + 2} 324 Z`, '#4a9463', { w: 2.8 })
      + part(`M${X - 26} 326 L${X - 4} 326 L${X - 4} 346 L${X - 26} 346 Z`, '#d98a52', { w: 2.8 }) + part(`M${X - 31} 328 L${X - 15} 311 L${X + 1} 328 Z`, '#ffffff', { w: 2.8 }) + `<rect x="${X - 19}" y="332" width="8" height="8" fill="#ffe07a" stroke="${OL}" stroke-width="2"/>`
      + [[-22, 298, 2.6], [-4, 292, 2.2], [12, 296, 2.6], [-30, 314, 2], [0, 310, 2.4], [30, 306, 2], [22, 290, 1.8], [-12, 304, 1.8]].map(([x, y, r], i) => `<g class="tw" style="animation-delay:-${(i * .4).toFixed(1)}s">${el(X + x, y, r, r, '#fff')}</g>`).join('') + '</g>'
      + `<circle cx="${X}" cy="322" r="40" fill="none" stroke="${OL}" stroke-width="4.5"/><path d="M${X - 28} 312 C${X - 26} 302 ${X - 18} 294 ${X - 9} 291" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>`
      + part(`M${X - 27} 354 L${X + 27} 354 L${X + 33} 378 L${X - 33} 378 Z`, '#8a5a3b', { w: 4.5, shadow: `M${X + 6} 350 L${X + 38} 350 L${X + 38} 382 L${X + 6} 382 Z` }) + line(`M${X - 27} 363 L${X + 27} 363`, 3, '#f4d36b');
  }
  function zemljevid() {
    return `<g transform="rotate(-7 ${X} 330)">` + part(`M${X - 44} 288 L${X + 44} 288 L${X + 44} 366 L${X - 44} 366 Z`, '#f3dfb0', { clip: true, shadow: `M${X + 28} 284 L${X + 48} 284 L${X + 48} 370 L${X + 28} 370 Z`,
        inner: `<path d="M${X - 46} 344 Q${X - 24} 330 ${X - 4} 346 T${X + 46} 342 L${X + 46} 370 L${X - 46} 370 Z" fill="#a9d6e6"/>` + line(`M${X - 36} 304 l8 -11 l8 11 M${X - 23} 308 l7 -9 l7 9`, 3, '#8a6242')
          + `<path d="M${X - 30} 330 C${X - 14} 316 ${X + 2} 334 ${X + 12} 320 S${X + 26} 312 ${X + 25} 306" fill="none" stroke="#c22b33" stroke-width="3.4" stroke-dasharray="6 6" stroke-linecap="round"/>` + line(`M${X + 19} 298 l12 11 M${X + 31} 298 l-12 11`, 4, '#c22b33') + line(`M${X - 28} 354 q5 -5 10 0 q5 5 10 0 M${X + 10} 356 q5 -5 10 0 q5 5 10 0`, 2.4, '#5d9fb8') })
      + [286, 368].map(y => part(`M${X - 52} ${y - 8} L${X + 52} ${y - 8} C${X + 58} ${y - 8} ${X + 58} ${y + 8} ${X + 52} ${y + 8} L${X - 52} ${y + 8} C${X - 58} ${y + 8} ${X - 58} ${y - 8} ${X - 52} ${y - 8} Z`, '#e3c587', { w: 4, shadow: `M${X - 60} ${y + 1} L${X + 60} ${y + 1} L${X + 60} ${y + 10} L${X - 60} ${y + 10} Z` })).join('')
      + '</g>' + `<g class="tw">${sparkle(X + 46, 274, 8)}</g>`;
  }
  function pescena() {
    const L = '#b98a58', p = '#f4c542';
    return `<circle class="gp" cx="${X}" cy="330" r="54" fill="#ffe07a" opacity=".28"/>`
      + part(`M${X - 25} 290 L${X + 25} 290 C${X + 26} 314 ${X + 8} 322 ${X + 5} 330 C${X + 8} 338 ${X + 26} 346 ${X + 25} 370 L${X - 25} 370 C${X - 26} 346 ${X - 8} 338 ${X - 5} 330 C${X - 8} 322 ${X - 26} 314 ${X - 25} 290 Z`, '#e3f3fb', { w: 4, clip: true,
          inner: `<path d="M${X - 30} 304 Q${X} 312 ${X + 30} 304 L${X + 12} 324 L${X + 3} 331 L${X - 3} 331 L${X - 12} 324 Z" fill="${p}"/><path d="M${X - 1.6} 328 L${X + 1.6} 328 L${X + 1.6} 360 L${X - 1.6} 360 Z" fill="${p}"/><path d="M${X - 27} 372 C${X - 18} 358 ${X - 6} 350 ${X} 349 C${X + 6} 350 ${X + 18} 358 ${X + 27} 372 Z" fill="${p}"/><path d="M${X - 18} 296 C${X - 18} 306 ${X - 12} 314 ${X - 8} 318" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` })
      + [X - 32, X + 32].map(x => line(`M${x} 290 L${x} 370`, 10) + line(`M${x} 290 L${x} 370`, 4, L)).join('')
      + [284, 374].map(y => part(`M${X - 40} ${y - 7} L${X + 40} ${y - 7} L${X + 40} ${y + 6} L${X - 40} ${y + 6} Z`, L, { w: 4.5, shadow: `M${X + 4} ${y - 10} L${X + 44} ${y - 10} L${X + 44} ${y + 10} L${X + 4} ${y + 10} Z` })).join('') + star(X, 284, 7, '#f4d36b', 2.4)
      + `<g class="tw">${sparkle(X + 50, 300, 7)}</g>`;
  }

  /* Red cen: do 100 navadni, do 240 redki, nad tem epski. kaj = reža. */
  const K = '96 -30 320 320', R = '92 236 184 184', H = { hairClip: 106 };
  const DODATKI = {
    'd-kakav':    { ime: 'Skodelica kakava', acc: 'Skodelico kakava', slot: 'scit', cena: 40, crop: R, prsti: [X, 378, 0], draw: () => kakav(HP()) },
    'd-kapa':     { ime: 'Kapa s cofom', acc: 'Kapo s cofom', slot: 'glava', cena: 60, crop: K, ...H, draw: () => kapa(HP()) },
    'd-venec':    { ime: 'Zimski venec', slot: 'glava', cena: 80, crop: K, draw: venec },
    'd-zemljevid':{ ime: 'Čarobni zemljevid', slot: 'scit', cena: 90, crop: R, prsti: [X, 378, -5], draw: zemljevid },
    'd-kotlicek': { ime: 'Mali kotliček', slot: 'scit', cena: 110, crop: R, prsti: [X, 380, 0], draw: kotlicek },
    'd-snezna':   { ime: 'Snežna krogla', acc: 'Snežno kroglo', slot: 'scit', cena: 130, crop: R, prsti: [X, 380, 0], draw: snezna },
    'd-goba':     { ime: 'Gobji klobuk', slot: 'glava', cena: 140, crop: '72 -46 368 368', ...H, draw: goba },
    'd-pescena':  { ime: 'Peščena ura', acc: 'Peščeno uro', slot: 'scit', cena: 170, crop: R, prsti: [X, 382, 0], draw: pescena },
    'd-gnezdo':   { ime: 'Klobuk z gnezdom', slot: 'glava', cena: 190, crop: K, ...H, draw: gnezdo },
    'd-sneg':     { ime: 'Snežni plašč', slot: 'hrbet', cena: 220, draw: () => plascSneg(HP()), front: () => plascSnegSpredaj(HP()) },
    'd-rogovje':  { ime: 'Gozdno rogovje', slot: 'glava', cena: 240, crop: K, draw: rogovje },
    'd-vila':     { ime: 'Vilinska krila', slot: 'hrbet', cena: 260, crop: '0 60 512 420', draw: krilaVila },
    'd-zmaj':     { ime: 'Zmajeva krila', slot: 'hrbet', cena: 340, crop: '0 40 512 420', draw: () => krilaZmaj(HP()) },
    'd-sij':      { ime: 'Krona severnega sija', acc: 'Krono severnega sija', slot: 'glava', cena: 380, crop: K, draw: kronaSij }
  };
  window.Dodatki = DODATKI;
})();
