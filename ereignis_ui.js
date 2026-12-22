'use strict';
/* Bildschirm zu ereignisse.js: ein Bild, ein Satz, zwei Möglichkeiten mit ihren Folgen, danach das Echo. Dazu die laufenden Wirkungen vor dem Spiel. Bausteine aus karriere_ui.js (KARH). */
{
const $=i=>document.getElementById(i), {zeige,G,klick,weiter,sichern,pfeil}=KARH, R=KARRIERE, E=R.er, BLITZ=NBAUI.BLITZ, D=R.gd.dollar;
const NAME={coach:'Coach',team:'Team',image:'Image',milo:NAMEN.RIVALE.kurz,wurf:'Wurf',mit:'Mitspieler',geg:'Gegner',min:'Minuten'}, sign=v=>(v>0?'+':'−')+Math.abs(v), spiele=n=>`<span class="sp" role="img" aria-label="${n} Spiele">${'<i></i>'.repeat(n)}</span>`;
/* Eine Folge als Text: sofort mit Zahl, auf Zeit mit Pfeil und einem Punkt je Spiel. Ein stärkerer Gegner ist rot, auch wenn der Pfeil nach oben zeigt. */
const schlecht=(k,v)=>k==='geg'?v>0:v<0, folge=(k,v,n)=>n?`${NAME[k]} ${pfeil(v).repeat(Math.min(2,Math.abs(v)))}${spiele(n)}`:k==='geld'?(v<0?'−':'+')+D(Math.abs(v)):k==='en'?BLITZ+sign(v):NAME[k]+' '+sign(v);
const teile=(K,e)=>Object.entries(e).map(([k,v])=>Array.isArray(v)?[k,v[0],v[1]]:[k,E.betrag(K,k,v)]).filter(q=>q[1]), em=q=>`<em class="${schlecht(q[0],q[1])?'minus':''}">${folge(...q)}</em>`;
const folgen=(K,e)=>e.p!=null?[[e.p,e.ja],[1-e.p,e.nein]].map(([p,w])=>`<span class="oder"><b>${Math.round(p*100)} %</b>${teile(K,w).slice(0,1).map(em).join('')}</span>`).join(''):teile(K,e).map(em).join('');
const chips=L=>L.map(q=>`<span class="chip${schlecht(q[0],q[1])?' minus':''}">${folge(...q)}</span>`).join('');
/* Was gerade noch wirkt, eine Marke je Art. Unter der Energie vor dem Spiel */
function wirkungen(K){ const M={}; for(const m of K.liga.mods||[]){ const q=M[m.k]||(M[m.k]=[m.k,0,0]); q[1]+=m.v; q[2]=Math.max(q[2],m.n); } const L=Object.values(M).filter(q=>q[1]); return L.length?`<div class="chips">${chips(L)}</div>`:''; }
function ereignis(K){ const e=K.er,c=E.karte(K,e),fest=e.wahl!=null,ton=()=>{ Ton.init(); Ton.klick(); }, blase=t=>Array.isArray(t)?`<div class="blase"><b>${t[0]}</b>${t[1]}</div>`:`<p class="etext">${t}</p>`;
 const kopf=c.wer?`<div class="eteil"><span class="chip">${c.wer}</span>${[0,1,2].map(i=>`<i class="${i<=c.teil?'an':''}"></i>`).join('')}</div>`:'';
 zeige(kopf+(fest?blase(e.echo)+`<div class="folgen">${e.plus.map(q=>`<span class="${schlecht(q[0],q[1])?'minus':''}">${folge(...q)}</span>`).join('')}</div>`+G('Weiter','kW'):blase(c.t)+`<div class="wahlk kurz ereig">${c.a.map((a,i)=>`<button data-i="${i}"><span>${a.t}</span><span class="unterein">${folgen(K,a.e)}</span></button>`).join('')}</div>`),0,BILDER.bild(c.b[0],K,c.b[1]));
 const h=$('hausB'); h.onclick=null; if(fest){ klick('kW',()=>{ h.onclick=null; E.fertig(K); sichern(); weiter(); }); return; }
 h.onclick=()=>{ const t=E.tippe(K); if(!t) return; ton(); sichern(); const q=document.querySelector('#kar .etext'); if(q) q.innerHTML=t+' <em>'+BLITZ+'</em>'; };
 const ab=Date.now()+(window.__test?0:350); for(const b of document.querySelectorAll('#kar [data-i]')) b.onclick=()=>{ if(Date.now()<ab) return; ton(); h.onclick=null; DATEN.wahl(+b.dataset.i); E.waehle(K,+b.dataset.i); sichern(); ereignis(K); }; }
Object.assign(NBAUI,{ereignis,wirkungen});
}
