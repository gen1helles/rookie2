'use strict';
/* Zurück-Geste und Zurück-Taste von Android: Sie schließt, was gerade offen ist, und beendet nie ein laufendes Spiel. Im Spiel macht sie Pause, auf Unterseiten geht sie eine Seite zurück, sonst ins Hauptmenü. Erst dort verlässt sie die App.
   Dafür liegt ein leerer Eintrag im Verlauf (nach der ersten Berührung, vorher erlaubt der Browser das nicht). Die Geste nimmt ihn weg, und er wird neu hingelegt. */
{
const $=i=>document.getElementById(i), offen=i=>!$(i).hidden, druck=i=>{ $(i).click(); return true; };
function zurueck(){
 if(AUFTRITT.da&&!offen('ein')){ AUFTRITT.druck(); return true; } if(offen('inst')) return druck('instZ'); if(offen('info')) return druck('iO'); if(offen('ein')) return druck('einZu'); if(SPIEL.laeuft){ SPIEL.pause(); return true; }
 if(offen('stats')) return druck('sZu'); if(offen('fazit')) return druck('fMenu'); if(offen('start')) return druck(offen('ueben')?'ubZu':'zuHeim');
 if(offen('kar')){ if(EINSTIEG.wahl) return false; const b=[...$('kar').querySelectorAll('button')].find(b=>!b.disabled&&(b.dataset.zu||/^(Zurück|Abbrechen|Verwerfen)$/.test(b.textContent.trim()))); b?b.click():NBAUI.imShowroom?druck('srZ'):KAR.heim(); return true; }
 return !!$('kNein')&&druck('kNein'); }
window.ZURUECK=zurueck;
let da=!!(history.state&&history.state.rookie); const lege=()=>{ if(da) return; da=true; try{ history.pushState({rookie:1},''); }catch(e){} };
addEventListener('pointerup',lege,true); addEventListener('popstate',()=>{ da=false; if(zurueck()) lege(); });
}
