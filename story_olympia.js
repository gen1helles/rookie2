'use strict';
/* ACHTUNG, SPOILER: alles, was bei Olümpia niemand ankündigt. Nichts davon in Antworten, PR-Texten, Commits oder ENTWICKLUNG.md verraten.
   Erstes zugesagtes Turnier: Milo steht im selben Aufgebot, ihr teilt euch ein Zimmer. Er ist der fünfte Mann (Platz 4) und spielt mit seinen echten Werten. Am Anfang passt er dir fast nie, jeder Assist auf ihn ändert das (tr.stur, sim.js).
   Medaille: Er mag dich spürbar mehr, und vor dem nächsten Duell in der NBA kommt ein Gruß. Frühes Aus: Jeder gibt dem anderen die Schuld.
   Ab dem zweiten Turnier spielt er für ein anderes Land (K.oly.m2, bleibt so). Es steht auf der anderen Seite des Spielplans und kommt sicher ins Finale.
   T.m = 1 (bei dir) oder 2 (drüben), T.f = Assists auf ihn in diesem Turnier, S.fuenf in diesem Spiel. Szenen: Aufbau und Regeln wie in story_nba.js. */
(function(G){
const node=typeof module!=='undefined', S0=node?require('./story.js'):G.STORY, N=node?require('./namen.js'):G.NAMEN, X=node?require('./karriere.js'):G.KARRIERE;
const O=X.oly, MI=N.RIVALE.kurz, clamp=(v,a,b)=>v<a?a:v>b?b:v, SM={stur:.92,je:.3,milo:12,plus:.16};
const T=K=>K.liga.ol, freund=K=>K.milo>=10, name=id=>O.land(id).name, stadt=K=>O.GAST[T(K).gast].name, letztes=K=>{ const e=T(K).erg; return e[e.length-1]; }, sieg=K=>{ const e=letztes(K); return e[1]>e[2]; };
const klasse=K=>clamp(((K.liga.milo&&K.liga.milo.form||20)-13)/1.35,5,9.5), er=K=>({star:1,name:N.RIVALE.name,s:klasse(K),stil:'ball',look:N.RIVALE.look});
function antritt(K,t){ const Y=O.von(K); t.f=0; if(!Y.teil.length){ t.m=1; return; } t.m=2; if(!Y.m2) Y.m2=t.land==='o_USA'?'o_FRA':'o_USA'; t.riv=Y.m2; t.fest=1; }
const drueben=(K,g)=>{ const t=T(K); return t&&t.m===2&&g===t.riv?{...er(K),plus:X.nba.LW.star[0]+klasse(K)*X.nba.LW.star[1]}:null; };
const stur=K=>{ const t=T(K),S=K.spiel; return Math.max(0,SM.stur-SM.je*(t.f+(S&&S.fuenf||0))); };
const fuenfter=K=>{ const t=T(K); return t&&t.m===1?{...er(K),tr:{stur:stur(K)}}:null; };
function nachSpiel(K,t,S){ t.f+=S.fuenf||0; }
/* Vor dem Spiel gegen ihn: Hier sieht man ihn zum ersten Mal */
const vorSpiel=(K,t)=>t.m===2&&t.g===t.riv?['ol_vor']:[];
const ankunft=(K,t)=>t.m===1?['ol_an']:[];
function ende(K,t){ const Y=O.von(K); if(t.m===1){ if(t.platz<=3){ Y.gr=1; return ['ol_med']; } return ['ol_raus']; } return t.m===2&&letztes(K)[0]===t.riv?['ol_nach']:[]; }
/* Einmal vor dem nächsten Duell in der NBA */
const gruss=K=>{ const Y=K.oly,p=K.liga&&!O.an(K)&&X.nba.plan(K); if(!Y||!Y.gr||!p||!p.milo) return ''; Y.gr=0; return 'Na, Zimmer 214?'; };
const Z={
 ol_an:{wer:K=>stadt(K)+', Zimmer 214',text:K=>['Zwei Betten. Auf dem am Fenster liegt schon jemand.',freund(K)?[MI,'Alter! Das Fenster gehört mir.']:[MI,'Och nö. Du?'],T(K).land==='o_USA'?[MI,'Fünf Leute dürfen spielen. Einer davon bin ich.']:[MI,'Meine Oma kommt aus '+name(T(K).land)+'. Frag nicht.']],wahl:[
  {t:'„Dann spiel mir wenigstens den Ball zu.“',e:{milo:2},echo:[[MI,'Klar. Wenn ich mal keinen Wurf habe.'],'Er hat immer einen Wurf.']},
  {t:'„Schnarchst du?“',e:{milo:3},echo:['Um drei Uhr nachts kennst du die Antwort.',[MI,'Das war der Koffer.']]},
  {t:'Das Fenster zurückerobern',e:{milo:1},echo:['Ihr werft eine Socke in den Mülleimer. Wer trifft, bekommt das Fenster.','Ihr trefft beide. Zwanzigmal.']}]},
 ol_med:{wer:K=>'Zimmer 214, sehr spät',text:K=>['Zwei Medaillen hängen an der Lampe. Keiner macht sie aus.',T(K).f>=4?[MI,'Du hast mir ständig den Ball gegeben. Warum eigentlich?']:[MI,'Dein Pass am Ende war okay. Fast so gut wie mein Wurf.'],T(K).platz===1?[MI,'Gold, Alter. Der Freiplatz dreht durch.']:[MI,'Das glaubt uns auf dem Freiplatz keiner.']],wahl:[
  {t:'„Weil du triffst.“',e:{milo:SM.milo},echo:[[MI,'Sag das bitte nie in ein Mikrofon.'],'Im Dunkeln hörst du ihn grinsen.']},
  {t:'„In der Saison kenne ich dich wieder nicht.“',e:{milo:SM.milo},echo:[[MI,'Gut. Ich hatte schon Angst, dass wir Freunde sind.']]}]},
 ol_raus:{wer:'Zimmer 214, Koffer packen',text:K=>['Die Medaillen bekommen andere.',[MI,'Ich stand frei. Dreimal!'],'Du standest auch frei. Mindestens viermal.'],wahl:[
  {t:'„Du hättest passen müssen!“',e:{milo:-4},echo:[[MI,'Du hättest treffen müssen!'],'Den Rest der Nacht redet nur der Koffer.']},
  {t:'„War meine Schuld.“',e:{milo:3},echo:[[MI,'Stimmt.'],[MI,'Na gut. Ein bisschen auch meine.']]}]},
 ol_vor:{wer:K=>stadt(K)+', vor dem '+O.RUNDE[T(K).nr],text:K=>['Im Tunnel steht '+name(T(K).g)+'. Einer davon winkt.',O.von(K).teil.length>1?[MI,'Schon wieder ich. Überraschung!']:freund(K)?[MI,'Ich habe zwei Omas, Alter. Die andere hat besser gekocht.']:[MI,'Tja. Ich habe zwei Omas.']],wahl:[
  {t:'„Grüß sie schön. Von der Silbermedaille.“',e:{milo:2},echo:[[MI,'Die hängt sie dir dann ans Fenster.']]},
  {t:'„Wer schläft heute am Fenster?“',e:{milo:4},echo:[[MI,'Wer gewinnt.'],'Er meint es ernst.']}]},
 ol_nach:{wer:'Nach dem Spiel',text:K=>sieg(K)?['Er sitzt noch auf dem Boden. Dann streckt er dir die Hand hin.',[MI,'Zieh mich hoch, Alter. Das Fenster gehört dir.']]:['Er kommt als Erster zu dir.',[MI,'War knapp. Das Fenster nehme trotzdem ich.']],e:{milo:4}}
};
Object.assign(S0.SZENEN,Z);
/* Für welches Land er spielt, für die Bilder */
const hemd=K=>{ const t=T(K); return t.m===1?t.land:t.m===2?t.riv:null; };
X.olyS={hemd,SM,antritt,ankunft,vorSpiel,drueben,fuenfter,nachSpiel,ende,gruss,stur};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
