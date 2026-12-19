/* Grbi čarovniških hiš (Nino, 9. 12. 2026: »rabim grb za vsako hišo, za risbe in prikaz povsod na Brihti«;
   20. 12. 2026 prerisani: »še bolj epski, realistični in preprosto čudoviti«, kritiki so otroci 1.–5. razreda).

   Izvirni grbi (ne posnemajo grbov iz drugih zgodb): kovinski ščit z zakovicami, za njim venec listja,
   v ščitu žival hiše v polni postavi pred pokrajino doma (nebo, svetloba, plasti v daljavi),
   zgoraj brušen dragi kamen hiše v okovju, spodaj svilen trak z imenom.
     Medvedi: medved pokonci pred starim hrastom, kočevski gozd v jantarjevi svetlobi, hrastov venec z želodi, jantar.
     Volkovi: volk tuli v polno luno na skali Snežnika, zvezdna noč, srebrn lovor, mesečev kamen.
     Gamsi:   gams na pečini pred zahajajočim soncem in tremi vrhovi, lovor s planikami, rubin.
     Orli:    planinski orel z razprtimi krili v sončnih žarkih nad oblaki in stenami Logarske doline, lovor, sončni kamen.

   Grbi.draw(hisa, o) → '<svg …>'   (hisa: 'medvedi' | 'volkovi' | 'gamsi' | 'orli')
     o.trak = false   brez traku z imenom (manjši prikazi), o.napis = 'besedilo na traku'
     o.kamen = false  brez dragega kamna zgoraj, o.cls = razred za <svg>
   Platno: viewBox 0 0 512 600 (s trakom) ali 0 0 512 526 (brez traku).
   Datoteke za druge risbe in tisk (SVG in PNG 1024 px, prozorno ozadje) so v mapi grbi/;
   po spremembi risbe jih izdela gamifikacija/izvozi-grbe.sh (lokalno). Ogled: gamifikacija/ogled-grbov.html.
   Brez utripanja in animacij (risba je mirna). */
