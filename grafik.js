(()=>{
'use strict';
/* Grafik an das Handy anpassen: Ruckelt es, wird sie zwischen zwei Angriffen Stufe für Stufe leichter, läuft es wieder flüssig, Stufe für Stufe schärfer. Reine Rechnung ohne Bild, läuft auch in Node (dev/grafik_test.js).
   STUFEN: dpr Bildpunkte der 3D-Ansicht, hud der Anzeige darüber, schatten Größe der Schattenkarte, halb = Schatten nur in jedem zweiten Bild, fans so viel vom Publikum bleibt.
   zaehl Bilder je Messung, vor Bilder Schonzeit am Anfang, ab: So lang (s) darf ein Bild im Mittel dauern, sonst ist die Messung schlecht. fehl schlechte Messungen hintereinander = eine Stufe leichter, über schlimm gleich zwei.
   besser gute Messungen hintereinander = eine Stufe schärfer. Ruckelt es dort wieder, dauert der nächste Versuch mal so lange.
   nutzt: So viel schneller muss es bis zur letzten Stufe werden, sonst liegt es nicht an der Grafik (Stromsparmodus mit 30 Bildern), dann zurück zur Stufe zurueck, bis eine Messung wieder gut ist.
   frisch: nach so vielen Stunden beim Start eine Stufe besser versuchen. v: Gespeichertes mit anderer Nummer gilt nicht mehr */
const GR={v:2,zaehl:90,vor:25,ab:.0195,schlimm:.034,fehl:2,besser:4,mal:10,nutzt:.08,zurueck:1,frisch:12,
 stufen:[{dpr:2,hud:2.5,schatten:1536,halb:0,fans:1},{dpr:1.6,hud:2,schatten:1536,halb:0,fans:1},{dpr:1.3,hud:2,schatten:1024,halb:1,fans:1},{dpr:1,hud:1.5,schatten:1024,halb:1,fans:.75},{dpr:.8,hud:1.5,schatten:768,halb:1,fans:.45}]};
/* A = was von früher gespeichert ist: {v, s Stufe, t Zeitpunkt, f = liegt nicht an der Grafik, n = so viele gute Messungen bis zum nächsten Versuch}. hoch=false: im Lauf nur leichter, nie schärfer */
class Grafik{
 constructor(A,jetzt=Date.now(),hoch=true){ if(A&&A.v!==GR.v) A=null; const s=A?A.s|0:0,alt=!A||jetzt-A.t>GR.frisch*36e5; this.hoch=hoch; this.war=Math.max(0,Math.min(GR.stufen.length-1,s)); this.s=Math.max(0,this.war-(alt?1:0)); this.rauf=this.s<this.war; this.fest=!alt&&A.f?1:0; this.noetig=!alt&&A.n||GR.besser; this.gut=this.schlecht=0; this.neu(); }
 get stand(){ this.war=this.s; this.sichern=false; return {v:GR.v,s:this.s,t:Date.now(),f:this.fest&&this.s<GR.stufen.length-1?1:0,n:this.noetig}; }
 get werte(){ return GR.stufen[this.s]; }
 /* Messung von vorn, auch wenn etwas anderes zu sehen ist als eben */
 neu(){ this.d=[]; this.weg=GR.vor; }
 /* Ein Bild von dt Sekunden. true = beim nächsten Schnitt eine andere Stufe. sichern = die bessere Stufe vom Start hat sich bewährt, stand speichern */
 bild(dt){ if(this.warte!=null) return false; if(this.weg>0){ this.weg--; return false; } this.d.push(dt); if(this.d.length<GR.zaehl) return false;
  const d=this.d.sort((a,b)=>a-b),k=Math.floor(d.length*.1),m=d.slice(k,-k).reduce((x,y)=>x+y)/(d.length-2*k),n=GR.stufen.length-1; this.d=[]; this.mittel=m;
  if(m<=GR.ab){ this.schlecht=this.fest=0; this.start=null; this.gut++; if(this.gut>=GR.besser&&this.s!==this.war) this.sichern=true; if(!this.hoch||!this.s||this.gut<this.noetig) return false; this.rauf=true; this.warte=this.s-1; return true; }
  this.gut=0; if(this.fest||++this.schlecht<GR.fehl) return false; this.schlecht=0; if(this.rauf){ this.rauf=false; this.noetig*=GR.mal; }
  if(this.start==null){ this.start=this.s; this.erst=m; }
  if(this.s>=n){ this.fest=1; if(m>this.erst*(1-GR.nutzt)&&this.start!==n){ this.warte=Math.min(GR.zurueck,this.start); return true; } return false; }
  this.warte=Math.min(n,this.s+(m>GR.schlimm?2:1)); return true; }
 /* Zwischen zwei Angriffen: neue Stufe übernehmen */
 wechsel(){ if(this.warte==null) return false; this.s=this.warte; this.warte=null; this.gut=this.schlecht=0; this.neu(); return true; }
}
const X={GR,Grafik}; if(typeof module!=='undefined') module.exports=X; else Object.assign(window,X);
})();
