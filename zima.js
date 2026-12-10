/* Zimska podoba Brihte (Nino, 9. 12. 2026).
   Doda razred "zima" na <html>; vse zimske barve in vzorci visijo na njem
   (style.css: razdelek ZIMA, lik.html: :root.zima, album: zimski okvirji sličic).
   Vklopi se sama od začetka čarovniške sezone do pomladnega dela albuma.
   Predogled pred tem: dodaj ?zima=1 na konec naslova strani (velja do zaprtja
   zavihka, tudi v oknu Moj svet), ?zima=0 ga izklopi. Naloži se v <head>,
   da se stran ne pokaže najprej v jesenskih barvah.
   Preizkuševalec s predogledom zime (album_testers.season = 2, Nino 10. 12. 2026: pik5)
   jo vidi tudi brez ?zima=1: album.js in lik.html po stanju iz baze pokličeta
   BrihtaZima.preizkus(), ki si to zapomni na napravi do odjave ali do jesenskega stanja. */
(function () {
  const OD = '2027-01-04', DO = '2027-02-28';
  const KLJUC = 'brihta_zima', PZ = 'brihta_zima_pz';
  let pred = false, pz = false;
  try {
    const q = new URLSearchParams(location.search).get('zima');
    if (q === '1') sessionStorage.setItem(KLJUC, '1');
    if (q === '0') sessionStorage.removeItem(KLJUC);
    pred = sessionStorage.getItem(KLJUC) === '1';
    pz = localStorage.getItem(PZ) === '1';
  } catch (e) { /* zasebno brskanje brez shrambe: samo datum */ }
  const d = new Date();
  const dan = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const vSezoni = dan >= OD && dan <= DO;
  const on = pred || (pz && dan < OD) || vSezoni;
  if (on) document.documentElement.classList.add('zima');
  window.BRIHTA_ZIMA = on;
  /* da = prijavljen učenec ima predogled zimske sezone pred njenim začetkom */
  window.BrihtaZima = {
    preizkus(da) {
      da = !!da && dan < OD;
      try { if (da) localStorage.setItem(PZ, '1'); else localStorage.removeItem(PZ); } catch (e) { /* brez shrambe */ }
      const zdaj = pred || da || vSezoni;
      document.documentElement.classList.toggle('zima', zdaj);
      window.BRIHTA_ZIMA = zdaj;
    }
  };
})();
