/* Ljubljenček — risbe (Do 20).

   Ena datoteka za vse, ki rišejo ljubljenčka: stran ljubljencek.html,
   ljubljenček med vajo (pet.js) in pozneje spremljevalec ob liku (lik.html).
   Platno je viewBox 0 0 200 200, tla na y ≈ 186.

   Kaj je odklenjeno, odloča baza (supabase_ljubljencek.sql, _pet_allowed).
   Seznami spodaj morajo biti z njo usklajeni: imena barv, vzorcev, vrst in
   vrstni red UNLOCKS. Tukaj so samo zato, da stran lahko pokaže ključavnico.

   Slog je isti kot pri liku: temna obroba, senca spodaj, odsev zgoraj. */
(function () {
  const OL = '#4a2733';

  const SPECIES = [
    { id: 'zmaj',   name: 'Zmajček', acc: 'zmajčka', start: 'jajce'  },
    { id: 'lisica', name: 'Lisička', acc: 'lisičko', start: 'kosara' },
    { id: 'sova',   name: 'Sovica',  acc: 'sovico',  start: 'jajce'  },
    { id: 'macka',  name: 'Mucek',   acc: 'mucka',   start: 'kosara' },
    /* Čarovniški ljubljenčki 2. sezone (Nino, 19. 12. 2026: »netopir, žaba, podgana … čarovniške živali«).
       Katere vrste so v sezoni, odloča baza (_pet_species, gamifikacija/zagon-sql/18-carovniski-ljubljencki.sql). */
    { id: 'netopir', name: 'Netopirček', acc: 'netopirčka', start: 'kosara', season: 2 },
    { id: 'zaba',    name: 'Žabica',     acc: 'žabico',     start: 'jajce',  season: 2 },
    { id: 'podgana', name: 'Podganček',  acc: 'podgančka',  start: 'kosara', season: 2 },
    { id: 'mocerad', name: 'Močeradek',  acc: 'močeradka',  start: 'jajce',  season: 2 },
    { id: 'samorog', name: 'Samorogica', acc: 'samorogico', start: 'kosara', season: 2 }
  ];
  /* Prva stopnja (v bazi za vse 'jajce'): zmajček in sovica sta v jajcu in
     se izvalita, lisička in mucek spita zvita v košarici in se zbudita.
     Ključ 'macka' ostane (baza); ime je od 20. 10. 2026 Mucek, da sta dva
     fanta in dve punci (zmajček, mucek; lisička, sovica). */
  const startOf = id => (SPECIES.find(s => s.id === (id === 'jez' ? 'macka' : id)) || SPECIES[0]).start;
  const hatches = id => startOf(id) === 'jajce';
  const WORDS = {
    jajce:  { first: 'Jajce', icon: '🥚', born: 'Jajce se je izvalilo! 🐣', wait: 'se izvali', waitPast: 'se je izvalil', still: 'Še v jajcu', mine: 'Jajce je tvoje! 🥚' },
    kosara: { first: 'Spi v košarici', icon: '🧺', born: 'Ljubljenček se je zbudil! ☀️', wait: 'se zbudi', waitPast: 'se je zbudil', still: 'Še spi', mine: 'Košarica je tvoja! 🧺' },
  };
  const words = id => WORDS[startOf(id)];
  const BODY = {
    gozd:   { name: 'Gozdna',   c: '#a3c78c' },
    med:    { name: 'Medena',   c: '#f3a868' },
    nebo:   { name: 'Nebesna',  c: '#9ec8ec' },
    oblak:  { name: 'Oblačna',  c: '#c6b8b4' },
    malina: { name: 'Malinova', c: '#f3a3b8' },
    sliva:  { name: 'Slivova',  c: '#bba6e4' },
    koral:  { name: 'Koralna',  c: '#f6c6ae' },
    polnoc: { name: 'Polnočna', c: '#8797d0' },
    zlata:  { name: 'Zlata',    c: '#f2d27e' }
  };
  const BELLY = {
    krema:   { name: 'Krema',   c: '#fff7ea' },
    breskev: { name: 'Breskev', c: '#ffe2d0' },
    meta:    { name: 'Meta',    c: '#e0f2d4' },
    sivka:   { name: 'Sivka',   c: '#ece4fb' }
  };
  const EYES = {
    rjave:  { name: 'Rjave',   c: '#6b4325' },
    zelene: { name: 'Zelene',  c: '#4f8a3c' },
    modre:  { name: 'Modre',   c: '#3f74b8' },
    zvezde: { name: 'Zvezdne', c: '#e9b52f' }
  };
  const PATTERN = {
    brez:    { name: 'Brez' },
    pike:    { name: 'Pike' },
    proge:   { name: 'Proge' },
    srcki:   { name: 'Srčki' },
    mavrica: { name: 'Mavrica' }
  };
  const FREE = { body: ['gozd', 'med', 'nebo', 'oblak'], belly: Object.keys(BELLY),
                 eyes: ['rjave', 'zelene', 'modre'], pattern: ['brez'] };
  /* 6 mejnikov = 3 sklopi (do 10, do 20 brez prehoda, s prehodom) × (+, −).
     Odklepanje v tem vrstnem redu (= _pet_unlocks), UNLOCK_AT pove, pri
     katerem mejniku (= _pet_unlock_at): prvi štirje po dve, zadnja dva po eno. */
  const MILESTONES = 6;
  const UNLOCKS = ['malina', 'pike', 'sliva', 'proge', 'koral', 'zvezde', 'polnoc', 'srcki', 'zlata', 'mavrica'];
  const UNLOCK_AT = [1, 1, 2, 2, 3, 3, 4, 4, 5, 6];
  /* Rast (= _pet_stage, od 23. 10. 2026): jajce, dokler se ne izvali od
     truda (40 pravilnih, baza pošlje effort), potem stopnje po mejnikih. */
  const STAGES = [
    { id: 'mladicek', name: 'Mladiček',      from: 0 },
    { id: 'mlad',     name: 'Mlad',          from: 2 },
    { id: 'odrasel',  name: 'Odrasel',       from: 4 },
    { id: 'koncna',   name: 'Končna oblika', from: 6 }
  ];
  const stageName = (id, species) => id === 'jajce' ? words(species).first : (STAGES.find(s => s.id === id) || {}).name;
  const stageOf = (n, hatched = true) => hatched ? STAGES.slice().reverse().find(s => n >= s.from).id : 'jajce';
  function allowed(kind, val, count) {
    if (FREE[kind].includes(val)) return true;
    const i = UNLOCKS.indexOf(val);
    return i >= 0 && UNLOCK_AT[i] <= count;
  }
  const unlockAt = val => UNLOCK_AT[UNLOCKS.indexOf(val)] || 0;   // 0 = prosto

  /* ── barvne pomožne ── */
  const hex = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16));
  const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  const shade = c => mix(c, '#2a1430', .26), light = c => mix(c, '#ffffff', .4);

  let uid = 0;
  /* Oblika z obrobo; `inner` se nariše znotraj nje (vzorec, senca, odsev). */
  function shape(d, fill, inner = '', w = 4) {
    const id = 'pa' + (++uid);
    return `<path d="${d}" fill="${fill}"/>`
      + (inner ? `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>` : '')
      + `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  const line = (d, w = 3, c = OL) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const sparkle = (x, y, r, c = '#fff6b0') => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z" fill="${c}"/>`;
  const heart = (x, y, r, c) => `<path d="M${x} ${y + r} C${x - r * 1.6} ${y - r * .2} ${x - r * .9} ${y - r * 1.4} ${x} ${y - r * .5} C${x + r * .9} ${y - r * 1.4} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r} Z" fill="${c}"/>`;

  /* Vzorec na telesu (risan v območju telesa, obrezan nanj). */
  function patternFill(p, body, cx, cy, r, head) {
    const L = light(body), D = shade(body);
    if (p === 'pike') return [[-.5, -.35, .16], [.35, -.5, .12], [.55, .1, .15], [-.2, .2, .1], [-.6, .35, .12], [.15, .55, .11]]
      .map(([a, b, k]) => `<circle cx="${cx + a * r}" cy="${cy + b * r}" r="${k * r}" fill="${L}" opacity=".85"/>`).join('');
    if (p === 'proge') return [-.6, -.25, .1, .45].map(t =>
      `<path d="M${cx - r * 1.2} ${cy + t * r} Q${cx} ${cy + t * r - r * .25} ${cx + r * 1.2} ${cy + t * r}" fill="none" stroke="${D}" stroke-width="${r * .14}" stroke-linecap="round" opacity=".7"/>`).join('');
    // srčki so rdeči in posejani po celem območju, da se vidijo na vsaki barvi
    // na glavi ostanejo oči, nos in usta prosti (srčki samo na čelu in ob robu)
    if (p === 'srcki') return [[-.6, -.5, .2], [.1, -.72, .18], [.66, -.34, .2]]
        .concat(head ? [[-1.25, .1, .17], [1.25, .25, .17]] : [[-.78, .3, .18], [.82, .52, .18], [-.3, .86, .18], [.36, .96, .17]])
      .map(([a, b, k]) => heart(cx + a * r, cy + b * r, k * r, '#e0475a')).join('');
    if (p === 'mavrica') return ['#e86a6a', '#f2a24a', '#f2d24a', '#7cc06a', '#5fa0d8', '#9a7ad0'].map((c, i) =>
      `<path d="M${cx - r * 1.3} ${cy - r * .55 + i * r * .2} Q${cx} ${cy - r * .95 + i * r * .2} ${cx + r * 1.3} ${cy - r * .55 + i * r * .2}" fill="none" stroke="${c}" stroke-width="${r * .2}" opacity=".55"/>`).join('');
    return '';
  }

  /* Oči: majhne, polne in temne (v odtenku izbrane barve), z velikim in
     malim odsevom, brez obrobe. "zvezde" imajo zlato zvezdico za odsev. */
  function eyes(eyeKey, x1, x2, y, r) {
    const ec = (EYES[eyeKey] || EYES.rjave).c, star = eyeKey === 'zvezde';
    const fill = star ? '#3b2a48' : mix(ec, '#1c0e14', .5);
    return [x1, x2].map(x => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
      + (star
        ? `<path d="${starPath(x - r * .2, y - r * .2, r * .55)}" fill="${ec}"/>`
        : `<circle cx="${x - r * .3}" cy="${y - r * .32}" r="${r * .4}" fill="#fff"/>`)
      + `<circle cx="${x + r * .36}" cy="${y + r * .36}" r="${r * .17}" fill="#fff"/>`).join('');
  }
  function starPath(cx, cy, r) {
    const p = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p.push((cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1)); }
    return 'M' + p.join(' L') + ' Z';
  }
  // usta v obliki "ω"
  const mouthW = (y, w = 2.6) => line(`M92 ${y} Q96 ${y + 5} 100 ${y} Q104 ${y + 5} 108 ${y}`, w);
  // zrcaljenje okoli sredine (x = 100)
  const mir = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${200 - x} ${y}`);
  const both = (d, f) => f(d) + f(mir(d));
  const both0 = (d1, d2, f) => f(d1) + f(d2);
  const SOCK = '#5b3c44', PAD = '#f5a7b4';

  /* ── vrste ──
     Slog: plosko, pastelno, ena debela temna obroba, noge so samo črte
     znotraj obrisa (kot na referenci, ki jo je izbral učitelj 20. 10. 2026).
     Skupno: sedeče telo (SIT), glava (HEAD), oči, lička. Vsaka vrsta vrne:
       back    — za telesom (rep, krila)
       bodyD   — drug obris telesa (sova)
       bodyC   — druga barva telesa (sova ima svetlejši trebuh)
       bodyIn  — na telesu, obrezano nanj (trebušček, nogavičke)
       over    — na telesu, čez črte (sovina krila in kremplji, blazinice)
       legs    — false: brez črt nog (sova); sicer od kod gre sredinska črta
       ears    — za glavo (ušesa, rogovi)
       headD   — drug obris glave (lisica z lički, sova s čopki)
       headIn  — na glavi, obrezano nanjo (bela lička)
       face    — na glavi (nos, usta, brki, kljun)
       eyeX, eyeY, eyeR */
  const SIT = 'M76 106 C68 122 64 142 64 160 C52 160 46 170 49 178 C52 186 66 188 78 186 L122 186 C134 188 148 186 151 178 C154 170 148 160 136 160 C136 142 132 122 124 106 Z';
  const HEAD = 'M46 74 C46 44 70 30 100 30 C130 30 154 44 154 74 C154 98 136 112 100 112 C64 112 46 98 46 74 Z';
  const SP = {
    zmaj(c, b) {
      return {
        back: shape('M132 176 C156 180 172 168 172 146 C178 154 182 168 172 180 C162 190 144 190 130 186 Z', c, '', 4.2)
          + both('M70 122 C58 108 40 104 28 110 C36 114 38 120 36 126 C44 124 48 128 48 134 C54 130 62 132 68 136 Z', d => shape(d, c, '', 4))
          + both('M66 120 L44 114', d => line(d, 2.4)),
        bodyIn: `<ellipse cx="100" cy="148" rx="12" ry="18" fill="${b}"/>`,
        legs: 168,
        ears: both('M54 66 C44 62 34 52 30 42 C42 40 54 46 62 56 Z', d => shape(d, c, '', 4))
            + both('M76 38 C72 28 74 20 80 16 C86 20 88 28 86 36 Z', d => shape(d, b, '', 3.6)),
        face: `<circle cx="96" cy="88" r="1.6" fill="${OL}"/><circle cx="104" cy="88" r="1.6" fill="${OL}"/>` + mouthW(93)
      };
    },
    lisica(c, b) {
      const tipEar = d => shape(d, c, `<path d="${d}" fill="none"/>`
          + `<path d="M30 0 L170 0 L170 30 L30 30 Z" fill="${SOCK}"/>`, 4.2);
      return {
        back: shape('M130 182 C160 188 186 170 182 140 C180 124 170 112 158 108 C154 122 158 140 148 152 C142 160 136 164 130 166 Z', c,
            `<path d="M146 100 C170 98 196 112 196 130 C184 128 172 130 160 140 C162 128 156 116 146 110 Z" fill="${b}"/>`, 4.2),
        bodyIn: `<path d="M76 100 C78 128 90 146 100 152 C110 146 122 128 124 100 Z" fill="${b}"/>`
              + `<path d="M84 168 L116 168 L116 192 L84 192 Z" fill="${SOCK}"/>`
              + both('M40 160 C56 158 70 166 75 192 L40 192 Z', d => `<path d="${d}" fill="${SOCK}"/>`),
        legs: 154,
        ears: both('M52 64 C46 44 48 22 58 10 C70 18 84 30 92 40 Z', tipEar)
            + both('M61 52 C58 42 59 32 62 26 C69 31 76 37 81 43 Z', d => `<path d="${d}" fill="${b}"/>`),
        headD: 'M46 70 C46 44 70 30 100 30 C130 30 154 44 154 70 C154 80 158 90 166 96 C154 98 148 104 140 106 C130 112 116 114 100 114 C84 114 70 112 60 106 C52 104 46 98 34 96 C42 90 46 80 46 70 Z',
        headIn: `<path d="M24 86 C46 84 64 88 78 96 C88 101 94 103 100 103 C106 103 112 101 122 96 C136 88 154 84 176 86 L176 130 L24 130 Z" fill="${b}"/>`,
        face: `<ellipse cx="100" cy="90" rx="4.6" ry="3.4" fill="${OL}"/>` + mouthW(95)
      };
    },
    sova(c, b, p) {
      const belly = mix(c, b, .62), F = '#f2a24e';
      // trebuh in obraz sta svetla, zato je vzorec na krilih in na vrhu glave
      const wing = 'M62 112 C42 122 34 150 42 176 C47 170 50 177 55 172 C58 178 63 176 66 170 C68 150 70 128 62 112 Z';
      const foot = x => shape(`M${x - 11} 186 C${x - 12} 178 ${x - 6} 174 ${x} 174 C${x + 6} 174 ${x + 12} 178 ${x + 11} 186 C${x + 6} 189 ${x + 2} 186 ${x} 189 C${x - 2} 186 ${x - 6} 189 ${x - 11} 186 Z`, F, '', 3.6);
      return {
        bodyD: 'M60 104 C46 122 44 152 56 172 C64 184 82 190 100 190 C118 190 136 184 144 172 C156 152 154 122 140 104 Z',
        bodyC: belly,
        bodyIn: [[88, 140], [112, 140], [76, 154], [100, 154], [124, 154], [88, 168], [112, 168]]
          .map(([x, y]) => line(`M${x - 6} ${y} Q${x} ${y + 6} ${x + 6} ${y}`, 2.6)).join(''),
        over: shape(wing, c, patternFill(p, c, 53, 140, 22), 4) + shape(mir(wing), c, patternFill(p, c, 147, 140, 22), 4)
            + foot(84) + foot(116),
        legs: false,
        headD: 'M50 80 C48 60 50 40 54 24 C62 32 72 36 82 34 C92 32 108 32 118 34 C128 36 138 32 146 24 C150 40 152 60 150 80 C150 104 130 116 100 116 C70 116 50 104 50 80 Z',
        headIn: patternFill(p, c, 100, 30, 46),
        face: shape('M100 60 C88 44 60 46 60 74 C60 98 82 108 100 108 C118 108 140 98 140 74 C140 46 112 44 100 60 Z', b, '', 3.6)
            + shape('M95 86 C95 83 105 83 105 86 C105 90 102 95 100 97 C98 95 95 90 95 86 Z', F, '', 2.8),
        eyeX: [81, 119], eyeY: 78, eyeR: 9
      };
    },
    macka(c, b) {
      const pads = x => `<ellipse cx="${x}" cy="179" rx="6" ry="4.6" fill="${PAD}"/>`
        + [-5.5, 0, 5.5].map(d => `<circle cx="${x + d}" cy="${d ? 172.5 : 171}" r="2" fill="${PAD}"/>`).join('');
      return {
        back: shape('M132 182 C160 186 172 170 164 150 C158 136 162 126 172 124 C180 124 182 132 176 136 C170 140 170 148 174 156 C184 176 166 192 132 188 Z', c, '', 4.2),
        bodyIn: `<path d="M86 104 C88 120 95 128 100 131 C105 128 112 120 114 104 Z" fill="${b}"/>`,
        over: pads(58) + pads(142),
        legs: 154,
        ears: both('M52 64 C48 46 50 30 58 20 C70 24 82 32 90 40 Z', d => shape(d, c, '', 4.2))
            + both('M60 52 C58 42 59 34 63 28 C69 31 75 35 80 40 Z', d => `<path d="${d}" fill="${PAD}"/>`),
        face: `<path d="M96 86 C96 84 104 84 104 86 C104 88 101.5 90 100 90 C98.5 90 96 88 96 86 Z" fill="${OL}"/>` + mouthW(92)
            + ['M56 86 L32 82', 'M56 93 L32 96', 'M144 86 L168 82', 'M144 93 L168 96'].map(d => line(d, 2.2)).join('')
      };
    }
  };
  /* ── čarovniški ljubljenčki (2. sezona) ── */
  const MANE = ['#f6a8c8', '#c3a8f0'];   // griva samorogice: roza in lila, ne glede na barvo telesa
  const FLAME = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">`
    + `<path d="M0 10 C-9 10 -12 2 -9 -6 C-7 -2 -4 -1 -3 -3 C-5 -10 -1 -17 4 -20 C3 -13 9 -10 10 -3 C12 4 8 10 0 10 Z" fill="#ffa23a" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<path d="M0 7 C-4 7 -6 3 -4 -1 C-2 2 0 0 1 -4 C4 -1 5 3 4 5 C3 7 2 7 0 7 Z" fill="#ffe27a"/></g>`;
  const fang = x => `<path d="M${x - 2.4} 96 L${x} 101 L${x + 2.4} 96 Z" fill="#fff" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>`;
  Object.assign(SP, {
    /* Netopirček: velika koničasta ušesa, krila iz kožice ob telesu, puhast prsni kožušček, en zobek. */
    netopir(c, b) {
      const wingC = mix(c, '#3a2840', .28);
      const wing = 'M72 116 C54 100 28 100 12 112 C20 118 22 126 20 136 C29 132 37 134 41 143 C47 137 56 139 61 148 C64 136 67 126 72 116 Z';
      return {
        back: both(wing, d => shape(d, wingC, line('M70 118 C52 112 34 112 18 118', 2, shade(wingC)) + line('M70 120 C58 124 46 130 40 142', 2, shade(wingC)) + line('M71 122 C66 130 62 138 60 147', 2, shade(wingC)), 4)),
        bodyIn: `<path d="M82 104 C80 122 88 140 100 146 C112 140 120 122 118 104 Z" fill="${b}"/>`
          + [[90, 118], [100, 126], [110, 118], [96, 136], [106, 136]].map(([x, y]) => line(`M${x - 4} ${y} Q${x} ${y + 4} ${x + 4} ${y}`, 1.8, shade(b))).join(''),
        legs: 156,
        ears: both('M56 62 C42 46 36 24 42 6 C58 12 74 26 84 40 Z', d => shape(d, c, '', 4.2))
            + both('M58 54 C50 42 46 28 49 16 C60 22 69 30 76 39 Z', d => `<path d="${d}" fill="${PAD}"/>`),
        headIn: `<path d="M92 30 L100 42 L108 30 Z" fill="${shade(c)}" opacity=".35"/>`,
        face: `<path d="M95 86 C95 83 105 83 105 86 C105 89 102 91 100 91 C98 91 95 89 95 86 Z" fill="${OL}"/>` + mouthW(93) + fang(104)
      };
    },
    /* Žabica: čepi široko, oči na izboklinah na vrhu glave, širok nasmeh, zadnje noge ob strani, prstki z blazinicami. */
    zaba(c, b) {
      const toes = x => [-8, 0, 8].map(d => `<circle cx="${x + d}" cy="${d ? 185 : 183.5}" r="4.2" fill="${c}" stroke="${OL}" stroke-width="2.6"/>`).join('')
        + shape(`M${x - 9} 186 C${x - 8} 176 ${x + 8} 176 ${x + 9} 186 Z`, c, '', 3);
      return {
        back: both('M62 146 C40 146 30 166 40 182 C48 192 70 192 80 184 C72 178 66 168 68 156 Z', d => shape(d, c, line('M44 176 C52 168 62 166 70 170', 2, shade(c)), 4)),
        bodyD: 'M64 108 C46 126 44 156 54 176 C62 188 80 190 100 190 C120 190 138 188 146 176 C156 156 154 126 136 108 Z',
        bodyIn: `<ellipse cx="100" cy="158" rx="30" ry="26" fill="${b}"/>`,
        over: toes(80) + toes(120),
        legs: false,
        headD: 'M44 86 C44 66 52 54 62 48 C62 32 70 22 82 22 C93 22 99 30 100 40 C101 30 107 22 118 22 C130 22 138 32 138 48 C148 54 156 66 156 86 C156 106 134 116 100 116 C66 116 44 106 44 86 Z',
        face: `<circle cx="95" cy="76" r="1.8" fill="${OL}"/><circle cx="105" cy="76" r="1.8" fill="${OL}"/>` + line('M76 90 Q100 104 124 90', 2.8),
        eyeX: [82, 118], eyeY: 42, eyeR: 8.5, cheekY: 92, cheekX: [64, 136], hatY: -16,
        // pod kapo, čelado ali klobukom izbokline z očmi pogledajo čez rob
        bumps: [82, 118].map(x => `<circle cx="${x}" cy="42" r="17" fill="${c}" stroke="${OL}" stroke-width="4"/>`).join('')
      };
    },
    /* Podganček: okrogla velika ušesa, rožnat nosek, brki, dva zobka, dolg rožnat rep. */
    podgana(c, b) {
      const T = 'M128 180 C156 188 176 176 174 154 C172 140 160 134 152 142';
      const pads = x => `<ellipse cx="${x}" cy="181" rx="5" ry="3.6" fill="${PAD}"/>`;
      return {
        back: line(T, 9) + line(T, 5, PAD) + line('M150 166 L156 162 M160 172 L166 170', 1.4, mix(PAD, OL, .4)),
        bodyIn: `<path d="M84 104 C84 124 92 138 100 142 C108 138 116 124 116 104 Z" fill="${b}"/>`,
        over: pads(84) + pads(116),
        legs: 154,
        ears: both('M64 52 C44 56 30 42 34 26 C38 10 60 8 70 22 C76 32 74 44 64 52 Z', d => shape(d, c, '', 4.2))
            + both('M62 44 C48 46 40 37 42 28 C45 18 58 17 64 26 C68 32 67 39 62 44 Z', d => `<path d="${d}" fill="${PAD}"/>`),
        face: `<ellipse cx="100" cy="88" rx="5.4" ry="4.2" fill="#f28aa0" stroke="${OL}" stroke-width="2.4"/>` + mouthW(95)
            + `<path d="M97 98 L97 104 L100 104 L100 98 M100 98 L100 104 L103 104 L103 98" fill="#fff" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>`
            + ['M58 86 L34 80', 'M58 92 L34 94', 'M142 86 L166 80', 'M142 92 L166 94'].map(d => line(d, 2)).join('')
      };
    },
    /* Močeradek: ognjeni močerad (živi tudi v Sloveniji) z rumenimi lisami; čaroben je zaradi plamenčka na konici repa (miren, ne utripa). */
    mocerad(c, b) {
      const Y = '#f2c94a', spots = pts => pts.map(([x, y, rx, ry, a]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a || 0} ${x} ${y})" fill="${Y}" stroke="${OL}" stroke-width="2"/>`).join('');
      return {
        back: shape('M126 178 C150 188 176 182 182 160 C186 146 180 134 170 130 C172 144 166 158 150 164 C142 168 134 168 126 166 Z', c, spots([[160, 170, 6, 4, -20], [174, 152, 4, 5]]), 4.2)
          + FLAME(171, 124, .9),
        bodyIn: `<ellipse cx="100" cy="150" rx="13" ry="19" fill="${b}"/>` + spots([[72, 128, 6, 4.5, 20], [128, 130, 6, 4.5, -20], [70, 156, 5, 4], [130, 158, 5, 4]]),
        legs: 168,
        headD: 'M40 80 C40 50 64 34 100 34 C136 34 160 50 160 80 C160 102 138 114 100 114 C62 114 40 102 40 80 Z',
        headIn: spots([[60, 56, 7, 5, -25], [140, 56, 7, 5, 25], [100, 42, 8, 4.5]]),
        face: `<circle cx="95" cy="88" r="1.8" fill="${OL}"/><circle cx="105" cy="88" r="1.8" fill="${OL}"/>` + line('M84 96 Q100 104 116 96', 2.6)
      };
    },
    /* Samorogica: konjska ušesa, zlat zavit rog, roza in lila griva in rep, smrček, kopitca. */
    samorog(c, b) {
      const muzzle = mix(b, c, .12);
      const hoof = x => shape(`M${x - 9} 180 L${x + 9} 180 L${x + 9} 187 L${x - 9} 187 Z`, '#b98ea0', '', 2.6);
      const tail = 'M130 176 C156 182 168 168 162 150 C158 140 166 128 178 128 C172 136 176 146 180 156 C186 176 164 192 130 188 Z';
      return {
        back: shape(tail, MANE[0], line('M140 178 C160 176 168 162 166 148', 2.2, MANE[1]) + line('M148 184 C170 180 178 166 176 150', 2.2, '#fff'), 4),
        bodyIn: `<path d="M86 104 C88 120 95 128 100 131 C105 128 112 120 114 104 Z" fill="${b}"/>`,
        over: hoof(92) + hoof(108),
        legs: 154,
        // griva za glavo (na levi pada do ramen), ušesa, rog
        ears: shape('M64 42 C46 50 36 68 38 86 C32 92 34 102 42 106 C38 114 44 122 52 120 C56 128 66 128 70 120 C76 124 84 120 84 112 C70 96 66 68 80 44 Z', MANE[0],
              line('M62 52 C50 64 46 82 48 100', 2.2, MANE[1]) + line('M70 60 C62 76 62 96 66 112', 2.2, '#fff'), 4)
            + both('M62 48 C60 36 62 24 68 14 C76 22 80 32 78 44 Z', d => shape(d, c, '', 4.2))
            + both('M65 41 C64 33 65 26 68 20 C73 26 75 32 74 39 Z', d => `<path d="${d}" fill="${PAD}"/>`)
            + shape('M92 34 L100 -2 L108 34 Z', '#f4c542', line('M94 26 L106 22 M95 16 L105 12 M97 7 L103 4', 2, '#d89936'), 3.6),
        headIn: `<ellipse cx="100" cy="98" rx="28" ry="15" fill="${muzzle}"/>`,
        face: `<ellipse cx="92" cy="96" rx="2.4" ry="1.8" fill="${OL}"/><ellipse cx="108" cy="96" rx="2.4" ry="1.8" fill="${OL}"/>` + line('M93 104 Q100 108 107 104', 2.4)
            // šiška čez čelo
            + shape('M70 44 C80 30 104 26 122 34 C112 36 106 42 104 50 C98 42 90 42 86 52 C82 46 76 44 70 44 Z', MANE[0], line('M84 40 C92 34 104 32 114 34', 1.8, '#fff'), 3.4)
      };
    }
  });
  SP.jez = SP.macka;   // stari ježki (pred 19. 10. 2026) so postali mucke

  /* ── oprema iz trgovine (supabase_ljubljencek.sql, pet_shop) ──
     Reže: glava (na vrhu glave), obraz (čez oči), vrat (pod brado).
     Glava in obraz se rišeta v skupini glave, zato se z njo povečata. */
  const ACC = {
    pentlja:   { slot: 'glava', name: 'Pentljica' },
    rozica:    { slot: 'glava', name: 'Rožica' },
    // kapa in baretka pokrijeta vrh glave: ušesa in čopki so pod njima
    kapa:      { slot: 'glava', name: 'Kapa', hidesEars: true },
    cilinder:  { slot: 'glava', name: 'Cilinder' },
    baretka:   { slot: 'glava', name: 'Francoska baretka', hidesEars: true },
    // odprta motoristična čelada: obraz se vidi, ušesa in rogki so pod njo
    celada:    { slot: 'glava', name: 'Motoristična čelada', hidesEars: true },
    ovratnica: { slot: 'vrat',  name: 'Ovratnica' },
    sal:       { slot: 'vrat',  name: 'Šal' },
    metuljcek: { slot: 'vrat',  name: 'Metuljček' },
    bandana:   { slot: 'vrat',  name: 'Rutica' },
    ocala:     { slot: 'obraz', name: 'Očala' },
    soncna:    { slot: 'obraz', name: 'Sončna očala' },
    /* Čarovniška oprema 2. sezone (baza: zagon-sql 18, pet_shop.season = 2) */
    carklobuk: { slot: 'glava', name: 'Čarovniški klobuček', hidesEars: true, season: 2 },
    zvezdica:  { slot: 'glava', name: 'Zvezdica v laseh', season: 2 },
    tiara:     { slot: 'glava', name: 'Ledena tiara', season: 2 },
    plascek:   { slot: 'vrat',  name: 'Čarobni plašček', season: 2 },
    amulet:    { slot: 'vrat',  name: 'Lunin amulet', season: 2 },
    zvoncek:   { slot: 'vrat',  name: 'Ovratnica z zvončkom', season: 2 },
    zvocala:   { slot: 'obraz', name: 'Zvezdna očala', season: 2 },
    monokel:   { slot: 'obraz', name: 'Monokel', season: 2 },
    /* Zimska oprema 2. sezone (26. 12. 2026; baza: zagon-sql 27) */
    nausniki:  { slot: 'glava', name: 'Naušniki', season: 2 },
    kapacof:   { slot: 'glava', name: 'Kapa s cofom', hidesEars: true, season: 2 },
    rogovcki:  { slot: 'glava', name: 'Jelenčkovi rogovi', season: 2 },
    snezinka:  { slot: 'vrat',  name: 'Ogrlica s snežinko', season: 2 },
    lucke:     { slot: 'vrat',  name: 'Pisane lučke', season: 2 },
    smucarska: { slot: 'obraz', name: 'Smučarska očala', season: 2 },
    /* Zimska zbirka (27. 12. 2026; baza: zagon-sql 28): na obrazu so bili naprodaj samo trije kosi */
    nosek:     { slot: 'obraz', name: 'Rdeč nosek', season: 2 },
    srcki:     { slot: 'obraz', name: 'Srčkasta očala', season: 2 },
    brada:     { slot: 'obraz', name: 'Modrečeva brada', season: 2 },
    zvezdokrog: { slot: 'glava', name: 'Zvezdni obroč', season: 2 }
  };
  const SLOT_NAME = { glava: 'Na glavo', vrat: 'Okoli vratu', obraz: 'Na oči' };
  function accHead(id) {
    if (id === 'pentlja') return shape('M124 40 L108 30 L110 50 Z', '#e86a8a', '', 3) + shape('M124 40 L140 30 L138 50 Z', '#e86a8a', '', 3)
      + `<circle cx="124" cy="40" r="5" fill="#f59ab0" stroke="${OL}" stroke-width="2.5"/>`;
    if (id === 'rozica') return [0, 72, 144, 216, 288].map(a => {
        const r = a * Math.PI / 180, x = 74 + 8 * Math.cos(r), y = 38 + 8 * Math.sin(r);
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" fill="#fff4f8" stroke="${OL}" stroke-width="2.2"/>`;
      }).join('') + `<circle cx="74" cy="38" r="5" fill="#f2c94a" stroke="${OL}" stroke-width="2.2"/>`;
    // kapa je razširjena na široko glavo (x 48–152)
    if (id === 'kapa') return `<g transform="translate(100 0) scale(1.14 1) translate(-100 0)">` + shape('M58 60 C58 26 142 26 142 60 C120 52 80 52 58 60 Z', '#4f86c6',
        `<path d="M50 44 L150 44 L150 50 L50 50 Z" fill="#fdfcf3" opacity=".8"/><path d="M50 32 L150 32 L150 37 L50 37 Z" fill="#fdfcf3" opacity=".8"/>`, 3.5)
      + shape('M56 62 C80 52 120 52 144 62 L144 70 C120 60 80 60 56 70 Z', '#3b6aa3', '', 3)
      + `<circle cx="100" cy="24" r="8" fill="#fdfcf3" stroke="${OL}" stroke-width="3"/>` + `</g>`;
    if (id === 'celada') {
      // lupina kot podkev okoli obraza (glava je x 46–154, oči na y 80)
      const shell = 'M40 90 C36 48 64 14 100 14 C136 14 164 48 160 90 C160 96 154 98 148 96 L146 90 C146 70 128 56 100 56 C72 56 54 70 54 90 L52 96 C46 98 40 96 40 90 Z';
      return shape(shell, '#e8504a',
          `<path d="M90 0 L110 0 L110 60 L90 60 Z" fill="#fff"/><path d="M84 0 L87 0 L87 60 L84 60 Z M113 0 L116 0 L116 60 L113 60 Z" fill="#fff" opacity=".7"/>`
        + `<path d="M30 80 L170 80 L170 110 L30 110 Z" fill="#b83a36" opacity=".45"/>`
        + `<ellipse cx="66" cy="34" rx="16" ry="7" fill="#fff" opacity=".55" transform="rotate(-30 66 34)"/>`, 4.2)
        // strela na boku, podloga ob obrazu, šilt in pašček pod brado
        + `<path d="M130 22 L121 37 L128 37 L123 52 L137 32 L130 32 L135 22 Z" fill="#f2c94a" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>`
        + line('M54 90 C54 72 72 60 100 60 C128 60 146 72 146 90', 3, '#5b3c44')
        + shape('M64 60 C80 48 120 48 136 60 C130 66 70 66 64 60 Z', '#3a3550', `<path d="M60 50 L140 50 L140 56 L60 56 Z" fill="#fff" opacity=".25"/>`, 3.2)
        + line('M52 95 C58 106 76 112 100 112 C124 112 142 106 148 95', 2.6, '#3a3550');
    }
    // čarovniški klobuček: vijoličen, z zlatim trakom in zvezdo, konica zavihana nazaj
    if (id === 'carklobuk') return `<g transform="rotate(-6 100 44) translate(100 48) scale(1.06) translate(-100 -48)">`
      + shape('M72 46 C80 30 86 14 100 2 C108 -4 120 -4 126 2 C116 2 110 8 112 18 C114 28 122 38 128 46 Z', '#5a4fc0',
          `<path d="M60 36 L140 36 L140 46 L60 46 Z" fill="#f4c542"/><ellipse cx="90" cy="20" rx="5" ry="10" fill="#fff" opacity=".25" transform="rotate(30 90 20)"/>`, 3.6)
      + shape('M52 48 C72 38 128 38 148 48 C128 58 72 58 52 48 Z', '#3d3391', '', 3.6)
      + `<path d="${starPath(104, 26, 7)}" fill="#f4c542" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`
      + sparkle(130, 6, 5) + `</g>`;
    // zvezdni obroč: zlat obroč nad glavo, okoli njega zvezdice in luna
    if (id === 'zvezdokrog') return `<ellipse cx="100" cy="24" rx="46" ry="12" fill="none" stroke="#fff3b0" stroke-width="12" opacity=".45"/><ellipse cx="100" cy="24" rx="46" ry="12" fill="none" stroke="${OL}" stroke-width="7.4"/><ellipse cx="100" cy="24" rx="46" ry="12" fill="none" stroke="#f4c542" stroke-width="3.2"/>`
      + [[56, 22, 9, '#7fc8ff'], [80, 36, 8, '#f59ab0'], [122, 35, 9, '#f4c542'], [146, 21, 8, '#a8f0c8']].map(([x, y, r, f]) => `<path d="${starPath(x, y, r)}" fill="${f}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`).join('')
      + `<path d="M105 3 a10 10 0 1 0 5 15 a8 8 0 1 1 -5 -15 Z" fill="#fff3b0" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>` + sparkle(66, 8, 4.5) + sparkle(136, 8, 4.5);
    if (id === 'zvezdica') return `<path d="${starPath(126, 38, 11)}" fill="#f4c542" stroke="${OL}" stroke-width="2.8" stroke-linejoin="round"/>`
      + `<circle cx="126" cy="39" r="3" fill="#fff6b0"/>` + sparkle(142, 26, 5) + sparkle(112, 24, 3.5);
    if (id === 'tiara') return shape('M70 44 L76 28 L86 38 L92 22 L100 34 L108 22 L114 38 L124 28 L130 44 Q100 52 70 44 Z', '#cfeeff',
        `<path d="M60 40 L140 40 L140 52 L60 52 Z" fill="#9fd6f2"/>` + line('M92 26 L95 34 M108 26 L105 34', 1.4, '#fff'), 3.2)
      + `<path d="M100 38 L104 43 L100 48 L96 43 Z" fill="#7fc8ff" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    // naušniki: lok čez glavo, puhasta blazinica ob vsaki strani
    if (id === 'nausniki') return line('M50 78 C46 14 154 14 150 78', 8) + line('M50 78 C46 14 154 14 150 78', 3.4, '#5a8fe0')
      + [48, 152].map(x => `<circle cx="${x}" cy="80" r="14" fill="#fff4f8" stroke="${OL}" stroke-width="3.4" stroke-dasharray="7 1.4"/><circle cx="${x}" cy="80" r="8" fill="#f3a3b8"/><circle cx="${x - 3}" cy="77" r="2.6" fill="#fff" opacity=".8"/>`).join('');
    // pletena kapa s cofom in vzorcem snežink
    if (id === 'kapacof') return shape('M47 62 C46 24 72 12 100 12 C128 12 154 24 153 62 C130 50 70 50 47 62 Z', '#d9484e',
          line('M50 44 L58 36 L66 43 L74 34 L82 40 L90 32 L100 39 L110 32 L118 40 L126 34 L134 43 L142 36 L150 44', 3, '#fff4e6')
        + [[72, 26], [100, 22], [128, 26]].map(([x, y]) => line(`M${x - 4} ${y} L${x + 4} ${y} M${x} ${y - 4} L${x} ${y + 4}`, 2, '#fff4e6')).join('') + `<ellipse cx="68" cy="34" rx="5" ry="12" fill="#fff" opacity=".22" transform="rotate(35 68 34)"/>`, 3.8)
      + shape('M45 58 C72 44 128 44 155 58 L154 70 C128 57 72 57 46 70 Z', '#fff4e6', [56, 68, 80, 92, 104, 116, 128, 140].map(x => line(`M${x + 2} 44 L${x} 72`, 1.8, '#d8bfa8')).join(''), 3.4)
      + `<circle cx="100" cy="9" r="11" fill="#fff4e6" stroke="${OL}" stroke-width="3.2" stroke-dasharray="6 1.2"/>`;
    // jelenčkovi rogovi na loku
    if (id === 'rogovcki') {
      const rog = 'M76 42 C72 32 66 26 58 22 C52 19 54 11 60 13 C64 14 67 16 70 19 C69 13 70 7 74 3 C78 0 83 4 80 9 C78 14 79 20 82 26 C84 31 86 35 87 40 Z';
      return both(rog, d => shape(d, '#b98a58', '', 3.4)) + line('M58 56 C74 34 126 34 142 56', 7) + line('M58 56 C74 34 126 34 142 56', 3, '#c0392b')
        + `<circle cx="100" cy="41" r="5.6" fill="#f4c542" stroke="${OL}" stroke-width="2.6"/>`;
    }
    if (id === 'cilinder') return `<g transform="rotate(-8 100 40)">`
      + shape('M80 40 L84 6 L116 6 L120 40 Z', '#2f2a36', `<path d="M80 30 L120 30 L120 36 L80 36 Z" fill="#c0392b"/>`, 3.5)
      + shape('M68 40 C80 34 120 34 132 40 C120 46 80 46 68 40 Z', '#2f2a36', '', 3.5) + `</g>`;
    // francoska baretka: mehka, napihnjena, nagnjena na stran, s kratkim čepkom
    if (id === 'baretka') return `<g transform="rotate(9 100 40)">`
      + shape('M58 52 C46 40 58 20 94 16 C130 12 158 22 156 40 C155 52 146 58 134 58 C116 54 86 54 58 52 Z', '#d63a3a',
          `<path d="M40 50 C80 58 120 58 170 48 L170 70 L40 70 Z" fill="#9c2626" opacity=".45"/>`
        + `<ellipse cx="84" cy="27" rx="17" ry="6" fill="#fff" opacity=".3" transform="rotate(-10 84 27)"/>`, 3.6)
      + shape('M96 18 C95 10 97 5 101 5 C105 5 106 10 105 18 Z', '#d63a3a', '', 3) + `</g>`;
    return '';
  }
  // višina smrčka po vrstah (za rdeč nosek in brado)
  const NOS = { zmaj: 88, lisica: 90, sova: 92, macka: 88, netopir: 87, zaba: 87, podgana: 88, mocerad: 88, samorog: 96 };
  function accFace(id, y, r, X = EYE_X, sp = 'macka') {
    const R0 = r + 4, ny = NOS[sp] || 88;
    if (id === 'nosek') return `<circle cx="100" cy="${ny}" r="13" fill="#ff8a7a" opacity=".35"/><circle cx="100" cy="${ny}" r="8.6" fill="#e8413d" stroke="${OL}" stroke-width="3"/><ellipse cx="97" cy="${ny - 3}" rx="2.6" ry="2" fill="#fff" opacity=".9"/>`;
    // modrečeva brada: bela, valovita, z brki; usta ostanejo vidna
    if (id === 'brada') { const m = ny + 8;
      return shape(`M62 ${m - 6} C60 ${m + 16} 70 ${m + 24} 74 ${m + 36} C80 ${m + 36} 84 ${m + 44} 88 ${m + 50} C92 ${m + 52} 97 ${m + 60} 101 ${m + 68} C104 ${m + 60} 108 ${m + 52} 113 ${m + 50} C117 ${m + 44} 121 ${m + 36} 126 ${m + 36} C130 ${m + 24} 140 ${m + 16} 138 ${m - 6} C132 ${m + 6} 120 ${m + 10} 112 ${m + 4} C108 ${m + 13} 92 ${m + 13} 88 ${m + 4} C80 ${m + 10} 68 ${m + 6} 62 ${m - 6} Z`, '#ffffff',
          line(`M76 ${m + 12} C80 ${m + 24} 86 ${m + 32} 92 ${m + 42} M100 ${m + 16} C98 ${m + 32} 102 ${m + 44} 100 ${m + 58} M124 ${m + 12} C120 ${m + 24} 114 ${m + 32} 109 ${m + 42} M88 ${m + 14} C88 ${m + 22} 92 ${m + 30} 95 ${m + 36}`, 2, '#c4d2e4'), 3.6)
        + both(`M99 ${ny + 5} C91 ${ny + 1} 80 ${ny + 4} 73 ${ny + 1} C74 ${ny + 10} 91 ${ny + 14} 99 ${ny + 5} Z`, d => shape(d, '#ffffff', '', 3)); }
    if (id === 'zvocala') return X.map(x => `<path d="${starPath(x, y + 1, R0 + 4)}" fill="#ffb3d1" fill-opacity=".35" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
        + `<path d="${starPath(x, y + 1, R0 + 1)}" fill="none" stroke="#e86aa0" stroke-width="1.6" stroke-linejoin="round"/>`).join('')
      + line(`M${X[0] + R0 + 1} ${y - 2} Q100 ${y - 8} ${X[1] - R0 - 1} ${y - 2}`, 3);
    // smučarska očala: eno široko steklo v barvah neba in trak okoli glave
    if (id === 'smucarska') { const a = X[0] - 17, b = X[1] + 17, m = (X[0] + X[1]) / 2;
      return line(`M${a} ${y} L${a - 14} ${y - 4} M${b} ${y} L${b + 14} ${y - 4}`, 9) + line(`M${a} ${y} L${a - 13} ${y - 4} M${b} ${y} L${b + 13} ${y - 4}`, 4.4, '#e86a8a')
        + `<path d="M${a} ${y} C${a} ${y - 19} ${a + 12} ${y - 19} ${m} ${y - 18} C${b - 12} ${y - 19} ${b} ${y - 19} ${b} ${y} C${b} ${y + 16} ${b - 10} ${y + 17} ${m + 13} ${y + 15} C${m + 6} ${y + 14} ${m + 5} ${y + 7} ${m} ${y + 7} C${m - 5} ${y + 7} ${m - 6} ${y + 14} ${m - 13} ${y + 15} C${a + 10} ${y + 17} ${a} ${y + 16} ${a} ${y} Z" fill="#7fc8ff" fill-opacity=".5" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>`
        + `<path d="M${a} ${y} C${a} ${y - 19} ${a + 12} ${y - 19} ${m} ${y - 18} C${b - 12} ${y - 19} ${b} ${y - 19} ${b} ${y} C${b} ${y + 16} ${b - 10} ${y + 17} ${m + 13} ${y + 15} C${m + 6} ${y + 14} ${m + 5} ${y + 7} ${m} ${y + 7} C${m - 5} ${y + 7} ${m - 6} ${y + 14} ${m - 13} ${y + 15} C${a + 10} ${y + 17} ${a} ${y + 16} ${a} ${y} Z" fill="none" stroke="#fdfcf3" stroke-width="2.6" stroke-linejoin="round"/>`
        + `<path d="M${a + 8} ${y - 4} L${a + 17} ${y - 12} M${m + 14} ${y - 6} L${m + 21} ${y - 12}" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".85"/>`; }
    // srčkasta očala
    if (id === 'srcki') { const srce = (x, k) => `M${x} ${y + 13 * k} C${x - 19 * k} ${y + 1 * k} ${x - 15 * k} ${y - 14 * k} ${x - 6 * k} ${y - 12 * k} C${x - 2 * k} ${y - 11 * k} ${x} ${y - 7 * k} ${x} ${y - 6 * k} C${x} ${y - 7 * k} ${x + 2 * k} ${y - 11 * k} ${x + 6 * k} ${y - 12 * k} C${x + 15 * k} ${y - 14 * k} ${x + 19 * k} ${y + 1 * k} ${x} ${y + 13 * k} Z`;
      return line(`M${X[0] + 16} ${y - 4} Q${(X[0] + X[1]) / 2} ${y - 9} ${X[1] - 16} ${y - 4}`, 3.4) + X.map(x => `<path d="${srce(x, 1.32)}" fill="#ff8fb0" fill-opacity=".38" stroke="${OL}" stroke-width="6.4" stroke-linejoin="round"/><path d="${srce(x, 1.32)}" fill="none" stroke="#e8504a" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 11} ${y - 6} L${x - 7} ${y - 10}" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`).join(''); }
    if (id === 'monokel') return `<circle cx="${X[1]}" cy="${y}" r="${R0 + 1}" fill="rgba(255,255,255,.18)" stroke="#d9a63a" stroke-width="4"/><circle cx="${X[1]}" cy="${y}" r="${R0 + 1}" fill="none" stroke="${OL}" stroke-width="1.4"/>`
      + `<path d="M${X[1] + R0} ${y + 4} C${X[1] + R0 + 8} ${y + 20} ${X[1] + R0 - 2} ${y + 34} ${X[1] + R0 + 6} ${y + 44}" fill="none" stroke="#d9a63a" stroke-width="2" stroke-dasharray="3 2.4"/>`
      + `<path d="M${X[1] - 5} ${y - 6} L${X[1] - 1} ${y - 9}" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`;
    if (id !== 'ocala' && id !== 'soncna') return '';
    const R = r + 4, fill = id === 'soncna' ? '#2b2530' : 'rgba(255,255,255,.15)', op = id === 'soncna' ? .92 : 1, EYE_X = X;
    return EYE_X.map(x => `<circle cx="${x}" cy="${y}" r="${R}" fill="${fill}" opacity="${op}" stroke="${OL}" stroke-width="3.2"/>`).join('')
      + (id === 'soncna' ? EYE_X.map(x => `<path d="M${x - 7} ${y - 5} L${x - 2} ${y - 9}" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`).join('') : '')
      + line(`M${EYE_X[0] + R} ${y} Q100 ${y - 6} ${EYE_X[1] - R} ${y}`, 3);
  }
  function accNeck(id) {
    if (id === 'ovratnica') return shape('M70 116 C86 126 114 126 130 116 L130 124 C114 134 86 134 70 124 Z', '#c0392b', '', 3)
      + `<circle cx="100" cy="134" r="6" fill="#f2c94a" stroke="${OL}" stroke-width="2.5"/>`;
    if (id === 'sal') return shape('M66 114 C86 128 114 128 134 114 L136 126 C114 140 86 140 64 126 Z', '#e0874a',
        `<path d="M60 118 L140 118 L140 122 L60 122 Z" fill="#fdfcf3" opacity=".7"/>`, 3)
      + shape('M114 128 L126 128 L130 160 L116 160 Z', '#e0874a', `<path d="M110 146 L134 146 L134 150 L110 150 Z" fill="#fdfcf3" opacity=".7"/>`, 3);
    // čarobni plašček: robova padata ob telesu, ovratnik in zvezdna zaponka pod brado
    if (id === 'plascek') {
      const side = 'M68 114 C58 132 52 158 50 182 C58 186 66 184 72 180 C72 152 76 130 86 118 Z';
      return both(side, d => shape(d, '#3d3391', `<path d="M40 150 L160 150 L160 200 L40 200 Z" fill="#2a2470" opacity=".35"/>`, 3.6))
        + [[58, 150], [56, 170], [142, 150], [144, 170]].map(([x, y]) => `<path d="${starPath(x, y, 3.2)}" fill="#f4c542"/>`).join('')
        + shape('M64 112 C84 124 116 124 136 112 L138 122 C116 136 84 136 62 122 Z', '#5a4fc0', '', 3.2)
        + `<path d="${starPath(100, 127, 8)}" fill="#f4c542" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
    }
    if (id === 'amulet') return line('M74 116 C84 132 116 132 126 116', 2.4, '#d9a63a') + line('M100 130 L100 136', 2, '#d9a63a')
      + `<circle cx="100" cy="145" r="9.5" fill="#f4c542" stroke="${OL}" stroke-width="2.6"/>`
      + `<path d="M103 139 a6 6 0 1 0 2 11 a4.6 4.6 0 1 1 -2 -11 Z" fill="#3d3391"/>` + sparkle(112, 140, 3.5, '#fff');
    // ogrlica s snežinko
    if (id === 'snezinka') return line('M74 116 C84 132 116 132 126 116', 5) + line('M74 116 C84 132 116 132 126 116', 2, '#dfe6ee')
      + `<circle cx="100" cy="144" r="13" fill="#5a8fe0" stroke="${OL}" stroke-width="3"/>` + [0, 60, 120].map(a => `<path d="M100 135 L100 153 M97.4 137.6 L100 140 L102.6 137.6 M97.4 150.4 L100 148 L102.6 150.4" transform="rotate(${a} 100 144)" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>`).join('');
    // pisane lučke okoli vratu (mirne, ne utripajo)
    if (id === 'lucke') return line('M62 114 C78 136 122 136 138 114', 3.4, '#3f7a4f')
      + [[68, 122, '#f2c94a', 24], [80, 129, '#e8504a', 14], [93, 133, '#5a8fe0', 5], [107, 133, '#f2c94a', -5], [120, 129, '#7cc35d', -14], [132, 122, '#e06fb4', -24]].map(([x, y, c, a]) =>
          `<g transform="translate(${x} ${y}) rotate(${a})"><circle cx="0" cy="9" r="10" fill="${c}" opacity=".25"/><path d="M-3.4 0 L3.4 0 C7.6 7 5 15 0 17 C-5 15 -7.6 7 -3.4 0 Z" fill="${c}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-3.6 -2.4 L3.6 -2.4 L3.6 2 L-3.6 2 Z" fill="#3f7a4f" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="-1.6" cy="8" rx="1.3" ry="2.8" fill="#fff" opacity=".8"/></g>`).join('');
    if (id === 'zvoncek') return shape('M70 116 C86 126 114 126 130 116 L130 124 C114 134 86 134 70 124 Z', '#3f9a6a', '', 3)
      + shape('M93 140 C93 131 107 131 107 140 L110 146 L90 146 Z', '#f4c542', `<ellipse cx="97" cy="136" rx="2.4" ry="3.6" fill="#fff" opacity=".6"/>`, 2.6)
      + `<circle cx="100" cy="148" r="2.6" fill="#d9a63a" stroke="${OL}" stroke-width="1.6"/>`;
    if (id === 'metuljcek') return shape('M100 124 L82 114 L82 134 Z', '#6a4fc0', '', 3) + shape('M100 124 L118 114 L118 134 Z', '#6a4fc0', '', 3)
      + `<circle cx="100" cy="124" r="5" fill="#8a6fe0" stroke="${OL}" stroke-width="2.5"/>`;
    // rdeča rutica (bandana): trak okoli vratu in trikotnik z belim robom in vzorcem
    if (id === 'bandana') {
      const W = '#fdfcf3', dots = (pts, r) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${W}"/>`).join('');
      return shape('M66 113 C86 127 114 127 134 113 L135 121 C114 135 86 135 65 121 Z', '#d0342c',
          dots([[72, 119], [82, 124], [92, 127], [108, 127], [118, 124], [128, 119]], 1.6), 3)
        + shape('M68 120 C88 132 112 132 132 120 C126 138 112 154 100 166 C88 154 74 138 68 120 Z', '#d0342c',
            line('M76 127 C88 135 112 135 124 127', 1.8, W) + line('M77 129 C84 144 92 152 100 159 C108 152 116 144 123 129', 1.8, W)
          + `<path d="M93 138 C86 136 86 146 94 146 C99 146 99 141 96 140" fill="none" stroke="${W}" stroke-width="2" stroke-linecap="round"/>`
          + `<path d="M107 138 C114 136 114 146 106 146 C101 146 101 141 104 140" fill="none" stroke="${W}" stroke-width="2" stroke-linecap="round"/>`
          + dots([[100, 140], [100, 151], [87, 133], [113, 133]], 1.8), 3);
    }
    return '';
  }

  /* Odrasla žival; head = koliko večja je glava (mladiči imajo večjo). */
  const EYE_X = [76, 124];
  function creature(pet, head) {
    const c = (BODY[pet.body] || BODY.gozd).c, b = (BELLY[pet.belly] || BELLY.krema).c;
    const sp = (SP[pet.species] || SP.zmaj)(c, b, pet.pattern);
    const body = shape(sp.bodyD || SIT, sp.bodyC || c, (sp.bodyC ? '' : patternFill(pet.pattern, c, 100, 150, 34)) + (sp.bodyIn || ''), 4.4);
    // noge: stegna zadnjih nog, zunanja rob sprednjih nog in sredinska črta
    const legs = sp.legs === false ? '' : both('M64 156 C70 162 73 172 74 186', d => line(d, 3))
      + both('M84 134 C84 152 84 170 84 186', d => line(d, 3)) + line(`M100 ${sp.legs} L100 186`, 3);
    const eyeX = sp.eyeX || EYE_X, eyeY = sp.eyeY || 80, eyeR = sp.eyeR || 8;
    const eq = pet.equip || {}, noEars = ACC[eq.glava] && ACC[eq.glava].hidesEars;
    // pod čelado, kapo in baretko ima sova okroglo glavo (čopki bi štrleli skozi)
    const headS = shape(noEars && pet.species === 'sova' ? HEAD : sp.headD || HEAD, c, patternFill(pet.pattern, c, 100, 66, 34, true) + (sp.headIn || ''), 4.4);
    const cheeks = eyeX.map((x, i) => `<ellipse cx="${sp.cheekX ? sp.cheekX[i] : x + (i ? 12 : -12)}" cy="${sp.cheekY || eyeY + 12}" rx="8.5" ry="5" fill="#f7a1b2" opacity=".85"/>`).join('');
    const hat = sp.hatY ? `<g transform="translate(0 ${sp.hatY})">${accHead(eq.glava)}</g>` : accHead(eq.glava);
    const eyesS = eyes(pet.eyes, eyeX[0], eyeX[1], eyeY, eyeR), over = noEars && sp.bumps;
    const headAll = (noEars ? '' : sp.ears || '') + headS + cheeks + sp.face + (over ? hat + sp.bumps : '') + eyesS
      + accFace(eq.obraz, eyeY, 8, eyeX, pet.species) + (over ? '' : hat);
    // glavo povečamo okoli vratu (100, 110)
    const k = head || 1;
    return (sp.back || '') + body + legs + (sp.over || '') + accNeck(eq.vrat)
      + `<g transform="translate(100 110) scale(${k}) translate(-100 -110)">${headAll}</g>`;
  }

  /* Jajce: zmajček spi zvit v bisernem jajcu (po referenčni sliki),
     sovica je naslikana na kremnem jajcu s peresi. */
  const EGG = 'M100 40 C134 40 154 96 154 128 C154 162 130 184 100 184 C70 184 46 162 46 128 C46 96 66 40 100 40 Z';
  const zzz = (x, y) => [[0, 0, 13], [12, -14, 10], [21, -26, 8]].map(([dx, dy, f]) =>
    `<text x="${x + dx}" y="${y + dy}" font-size="${f}" font-weight="900" font-family="system-ui, sans-serif" fill="#7a6f9a">z</text>`).join('');
  const sleepEye = (x, y, w = 6) => line(`M${x - w} ${y} Q${x} ${y + w * .8} ${x + w} ${y}`, 2.8);
  /* Razpoke (0–3): vsakih 10 pravilnih ena. Narisane znotraj lupine. */
  const CRACKS = ['M120 52 L113 66 L123 74 L114 88 L119 96',
                  'M50 112 L62 110 L59 122 L72 126 L67 140',
                  'M76 64 L86 72 L95 63 L104 74 L114 66 L126 76 L132 70'];
  const cracks = n => CRACKS.slice(0, n).map(d => line(d, 3.6) + line(d, 1.4, '#fffaf0')).join('');
  function egg(pet, n = 0) {
    const c = (BODY[pet.body] || BODY.gozd).c, b = (BELLY[pet.belly] || BELLY.krema).c;
    let inner;
    if (pet.species === 'zmaj') {
      inner = `<path d="M30 30 L170 30 L170 190 L30 190 Z" fill="${mix(c, '#ffffff', .78)}"/>`
        + `<g transform="translate(100 124) scale(.68) translate(-100 -128)">${dragonSleep(pet, false)}</g>`
        + `<ellipse cx="74" cy="72" rx="8" ry="16" fill="#fff" opacity=".75" transform="rotate(24 74 72)"/>`;
    } else if (pet.species === 'zaba') {
      // žabje jajce: prosojna žele kroglica, v njej spi zvit paglavček
      inner = `<path d="M30 30 L170 30 L170 190 L30 190 Z" fill="${mix('#cfeff4', c, .18)}"/>`
        + [[64, 70, 9], [140, 92, 7], [58, 150, 6], [138, 160, 10], [110, 58, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".55"/>`).join('')
        + shape('M116 128 C138 136 146 156 132 170 C126 160 120 150 106 142 Z', c, `<path d="M120 140 C134 146 140 158 132 168" fill="none" stroke="${light(c)}" stroke-width="5" opacity=".7"/>`, 3.6)
        + shape('M72 112 C72 94 86 84 100 84 C116 84 128 94 128 112 C128 130 116 140 100 140 C84 140 72 130 72 112 Z', c, `<ellipse cx="100" cy="128" rx="18" ry="10" fill="${b}"/>`, 3.8)
        + sleepEye(89, 110, 5.5) + sleepEye(111, 110, 5.5) + line('M95 122 Q100 125 105 122', 2.2)
        + `<ellipse cx="80" cy="120" rx="5" ry="3" fill="#f7a1b2"/><ellipse cx="120" cy="120" rx="5" ry="3" fill="#f7a1b2"/>`
        + `<ellipse cx="66" cy="96" rx="6" ry="14" fill="#fff" opacity=".7" transform="rotate(18 66 96)"/>`;
    } else if (pet.species === 'mocerad') {
      // jajce z rumenimi lisami, v njem zvit močeradek s plamenčkom na repu
      const Y = '#f2c94a', sp = pts => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${Y}" stroke="${OL}" stroke-width="1.8"/>`).join('');
      inner = `<path d="M30 30 L170 30 L170 190 L30 190 Z" fill="#fbf2e2"/>` + sp([[62, 76, 6], [138, 70, 5], [52, 140, 5], [146, 136, 6], [100, 52, 4]])
        + shape('M66 118 C58 146 80 168 108 166 C132 164 146 146 138 124 C132 140 120 150 102 150 C84 150 74 138 74 122 Z', c, sp([[86, 156, 4], [118, 156, 4]]), 3.6)
        + FLAME(140, 118, .7)
        + shape('M74 104 C74 86 86 76 100 76 C116 76 128 86 128 104 C128 122 116 132 100 132 C84 132 74 122 74 104 Z', c, sp([[86, 84, 4.5], [114, 84, 4.5]]), 3.8)
        + sleepEye(89, 104, 5.5) + sleepEye(111, 104, 5.5) + line('M94 116 Q100 120 106 116', 2.2)
        + `<ellipse cx="80" cy="113" rx="5" ry="3" fill="#f7a1b2"/><ellipse cx="120" cy="113" rx="5" ry="3" fill="#f7a1b2"/>`
        + `<ellipse cx="66" cy="98" rx="5" ry="11" fill="#fff" opacity=".7" transform="rotate(14 66 98)"/>`;
    } else {
      const leaf = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${shape('M0 -16 C7 -7 7 7 0 16 C-7 7 -7 -7 0 -16 Z', mix(c, '#ffffff', .2), line('M0 -14 L0 14', 1.8, shade(c)), 2.6)}</g>`;
      inner = `<path d="M30 30 L170 30 L170 190 L30 190 Z" fill="#fbf2e2"/>`
        + shape('M66 104 C64 88 66 74 70 62 C78 70 88 72 100 72 C112 72 122 70 130 62 C134 74 136 88 134 104 C132 128 118 140 100 140 C82 140 68 128 66 104 Z', c, '', 3.6)
        + shape('M100 88 C92 78 74 78 74 96 C74 112 88 120 100 120 C112 120 126 112 126 96 C126 78 108 78 100 88 Z', b, '', 2.8)
        + sleepEye(88, 100, 6) + sleepEye(112, 100, 6)
        + shape('M96 104 C96 102 104 102 104 104 C104 107 102 110 100 112 C98 110 96 107 96 104 Z', '#f2a24e', '', 2.2)
        + both('M68 112 C72 134 88 148 100 150 C94 136 84 122 68 112 Z', d => shape(d, shade(c), '', 3))
        + leaf(66, 156, -30) + leaf(136, 152, 30) + leaf(124, 170, 50)
        + `<ellipse cx="62" cy="104" rx="5" ry="11" fill="#fff" opacity=".7" transform="rotate(14 62 104)"/>`;
    }
    return shape(EGG, '#fff', inner + cracks(n), 4.4) + (pet.species !== 'sova' && n < 3 ? zzz(140, 70) : '')
      + (n >= 3 ? sparkle(160, 64, 8) + sparkle(40, 90, 6) : '');
  }

  /* Košarica z ročajem: zadnji del (ročaj, notranjost, blazina v barvi
     trebuščka) in sprednji del (pletenje, odejica čez rob). dy = zamik. */
  const WICKER = '#d9a062', WICK_D = '#a86f38', WICK_L = '#ecc58e';
  const basketBack = (dy = 0, pet = {}) => {
    const b = (BELLY[pet.belly] || BELLY.krema).c;
    const h = 'M50 136 C46 70 70 46 100 46 C130 46 154 70 150 136';
    return `<g transform="translate(0 ${dy})">` + line(h, 12) + line(h, 7, WICKER)
      + [[58, 84], [72, 60], [100, 48], [128, 60], [142, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${WICK_D}"/>`).join('')
      + shape('M46 136 C46 122 154 122 154 136 C154 146 46 146 46 136 Z', '#8a5a34', '', 4)
      + shape('M52 136 C60 118 140 118 148 136 Z', b, '', 3.4) + `</g>`;
  };
  function basketFront(dy = 0, pet = {}) {
    const b = (BELLY[pet.belly] || BELLY.krema).c;
    const front = 'M44 136 C60 150 140 150 156 136 C156 168 132 188 100 188 C68 188 44 168 44 136 Z';
    const rows = [152, 164, 176];
    const weave = rows.map(y => line(`M40 ${y} Q100 ${y + 10} 160 ${y}`, 2.6, WICK_D)).join('')
      + rows.map((y, i) => [-48, -28, -8, 12, 32, 52].map(dx => {
          const x = 100 + dx + (i % 2 ? 10 : 0), yy = y + 5 * (1 - ((x - 100) / 60) ** 2);
          return line(`M${x} ${yy - 7} L${x} ${yy + 3}`, 2.4, WICK_D);
        }).join('')).join('');
    return `<g transform="translate(0 ${dy})">`
      + shape(front, WICKER, weave, 4.2)
      // odejica čez rob
      + shape('M62 138 C78 148 104 150 124 146 C122 156 112 168 100 170 C88 166 72 156 62 138 Z', b,
          line('M78 152 Q92 160 108 154', 1.6, shade(b)), 3.4)
      // rob košarice kot debela vrv
      + line('M44 136 C60 150 140 150 156 136', 11, OL) + line('M44 136 C60 150 140 150 156 136', 6, WICK_L)
      + `</g>`;
  }
  /* Spanček v košarici (lisička, mucek): zvit klobčič, glava na boku,
     rep ovit naokoli. */
  const openEye = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4.4" ry="5.4" fill="${OL}"/><circle cx="${x + 1.4}" cy="${y - 2}" r="1.6" fill="#fff"/>`;
  /* n = koliko se je že prebudil (0–3), enako kot razpoke na jajcu. */
  function sleeper(pet, n = 0) {
    const c = (BODY[pet.body] || BODY.gozd).c, b = (BELLY[pet.belly] || BELLY.krema).c;
    const fox = pet.species === 'lisica';
    const body = shape('M70 120 C70 100 92 94 116 96 C140 98 152 110 152 124 C152 136 140 142 116 142 C92 142 70 138 70 120 Z', c,
        patternFill(pet.pattern, c, 120, 116, 26), 4.2);
    const tipEar = d => shape(d, c, (fox ? `<path d="M20 40 L180 40 L180 74 L20 74 Z" fill="${SOCK}"/>` : ''), 4);
    // lisička ima visoka ušesa s temnimi konicami, mucek nižja z rožnato notranjostjo
    const sp = pet.species, bat = sp === 'netopir', rat = sp === 'podgana', uni = sp === 'samorog';
    const earsX = bat
      ? both0('M52 98 C42 82 40 66 46 52 C58 58 70 70 74 82 Z', 'M90 84 C96 70 106 58 118 54 C120 68 114 82 106 92 Z', d => shape(d, c, '', 4))
        + `<path d="M55 90 C49 80 48 70 51 62 C58 66 64 73 67 80 Z" fill="${PAD}"/><path d="M97 84 C101 76 107 68 113 64 C113 72 110 80 105 86 Z" fill="${PAD}"/>`
      : rat
      ? shape('M54 100 C40 100 34 86 40 76 C46 66 62 68 66 80 C70 90 64 98 54 100 Z', c, '', 4) + shape('M96 86 C94 74 102 64 114 66 C124 68 126 82 118 90 C112 96 102 96 96 86 Z', c, '', 4)
        + `<path d="M54 94 C45 94 41 86 45 80 C49 74 58 75 61 82 C63 88 60 93 54 94 Z" fill="${PAD}"/><path d="M101 85 C100 78 105 72 112 73 C118 74 119 82 115 87 C111 90 104 90 101 85 Z" fill="${PAD}"/>`
      : uni
      ? shape('M48 104 C40 120 42 140 52 150 C54 138 58 126 66 118 Z', MANE[1], '', 3.6)
        + shape('M54 98 C50 88 52 78 58 70 C66 76 70 84 70 92 Z', c, '', 4) + shape('M92 88 C96 80 102 74 110 72 C112 80 110 88 104 94 Z', c, '', 4)
      : null;
    const ears = earsX != null ? earsX : fox
      ? tipEar('M52 98 C46 84 46 70 52 60 C60 64 70 72 74 82 Z') + tipEar('M90 84 C94 74 102 64 112 60 C114 70 112 84 106 92 Z')
        + `<path d="M56 90 C53 82 53 74 56 68 C60 71 65 76 68 82 Z" fill="${b}"/><path d="M97 83 C100 77 104 72 108 69 C109 75 108 81 104 87 Z" fill="${b}"/>`
      : tipEar('M52 100 C48 90 50 80 55 72 C63 76 70 82 74 88 Z') + tipEar('M90 88 C95 80 101 75 108 72 C110 80 108 88 104 95 Z')
        + `<path d="M56 93 C55 87 56 82 58 78 C62 80 66 83 68 87 Z" fill="${PAD}"/><path d="M96 87 C99 83 102 80 105 78 C106 83 105 87 103 91 Z" fill="${PAD}"/>`;
    const head = shape('M46 118 C46 98 60 88 78 88 C96 88 110 98 110 116 C110 134 96 142 78 142 C60 142 46 134 46 118 Z', c,
        patternFill(pet.pattern, c, 78, 112, 18)
      + (fox ? `<path d="M36 120 C52 122 66 120 78 128 C90 120 104 122 120 120 L120 150 L36 150 Z" fill="${b}"/>` : ''), 4.2);
    const face = (n >= 3 ? openEye(66, 117) : sleepEye(66, 118, 6)) + (n >= 2 ? openEye(90, 117) : sleepEye(90, 118, 6))
      + `<ellipse cx="57" cy="128" rx="6" ry="3.6" fill="#f7a1b2"/><ellipse cx="99" cy="128" rx="6" ry="3.6" fill="#f7a1b2"/>`
      + (fox ? `<ellipse cx="78" cy="126" rx="3.6" ry="2.6" fill="${OL}"/>` : rat ? `<ellipse cx="78" cy="126" rx="4" ry="3" fill="#f28aa0" stroke="${OL}" stroke-width="2"/>`
        : `<path d="M75 125 C75 123.5 81 123.5 81 125 C81 126.5 79.5 128 78 128 C76.5 128 75 126.5 75 125 Z" fill="${OL}"/>`)
      + line('M72 131 Q75 134 78 131 Q81 134 84 131', 2)
      + (bat ? `<path d="M80 132 L81.6 136 L83.2 132 Z" fill="#fff" stroke="${OL}" stroke-width="1.3"/>` : '')
      + (uni ? shape('M70 92 L78 62 L86 92 Z', '#f4c542', line('M73 84 L83 81 M75 75 L81 73', 1.6, '#d89936'), 3)
             + shape('M56 96 C64 84 84 82 98 90 C90 92 86 96 84 102 C80 96 72 96 68 104 C66 98 62 96 56 96 Z', MANE[0], '', 3) : '')
      + (fox || bat || uni ? '' : ['M50 124 L36 122', 'M50 129 L36 131', 'M106 124 L120 122', 'M106 129 L120 131'].map(d => line(d, 1.8)).join(''));
    // rep ovit spredaj, konica pod brado
    const TAIL = 'M150 122 C162 138 140 150 110 150 C92 150 74 150 62 144 C66 136 82 140 100 139 C124 138 144 136 150 122 Z';
    const tail = rat ? line('M150 124 C160 140 140 152 104 150 C86 149 72 148 62 144', 8) + line('M150 124 C160 140 140 152 104 150 C86 149 72 148 62 144', 4.5, PAD)
      : bat ? shape(TAIL, mix(c, '#3a2840', .28), line('M146 128 C140 140 120 144 100 144', 1.8, shade(mix(c, '#3a2840', .28))) + line('M130 138 L124 150 M108 142 L104 150', 1.8, shade(mix(c, '#3a2840', .28))), 3.8)
      : uni ? shape(TAIL, MANE[0], line('M146 130 C138 142 112 146 80 144', 2, MANE[1]), 3.8)
      : shape(TAIL, c, fox ? `<ellipse cx="62" cy="144" rx="16" ry="10" fill="${b}"/>` : '', 3.8);
    const z = n === 0 ? zzz(122, 82) : n === 1 ? `<text x="124" y="80" font-size="11" font-weight="900" font-family="system-ui, sans-serif" fill="#7a6f9a">z</text>`
      : n >= 3 ? sparkle(130, 74, 7) + sparkle(36, 96, 5) : '';
    return basketBack(0, pet) + body + ears + head + face + tail + basketFront(0, pet) + z;
  }

  /* Zmajček spi zvit (v jajcu): glava na tačkah, rep ovit spredaj z
     luskastim trebuhom, bodice po hrbtu, ušesne plavuti v barvi trebuščka. */
  function dragonSleep(pet, z = true) {
    const c = (BODY[pet.body] || BODY.gozd).c, b = (BELLY[pet.belly] || BELLY.krema).c, D = shade(c);
    const spike = (x, y, a, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${shape('M-8 4 C-6 -6 -2 -13 2 -15 C5 -8 8 -2 8 4 Z', c, '', 3.4)}</g>`;
    const spikes = [[44, 132, -70, .9], [50, 114, -50], [62, 98, -32], [78, 88, -14], [96, 84, 4, .9]].map(a => spike(...a)).join('');
    const tail = shape('M52 150 C40 168 58 184 96 186 C124 187 150 184 166 174 C150 172 132 172 112 170 C84 168 66 162 60 148 Z', c,
        `<path d="M40 176 C70 192 130 192 170 172 L170 200 L40 200 Z" fill="${b}"/>`
      + [70, 86, 102, 118, 134, 150].map(x => line(`M${x} 180 L${x - 2} 192`, 2, mix(b, '#a06a30', .45))).join(''), 4);
    const body = shape('M42 146 C38 114 60 88 94 86 C114 85 126 92 132 104 L134 152 C116 170 60 172 42 146 Z', c,
        patternFill(pet.pattern, c, 84, 124, 34)
      + [[62, 116, 6, 4], [52, 136, 4, 3], [74, 102, 4, 3], [88, 140, 5, 3.4]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${D}" opacity=".45"/>`).join('')
      + `<ellipse cx="90" cy="100" rx="10" ry="5" fill="${light(c)}" opacity=".7" transform="rotate(-14 90 100)"/>`, 4.2)
      // stegno zadnje noge s kremplji
      + line('M58 156 C54 136 66 120 88 124', 3) + line('M88 124 C98 128 102 140 98 154', 3);
    const paw = x => shape(`M${x - 10} 158 C${x - 10} 148 ${x + 10} 146 ${x + 12} 156 C${x + 12} 162 ${x - 10} 164 ${x - 10} 158 Z`, c,
        '', 3.2) + [-4, 2, 8].map(d => line(`M${x + d} 158 L${x + d} 162`, 1.8)).join('');
    const head = shape('M90 118 C90 96 106 82 124 82 C144 82 158 96 156 120 C154 140 142 150 124 152 C104 154 90 140 90 118 Z', c,
        patternFill(pet.pattern, c, 124, 112, 24)
      + `<ellipse cx="112" cy="92" rx="9" ry="4.5" fill="${light(c)}" opacity=".7" transform="rotate(-20 112 92)"/>`
      + `<ellipse cx="146" cy="138" rx="12" ry="8" fill="${light(c)}" opacity=".35"/>`, 4.2);
    const fin = shape('M96 112 C84 110 74 102 68 90 C80 90 90 96 98 104 Z', b, line('M74 93 L95 108', 1.6, mix(b, '#a06a30', .45)), 3.2);
    const horns = shape('M108 88 C104 78 106 68 112 62 C116 68 119 77 119 86 Z', c, '', 3.4)
      + shape('M140 86 C142 76 147 69 153 67 C154 76 152 84 148 90 Z', c, '', 3.4)
      + spike(126, 82, 6, .7);
    const face = sleepEye(112, 118, 7) + sleepEye(140, 116, 6.5)
      + line('M105 108 Q112 105 119 108', 2.2, D) + line('M134 106 Q141 103 147 106', 2.2, D)
      + `<ellipse cx="106" cy="128" rx="6.5" ry="4" fill="#f7a1b2"/><ellipse cx="150" cy="126" rx="5.5" ry="3.6" fill="#f7a1b2"/>`
      + `<ellipse cx="128" cy="134" rx="2" ry="1.4" fill="${OL}"/><ellipse cx="138" cy="133" rx="2" ry="1.4" fill="${OL}"/>`
      + line('M126 142 Q133 146 140 141', 2.2);
    return spikes + tail + body + fin + horns + head + face + paw(112, 1) + paw(136, 1) + (z ? zzz(160, 70) : '');
  }

  const crown = () => `<g transform="translate(0 -6)">${shape('M78 34 L84 10 L94 26 L100 6 L106 26 L116 10 L122 34 Z', '#f4c542',
      `<path d="M70 28 L130 28 L130 40 L70 40 Z" fill="#d89936"/>`, 3.5)}<circle cx="100" cy="20" r="3.5" fill="#e86a8a" stroke="${OL}" stroke-width="2"/></g>`;
  const shell = () => shape('M44 160 L56 150 L66 162 L80 148 L92 162 L104 148 L116 162 L130 148 L142 160 L156 152 C158 176 138 192 100 192 C62 192 42 176 44 160 Z',
    '#fbf6e6', `<path d="M40 176 L160 176 L160 200 L40 200 Z" fill="#e8dcc0"/>`, 3.5);

  /* Izrez glave za majhno okroglo sličico (ploščica ljubljenčka v vrstici
     zgoraj). Mladiček in mlad sta narisana manjša in nižje, zato ima vsaka
     stopnja svoj izrez; izračunano iz glave (x 34–166 z lički, y 10–116)
     in povečav v draw(). */
  const FACE_BOX = { jajce: '40 40 120 150', mladicek: '46 54 108 108', mlad: '38 30 124 124',
                     odrasel: '32 4 136 136', koncna: '32 0 136 136' };
  const faceBox = stage => FACE_BOX[stage] || FACE_BOX.odrasel;

  /* Visok klobuk ali rog bi segel čez zgornji rob platna: tako žival narišemo malo manjšo (tla ostanejo na y 186).
     HAT_TOP = zgornji rob predmeta na navadni glavi; žabica ga nosi 16 višje. */
  const HAT_TOP = { carklobuk: -13, cilinder: 0, celada: 12, baretka: 6, kapa: 14, kapacof: -4, rogovcki: 0, nausniki: 26, zvezdokrog: -12 };
  function fit(pet) {
    const h = (pet.equip || {}).glava, hides = ACC[h] && ACC[h].hidesEars;
    const top = Math.min(h in HAT_TOP ? HAT_TOP[h] - (pet.species === 'zaba' ? 16 : 0) : 0, pet.species === 'samorog' && !hides ? -5 : 0);
    const risba = creature(pet, 1);
    return top >= 0 ? risba : `<g transform="translate(100 186) scale(${(183 / (186 - top)).toFixed(3)}) translate(-100 -186)">${risba}</g>`;
  }

  /* Glavna risba. stage: jajce | mladicek | mlad | odrasel | koncna
     o.cracks: pri jajcu razpoke / prebujanje v košarici (0–3). */
  function draw(pet, stage, o = {}) {
    pet = Object.assign({ species: 'zmaj', body: 'gozd', belly: 'krema', eyes: 'rjave', pattern: 'brez' }, pet || {});
    const vb = o.viewBox || '0 0 200 200';
    let s = `<ellipse cx="100" cy="188" rx="${stage === 'jajce' ? 46 : 52}" ry="7" fill="#05270b" opacity=".12"/>`;
    const st0 = startOf(pet.species), bas = st0 === 'kosara';
    if (stage === 'jajce') {
      const n = Math.max(0, Math.min(3, o.cracks | 0));
      s += `<g class="pa-egg c${n}">${bas ? sleeper(pet, n) : egg(pet, n)}</g>`;
    }
    else if (stage === 'mladicek') s += (bas ? basketBack(10, pet) : '')
      + `<g transform="translate(100 192) scale(.66) translate(-100 -186)">${creature(pet, 1.22)}</g>`
      + (st0 === 'jajce' ? shell() : bas ? basketFront(10, pet) : '');
    else if (stage === 'mlad') s += `<g transform="translate(100 188) scale(.82) translate(-100 -186)">${creature(pet, 1.1)}</g>`;
    else {
      if (stage === 'koncna') s = `<circle cx="100" cy="110" r="88" fill="#dde236" opacity=".22"/><circle cx="100" cy="110" r="70" fill="#dde236" opacity=".18"/>` + s;
      s += fit(pet);
      if (stage === 'koncna') s += (pet.equip && pet.equip.glava || pet.species === 'samorog' ? '' : crown())
        + sparkle(30, 60, 9) + sparkle(172, 48, 7) + sparkle(168, 140, 8) + sparkle(28, 150, 6);
    }
    /* inner: samo vsebina, za vgradnjo v drugo risbo (spremljevalec ob liku) */
    if (o.inner) return s;
    return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" class="pa-svg">${s}</svg>`;
  }

  window.PetArt = { draw, faceBox, hatches, startOf, words, stageName, SPECIES, BODY, BELLY, EYES, PATTERN, FREE, UNLOCKS, MILESTONES, STAGES, ACC, SLOT_NAME, stageOf, allowed, unlockAt };
})();
