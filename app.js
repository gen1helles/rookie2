'use strict';
/* Installieren, offline spielen, Updates. Ohne Service Worker (z. B. auf der Claude-Testseite) läuft das Spiel einfach ohne diese Extras. */
{
const $=i=>document.getElementById(i), sw=navigator.serviceWorker; let frage=null, laedt=false, reg=null;
/* Als App auf den Startbildschirm. Von selbst erscheint die Anleitung nur einmal: auf dem Handy, im Browser und bevor es einen Spielstand gibt (INST.frage). Auf dem iPhone hat die App nämlich einen eigenen Speicher, ein im Browser begonnener Spielstand wäre dort nicht da. */
const UA=navigator.userAgent, iOS=/iPhone|iPad|iPod/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1, android=/Android/.test(UA), app=()=>navigator.standalone===true||['fullscreen','standalone','minimal-ui'].some(m=>matchMedia('(display-mode: '+m+')').matches)&&!document.fullscreenElement;
/* Eingebaute Browser (WhatsApp, Instagram …) können nichts installieren */
const eingebaut=/FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Snapchat|musical_ly|TikTok|Bytedance|LinkedInApp|Pinterest|; wv\)/i.test(UA)||iOS&&!/Safari\//.test(UA);
const GESEHEN='rookie2_app', hat=k=>{ try{ return localStorage.getItem(k)!=null; }catch(e){ return false; } }, stand=()=>['rookie2_karriere','rookie2_karriere_2','rookie2_karriere_3'].some(hat);
const Z=d=>`<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`, PUNKTE='<path d="M12 5v.01M12 12v.01M12 19v.01" stroke-width="4"/>',
 BILD={teilen:Z('<path d="M12 15V3M8 6.5 12 3l4 3.5M8 10H5.5v11h13V10H16"/>'),plus:Z('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>'),menue:Z(PUNKTE),ball:Z('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c4 4 4 8.8 0 12.8M18.4 5.6c-4 4-4 8.8 0 12.8"/>')};
let selbst=false, danach=null;
function anleitung(){ const b=iOS?'Safari':'Chrome', S=eingebaut||frage?[]:iOS?[['teilen','Teilen'],['plus','Zum Home-Bildschirm'],['ball',EINSTIEG.offen?'Dort weiterspielen':'Dort öffnen']]:[['menue','Browser-Menü'],['plus','Zum Startbildschirm hinzufügen']];
 $('instI').innerHTML=`<h2><img src="icon/icon-192.png" alt="">${eingebaut?'Öffne Rookie in '+b:'Rookie als App'}</h2>`+(S.length?'<ol>'+S.map(([z,t])=>`<li>${BILD[z]}<span>${t}</span></li>`).join('')+'</ol>':`<p>${eingebaut?'Link kopieren, dann dort einfügen.':'Vollbild, auch ohne Internet.'}</p>`)+(iOS&&!eingebaut&&stand()?'<p>Vorher: Spielstände sichern.</p>':'')
  +(eingebaut?'<button class="gross" id="instL">Link kopieren</button>':frage?'<button class="gross" id="instJ">Installieren</button>':'')+`<button class="leise" id="instZ">${selbst?'Später':'Zurück'}</button>`;
 $('inst').hidden=false; $('instZ').onclick=zu; if($('instJ')) $('instJ').onclick=installiere; if($('instL')) $('instL').onclick=async()=>{ const l=location.origin+location.pathname+(EINSTIEG.offen?'#weiter':''); let ok=0; try{ await navigator.clipboard.writeText(l); ok=1; }catch(e){ const t=document.createElement('textarea'); t.value=l; t.style.cssText='position:fixed;top:0;opacity:0;user-select:text;-webkit-user-select:text'; document.body.append(t); t.select(); try{ ok=document.execCommand('copy'); }catch(e){} t.remove(); } $('instL').textContent=ok?'Kopiert ✓':l; }; }
const zu=()=>{ $('inst').hidden=true; try{ localStorage.setItem(GESEHEN,'1'); }catch(e){} const f=danach; danach=null; selbst=false; if(f) f(); };
const installiere=async()=>{ if(!frage) return; const f=frage; f.prompt(); await f.userChoice; frage=null; knopf(); zu(); };
const knopf=()=>{ $('appB').hidden=!frage; $('instB').hidden=app()||!(frage||iOS||android); };
addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); frage=e; knopf(); if(!$('inst').hidden) anleitung(); });
addEventListener('appinstalled',()=>{ frage=null; knopf(); zu(); });
$('appB').onclick=installiere; $('instB').onclick=()=>{ selbst=false; anleitung(); }; knopf();
/* frage: iPhone und eingebaute Browser haben für die App einen eigenen Speicher. Dort kommt die Anleitung einmal nach dem ersten Spiel, bevor die Karriere beginnt (einstieg.js), danach geht es mit dann() weiter.
   spaeter: Android teilt sich den Speicher mit der App. Dort stört sie nicht am Anfang, sondern kommt einmal im Hauptmenü, wenn die Karriere läuft. */
const neuling=()=>{ try{ return ['','_2','_3'].some(n=>/"kurz":1/.test(localStorage.getItem('rookie2_karriere'+n)||'')); }catch(e){ return false; } };
window.INST={frage(dann){ if(!(iOS||eingebaut)||app()||hat(GESEHEN)||stand()){ dann(); return; } danach=dann; selbst=true; anleitung(); },
 spaeter(){ if(!android||eingebaut||app()||hat(GESEHEN)||!neuling()) return; selbst=true; anleitung(); }};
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