(function () {
  const OL = '#211620';
  let uid = 0, DEFS = [];
  const hex = c => { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const shade = (c, t = .28) => mix(c, '#2a1430', t), light = (c, t = .38) => mix(c, '#ffffff', t);
  /* zrcali pot čez sredino (x → 512 − x); poti imajo samo absolutne pare »x y« */
  const mir = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${512 - +x} ${y}`);
  const both = (d, f) => f(d, false) + f(mir(d), true);
  const nid = p => p + (++uid);
  const stops = a => a.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op == null ? '' : ` stop-opacity="${op}"`}/>`).join('');
  /* gradienti: u = koordinate risbe (userSpaceOnUse), sicer okvir predmeta (0–1) */
  const lin = (a, x1, y1, x2, y2, u = true) => { const i = nid('gl');
    DEFS.push(`<linearGradient id="${i}"${u ? ' gradientUnits="userSpaceOnUse"' : ''} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(a)}</linearGradient>`); return `url(#${i})`; };
  const rad = (a, cx, cy, r, u = true) => { const i = nid('gr');
    DEFS.push(`<radialGradient id="${i}"${u ? ' gradientUnits="userSpaceOnUse"' : ''} cx="${cx}" cy="${cy}" r="${r}">${stops(a)}</radialGradient>`); return `url(#${i})`; };
  const clip = d => { const i = nid('gc'); DEFS.push(`<clipPath id="${i}"><path d="${d}"/></clipPath>`); return `url(#${i})`; };

  /* del risbe: pot z obrobo; o.shadow / o.hi = senca in odsev (odrezana na obliko), o.inner = dodatno znotraj,
     o.rim = svetel rob na levi in zgoraj (svetloba od spredaj-levo) */
  function part(d, fill, o = {}) {
    const w = o.w == null ? 4 : o.w;
    const edge = w ? ` stroke="${o.oc || OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : '';
    let s = `<path d="${d}" fill="${fill}"${o.shadow || o.hi || o.inner || o.rim ? '' : edge}/>`;
    if (o.shadow || o.hi || o.inner || o.rim) {
      s += `<g clip-path="${clip(d)}">`
         + (o.shadow ? `<path d="${o.shadow}" fill="${o.sc || shade(fill)}"${o.so ? ` opacity="${o.so}"` : ''}/>` : '')
         + (o.hi ? `<path d="${o.hi}" fill="${o.hc || light(fill)}" opacity="${o.ho || .7}"/>` : '') + (o.inner || '')
         + (o.rim ? `<path d="${d}" fill="none" stroke="${o.rim}" stroke-width="${o.rw || 9}" opacity="${o.ro || .8}" transform="translate(${o.rx == null ? 4 : o.rx} ${o.ry == null ? 3 : o.ry})"/>` : '')
         + `</g>` + (w ? `<path d="${d}" fill="none"${edge}/>` : '');
    }
    return s;
  }
  const line = (d, w = 3, c = OL, op) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op ? ` opacity="${op}"` : ''}/>`;
  const sparkle = (x, y, r, c = '#fffbe6', op = 1) => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z" fill="${c}" opacity="${op}"/>`;
  const f1 = v => +v.toFixed(1);

  /* ── barve hiš (ujemajo se z lik.html: HOUSES in HPAL) ── */
  const H = {
    medvedi: { name: 'Medvedi', col: '#2f7d4a', lt: '#58a872', dk: '#1f5934', deep: '#12371f', trim: '#e8a33a', metal: '#e9b44c', gem: '#f0a030', ribbon: '#e8a33a', ink: '#12371f' },
    volkovi: { name: 'Volkovi', col: '#2c4a8c', lt: '#5477c2', dk: '#1d3266', deep: '#0f1d3f', trim: '#c9d3de', metal: '#dfe6ee', gem: '#cfe3ff', ribbon: '#d6dee8', ink: '#0f1d3f' },
    gamsi:   { name: 'Gamsi', col: '#b8323a', lt: '#dc5d63', dk: '#8b1f27', deep: '#561016', trim: '#f4c542', metal: '#f4c542', gem: '#e0314b', ribbon: '#f4c542', ink: '#561016' },
    orli:    { name: 'Orli', col: '#e0aa24', lt: '#f4cb5c', dk: '#c9860f', deep: '#8a5606', trim: '#2a4fa8', metal: '#f7d86a', gem: '#ffb02e', ribbon: '#2a4fa8', ink: '#f7d86a', enamel: '#2a4fa8' }
  };
  /* kovina: svetli in temni pasovi, da se sveti kot polirano */
  const metal = (M, x1 = 70, y1 = 80, x2 = 442, y2 = 520, u = true) =>
    lin([[0, light(M, .7)], [.22, M], [.42, shade(M, .38)], [.58, light(M, .45)], [.8, M], [1, shade(M, .5)]], x1, y1, x2, y2, u);

  /* ── ščit ── */
  const SH = 'M84 112 Q172 134 256 98 Q340 134 428 112 L428 268 C428 386 352 460 256 506 C160 460 84 386 84 268 Z';

  /* ── pokrajine (v ščitu, za živaljo) ── */
  const pine = (x, base, h, c) => { const w = h * .34;
    return `<path d="M${x} ${base - h} L${x - w * .55} ${base - h * .62} L${x - w * .3} ${base - h * .62} L${x - w * .8} ${base - h * .3} L${x - w * .45} ${base - h * .3} L${x - w} ${base} L${x + w} ${base} L${x + w * .45} ${base - h * .3} L${x + w * .8} ${base - h * .3} L${x + w * .3} ${base - h * .62} L${x + w * .55} ${base - h * .62} Z" fill="${c}"/>`; };
  const cloud = (x, y, k, c, op = 1) => `<path d="M${x - 70 * k} ${y} C${x - 86 * k} ${y - 24 * k} ${x - 54 * k} ${y - 40 * k} ${x - 38 * k} ${y - 26 * k} C${x - 32 * k} ${y - 56 * k} ${x + 12 * k} ${y - 62 * k} ${x + 22 * k} ${y - 32 * k} C${x + 44 * k} ${y - 50 * k} ${x + 82 * k} ${y - 30 * k} ${x + 70 * k} ${y} Z" fill="${c}" opacity="${op}"/>`;
  const stars = (a, c = '#f2f6ff') => a.map(([x, y, r, op]) => sparkle(x, y, r, c, op || 1)).join('');

  const scenes = {
    medvedi: P => {
      const AMB = '#ffc75a';
      let s = `<rect x="70" y="80" width="372" height="440" fill="${lin([[0, P.deep], [.42, P.dk], [.72, mix(P.col, AMB, .45)], [1, '#ffd98a']], 0, 96, 0, 470)}"/>`
        + `<circle cx="214" cy="300" r="190" fill="${rad([[0, '#ffe7a6', .95], [.35, AMB, .55], [1, AMB, 0]], 214, 300, 190)}"/>`;
      // kočevski gozd v treh plasteh (daljava je svetlejša)
      const row = (base, xs, h, c) => xs.map((x, i) => pine(x, base + (i % 2) * 6, h + ((i * 37) % 3) * 12, c)).join('');
      s += row(392, [92, 120, 150, 178, 206, 236, 264, 292, 322, 350, 378, 406, 430], 70, mix(P.col, AMB, .5))
        + row(430, [84, 112, 146, 176, 340, 372, 404, 432], 96, mix(P.dk, AMB, .2))
        + row(470, [96, 132, 382, 414], 120, P.deep);
      // stari hrast: debelo grčasto deblo desno, krošnja čez vrh ščita
      const BARK = '#4a3222';
      s += part('M318 520 C330 480 334 430 332 380 C330 330 324 290 312 256 C304 234 290 214 270 198 L284 184 C302 196 318 214 328 234 C330 206 326 176 314 150 L336 144 C350 172 352 206 346 236 C358 212 378 194 404 184 L412 204 C386 214 366 234 360 262 C364 310 366 370 378 420 C386 456 400 486 420 520 Z',
        BARK, { w: 4, oc: '#1c140f', shadow: 'M352 260 C358 320 362 390 380 450 L430 520 L430 260 Z', sc: '#33221a',
          inner: line('M342 300 C346 350 346 400 352 450 M356 330 C358 380 364 420 372 470 M334 400 C338 440 338 480 342 520', 3, '#2b1d15', .8)
            + `<ellipse cx="350" cy="372" rx="7" ry="11" fill="#2b1d15"/>` + line('M326 270 C334 262 344 260 350 266', 3, '#7a5a3e', .6) });
      const crown = (x, y, r, c) => `<path d="M${x - r} ${y} C${x - r} ${y - r * .9} ${x - r * .3} ${y - r * 1.1} ${x} ${y - r * .8} C${x + r * .4} ${y - r * 1.15} ${x + r * 1.1} ${y - r * .7} ${x + r} ${y} C${x + r * 1.1} ${y + r * .6} ${x + r * .4} ${y + r * .8} ${x} ${y + r * .55} C${x - r * .5} ${y + r * .8} ${x - r * 1.1} ${y + r * .5} ${x - r} ${y} Z" fill="${c}"/>`;
      const LEAF = mix(P.dk, P.deep, .35), LEAF2 = mix(P.col, AMB, .25);
      s += [[300, 150, 70], [380, 176, 60], [220, 128, 58], [150, 150, 52], [410, 120, 56], [336, 108, 60], [256, 106, 50], [118, 112, 44]].map(([x, y, r]) => crown(x, y, r, LEAF)).join('')
        + [[290, 132, 40], [366, 156, 34], [214, 110, 32], [148, 132, 28], [334, 94, 32], [404, 104, 28]].map(([x, y, r]) => crown(x - 6, y - 8, r, LEAF2)).join('')
        + [[268, 118], [350, 142], [196, 102], [312, 84], [138, 124], [392, 96]].map(([x, y]) => sparkle(x, y, 4, '#ffe7a6', .8)).join('');
      // gozdna tla in skala pod medvedom
      s += `<path d="M84 470 C150 440 220 434 290 440 C340 444 390 456 430 470 L430 520 L84 520 Z" fill="${lin([[0, '#3d3a2a'], [1, '#1c1a12']], 0, 436, 0, 510)}"/>`
        + line('M150 452 C200 440 260 438 320 444', 3, '#8a7a4a', .55);
      return s;
    },
    volkovi: P => {
      let s = `<rect x="70" y="80" width="372" height="440" fill="${lin([[0, '#0a1430'], [.45, P.deep], [.8, P.dk], [1, P.col]], 0, 96, 0, 500)}"/>`;
      s += stars([[110, 150, 5], [140, 300, 3, .7], [118, 238, 3.5], [356, 150, 6], [396, 202, 4], [318, 122, 3.5, .8], [404, 282, 3.5, .8], [372, 248, 2.5, .7], [298, 170, 2.5, .7], [102, 196, 2.5, .7], [384, 330, 3, .6], [150, 120, 3, .8]]);
      // polna luna s sijem
      s += `<circle cx="186" cy="200" r="150" fill="${rad([[0, '#f4f8ff', .55], [.45, '#cfe0ff', .22], [1, '#cfe0ff', 0]], 186, 200, 150)}"/>`
        + `<circle cx="186" cy="200" r="70" fill="${rad([[0, '#ffffff'], [.7, '#eef4ff'], [1, '#c9d8f2']], 172, 184, 84)}"/>`
        + `<g fill="#b9c9e6" opacity=".55"><circle cx="160" cy="184" r="13"/><circle cx="204" cy="224" r="17"/><circle cx="214" cy="172" r="8"/><circle cx="162" cy="230" r="7"/><circle cx="232" cy="200" r="5"/></g>`;
      // Snežnik: širok zaobljen vrh s snegom, zadaj greben
      s += `<path d="M84 380 C130 360 170 362 200 372 C240 330 300 314 352 326 C386 334 410 350 430 366 L430 520 L84 520 Z" fill="${mix(P.col, '#9fb4dd', .35)}"/>`
        + `<path d="M238 342 C272 322 314 316 352 326 C372 331 390 340 404 350 C384 348 372 356 360 350 C348 360 334 350 320 358 C306 348 292 358 280 350 C266 356 252 350 238 342 Z" fill="#f4f8ff"/>`
        + `<path d="M84 420 C140 398 200 402 250 416 C300 400 370 396 430 418 L430 520 L84 520 Z" fill="${mix(P.dk, P.col, .4)}"/>`
        + [[100, 446, 64], [128, 458, 82], [394, 452, 74], [420, 440, 60]].map(([x, b, h]) => pine(x, b, h, P.deep)).join('');
      // skala, na kateri sedi volk
      s += part('M150 520 L162 470 C180 452 214 446 246 448 C290 444 330 446 360 456 L376 476 L386 520 Z', lin([[0, '#6d7f9f'], [1, '#2e3a55']], 0, 446, 0, 520),
        { w: 4, inner: `<path d="M162 470 C180 452 214 446 246 448 C290 444 330 446 360 456 L364 462 C330 456 296 456 262 460 C226 462 190 462 162 476 Z" fill="#f2f6ff"/>` + line('M210 484 L230 500 M300 476 L316 496', 3, '#2a344c', .7) });
      return s;
    },
    gamsi: P => {
      let s = `<rect x="70" y="80" width="372" height="440" fill="${lin([[0, '#3e0a1a'], [.3, P.dk], [.55, '#d5483a'], [.78, '#f39242'], [1, '#ffd36a']], 0, 96, 0, 450)}"/>`;
      s += stars([[120, 150, 4, .8], [380, 140, 4.5, .8], [330, 116, 2.5, .6], [150, 196, 2.5, .6]], '#ffe9d0');
      // zahajajoče sonce s sijem in žarki
      s += `<circle cx="256" cy="372" r="230" fill="${rad([[0, '#fff2bf', .9], [.3, '#ffc85a', .55], [1, '#ff9a3c', 0]], 256, 372, 230)}"/>`;
      for (let i = 0; i < 11; i++) { const a = (-172 + i * 16.4) * Math.PI / 180, b = a + .075;
        s += `<path d="M256 372 L${f1(256 + Math.cos(a) * 330)} ${f1(372 + Math.sin(a) * 330)} L${f1(256 + Math.cos(b) * 330)} ${f1(372 + Math.sin(b) * 330)} Z" fill="#fff0c0" opacity=".14"/>`; }
      s += `<circle cx="256" cy="372" r="92" fill="${rad([[0, '#fffbe8'], [.6, '#ffe28a'], [1, '#ffb347']], 256, 360, 100)}"/>`;
      // trije vrhovi (osvetljeni robovi in sneg), spredaj temna pečina
      const R1 = mix(P.deep, '#7a3a50', .4), R2 = mix(P.deep, '#3a1a2a', .3);
      s += `<path d="M84 430 L126 368 L148 384 L182 318 L214 372 L234 360 L256 384 L278 360 L298 372 L330 318 L364 384 L386 368 L428 430 L428 520 L84 520 Z" fill="${R1}"/>`
        + both('M182 318 L200 348 L192 344 L186 356 L178 346 L170 352 L166 344 Z', d => `<path d="${d}" fill="#ffe6d0"/>`)
        + both('M182 318 L214 372 L208 372 L184 330 Z', d => `<path d="${d}" fill="#ffb27a" opacity=".55"/>`)
        + `<path d="M84 458 L140 420 L190 440 L230 426 L256 438 L282 426 L322 440 L372 420 L428 458 L428 520 L84 520 Z" fill="${R2}"/>`;
      s += part('M168 520 L176 470 L196 446 L222 438 L236 426 L262 430 L290 428 L312 442 L332 446 L346 470 L352 520 Z', lin([[0, '#5a2a30'], [1, '#22101a']], 0, 426, 0, 520),
        { w: 4, inner: line('M196 446 L222 438 L236 426 L262 430 L290 428 L312 442 L332 446', 5, '#ff9e5e', .75) + line('M214 470 L226 492 M296 462 L306 486 M252 448 L248 470', 3, '#1a0a12', .7) });
      return s;
    },
    orli: P => {
      let s = `<rect x="70" y="80" width="372" height="440" fill="${lin([[0, P.dk], [.45, P.col], [1, '#ffe7a0']], 0, 96, 0, 480)}"/>`;
      for (let i = 0; i < 20; i++) { const a = i * 18 * Math.PI / 180, b = a + .16;
        s += `<path d="M256 250 L${f1(256 + Math.cos(a) * 340)} ${f1(250 + Math.sin(a) * 340)} L${f1(256 + Math.cos(b) * 340)} ${f1(250 + Math.sin(b) * 340)} Z" fill="#fff6d0" opacity=".26"/>`; }
      s += `<circle cx="256" cy="250" r="190" fill="${rad([[0, '#fffbea', .95], [.35, '#fff0b8', .6], [1, '#ffe08a', 0]], 256, 250, 190)}"/>`;
      // stene Logarske doline (modrikaste v daljavi) in oblaki
      const W1 = mix(P.trim, '#c9d6f2', .55), W2 = mix(P.trim, '#7f95c8', .35);
      s += `<path d="M84 300 L104 296 L118 318 L132 330 L148 372 L170 420 L196 470 L84 520 Z" fill="${W1}"/>`
        + `<path d="M428 290 L408 300 L392 326 L376 340 L360 384 L338 430 L316 476 L428 520 Z" fill="${W1}"/>`
        + `<path d="M84 360 L108 352 L130 384 L150 430 L176 480 L84 520 Z" fill="${W2}"/><path d="M428 350 L402 360 L382 394 L362 440 L338 486 L428 520 Z" fill="${W2}"/>`
        + line('M104 296 L118 318 L132 330 M408 300 L392 326 L376 340', 3, '#ffffff', .6);
      s += cloud(160, 476, 1.1, '#ffffff', .85) + cloud(366, 470, 1.2, '#ffffff', .85) + cloud(256, 512, 1.5, '#fffaf0') + cloud(120, 512, .9, '#fffaf0') + cloud(404, 514, .9, '#fffaf0')
        + cloud(310, 440, .6, '#ffffff', .6) + cloud(196, 430, .5, '#ffffff', .5);
      return s;
    }
  };

  /* ── živali (polna postava; svetloba od spredaj levo, obroba temna, da se vidijo tudi majhne) ── */
  function bear() {
    const FUR = '#6e4429', DK = '#3e2416', LT = '#b07a48', MUZ = '#c99a68';
    const fur = lin([[0, '#9a6538'], [.5, FUR], [1, DK]], 150, 170, 340, 450);
    const claws = (a, k) => a.map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${k})" d="M0 -4 C-8 -4.5 -15 -1 -18 7 C-12 3.5 -6 3 0 4 Z" fill="#eee0c0" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`).join('');
    // zadnja (daljna) prednja taca in zadnja noga: temnejši
    let s = part('M236 240 C220 228 200 222 182 226 C170 230 166 242 174 248 C190 252 208 256 228 264 Z', DK, { w: 4 })
      + claws([[175, 231, -12], [172, 240, 0], [175, 248, 12]], .8)
      + part('M298 402 C304 424 304 440 300 452 C294 458 264 458 260 452 C258 446 264 442 272 440 C278 430 280 418 278 404 Z', DK, { w: 4 });
    const BODY = 'M140 196 C150 188 164 182 178 180 C186 176 192 170 200 168 C200 156 212 150 222 156 C230 160 230 172 224 178 C240 182 262 194 278 212 C300 240 318 286 326 334 C334 376 336 404 328 426 C324 436 324 444 332 450 L334 456 L280 456 C274 452 276 444 284 440 C292 428 290 408 278 394 C260 378 244 352 236 324 C228 296 216 268 206 248 C198 238 188 234 178 234 C166 236 154 234 148 230 L176 222 L146 214 C142 210 140 204 140 196 Z';
    s += part('M146 214 L176 222 L148 230 Z', '#5a1e26', { w: 0 })
      + `<path d="M150 216 L156 216 L153 223 Z M152 229 L158 229 L156 223 Z" fill="#fffaf0"/>`;
    s += part(BODY, fur, { w: 4.5, rim: '#ffd27a', rw: 8, ro: .75,
      shadow: 'M286 210 C312 250 330 300 336 350 C340 400 338 440 340 470 L420 470 L420 200 Z', sc: DK, so: .55,
      inner: `<path d="M140 196 C150 188 164 182 178 180 C182 190 184 202 182 214 L176 222 L146 214 Z" fill="${MUZ}"/>`
        + `<path d="M232 330 C244 360 262 384 282 398 L278 394 C262 380 250 360 244 336 Z" fill="${LT}" opacity=".5"/>`
        + line('M264 218 C270 226 272 234 270 242 M282 236 C290 246 292 256 290 266 M298 262 C306 274 308 286 306 298 M246 214 C250 222 250 230 248 236', 3, DK, .6)
        + line('M302 340 C310 356 312 372 308 388 M290 300 C296 312 298 324 296 336', 3, DK, .5) });
    // oko, uho, smrček
    s += part('M206 160 C212 158 218 162 218 168 C214 172 208 172 205 168 Z', '#3a2016', { w: 0 })
      + `<circle cx="188" cy="194" r="5.5" fill="${OL}"/><circle cx="188" cy="194" r="4" fill="#5a3418"/><circle cx="188.5" cy="194.5" r="2.4" fill="#120c0a"/><circle cx="187" cy="192.6" r="1.2" fill="#fff"/>`
      + line('M178 186 Q188 180 198 186', 4)
      + part('M138 192 C142 186 150 186 152 192 C152 198 146 202 140 200 C137 198 137 195 138 192 Z', '#16100e', { w: 2.5 })
      + `<ellipse cx="143" cy="191" rx="3" ry="1.6" fill="#fff" opacity=".7"/>`;
    // bližnja prednja taca, dvignjena, s kremplji
    s += part('M248 262 C230 262 208 270 190 282 C178 288 166 292 160 300 C158 308 166 314 176 312 C188 308 202 306 216 306 C234 308 250 312 264 320 Z', fur,
      { w: 4.5, rim: '#ffd27a', rw: 7, ro: .7, inner: line('M200 292 C208 290 216 290 224 292', 3, DK, .5) })
      + claws([[165, 294, -14], [161, 303, 0], [166, 311, 16]], 1) + line('M176 296 L184 294 M176 306 L184 305', 2.5, '#3e2416', .6);
    return `<g transform="translate(14 8) scale(.97)">${s}</g>`;
  }

  function wolf() {
    const FUR = '#8794b0', DK = '#4a5672', PALE = '#eef2f8';
    const fur = lin([[0, '#c8d2e4'], [.45, FUR], [1, DK]], 220, 180, 380, 470);
    // daljna prednja noga
    let s = part('M284 378 L306 384 L308 454 C310 462 304 466 296 466 L284 466 Z', DK, { w: 4 });
    // telo (sedi): vrat, hrbet, stegno, prednji nogi, košat ovratnik
    const BODY = 'M318 204 C338 230 354 270 364 314 C374 352 390 384 388 424 C386 448 372 460 356 464 L312 464 C300 464 298 454 308 452 L324 450 C336 436 338 410 322 394 C308 382 294 378 286 378 L282 452 C284 462 278 466 268 466 L240 466 C230 466 230 456 240 454 L250 452 C248 420 244 384 238 360 C228 336 222 314 226 296 L218 290 L228 282 L220 272 L234 268 L228 258 L244 254 C254 244 266 236 278 226 Z';
    s += part(BODY, fur, { w: 4.5, rim: '#ffffff', rw: 10, ro: .7, rx: 5, ry: 2,
      shadow: 'M318 200 C340 236 356 280 366 324 C378 370 392 410 396 460 L430 460 L430 190 Z', sc: DK, so: .6,
      inner: `<path d="M244 254 C252 270 240 300 240 330 C242 360 250 400 256 430 L268 430 C266 390 262 350 266 316 C268 290 276 266 288 250 Z" fill="${PALE}" opacity=".9"/>`
        + line('M324 446 C346 428 352 396 338 368 C330 356 320 350 308 346', 3.5, DK, .7)
        + line('M332 262 C340 276 342 290 338 302 M348 314 C354 330 356 346 352 360 M362 372 C368 388 368 404 364 418', 3, DK, .5)
        + line('M238 282 L228 288 M236 304 L228 310 M238 326 L230 332', 3, '#ffffff', .55)
        + line('M246 458 L246 464 M256 458 L256 464 M316 456 L316 462', 2, OL, .6) });
    // glava v profilu (risana vodoravno, nato dvignjena: volk tuli v luno)
    const HEAD = 'M-118 4 C-104 -2 -80 -6 -62 -8 C-54 -14 -50 -22 -42 -28 C-30 -34 -14 -36 0 -32 C10 -28 16 -18 18 -6 C22 6 20 16 14 22 L20 30 L6 32 L10 42 L-4 40 L-6 50 L-18 42 L-26 48 C-46 40 -66 32 -86 26 C-96 24 -104 22 -108 20 L-66 12 L-114 12 C-118 10 -120 7 -118 4 Z';
    let h = part('M-114 12 L-66 12 L-108 20 Z', '#4a1e2a', { w: 0 })
      + part('M-36 -26 C-32 -48 -22 -66 -10 -78 C-2 -62 4 -44 6 -26 Z', lin([[0, '#c8d2e4'], [1, FUR]], 0, 0, 1, 1, false), { w: 4,
        inner: `<path d="M-28 -28 C-24 -44 -18 -56 -10 -66 C-6 -54 -4 -42 -2 -28 Z" fill="${DK}"/>` });
    h += part(HEAD, lin([[0, '#dbe2ee'], [.55, FUR], [1, DK]], 0, 0, 1, 1, false), { w: 4.5, rim: '#ffffff', rw: 8, ro: .65, rx: 2, ry: 4,
      inner: `<path d="M-108 20 C-90 26 -60 34 -26 48 L-6 50 L-4 40 C-30 36 -60 28 -86 20 C-96 18 -104 18 -108 20 Z" fill="${PALE}"/>`
        + `<path d="M-62 -8 C-54 -14 -50 -22 -42 -28 C-40 -18 -46 -10 -56 -4 Z" fill="${DK}" opacity=".45"/>`
        + `<path d="M-40 4 C-30 -2 -14 -2 -2 6 C-8 14 -20 18 -34 16 Z" fill="${DK}" opacity=".35"/>`
        + line('M-6 -14 C2 -6 4 4 0 14 M-20 18 C-12 24 -6 30 -6 38', 2.5, DK, .5) });
    h += `<path d="M-54 -12 Q-44 -22 -30 -18 Q-40 -8 -54 -12 Z" fill="#ffd36a" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>` + line('M-52 -13 Q-42 -15 -32 -18', 2.5)
      + line('M-60 -18 Q-46 -30 -30 -26', 3.5)
      + part('M-122 0 C-120 -6 -112 -6 -108 -2 C-106 4 -110 9 -116 9 C-121 8 -123 4 -122 0 Z', '#14111a', { w: 2 })
      + line('M-100 8 L-80 6 M-98 2 L-84 0', 1.5, DK, .5);
    s += `<g transform="translate(298 226) rotate(36) scale(1.12)">${h}</g>`;
    // košat rep ob tleh
    s += part('M356 460 C378 466 396 458 404 442 C402 464 390 480 366 484 C336 488 304 484 284 478 C306 476 332 472 356 460 Z', fur, { w: 4, rim: '#ffffff', rw: 6, ro: .5,
      inner: `<path d="M284 478 C298 484 312 486 326 484 C308 480 298 478 284 478 Z" fill="${PALE}"/>` });
    return `<g transform="translate(-16 -4)">${s}</g>`;
  }

  function chamois() {
    const COAT = '#4a2e1f', DK = '#2a1a12', CREAM = '#f1e4cc', HORN = '#1e1618';
    const coat = lin([[0, '#7a5034'], [.5, COAT], [1, DK]], 150, 220, 360, 440);
    // daljni nogi
    let s = part('M238 360 L244 420 L248 434 L234 434 L232 420 L226 362 Z', DK, { w: 3.5 })
      + part('M322 360 L326 384 L330 420 L334 434 L320 434 L318 422 L312 384 L310 362 Z', DK, { w: 3.5 });
    // rogovi: pokonci, konica zavita nazaj kot kljuka
    const HORNP = (x, k) => `M${x} 226 C${x - 2} 210 ${x - 2} 196 ${x + 2} 184 C${x + 6} 172 ${x + 16} 170 ${x + 22} 178 C${x + 26} 184 ${x + 24} 194 ${x + 18} 198 C${x + 18 * k} 190 ${x + 16} 184 ${x + 12} 184 C${x + 8} 186 ${x + 8} 198 ${x + 10} 226 Z`;
    s += part(HORNP(194, 1), HORN, { w: 3 }) + part(HORNP(184, 1), '#2e2426', { w: 3.5, inner: line('M182 214 L192 212 M182 204 L191 202 M183 194 L192 192', 2, '#6a5a5c') });
    const BODY = 'M146 262 C156 248 170 232 182 224 C190 220 198 220 204 226 C214 244 226 276 244 292 C276 296 310 294 334 298 C352 302 362 316 360 336 C358 352 352 366 350 380 L352 420 L356 434 L342 434 L340 422 L336 384 C334 370 328 364 320 362 C290 366 260 366 236 360 L232 420 L234 434 L220 434 L220 420 L218 368 C212 350 206 334 204 318 C198 298 192 282 184 272 C172 270 160 270 152 268 C148 267 145 265 146 262 Z';
    s += part(BODY, coat, { w: 4, rim: '#ffcf8a', rw: 8, ro: .75,
      shadow: 'M240 340 C280 356 330 356 366 340 L366 380 L240 380 Z', sc: DK, so: .6,
      inner: `<path d="M146 262 C156 248 170 232 182 224 C190 220 198 220 204 226 C206 236 204 248 198 256 C190 266 180 272 168 272 C158 272 150 268 146 262 Z" fill="${CREAM}"/>`
        + `<path d="M190 222 C186 230 186 238 182 246 C176 256 168 264 158 270 L152 268 C160 258 166 248 170 238 C174 230 178 224 184 222 Z" fill="${DK}"/>`
        + `<path d="M196 264 C204 280 210 300 212 320 C206 300 200 284 190 270 Z" fill="${CREAM}" opacity=".85"/>`
        + `<path d="M338 300 C350 304 358 314 358 326 L344 330 C344 318 342 308 338 300 Z" fill="${mix(CREAM, COAT, .35)}"/>`
        + line('M244 292 C270 300 300 300 330 300', 4, '#2a1a12', .55) });
    // uho
    s += part('M202 230 C210 220 222 212 234 210 C230 220 220 230 206 236 Z', coat, { w: 3, inner: `<path d="M206 230 C214 222 222 216 230 214 C226 222 218 228 208 232 Z" fill="#c99a78"/>` });
    // oko in smrček
    s += `<circle cx="180" cy="240" r="5.5" fill="${OL}"/><circle cx="180" cy="240" r="4" fill="#d8893a"/><circle cx="180.5" cy="240.5" r="2.3" fill="#120c0a"/><circle cx="179" cy="238.6" r="1.2" fill="#fff"/>`
      + `<ellipse cx="150" cy="260" rx="3.5" ry="2.5" fill="${DK}"/>` + `<path d="M356 312 C364 308 370 312 368 320 C364 318 360 316 356 316 Z" fill="${DK}"/>`
      + line('M222 432 L236 432 M342 432 L356 432', 3, '#0d0809');
    return `<g transform="translate(8 0) scale(.98)">${s}</g>`;
  }

  function eagle() {
    const BR = '#5e3a20', DK = '#3a2213', LT = '#a8784a', GOLD = '#e8b852', BEAK = '#f4c542';
    /* pero: od korena (x, y) pod kotom a, dolžina L, polovična širina w; koničasta, steblo */
    const fe = (x, y, a, L, w, c) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 ${-w * .5} C${L * .4} ${-w * 1.1} ${L * .85} ${-w * .9} ${L} ${w * .15} C${L * .85} ${w * .8} ${L * .4} ${w * 1.05} 0 ${w * .5} Z" fill="${c}" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<path d="M${L * .1} 0 L${L * .86} ${w * .1}" stroke="${mix(c, '#ffffff', .25)}" stroke-width="2" stroke-linecap="round"/></g>`;
    const wing = () => {
      let w = '';
      // primarna peresa (dolga, razprta navzven in navzgor)
      [[200, 108], [212, 116], [224, 120], [236, 118], [248, 110], [260, 98], [272, 84]].forEach(([a, L], i) => w += fe(178, 206, a, L, 14, i % 2 ? DK : BR));
      // sekundarna peresa
      [[146, 226, 150, 66], [166, 244, 140, 70], [188, 258, 128, 68], [210, 270, 116, 60]].forEach(([x, y, a, L], i) => w += fe(x, y, a, L, 15, i % 2 ? BR : DK));
      w += part('M252 264 C238 236 214 204 190 178 C176 166 158 166 146 178 C134 192 136 212 150 224 Q156 242 168 236 Q174 254 188 248 Q194 266 208 260 Q214 278 228 272 L236 296 Z', BR, {
        w: 4, hi: 'M146 196 C154 178 174 172 192 184 C212 204 230 230 244 256 L236 264 C220 238 202 212 184 198 C174 190 160 192 152 206 Z', hc: LT, ho: .8,
        inner: line('M164 214 Q172 222 180 214 Q188 222 196 214 M178 236 Q186 244 194 236 Q202 244 210 236 Q218 244 226 236 M196 256 Q204 264 212 256 Q220 264 228 256', 2.5, DK) });
      return w;
    };
    let s = [64, 76, 90, 104, 116].map((a, i) => fe(256, 368, a, 96, 15, i % 2 ? BR : DK)).join('');
    s += wing() + `<g transform="matrix(-1 0 0 1 512 0)">${wing()}</g>`;
    // noge s krempljami
    s += both('M226 398 L206 422 M229 402 L222 432 M233 400 L250 426', d => line(d, 12) + line(d, 6, BEAK))
      + both('M206 422 Q196 426 198 436 M222 432 Q214 438 218 446 M250 426 Q248 436 254 440', d => line(d, 5, '#1a1214') + line(d, 2, '#d8d0c4'));
    s += both('M220 352 C232 348 246 356 248 372 C250 390 240 404 228 404 C214 404 206 390 208 374 C209 362 212 355 220 352 Z', d => part(d, BR, { w: 4, shadow: 'M232 340 L260 340 L260 410 L232 410 Z', sc: DK,
      inner: line('M214 372 Q220 378 226 372 Q232 378 238 372 M214 388 Q220 394 226 388 Q232 394 238 388', 2, LT) }));
    // telo
    s += part('M256 222 C286 222 304 250 306 290 C308 336 290 374 256 396 C222 374 204 336 206 290 C208 250 226 222 256 222 Z', lin([[0, '#7a4e2c'], [1, DK]], 220, 230, 300, 390), {
      w: 4, shadow: 'M284 214 C312 244 322 300 312 344 C302 382 280 404 256 408 L340 408 L340 214 Z', sc: DK, so: .6,
      inner: [[244, 276], [268, 276], [232, 300], [256, 300], [280, 300], [244, 324], [268, 324], [256, 348]].map(([x, y]) => line(`M${x - 10} ${y - 4} Q${x} ${y + 8} ${x + 10} ${y - 4}`, 3, LT)).join('') });
    // glava v profilu (gleda levo): zlat tilnik, ukrivljen kljun, ostra obrv
    s += part('M232 258 C224 240 220 226 222 214 C214 206 212 194 216 184 C220 166 238 152 258 152 C282 152 302 170 302 196 C302 220 292 240 286 258 L276 250 L268 262 L258 252 L248 262 L240 252 Z', '#7a4a26', {
      w: 4, inner: `<path d="M226 168 C236 150 262 142 284 150 C306 160 312 192 304 222 C298 242 290 256 284 266 L340 266 L340 130 L226 130 Z" fill="${GOLD}"/>`
        + `<path d="M262 150 C276 172 280 200 276 232 C274 246 270 256 266 264 L270 266 C278 250 284 226 284 200 C284 178 276 160 262 150 Z" fill="${mix(GOLD, '#8a5606', .35)}" opacity=".7"/>`
        + `<path d="M296 178 C304 198 304 222 294 244 L330 244 L330 178 Z" fill="${mix(GOLD, '#8a5606', .3)}"/>`
        + line('M270 168 L278 176 M282 186 L290 194 M276 206 L284 214', 2.5, mix(GOLD, '#8a5606', .5)) });
    s += part('M226 178 C212 174 196 178 188 190 C182 200 183 212 189 219 C191 211 195 206 201 205 C209 207 217 208 228 206 Z', BEAK, {
      w: 4, shadow: 'M180 204 C192 200 212 202 232 200 L232 222 L180 222 Z', sc: '#d99a22', hi: 'M200 182 C208 178 218 178 224 180 L222 186 C214 184 206 184 200 186 Z', hc: '#fff0b0' })
      + part('M227 204 C217 210 207 211 201 208 C205 216 214 219 226 216 Z', '#e0ac2c', { w: 3 })
      + `<ellipse cx="214" cy="187" rx="4" ry="2.5" fill="${OL}"/>` + line('M226 206 Q236 210 246 204', 3);
    s += `<circle cx="244" cy="186" r="10" fill="${OL}"/><circle cx="244" cy="186" r="8" fill="#f2b347"/><circle cx="242.5" cy="186.5" r="4.5" fill="#120c0a"/><circle cx="240.5" cy="183.5" r="2" fill="#fff"/>`
      + part('M220 176 C232 164 254 160 268 168 L264 178 C252 172 238 174 228 184 Z', '#2e1c10', { w: 2.5 });
    return `<g transform="translate(0 4)">${s}</g>`;
  }
  const ANIMAL = { medvedi: bear, volkovi: wolf, gamsi: chamois, orli: eagle };

  /* ── venec za ščitom: hrastovo listje z želodi (Medvedi), lovor (drugi); planike pri Gamsih, zvezdice pri Volkovih ── */
  const LEAF = {
    hrast: 'M0 0 C4 -6 8 -10 12 -8 C14 -14 20 -16 22 -10 C26 -16 32 -14 32 -8 C38 -10 42 -4 38 0 C42 4 38 10 32 8 C32 14 26 16 22 10 C20 16 14 14 12 8 C8 10 4 6 0 0 Z',
    lovor: 'M0 0 C8 -10 24 -12 38 -1 C24 10 8 9 0 0 Z'
  };
  function wreath(k, P) {
    const M = P.metal, lg = metal(M, 0, 0, 1, 1, false), oak = k === 'medvedi';
    const p0 = [232, 520], p1 = [30, 486], p2 = [52, 206];
    const q = t => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
    const dq = t => [2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1])];
    let g = line(`M${p0[0]} ${p0[1]} Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`, 10) + line(`M${p0[0]} ${p0[1]} Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`, 5, shade(M, .2));
    const N = 13;
    for (let i = 0; i < N; i++) {
      const t = .1 + i * (.88 / (N - 1)), [x, y] = q(t), [dx, dy] = dq(t), a = Math.atan2(dy, dx) * 180 / Math.PI;
      const side = i % 2 ? -1 : 1, sc = .82 + t * .3;
      g += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a + side * 42)}) scale(${f1(sc)})"><path d="${oak ? LEAF.hrast : LEAF.lovor}" fill="${lg}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
        + `<path d="M3 0 L${oak ? 34 : 32} 0" stroke="${shade(M, .35)}" stroke-width="1.8" stroke-linecap="round"/></g>`;
      if (oak && i % 4 === 2) g += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a - side * 70)})"><path d="M10 -7 C22 -8 28 -4 28 0 C28 4 22 8 10 7 Z" fill="#c98a3c" stroke="${OL}" stroke-width="3"/><path d="M4 -9 C12 -10 14 -6 14 0 C14 6 12 10 4 9 C0 6 0 -6 4 -9 Z" fill="#7a5236" stroke="${OL}" stroke-width="3"/></g>`;
      if (k === 'gamsi' && i % 4 === 1) { const [ex, ey] = [x + Math.cos((a - side * 80) * Math.PI / 180) * 18, y + Math.sin((a - side * 80) * Math.PI / 180) * 18];
        g += `<g transform="translate(${f1(ex)} ${f1(ey)})">` + [0, 1, 2, 3, 4, 5, 6, 7].map(j => `<path d="M0 0 C-3 -6 -2 -13 0 -15 C2 -13 3 -6 0 0 Z" fill="#fbf7ef" stroke="${OL}" stroke-width="1.8" transform="rotate(${j * 45})"/>`).join('')
          + `<circle r="4.5" fill="#f4d24a" stroke="${OL}" stroke-width="1.8"/></g>`; }
      if (k === 'volkovi' && i % 4 === 3) { const [ex, ey] = [x + Math.cos((a - side * 80) * Math.PI / 180) * 20, y + Math.sin((a - side * 80) * Math.PI / 180) * 20]; g += sparkle(f1(ex), f1(ey), 8, '#f4f8ff'); }
    }
    return g + `<g transform="matrix(-1 0 0 1 512 0)">${g}</g>`;
  }

  /* ── brušen dragi kamen v okovju (zgoraj) ── */
  function gemTop(P) {
    const M = P.metal, mg = metal(M, 150, 20, 362, 110), c = P.gem, cx = 256, cy = 66, rx = 25, ry = 30;
    let s = `<circle cx="${cx}" cy="${cy}" r="62" fill="${rad([[0, light(c, .5), .7], [.5, c, .25], [1, c, 0]], cx, cy, 62)}"/>`;
    // okrasni zavoji okovja
    s += both('M232 82 C214 60 186 54 164 66 C154 72 154 84 164 88 C176 76 198 76 216 96 Z', d => part(d, mg, { w: 4 }))
      + both('M168 76 C158 88 162 102 174 104 C170 94 174 86 182 82 Z', d => part(d, mg, { w: 3.5 }))
      + part('M256 0 L261.5 12 L274 13.5 L264.5 22 L267 34 L256 28 L245 34 L247.5 22 L238 13.5 L250.5 12 Z', mg, { w: 3.5 });
    s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx + 9}" ry="${ry + 9}" fill="${mg}" stroke="${OL}" stroke-width="4.5"/>`
      + [0, 1, 2, 3, 4, 5, 6, 7].map(j => { const a = j * Math.PI / 4; return `<circle cx="${f1(cx + Math.cos(a) * (rx + 9))}" cy="${f1(cy + Math.sin(a) * (ry + 9))}" r="3.2" fill="${light(M, .6)}" stroke="${OL}" stroke-width="1.5"/>`; }).join('');
    // brušene ploskve: svetlejše zgoraj levo, temnejše spodaj desno
    const N = 8, out = [], inn = [];
    for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + (i + .5) * 2 * Math.PI / N;
      out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); inn.push([cx - 2 + rx * .5 * Math.cos(a), cy - 3 + ry * .5 * Math.sin(a)]); }
    const pt = p => `${f1(p[0])} ${f1(p[1])}`;
    for (let i = 0; i < N; i++) { const j = (i + 1) % N, am = -Math.PI / 2 + (i + 1) * 2 * Math.PI / N, t = Math.cos(am + Math.PI * .75);
      s += `<path d="M${pt(out[i])} L${pt(out[j])} L${pt(inn[j])} L${pt(inn[i])} Z" fill="${t > 0 ? mix(c, '#ffffff', t * .55) : mix(c, '#1a0a20', -t * .5)}" stroke="${shade(c, .4)}" stroke-width=".8"/>`; }
    s += `<path d="M${inn.map(pt).join(' L')} Z" fill="${lin([[0, light(c, .65)], [1, c]], 0, 0, 1, 1, false)}" stroke="${shade(c, .3)}" stroke-width=".8"/>`
      + `<path d="M${out.map(pt).join(' L')} Z" fill="none" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<path d="M${pt(inn[6])} L${pt(inn[7])} L${pt(inn[0])}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".85"/>`
      + sparkle(246, 52, 7, '#ffffff') + sparkle(212, 30, 6, '#fffbe6', .9) + sparkle(302, 34, 5, '#fffbe6', .9);
    return s;
  }

  /* ── svilen trak z imenom ── */
  function ribbon(P, text) {
    const R = P.ribbon, id = nid('gbt'), rg = lin([[0, light(R, .45)], [.35, R], [1, shade(R, .3)]], 0, 0, 0, 1, false);
    let s = both('M112 484 L40 490 L64 516 L38 544 L116 536 Z', d => part(d, lin([[0, shade(R, .15)], [1, shade(R, .45)]], 0, 0, 0, 1, false), { w: 4.5 }))
      + both('M94 470 L116 484 L116 536 L94 524 Z', d => part(d, shade(R, .6), { w: 4 }));
    s += part('M92 468 Q256 530 420 468 L420 522 Q256 584 92 522 Z', rg, { w: 5,
      inner: line('M92 476 Q256 538 420 476', 2, shade(R, .35), .7) + line('M92 514 Q256 576 420 514', 2, shade(R, .35), .7)
        + `<path d="M92 468 Q256 530 420 468 L420 474 Q256 536 92 474 Z" fill="#fff" opacity=".35"/>` })
      + `<path id="${id}" d="M92 507 Q256 569 420 507" fill="none"/>`;
    const fs = text.length > 8 ? 28 : 34, ls = text.length > 8 ? 2 : 5, sh = P.ink === P.ink.toLowerCase() && hex(P.ink).reduce((a, b) => a + b) > 450 ? '#0b1a44' : '#ffffff';
    const tx = (fill, dy, op) => `<text font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${fs}" letter-spacing="${ls}" fill="${fill}" text-anchor="middle"${dy ? ` transform="translate(0 ${dy})"` : ''}${op ? ` opacity="${op}"` : ''}><textPath href="#${id}" xlink:href="#${id}" startOffset="50%">${text}</textPath></text>`;
    return s + tx(sh, 2, .45) + tx(P.ink);
  }

  function draw(k, o = {}) {
    const P = H[k];
    if (!P) return '';
    DEFS = [];
    const fc = clip(SH), mg = metal(P.metal), mgd = P.enamel ? lin([[0, light(P.enamel, .25)], [.5, P.enamel], [1, shade(P.enamel, .35)]], 70, 80, 442, 520) : metal(shade(P.metal, .22));
    let s = wreath(k, P);
    // senca ščita na vencu, nato polje s pokrajino in živaljo
    s += `<path d="${SH}" fill="${OL}" transform="translate(4 8)" opacity=".35"/>`
      + `<g clip-path="${fc}">${scenes[k](P)}`
      + `<path d="${SH}" fill="none" stroke="#000" stroke-width="40" opacity=".22"/>`   // senca roba na polju (globina)
      + ANIMAL[k]()
      + `<path d="M84 112 Q172 134 256 98 L256 124 Q170 156 96 138 Z" fill="#ffffff" opacity=".1"/></g>`;
    // kovinski rob: zunanja polovica svetla, notranja temnejša (prirezan rob), zakovice
    s += `<path d="${SH}" fill="none" stroke="${OL}" stroke-width="34" stroke-linejoin="round"/>`
      + `<path d="${SH}" fill="none" stroke="${mg}" stroke-width="26" stroke-linejoin="round"/>`
      + `<g clip-path="${fc}"><path d="${SH}" fill="none" stroke="${OL}" stroke-width="30"/><path d="${SH}" fill="none" stroke="${mgd}" stroke-width="25"/></g>`
      + `<path d="${SH}" fill="none" stroke="${light(P.metal, .75)}" stroke-width="1.6" opacity=".9"/>`
      + `<path d="${SH}" fill="none" stroke="${OL}" stroke-width="10" stroke-linecap="round" stroke-dasharray="0.1 44" stroke-dashoffset="12" opacity=".7"/>`
      + `<path d="${SH}" fill="none" stroke="${light(P.metal, .3)}" stroke-width="7" stroke-linecap="round" stroke-dasharray="0.1 44" stroke-dashoffset="12"/>`
      + `<path d="${SH}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="0.1 44" stroke-dashoffset="12" transform="translate(-1.2 -1.2)" opacity=".9"/>`;
    // okrasni konci v kotih in na konici
    s += both('M84 112 C70 104 62 92 66 80 C72 90 82 94 94 94 Z', d => part(d, mg, { w: 3.5 }))
      + [[64, 78], [448, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8.5" fill="${mg}" stroke="${OL}" stroke-width="3.5"/><circle cx="${x - 2.5}" cy="${y - 2.5}" r="2.5" fill="#fff" opacity=".8"/>`).join('')
      + part('M256 494 C265 501 268 511 256 522 C244 511 247 501 256 494 Z', mg, { w: 3.5 });
    if (o.kamen !== false) s += gemTop(P);
    const withRibbon = o.trak !== false;
    if (withRibbon) s += ribbon(P, (o.napis || P.name).toUpperCase());
    return `<svg viewBox="0 0 512 ${withRibbon ? 600 : 526}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"${o.cls ? ` class="${o.cls}"` : ''} role="img" aria-label="Grb hiše ${P.name}"><defs>${DEFS.join('')}</defs>${s}</svg>`;
  }

  window.Grbi = { draw, HISE: H };
})();
