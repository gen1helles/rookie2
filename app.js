'use strict';
/* Installieren, offline spielen, Updates. Ohne Service Worker (z. B. auf der Claude-Testseite) läuft das Spiel einfach ohne diese Extras. */
{
const $=i=>document.getElementById(i), sw=navigator.serviceWorker; let frage=null, laedt=false, reg=null;
addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); frage=e; $('appB').hidden=false; });
addEventListener('appinstalled',()=>{ $('appB').hidden=true; });
$('appB').onclick=async()=>{ if(!frage) return; frage.prompt(); await frage.userChoice; frage=null; $('appB').hidden=true; };
/* Eine neue Version wird nie mitten im Spiel getauscht. Direkt nach dem Öffnen geht es von selbst, sonst über den Knopf im Hauptmenü. */
let beruehrt=false; addEventListener('pointerdown',()=>{ beruehrt=true; },{once:true,capture:true});
/* Von selbst höchstens alle 10 Minuten: Kurz nach dem Hochladen liefert GitHub mal die alte, mal die neue Version, sonst lädt die Seite im Kreis */
const selten=()=>{ try{ const k='rookie2_neu',alt=+sessionStorage.getItem(k)||0; if(Date.now()-alt<6e5) return false; sessionStorage.setItem(k,Date.now()); return true; }catch(e){ return false; } };
const tausche=()=>{ if(reg&&reg.waiting){ laedt=true; reg.waiting.postMessage('jetzt'); } };
const bereit=()=>{ if(!reg||!reg.waiting||!sw.controller) return; $('neuB').hidden=false; if(!beruehrt&&selten()) tausche(); };
$('neuB').onclick=tausche;
/* Installiert lässt Android neben der Kamera einen schwarzen Streifen frei. Echtes Vollbild (geht erst nach einer Berührung) nutzt mit viewport-fit=cover auch diesen Platz. */
const streifen=()=>matchMedia('(display-mode: fullscreen)').matches&&!document.fullscreenElement&&screen.height-innerHeight>12&&innerHeight>innerWidth;
let voll=0; addEventListener('pointerup',()=>{ const e=document.documentElement; if(voll>2||!e.requestFullscreen||!streifen()) return; voll++; e.requestFullscreen({navigationUI:'hide'}).catch(()=>{}); },true);
if(sw&&/^https?:$/.test(location.protocol)) addEventListener('load',async()=>{ try{
 reg=await sw.register('sw.js',{updateViaCache:'none'}); bereit();
 reg.addEventListener('updatefound',()=>{ const n=reg.installing; n&&n.addEventListener('statechange',()=>{ if(n.state==='installed') bereit(); }); });
 sw.addEventListener('controllerchange',()=>{ if(laedt) location.reload(); });
 let zuletzt=Date.now(); document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&Date.now()-zuletzt>6e5){ zuletzt=Date.now(); reg.update().catch(()=>{}); } });
}catch(e){} });
}
