/* Grbi čarovniških hiš (Nino, 9. 12. 2026: »rabim grb za vsako hišo, za risbe in prikaz povsod na Brihti«).

   Izvirni grbi (ne posnemajo grbov iz drugih zgodb): ščit v barvi hiše z obrobo v barvi okrasja,
   na njem glava živali hiše in pokrajina doma, zgoraj dragi kamen hiše, spodaj trak z imenom.
     Medvedi: medved, stari hrast in kočevski gozd, jantar.
     Volkovi: volk, polna luna in Snežnik, mesečev kamen.
     Gamsi:   gams, sončni zahod za tremi vrhovi, rubin.
     Orli:    planinski orel, sončni žarki in oblaki nad Logarsko dolino, sončni kamen.

   Grbi.draw(hisa, o) → '<svg …>'   (hisa: 'medvedi' | 'volkovi' | 'gamsi' | 'orli')
     o.trak = false   brez traku z imenom (manjši prikazi), o.napis = 'besedilo na traku'
     o.kamen = false  brez dragega kamna zgoraj, o.cls = razred za <svg>
   Platno: viewBox 0 0 512 600 (s trakom) ali 0 0 512 526 (brez traku).
   Datoteke za druge risbe in tisk (SVG in PNG 1024 px, prozorno ozadje) so v mapi grbi/;
   po spremembi risbe jih izdela gamifikacija/izvozi-grbe.sh (lokalno).
   Slog je isti kot pri liku (lik.html): temna obroba, senca na desni, odsev zgoraj levo. */
