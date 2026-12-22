'use strict';
/* Alle Karrieren als Datei sichern und wieder laden (Einstellungen im Hauptmenü). Die Datei ist Text mit JSON: {rookie:1, version, datum, karrieren:[...], einst}. Endung .txt, weil Android nur bekannte Endungen teilt.
   Laden: Dieselbe Karriere (K.id) ersetzt ihren Platz, der alte Stand kommt ins Archiv. Neue Karrieren kommen auf freie Plätze. Es wird nie etwas überschrieben, ohne dass man es vorher sieht. */
{
const {zeige,G,klick,esc,PL,KEYS,archiv,setze,wo,heim}=KARH, R=KARRIERE, $=i=>document.getElementById(i);
const inhalt=()=>JSON.stringify({rookie:1,version:VERSION,datum:new Date().toISOString(),karrieren:PL.map(p=>p.K).filter(Boolean),einst:SPIEL.einst()});
const name=()=>{ const d=new Date(),z=n=>String(n).padStart(2,'0'); return `rookie-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}.txt`; }, datei=()=>new File([inhalt()],name(),{type:'text/plain'});
const teilbar=()=>{ try{ return !!navigator.canShare&&navigator.canShare({files:[datei()]}); }catch(e){ return false; } };
function speichern(){ const u=URL.createObjectURL(datei()),a=document.createElement('a'); a.href=u; a.download=name(); document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),30000); seite('Gespeichert: '+name(),1); }
function teilen(){ navigator.share({files:[datei()]}).then(()=>seite('Geteilt',1),e=>{ if(e.name!=='AbortError') seite('Teilen ging nicht. Speichere die Datei.'); }); }
/* Was steht in der Datei, und wohin kommt es? {fehler} oder {L:[{K, i, alt}], einst}; i = Platz oder -1, alt = Stand, der ersetzt wird */
function lies(txt){ let d; try{ d=JSON.parse(txt); }catch(e){} if(!d||d.rookie!==1||!Array.isArray(d.karrieren)) return {fehler:'Das ist keine Sicherung von Rookie.'};
 const Q=d.karrieren.map(k=>R.lade(JSON.stringify(k))); if(Q.some(q=>q.zuNeu)) return {fehler:'Die Datei ist neuer als dein Spiel. Lade erst die neue Version.'}; const L=Q.filter(q=>q.K).map(q=>({K:q.K,i:PL.findIndex(p=>p.K&&p.K.id===q.K.id)})); if(!L.length) return {fehler:'In der Datei ist keine Karriere.'};
 for(const l of L) if(l.i>=0) l.alt=PL[l.i].K; else l.i=PL.findIndex((p,i)=>!p.K&&!p.sperre&&!L.some(m=>m.i===i)); return {L,einst:d.einst}; }
function uebernehmen(S){ for(const l of S.L) if(l.i>=0){ if(l.alt) archiv(l.alt); setze(KEYS[l.i],JSON.stringify(l.K)); PL[l.i].K=l.K; } SPIEL.einstNimm(S.einst); location.reload(); }
function vorschau(txt){ const S=lies(txt); if(S.fehler) return seite(S.fehler); const geht=S.L.some(l=>l.i>=0);
 zeige('<h2>Laden?</h2><div class="sich">'+S.L.map(l=>`<div class="karte" style="border-color:${l.i<0?'#4a4690':l.alt?'var(--rot)':'#5dff9b'}"><b>${esc(l.K.spieler.name)}</b><span>${wo(l.K)}</span>${l.i<0?'<span><em>Kein Platz frei</em></span>':l.alt?`<span><em>ersetzt: ${wo(l.alt)}</em></span>`:''}</div>`).join('')+'</div>'+(geht?G('Laden','sJ'):'')+G('Abbrechen','sN','leise')); if(geht) klick('sJ',()=>uebernehmen(S)); klick('sN',()=>seite()); }
function seite(text='',gut){ const da=PL.some(p=>p.K); zeige('<h2>Spielstände</h2>'+(text?`<div class="neues ${gut?'gut':'schlecht'}">${text}</div>`:'')+(da?G('Als Datei speichern','sS'):'')+(da&&teilbar()?G('Teilen','sT','leise'):'')+G('Datei laden','sL',da?'leise':'gross')+G('Zurück','sZ','leise')+'<input type="file" id="sF" hidden>');
 if(da) klick('sS',speichern); if($('sT')) klick('sT',teilen); klick('sL',()=>$('sF').click()); klick('sZ',heim); $('sF').onchange=e=>{ const f=e.target.files[0]; if(f) f.text().then(vorschau,()=>seite('Die Datei lässt sich nicht lesen.')); }; }
window.SICHERUNG={seite,lies,inhalt};
}
