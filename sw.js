'use strict';
/* Service Worker: Das Spiel läuft ohne Netz. Jede Version hat einen eigenen Vorrat und wird nur ganz oder gar nicht getauscht, nie halb alt, halb neu.
   Eine neue Nummer in version.js reicht: Der Browser lädt dann alles neu und meldet es der Seite (app.js). Neue Dateien hier eintragen, dev/pruefe.js prüft das. Spielstände liegen im localStorage und bleiben unberührt. */
importScripts('version.js');
const VORRAT='rookie-'+self.VERSION, DATEIEN=['./','manifest.json','version.js','lib/three.min.js','lib/kanit-500.woff2','lib/kanit-700.woff2','lib/kanit-800i.woff2','sim.js','gegner.js','moves.js','zusammen.js','ohneball.js','zuege.js','fluss.js','varianten.js','fastbreak.js','dreier.js','namen.js','story.js','story_nba.js','karriere.js','nba.js','liga.js','umfeld.js','interviews.js','geld.js','ruhm.js','trade.js','platz.js','schuh.js','angebote.js','block.js','story_ereignisse.js','ereignisse.js','atmo.js','story_platz.js','abschied.js','figuren.js','halle.js','jubel.js','korb.js','wiederholung.js','buehne.js','hof.js','ton.js','kulisse.js','daten.js','klang/menge.mp3','klang/laut.mp3','klang/jubel1.mp3','klang/jubel2.mp3','klang/jubelk.mp3','klang/ohh.mp3','klang/raunen.mp3','klang/buh.mp3','klang/rhythmus.mp3','klang/defense.mp3','klang/mvp.mp3','klang/applaus.mp3','klang/frei.mp3','klang/nacht.mp3','klang/regen.mp3','klang/musik.mp3','klang/fx.mp3','karriere_ui.js','zuhause.js','bilder.js','nba_ui.js','geld_ui.js','block_ui.js','ereignis_ui.js','ruhm_ui.js','trade_ui.js','platz_ui.js','sicherung.js','spiel.js','app.js','icon/icon-192.png','icon/icon-512.png','icon/maskable-192.png','icon/maskable-512.png'];
addEventListener('install',e=>e.waitUntil((async()=>{ const c=await caches.open(VORRAT);
 try{ await c.addAll(DATEIEN.map(d=>new Request(d,{cache:'reload'}))); // am Zwischenspeicher vorbei
  const v=await (await c.match('version.js')).text(); if(!v.includes("'"+self.VERSION+"'")) throw new Error('Mischung aus zwei Versionen'); }
 catch(f){ await caches.delete(VORRAT); throw f; } })()));
addEventListener('activate',e=>e.waitUntil((async()=>{ for(const k of await caches.keys()) if(k.startsWith('rookie-')&&k!==VORRAT) await caches.delete(k); await clients.claim(); })()));
addEventListener('message',e=>{ if(e.data==='jetzt') skipWaiting(); });
addEventListener('fetch',e=>{ const r=e.request,u=new URL(r.url); if(r.method!=='GET'||u.origin!==location.origin) return;
 e.respondWith((async()=>{ const c=await caches.open(VORRAT); return (await c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true}))||fetch(r); })()); });
