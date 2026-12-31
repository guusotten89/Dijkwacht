'use strict';
/* Dijkwacht als webapp: op het beginscherm zetten, zelf bijwerken en zonder internet spelen. Alleen in de webversie. */
const alsApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
(() => {
  document.documentElement.classList.add('web'); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  const voet = document.querySelector('#s-home .voet'), tip = document.getElementById('web-tip'), iOS = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (!alsApp() && iOS) { tip.hidden = false; tip.textContent = 'Speel schermvullend: tik in Safari op de deelknop en kies Zet op beginscherm'; }
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const knop = document.createElement('button'); knop.id = 'b-los'; voet.append(knop); const klaarTekst = 'Werkt ook zonder internet';
  const zet = t => { knop.textContent = t; }; let los = false; try { los = localStorage.getItem('dijkwacht-los') === '1'; } catch (e) { /* geen opslag */ } zet(los ? klaarTekst : 'Download voor zonder internet (45 MB)');
  const vraag = () => navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage('alles'));
  knop.addEventListener('click', () => { zet('Bezig met downloaden...'); vraag(); });
  navigator.serviceWorker.addEventListener('message', e => { const d = e.data; if (!d || !d.totaal) return; if (d.klaar < d.totaal) { if (!los) zet('Downloaden: ' + Math.round(d.klaar / d.totaal * 100) + '%'); return; } if (d.mis) { zet('Niet alles is gelukt, tik om verder te gaan'); return; } zet(klaarTekst); los = true; try { localStorage.setItem('dijkwacht-los', '1'); } catch (x) { /* niet erg */ } });
  const had = !!navigator.serviceWorker.controller; let ververst = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {      // nieuwe versie: herladen zodra je niet aan het spelen bent
    if (!had || ververst) return; const kijk = () => { if (scherm !== 'spel') { ververst = true; location.reload(); } else setTimeout(kijk, 3000); }; kijk();
  });
  navigator.serviceWorker.register('sw.js').then(r => { if (los) vraag(); document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(() => {});
})();
