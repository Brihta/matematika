/* Čarovna luč (23. 12. 2026; Nino: »proof of skill shown on the actual character«).
   Osem luči akademije lebdi ob liku: Iskrica, Lučka, Plamen, Zvezda, Luna, Komet, Severni sij, Ozvezdje.
   Svetloba.nazaj(n) gre ZA lik (sij in krog na tleh), Svetloba.kamni(n) pred noge (8 kamnov), Svetloba.ob(n, tempo) ob glavo (luč s številko).
   Nariše jih hero v lik.html, kadar je v opremi __luc = [stopnja, zvezdice] (akademija.js, baza akademija_stanje).
   tempo: 0 brez, 1 bron (počasi), 2 srebro (srednje), 3 zlato (hitro). Izvirne risbe, brez gibanja in utripanja. */
(function () {
  const O = '#211620', s = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const IME = ['Iskrica', 'Lučka', 'Plamen', 'Zvezda', 'Luna', 'Komet', 'Severni sij', 'Ozvezdje'];
  const B = ['#ffe28a', '#ffc46b', '#ff8a3c', '#ffd23f', '#dfe8ff', '#6fd0ff', '#5fe0a8', '#c79bff'];
  const N = ['#4a3a7a', '#4a3358', '#4d2438', '#2f3f86', '#2b3566', '#1f3a74', '#173a55', '#35206e'];
  const R = ['#8d86a8', '#c77b3b', '#dbe4f0', '#ffc93c'];
  const zv = (x, y, r, f, o = '') => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${f}" ${o}/>`; };
  const isk = (x, y, r, f, o = '') => `<path d="M${x} ${y - r}Q${x + r * .16} ${y - r * .16} ${x + r} ${y}Q${x + r * .16} ${y + r * .16} ${x} ${y + r}Q${x - r * .16} ${y + r * .16} ${x - r} ${y}Q${x - r * .16} ${y - r * .16} ${x} ${y - r}Z" fill="${f}" ${o}/>`;
  const Z = [
    () => isk(0, 0, 27, '#ffe28a', s) + isk(20, -20, 9, '#fff6d0') + isk(-20, 18, 7, '#fff6d0'),
    () => `<path d="M-12 2h24v26h-24z" fill="#fff4dc" ${s}/><path d="M-12 8q6 9 9 1" fill="none" stroke="#d9c39a" stroke-width="3"/><path d="M0 -30C12 -16 11 -4 0 -3C-11 -4 -12 -16 0 -30Z" fill="#ffc46b" ${s}/><path d="M0 -17q5 7 0 10q-5 -3 0 -10Z" fill="#fff6d0"/>`,
    () => `<path d="M2 -34C8 -18 26 -10 24 10C23 25 11 31 0 31C-12 31 -24 24 -24 9C-24 -2 -17 -8 -14 -17C-9 -14 -7 -10 -7 -6C0 -12 4 -22 2 -34Z" fill="#ff7a2f" ${s}/><path d="M1 -8C6 2 13 6 12 15C11 23 6 26 0 26C-7 26 -12 22 -12 15C-12 8 -5 6 1 -8Z" fill="#ffd23f"/>`,
    () => zv(0, 2, 33, '#ffd23f', s) + `<path d="M-13 -5L-3 -8L1 -19" fill="none" stroke="#fff6c8" stroke-width="4" stroke-linecap="round"/>`,
    () => `<path d="M9 -30A31 31 0 1 0 28 17A25 25 0 0 1 9 -30Z" fill="#eef2ff" ${s}/><circle cx="-13" cy="5" r="4.500" fill="#c3cdea"/><circle cx="-3" cy="19" r="3" fill="#c3cdea"/>` + isk(17, -8, 10, '#ffe28a'),
    () => `<path d="M-6 2L32 -32L10 -29L16 -36L-14 -14Z" fill="#6fd0ff" ${s}/><path d="M4 12L34 -14L20 -13Z" fill="#bfeaff" ${s}/><circle cx="-9" cy="9" r="17" fill="#e8f9ff" ${s}/><circle cx="-14" cy="4" r="5" fill="#fff"/><path d="M-20 15q8 7 17 1" fill="none" stroke="#9bd9f5" stroke-width="4" stroke-linecap="round"/>`,
    () => `<path d="M-35 -4Q-22 -34 -8 -14T18 -22T36 -14L33 16Q22 2 12 12T-12 14T-32 24Z" fill="#3fd39a" ${s}/><path d="M-30 6Q-20 -16 -8 -2T16 -8T33 -2L32 8Q22 -4 12 5T-12 7T-31 16Z" fill="#b6ffd9"/><path d="M-32 21Q-22 10 -12 13T12 11T33 15" fill="none" stroke="#a77bff" stroke-width="5" stroke-linecap="round"/>` + isk(-20, -27, 6, '#fff') + isk(24, 27, 5, '#fff'),
    () => `<path d="M-36 11C-30 2 -18 -2 0 -7S34 -20 36 -12" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M-36 11C-30 2 -18 -2 0 -7S34 -20 36 -12" fill="none" stroke="#ffc93c" stroke-width="6" stroke-linecap="round"/><circle r="21" fill="#a56bf0" ${s}/><path d="M-19 -5Q0 -12 17 -10M-20 6Q0 3 20 -3" stroke="#d9b8ff" stroke-width="4" fill="none"/><path d="M-36 11C-28 20 32 -1 36 -12" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M-36 11C-28 20 32 -1 36 -12" fill="none" stroke="#ffc93c" stroke-width="6" stroke-linecap="round"/>` + isk(-22, -25, 8, '#fff') + isk(22, 25, 7, '#fff'),
  ];
  let u = 0; const PRED = 'sv' + crypto.getRandomValues(new Uint32Array(1))[0].toString(36) + '_';   // lik.html je naložen večkrat: id-ji se ne smejo ponoviti
  function luc(n, tempo = 0, st = true) {    // krog r = 54 okrog (0, 0)
    const i = n - 1;
    return `<circle r="54" fill="${O}"/><circle r="50" fill="${R[tempo]}"/><circle r="42" fill="${O}"/><circle r="39" fill="${N[i]}"/>${Z[i]()}`
      + (tempo ? Array.from({ length: tempo }, (_, k) => zv((k - (tempo - 1) / 2) * 24, -53 + Math.abs(k - (tempo - 1) / 2) * 6, 13, '#fff3b0', `stroke="${O}" stroke-width="3.500" stroke-linejoin="round"`)).join('') : '')
      + (st ? `<circle cy="51" r="19" fill="#fff4dc" stroke="${O}" stroke-width="4.500"/><text y="60" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="26" fill="${O}">${n}</text>` : '');
  }
  function nazaj(n) {
    const i = n - 1, id = PRED + (++u), g = (r, a) => `<radialGradient id="${id}"><stop offset="0" stop-color="${B[i]}" stop-opacity="${a}"/><stop offset="1" stop-color="${B[i]}" stop-opacity="0"/></radialGradient><circle cx="256" cy="260" r="${r}" fill="url(#${id})"/>`;
    let h = g(150 + n * 9, (.18 + n * .06).toFixed(2));
    if (n >= 4) for (let k = 0; k < n; k++) { const a = Math.PI * (1.08 + .84 * k / (n - 1)); h += isk(Math.round(256 + 184 * Math.cos(a)), Math.round(270 + 235 * Math.sin(a)), n > 5 ? 12 : 9, B[i]); }
    if (n === 7) h += ['#3fd39a', '#8f7bff'].map((c, k) => `<path d="M${84 + k * 14} ${420 - k * 40}Q${60 + k * 30} 250 ${130 + k * 20} ${150 + k * 14}T256 ${50 + k * 26}T${392 - k * 20} ${150 + k * 14}T${430 - k * 14} ${420 - k * 40}" fill="none" stroke="${c}" stroke-width="${22 - k * 6}" stroke-linecap="round" opacity=".42"/>`).join('');
    if (n === 8) h += `<g transform="rotate(-14 256 290)"><ellipse cx="256" cy="290" rx="196" ry="62" fill="none" stroke="#ffc93c" stroke-width="9" opacity=".75"/><ellipse cx="256" cy="290" rx="176" ry="50" fill="none" stroke="#c79bff" stroke-width="5" opacity=".75"/></g>`;
    return h;
  }
  function tla(n) {    // krog na tleh
    return `<ellipse cx="256" cy="482" rx="150" ry="22" fill="${N[n - 1]}" opacity=".55"/><ellipse cx="256" cy="482" rx="150" ry="22" fill="none" stroke="${B[n - 1]}" stroke-width="4"/>`;
  }
  const kamni = n => Array.from({ length: 8 }, (_, k) => { const a = Math.PI * (.94 - .88 * k / 7), x = 256 + 150 * Math.cos(a), y = 482 + 22 * Math.sin(a), on = k < n;
    return `<path d="M${x.toFixed(0)} ${(y - 11).toFixed(0)}l9 11l-9 11l-9 -11z" fill="${on ? B[n - 1] : '#6d6785'}" stroke="${O}" stroke-width="3.500" stroke-linejoin="round"/>`; }).join('');
  window.Svetloba = { IME, BARVE: B, luc, nazaj: n => nazaj(n) + tla(n), kamni, ob: (n, t) => `<g transform="translate(104 156)"><g class="luc">${luc(n, t)}</g></g>`,
    znacka: (n, t, px = 60) => `<svg width="${px}" height="${px}" viewBox="-60 -74 120 148">${luc(n, t)}</svg>` };
})();