(function () {
  const OL = '#3a2a3a';
  let uid = 0;
  const hex = c => { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const shade = c => mix(c, '#2a1430', .28), light = c => mix(c, '#ffffff', .38);
  /* zrcali pot čez sredino (x → 512 − x); poti imajo samo absolutne pare »x y« */
  const mir = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${512 - +x} ${y}`);
  const both = (d, f) => f(d, false) + f(mir(d), true);
  function part(d, fill, o = {}) {
    const w = o.w == null ? 5 : o.w;
    const edge = w ? ` stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : '';
    let s = `<path d="${d}" fill="${fill}"${edge}/>`;
    if (o.shadow || o.hi || o.inner || o.cres) {
      const id = 'gb' + (++uid);
      s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`
         + (o.cres ? `<rect x="0" y="0" width="512" height="600" fill="${o.sc || shade(fill)}"/><path d="${d}" transform="translate(${-o.cres} ${-o.cres})" fill="${fill}"/>` : '')
         + (o.shadow ? `<path d="${o.shadow}" fill="${o.sc || shade(fill)}"/>` : '')
         + (o.hi ? `<path d="${o.hi}" fill="${light(fill)}" opacity=".75"/>` : '') + (o.inner || '')
         + `</g>` + (w ? `<path d="${d}" fill="none"${edge}/>` : '');
    }
    return s;
  }
  const line = (d, w = 3, c = OL) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const sparkle = (x, y, r, c = '#fff8d6') => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z" fill="${c}"/>`;
  const eye = (x, y, iris, r = 10) => `<circle cx="${x}" cy="${y}" r="${r + 2}" fill="${OL}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${iris}"/>`
    + `<circle cx="${x}" cy="${y + 1}" r="${r * .52}" fill="#1c1418"/><circle cx="${x - r * .35}" cy="${y - r * .38}" r="${r * .32}" fill="#fff"/>`;

  /* ── barve hiš (ujemajo se z lik.html: HOUSES in HPAL) ── */
  const H = {
    medvedi: { name: 'Medvedi', col: '#2f7d4a', lt: '#58a872', dk: '#1f5934', deep: '#12371f', trim: '#e8a33a', metal: '#e9b44c', gem: '#f0a030', ribbon: '#e8a33a', ink: '#12371f' },
    volkovi: { name: 'Volkovi', col: '#2c4a8c', lt: '#5477c2', dk: '#1d3266', deep: '#0f1d3f', trim: '#c9d3de', metal: '#dfe6ee', gem: '#cfe3ff', ribbon: '#d6dee8', ink: '#0f1d3f' },
    gamsi:   { name: 'Gamsi', col: '#b8323a', lt: '#dc5d63', dk: '#8b1f27', deep: '#561016', trim: '#f4c542', metal: '#f4c542', gem: '#e0314b', ribbon: '#f4c542', ink: '#561016' },
    orli:    { name: 'Orli', col: '#e0aa24', lt: '#f4cb5c', dk: '#c9860f', deep: '#8a5606', trim: '#2a4fa8', metal: '#f7d86a', gem: '#ffb02e', ribbon: '#2a4fa8', ink: '#f7d86a' }
  };

  /* ── ščit ── */
  const SH = 'M84 112 Q172 134 256 98 Q340 134 428 112 L428 268 C428 386 352 460 256 506 C160 460 84 386 84 268 Z';

  /* ── pokrajine (v ščitu, za živaljo) ── */
  function oakLeaf(x, y, a, c) {
    return `<g transform="translate(${x} ${y}) rotate(${a})">` + part('M0 0 C-6 -6 -14 -4 -12 -12 C-20 -14 -20 -22 -12 -24 C-18 -32 -12 -38 -4 -34 C-2 -44 8 -44 8 -34 C16 -38 22 -32 16 -24 C24 -22 24 -14 16 -12 C18 -4 10 -6 4 0 Z', c, { w: 3 })
      + line('M0 -2 L2 -34', 2, shade(c)) + `</g>`;
  }
  function acorn(x, y, a) {
    return `<g transform="translate(${x} ${y}) rotate(${a})">` + part('M-9 0 C-10 12 -4 20 0 22 C4 20 10 12 9 0 Z', '#c98a3c', { w: 3 })
      + part('M-12 2 C-12 -8 12 -8 12 2 Z', '#7a5236', { w: 3 }) + line('M0 -6 L2 -12', 3, '#7a5236') + `</g>`;
  }
  const scenes = {
    medvedi: P => {
      let s = `<path d="M128 300 C96 282 104 228 140 218 C130 176 172 146 210 160 C222 124 290 122 304 158 C340 144 382 172 374 212 C410 222 414 280 382 300 Z" fill="${P.lt}" opacity=".32"/>`;
      // kočevski gozd: smreke
      const pine = (x, h, c) => `<path d="M${x} ${500 - h} L${x - 24} ${500 - h * .45} L${x - 12} ${500 - h * .45} L${x - 30} ${500} L${x + 30} ${500} L${x + 12} ${500 - h * .45} L${x + 24} ${500 - h * .45} Z" fill="${c}"/>`;
      s += [[92, 118], [134, 92], [176, 112], [218, 84], [294, 84], [336, 112], [378, 92], [420, 118]].map(([x, h]) => pine(x, h, mix(P.dk, P.col, .3))).join('');
      s += [[112, 74], [156, 62], [356, 62], [400, 74]].map(([x, h]) => pine(x, h, P.deep)).join('');
      // hrastovi listi in želodi v zgornjih kotih
      s += oakLeaf(128, 176, -40, P.lt) + oakLeaf(150, 160, 10, P.lt) + acorn(140, 190, -20)
         + oakLeaf(384, 176, 40, P.lt) + oakLeaf(362, 160, -10, P.lt) + acorn(372, 190, 20);
      return s;
    },
    volkovi: P => {
      let s = `<circle cx="256" cy="246" r="128" fill="#e8f0ff" opacity=".18"/><circle cx="256" cy="246" r="104" fill="#e8f0ff" opacity=".22"/>`
        + `<circle cx="214" cy="196" r="12" fill="#e8f0ff" opacity=".22"/><circle cx="300" cy="178" r="8" fill="#e8f0ff" opacity=".22"/>`;
      s += [[128, 176, 7], [386, 168, 8], [118, 268, 5], [398, 262, 6], [164, 140, 5], [350, 136, 5], [404, 214, 4], [110, 222, 4]].map(([x, y, r]) => sparkle(x, y, r, '#eef3ff')).join('');
      // Snežnik: zaobljen gorski hrbet, sneg na vrhu
      s += `<path d="M84 452 C120 420 150 404 186 408 C214 380 236 366 262 368 C296 370 322 392 344 410 C372 404 400 418 428 440 L428 520 L84 520 Z" fill="${mix(P.col, '#ffffff', .12)}"/>`
        + `<path d="M226 378 C240 368 252 366 262 368 C280 369 296 376 310 386 C296 384 286 392 276 386 C266 394 256 384 246 392 C240 384 232 388 226 378 Z" fill="#f4f8ff"/>`
        + `<path d="M84 478 C140 446 200 452 256 470 C312 452 372 446 428 478 L428 520 L84 520 Z" fill="${P.deep}"/>`;
      return s;
    },
    gamsi: P => {
      let s = `<circle cx="256" cy="430" r="150" fill="#ffcf5a" opacity=".22"/><circle cx="256" cy="430" r="110" fill="#ffcf5a" opacity=".3"/>`;
      for (let i = 0; i < 9; i++) { const a = (-160 + i * 17.5) * Math.PI / 180, b = a + .07;
        s += `<path d="M256 430 L${(256 + Math.cos(a - .05) * 300).toFixed(1)} ${(430 + Math.sin(a - .05) * 300).toFixed(1)} L${(256 + Math.cos(b) * 300).toFixed(1)} ${(430 + Math.sin(b) * 300).toFixed(1)} Z" fill="#ffe08a" opacity=".16"/>`; }
      // trije vrhovi pod soncem (skalni greben), sneg na vrhovih
      const R = mix(P.deep, '#4a3a4a', .45);
      s += `<path d="M84 470 L120 430 L146 444 L176 392 L206 430 L230 420 L256 440 L282 420 L306 430 L336 392 L366 444 L392 430 L428 470 L428 520 L84 520 Z" fill="${R}"/>`
        + both('M176 392 L190 416 L182 413 L176 423 L169 413 L162 418 Z', d => `<path d="${d}" fill="#fbf4f0"/>`)
        + `<path d="M84 494 L150 462 L204 480 L256 456 L308 480 L362 462 L428 494 L428 520 L84 520 Z" fill="${P.deep}"/>`;
      return s;
    },
    orli: P => {
      let s = '';
      for (let i = 0; i < 18; i++) { const a = i * 20 * Math.PI / 180, b = a + .17;
        s += `<path d="M256 236 L${(256 + Math.cos(a) * 330).toFixed(1)} ${(236 + Math.sin(a) * 330).toFixed(1)} L${(256 + Math.cos(b) * 330).toFixed(1)} ${(236 + Math.sin(b) * 330).toFixed(1)} Z" fill="#fff6d0" opacity=".28"/>`; }
      s += `<circle cx="256" cy="236" r="96" fill="#fff6d0" opacity=".3"/>`;
      // oblaki nad dolino
      const cloud = (x, y, k, c) => `<path d="M${x - 70 * k} ${y} C${x - 84 * k} ${y - 26 * k} ${x - 52 * k} ${y - 40 * k} ${x - 36 * k} ${y - 26 * k} C${x - 30 * k} ${y - 56 * k} ${x + 14 * k} ${y - 60 * k} ${x + 22 * k} ${y - 32 * k} C${x + 44 * k} ${y - 48 * k} ${x + 80 * k} ${y - 30 * k} ${x + 70 * k} ${y} Z" fill="${c}"/>`;
      s += cloud(150, 470, 1.1, '#dfe9fb') + cloud(372, 462, 1.2, '#dfe9fb') + cloud(256, 500, 1.4, '#f6f9ff') + cloud(120, 506, .9, '#f6f9ff') + cloud(400, 508, .9, '#f6f9ff');
      return s;
    }
  };

  /* ── živali (spredaj, simetrične; obroba kot pri liku) ── */
  function bear() {
    const FUR = '#7b4f32', IN = '#c99b6e', MUZ = '#e6c79e';
    let s = both('M184 176 C206 176 222 194 222 214 C222 236 204 250 184 250 C162 250 146 234 146 212 C146 192 164 176 184 176 Z', d => part(d, FUR, { shadow: 'M190 170 L240 170 L240 260 L190 260 Z' }))
      + both('M185 194 C197 194 206 204 206 215 C206 228 196 236 185 236 C173 236 164 227 164 215 C164 204 173 194 185 194 Z', d => part(d, IN, { w: 3 }));
    const HEAD = 'M256 188 C322 188 368 230 370 288 C371 310 368 326 362 340 L378 350 L357 356 L366 373 L342 371 C322 391 292 402 256 402 C220 402 190 391 170 371 L146 373 L155 356 L134 350 L150 340 C144 326 141 310 142 288 C144 230 190 188 256 188 Z';
    s += part(HEAD, FUR, { shadow: 'M300 176 C352 206 384 254 384 300 C384 362 330 410 256 414 L430 414 L430 176 Z', hi: 'M182 250 C190 220 214 202 244 198 C222 212 206 232 198 262 Z' });
    s += part('M256 300 C293 300 318 320 318 345 C318 373 291 392 256 392 C221 392 194 373 194 345 C194 320 219 300 256 300 Z', MUZ, { shadow: 'M270 292 C310 300 330 330 324 360 C318 384 290 400 256 400 L340 400 L340 292 Z', w: 4.5 })
      + line('M228 236 Q256 226 284 236', 3.5, shade(FUR));
    s += eye(212, 280, '#5a3a24', 10) + eye(300, 280, '#5a3a24', 10)
      + line('M190 256 Q210 248 232 262', 7) + line('M322 256 Q302 248 280 262', 7);
    s += part('M232 318 C242 308 270 308 280 318 C284 332 270 344 256 346 C242 344 228 332 232 318 Z', '#2a1c1c', { w: 3.5 })
      + `<ellipse cx="248" cy="319" rx="8" ry="3.5" fill="#fff" opacity=".75"/>`
      + line('M256 346 L256 360', 4) + line('M236 362 Q246 373 256 362 Q266 373 276 362', 4);
    return s;
  }
  function wolf() {
    const FUR = '#8f9bb2', DK = '#5f6b86', PALE = '#eef2f8';
    let s = both('M200 236 L168 128 C196 140 226 170 240 206 Z', d => part(d, FUR, { shadow: 'M206 120 L250 120 L250 240 L206 240 Z' }))
      + both('M203 220 L180 152 C198 164 218 186 228 208 Z', d => part(d, '#f2d6d8', { w: 3 }));
    const HEAD = 'M256 192 C292 192 322 208 340 234 L374 266 L352 274 L382 304 L353 307 L370 338 L336 335 C322 367 292 392 256 400 C220 392 190 367 176 335 L142 338 L159 307 L130 304 L160 274 L138 266 L172 234 C190 208 220 192 256 192 Z';
    s += part(HEAD, FUR, { shadow: 'M300 180 C340 210 392 264 392 310 C392 360 330 404 256 412 L430 412 L430 180 Z', hi: 'M184 248 C196 222 220 206 246 202 C226 216 210 236 202 262 Z',
      inner: `<path d="M256 192 C268 208 272 232 264 254 L256 262 L248 254 C240 232 244 208 256 192 Z" fill="${DK}" opacity=".8"/>` });
    s += part('M256 254 C268 254 278 266 284 282 C306 286 332 302 340 328 C320 354 290 374 256 382 C222 374 192 354 172 328 C180 302 206 286 228 282 C234 266 244 254 256 254 Z', PALE, { w: 0 })
      + part('M256 286 C268 286 276 300 280 316 C292 324 298 340 292 354 C284 368 270 374 256 374 C242 374 228 368 220 354 C214 340 220 324 232 316 C236 300 244 286 256 286 Z', '#ffffff', { w: 3.5, shadow: 'M264 278 L304 278 L304 380 L264 380 Z', sc: '#e3e9f2' });
    // oči: mandljeve, ledeno modre (mesečev kamen)
    s += both('M196 288 Q212 268 238 282 Q218 298 196 288 Z', d => part(d, '#a6d8ff', { w: 4 }))
      + `<circle cx="219" cy="284" r="5.5" fill="#1c1418"/><circle cx="293" cy="284" r="5.5" fill="#1c1418"/><circle cx="217" cy="282" r="2" fill="#fff"/><circle cx="291" cy="282" r="2" fill="#fff"/>`
      + line('M192 268 Q212 258 236 270', 6) + line('M320 268 Q300 258 276 270', 6);
    s += part('M238 332 C246 322 266 322 274 332 C278 344 266 354 256 356 C246 354 234 344 238 332 Z', '#232634', { w: 3.5 })
      + `<ellipse cx="250" cy="331" rx="7" ry="2.8" fill="#fff" opacity=".7"/>` + line('M256 356 L256 364', 3.5) + line('M240 362 Q248 372 256 364 Q264 372 272 362', 3.5);
    return s;
  }
  function chamois() {
    const CREAM = '#f4e9d6', TAN = '#c08a58', STRIPE = '#3b2a22', HORN = '#2a2026';
    // rogovi: navzgor, konice zavite navzven kot kljuka (znak gamsa)
    const HL = 'M246 214 C243 196 241 180 241 166 C241 144 226 130 212 138 C204 143 202 152 205 160 C209 152 215 149 220 152 C225 156 227 164 227 176 C227 190 228 202 231 216 Z';
    const HH = 'M234 206 C233 192 232 180 232 168 L236 168 C236 180 237 192 238 206 Z';
    // vrat in prsi v zimski dlaki, svetlo grlo
    let s = part('M210 330 C204 382 180 430 146 486 L366 486 C332 430 308 382 302 330 Z', '#5b3b2a', { shadow: 'M286 320 C300 380 324 430 360 486 L380 486 L380 320 Z', sc: '#432a1e' })
      + part('M226 356 C236 392 276 392 286 356 C284 404 272 436 256 452 C240 436 228 404 226 356 Z', '#efe2cc', { w: 4 });
    s += both(HL, (d, r) => part(d, HORN, { w: 4.5, hi: r ? mir(HH) : HH }))
      + both('M228 204 Q236 200 244 202 M227 192 Q235 188 242 190 M226 180 Q234 176 241 178', d => line(d, 2.5, '#5d4e60'));
    // ušesa
    s += both('M196 242 C174 222 150 220 130 232 C146 254 174 260 200 254 Z', d => part(d, TAN, { w: 4.5, cres: 5 }))
      + both('M190 244 C174 233 158 231 145 237 C158 248 176 251 192 250 Z', d => `<path d="${d}" fill="#f2d6c0"/>`);
    // glava: svetla, temni progi od rogov čez oči do gobčka
    const HEAD = 'M256 204 C298 204 330 226 334 262 C338 298 318 338 298 364 C288 380 274 390 256 392 C238 390 224 380 214 364 C194 338 174 298 178 262 C182 226 214 204 256 204 Z';
    s += part(HEAD, CREAM, { shadow: 'M302 196 C334 230 346 288 330 332 C316 372 290 398 256 404 L362 404 L362 196 Z', sc: '#e4d3b5',
      hi: 'M194 252 C198 230 218 214 244 210 C222 222 208 238 204 262 Z',
      inner: `<path d="M232 200 C244 196 268 196 280 200 C272 212 262 220 256 230 C250 220 240 212 232 200 Z" fill="${TAN}"/>`
        + both('M230 204 C218 232 208 258 207 284 C206 314 220 340 238 362 L249 355 C237 334 229 310 230 286 C231 260 240 236 249 208 Z', d => `<path d="${d}" fill="${STRIPE}"/>`)
        + `<path d="M232 362 C242 374 270 374 280 362 L284 400 L228 400 Z" fill="#e6d3b8"/>` });
    s += [219, 293].map(x => `<circle cx="${x}" cy="282" r="13.5" fill="${OL}"/><circle cx="${x}" cy="282" r="11.5" fill="#f6e7c8"/><circle cx="${x}" cy="282" r="9" fill="#a8642a"/>`
      + `<circle cx="${x}" cy="283" r="5" fill="#1c1418"/><circle cx="${x - 3}" cy="279" r="2.8" fill="#fff"/>`).join('');
    s += `<ellipse cx="247" cy="374" rx="5" ry="3.5" fill="${STRIPE}" transform="rotate(25 247 374)"/><ellipse cx="265" cy="374" rx="5" ry="3.5" fill="${STRIPE}" transform="rotate(-25 265 374)"/>`
      + line('M247 385 Q256 390 265 385', 3.5);
    return `<g transform="translate(0 14)">${s}</g>`;
  }
  function eagle() {
    const BR = '#6e4527', DK = '#4a2c18', LT = '#a8784a', GOLD = '#ecc061', BEAK = '#f4c542';
    /* pero: od korena (x, y) pod kotom a, dolžina L, polovična širina w; zaobljena konica, steblo */
    const fe = (x, y, a, L, w, c) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 ${-w * .55} C${L * .45} ${-w * 1.05} ${L * .9} ${-w * 1.05} ${L} 0 C${L * .9} ${w * 1.05} ${L * .45} ${w * 1.05} 0 ${w * .55} Z" fill="${c}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`
      + `<path d="M${L * .12} 0 L${L * .82} 0" stroke="${mix(c, '#ffffff', .22)}" stroke-width="2.5" stroke-linecap="round"/></g>`;
    // krilo (levo); desno je zrcalna slika
    const wing = () => {
      let w = '';
      [[195, 84], [212, 94], [229, 98], [246, 90], [263, 78]].forEach(([a, L], i) => w += fe(186, 196, a, L, 13, i % 2 ? DK : BR));
      [[150, 214, 150, 58], [170, 232, 138, 62], [192, 248, 126, 62], [214, 262, 114, 56]].forEach(([x, y, a, L], i) => w += fe(x, y, a, L, 14, i % 2 ? BR : DK));
      w += part('M250 262 C238 236 216 206 192 182 C180 172 164 170 152 180 C140 192 140 210 152 222 C172 240 206 262 236 292 Z', BR, {
        hi: 'M148 198 C156 180 176 174 194 186 C214 206 232 232 246 256 L238 264 C222 238 204 212 186 198 C176 190 162 192 154 206 Z',
        inner: line('M166 214 Q174 222 182 214 Q190 222 198 214 M178 236 Q186 244 194 236 Q202 244 210 236 Q218 244 226 236', 2.5, DK) });
      return w;
    };
    let s = [70, 80, 90, 100, 110].map((a, i) => fe(256, 368, a, 88, 14, i % 2 ? BR : DK)).join('');
    s += wing() + `<g transform="matrix(-1 0 0 1 512 0)">${wing()}</g>`;
    // noge s krempljami
    s += both('M226 398 L206 420 M229 402 L222 430 M233 400 L248 424', d => line(d, 12) + line(d, 6, BEAK))
      + both('M206 420 Q198 424 200 432 M222 430 Q216 436 220 442 M248 424 Q246 432 252 436', d => line(d, 4.5, '#2a1c1c'));
    s += both('M220 352 C232 348 246 356 248 372 C250 390 240 404 228 404 C214 404 206 390 208 374 C209 362 212 355 220 352 Z', d => part(d, BR, { w: 4.5, cres: 6, sc: DK }));
    // telo
    s += part('M256 222 C286 222 304 250 306 290 C308 336 290 374 256 396 C222 374 204 336 206 290 C208 250 226 222 256 222 Z', BR, {
      shadow: 'M284 214 C312 244 322 300 312 344 C302 382 280 404 256 408 L340 408 L340 214 Z', sc: DK,
      inner: [[244, 280], [268, 280], [232, 304], [256, 304], [280, 304], [244, 328], [268, 328], [256, 352]].map(([x, y]) => line(`M${x - 9} ${y - 4} Q${x} ${y + 7} ${x + 9} ${y - 4}`, 3, LT)).join('') });
    // glava v profilu (gleda levo): rjav obraz, zlat tilnik, ukrivljen kljun, ostra obrv
    s += part('M232 258 C224 240 220 226 222 214 C214 206 212 194 216 184 C220 166 238 152 258 152 C282 152 302 170 302 196 C302 220 292 240 286 258 L276 250 L268 262 L258 252 L248 262 L240 252 Z', '#86552c', {
      inner: `<path d="M226 168 C236 150 262 142 284 150 C306 160 312 192 304 222 C298 242 290 256 284 266 L340 266 L340 130 L226 130 Z" fill="${GOLD}"/>`
        + `<path d="M262 150 C276 172 280 200 276 232 C274 246 270 256 266 264 L270 266 C278 250 284 226 284 200 C284 178 276 160 262 150 Z" fill="${mix(GOLD, '#8a5606', .35)}" opacity=".7"/>`
        + `<path d="M296 178 C304 198 304 222 294 244 L330 244 L330 178 Z" fill="${mix(GOLD, '#8a5606', .3)}"/>` });
    s += part('M226 178 C212 174 196 178 188 190 C182 200 183 212 189 219 C191 211 195 206 201 205 C209 207 217 208 228 206 Z', BEAK, {
      w: 4.5, shadow: 'M180 204 C192 200 212 202 232 200 L232 222 L180 222 Z', sc: '#d99a22' })
      + part('M227 204 C217 210 207 211 201 208 C205 216 214 219 226 216 Z', '#e0ac2c', { w: 3.5 })
      + `<ellipse cx="214" cy="187" rx="4" ry="2.5" fill="${OL}"/>` + line('M226 206 Q236 210 246 204', 3.5);
    s += `<circle cx="244" cy="186" r="11.5" fill="${OL}"/><circle cx="244" cy="186" r="9.5" fill="#f2b347"/><circle cx="242" cy="186" r="5.5" fill="#1c1418"/><circle cx="239.5" cy="182.5" r="2.6" fill="#fff"/>`
      + part('M222 174 C234 164 254 162 266 168 L262 178 C250 172 238 174 228 182 Z', '#3a2416', { w: 3 });
    return s;
  }
  const ANIMAL = { medvedi: bear, volkovi: wolf, gamsi: chamois, orli: eagle };

  /* ── dragi kamen hiše zgoraj ── */
  function gemTop(P) {
    const M = P.metal;
    let s = both('M234 72 C216 52 190 48 170 60 C162 65 162 75 170 78 C184 68 204 70 220 88 Z', d => part(d, M, { w: 4, shadow: 'M160 70 L236 70 L236 92 L160 92 Z' }))
      + both('M174 70 C166 80 168 92 178 96 C176 86 180 80 186 76 Z', d => part(d, M, { w: 3.5 }));
    s += part('M256 6 L261.5 17.5 L274 19 L265 27.5 L267.5 40 L256 34 L244.5 40 L247 27.5 L238 19 L250.5 17.5 Z', M, { w: 3.5 });
    s += `<ellipse cx="256" cy="72" rx="28" ry="32" fill="${M}" stroke="${OL}" stroke-width="5"/>`
      + part('M256 46 C270 46 278 58 278 72 C278 88 268 98 256 98 C244 98 234 88 234 72 C234 58 242 46 256 46 Z', P.gem,
             { w: 4, shadow: 'M262 40 L290 40 L290 104 L250 104 C266 96 274 84 272 70 Z', hi: 'M241 66 C242 56 248 50 256 49 C250 54 246 60 246 70 Z' })
      + sparkle(266, 60, 6, '#ffffff') + sparkle(222, 26, 7) + sparkle(294, 30, 5);
    return s;
  }

  /* ── trak z imenom ── */
  function ribbon(P, text) {
    const R = P.ribbon, id = 'gbt' + (++uid);
    let s = both('M110 482 L44 488 L66 512 L42 538 L114 532 Z', d => part(d, shade(R), { w: 4.5 }))
      + both('M96 470 L114 482 L114 532 L96 522 Z', d => part(d, shade(shade(R)), { w: 4 }));
    s += part('M96 470 Q256 530 416 470 L416 522 Q256 582 96 522 Z', R, { w: 5, hi: 'M96 470 Q256 530 416 470 L416 480 Q256 540 96 480 Z' })
      + `<path id="${id}" d="M96 507 Q256 567 416 507" fill="none"/>`
      + `<text font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${text.length > 8 ? 28 : 34}" letter-spacing="${text.length > 8 ? 2 : 5}" fill="${P.ink}" text-anchor="middle"><textPath href="#${id}" xlink:href="#${id}" startOffset="50%">${text}</textPath></text>`;
    return s;
  }

  function draw(k, o = {}) {
    const P = H[k];
    if (!P) return '';
    const g = 'gbg' + (++uid), c = 'gbc' + (++uid);
    let s = `<defs><radialGradient id="${g}" cx="50%" cy="38%" r="68%"><stop offset="0" stop-color="${mix(P.col, '#ffffff', .2)}"/><stop offset=".62" stop-color="${P.col}"/><stop offset="1" stop-color="${P.dk}"/></radialGradient>`
      + `<clipPath id="${c}"><path d="${SH}"/></clipPath></defs>`;
    s += `<path d="${SH}" fill="url(#${g})"/><g clip-path="url(#${c})">${scenes[k](P)}`
      + `<path d="M256 80 L460 80 L460 520 L256 520 Z" fill="#1a0a20" opacity=".1"/>`
      + `<path d="M84 112 Q172 134 256 98 L256 120 Q170 150 100 132 Z" fill="#ffffff" opacity=".12"/>`
      + ANIMAL[k]() + `</g>`;
    s += `<path d="${SH}" fill="none" stroke="${OL}" stroke-width="30" stroke-linejoin="round"/>`
      + `<path d="${SH}" fill="none" stroke="${P.trim}" stroke-width="21" stroke-linejoin="round"/>`
      + `<path d="${SH}" fill="none" stroke="${light(P.trim)}" stroke-width="3" opacity=".85"/>`
      + `<path d="${SH}" fill="none" stroke="${light(light(P.trim))}" stroke-width="7" stroke-linecap="round" stroke-dasharray="0.1 58" stroke-dashoffset="20"/>`;
    if (o.kamen !== false) s += gemTop(P);
    const withRibbon = o.trak !== false;
    if (withRibbon) s += ribbon(P, (o.napis || P.name).toUpperCase());
    return `<svg viewBox="0 0 512 ${withRibbon ? 600 : 526}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"${o.cls ? ` class="${o.cls}"` : ''} role="img" aria-label="Grb hiše ${P.name}">${s}</svg>`;
  }

  window.Grbi = { draw, HISE: H };
})();
