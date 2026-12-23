(()=>{
'use strict';
/* Grafik an das Handy anpassen: Ruckelt es, wird sie zwischen zwei Angriffen Stufe für Stufe leichter. Reine Rechnung ohne Bild, läuft auch in Node (dev/grafik_test.js).
   STUFEN: dpr Bildpunkte der 3D-Ansicht, hud der Anzeige darüber, schatten Größe der Schattenkarte, halb = Schatten nur in jedem zweiten Bild, fans so viel vom Publikum bleibt.
   zaehl Bilder je Messung, vor Bilder Schonzeit am Anfang, ab: So lang (s) darf ein Bild im Mittel dauern, sonst eine Stufe weiter, schlimm: gleich zwei. nutzt: So viel schneller muss es bis zur letzten Stufe werden, sonst liegt es nicht an der Grafik
   (Stromsparmodus mit 30 Bildern), dann zurück zur Stufe zurueck. frisch: nach so vielen Stunden beim Start eine Stufe besser versuchen */
const GR={zaehl:90,vor:25,ab:.0195,schlimm:.034,nutzt:.08,zurueck:1,frisch:12,
 stufen:[{dpr:2,hud:2.5,schatten:1536,halb:0,fans:1},{dpr:1.6,hud:2,schatten:1536,halb:0,fans:1},{dpr:1.3,hud:2,schatten:1024,halb:1,fans:1},{dpr:1,hud:1.5,schatten:1024,halb:1,fans:.75},{dpr:.8,hud:1.5,schatten:768,halb:1,fans:.45}]};
/* A = was von früher gespeichert ist: {s Stufe, t Zeitpunkt, f = liegt nicht an der Grafik} */
class Grafik{
 constructor(A,jetzt=Date.now()){ const s=A?A.s|0:0; this.s=Math.max(0,Math.min(GR.stufen.length-1,s-(s&&jetzt-A.t>GR.frisch*36e5?1:0))); this.fest=A&&A.f&&jetzt-A.t<GR.frisch*36e5?1:0; this.neu(); this.erst=0; }
 get stand(){ return {s:this.s,t:Date.now(),f:this.fest&&this.s<GR.stufen.length-1?1:0}; }
 get werte(){ return GR.stufen[this.s]; }
 neu(){ this.d=[]; this.weg=GR.vor; }
 /* Ein Bild von dt Sekunden. true = beim nächsten Schnitt eine andere Stufe */
 bild(dt){ if(this.fest||this.warte!=null) return false; if(this.weg>0){ this.weg--; return false; } this.d.push(dt); if(this.d.length<GR.zaehl) return false;
  const d=this.d.sort((a,b)=>a-b),k=Math.floor(d.length*.1),m=d.slice(k,-k).reduce((x,y)=>x+y)/(d.length-2*k); this.neu(); this.mittel=m; if(!this.erst) this.erst=m; if(m<=GR.ab) return false; const n=GR.stufen.length-1;
  if(this.s>=n){ this.fest=1; if(m>this.erst*(1-GR.nutzt)&&this.start!==n){ this.warte=Math.min(GR.zurueck,this.start); return true; } return false; }
  if(this.start==null) this.start=this.s; this.warte=Math.min(n,this.s+(m>GR.schlimm?2:1)); return true; }
 /* Zwischen zwei Angriffen: neue Stufe übernehmen */
 wechsel(){ if(this.warte==null) return false; this.s=this.warte; this.warte=null; this.neu(); return true; }
}
const X={GR,Grafik}; if(typeof module!=='undefined') module.exports=X; else Object.assign(window,X);
})();
