/* Zimska podoba Brihte (Nino, 9. 12. 2026).
   Doda razred "zima" na <html>; vse zimske barve in vzorci visijo na njem
   (style.css: razdelek ZIMA, lik.html: :root.zima, album: zimski okvirji sličic).
   Vklopi se sama od začetka čarovniške sezone do pomladnega dela albuma.
   Predogled pred tem: dodaj ?zima=1 na konec naslova strani (velja do zaprtja
   zavihka, tudi v oknu Moj svet), ?zima=0 ga izklopi. Naloži se v <head>,
   da se stran ne pokaže najprej v jesenskih barvah. */
(function () {
  const OD = '2027-01-04', DO = '2027-02-28';
  const KLJUC = 'brihta_zima';
  let pred = false;
  try {
    const q = new URLSearchParams(location.search).get('zima');
    if (q === '1') sessionStorage.setItem(KLJUC, '1');
    if (q === '0') sessionStorage.removeItem(KLJUC);
    pred = sessionStorage.getItem(KLJUC) === '1';
  } catch (e) { /* zasebno brskanje brez shrambe: samo datum */ }
  const d = new Date();
  const dan = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const on = pred || (dan >= OD && dan <= DO);
  if (on) document.documentElement.classList.add('zima');
  window.BRIHTA_ZIMA = on;
})();
