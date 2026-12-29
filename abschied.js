'use strict';
/* ACHTUNG, SPOILER: der Abschied mit allen Reden und Einfällen. Nichts davon in Antworten, PR-Texten oder ENTWICKLUNG.md verraten.
   Aufbau und Regeln der Szenen wie in story_nba.js. Die Rede zählt nur auf, was in der Chronik steht. Neue Redner in REDNER einfügen: {id, name(K), staerke(K) 0..100, anfang, m: Zeilen je Art des Moments, schluss}. */
(function(G){
const node=typeof module!=='undefined', S0=node?require('./story.js'):G.STORY, N=node?require('./namen.js'):G.NAMEN, X=node?require('./karriere.js'):G.KARRIERE;
const tm=id=>N.NBA.find(t=>t[2]===id), MI=N.RIVALE.kurz, GU='Gus', freund=K=>K.milo>=10, feind=K=>K.milo<=-10, coach=K=>tm(K.liga.team)[7], die=m=>'die '+tm(m.g)[0], je=m=>'In deiner '+m.j+'. Saison', schuetzling=K=>X.gd.talentVon(K,K.liga.team,1);
const zu=m=>(m.text.match(/(\d+) zu (\d+)/)||[0,0,0]).slice(1).map(Number);

/* ---------- Wer spricht? ---------- */
const REDNER=[
 {id:'milo',name:()=>MI,staerke:K=>46+Math.abs(K.milo)*.9,
  anfang:K=>freund(K)?['Ich soll fünf Minuten reden. Ich brauche zwei.','Wir kennen uns, seit wir jung waren. Meistens war das anstrengend.']:feind(K)?['Ja, ich. Ich bin auch überrascht.','Ich konnte dich nie leiden. Genau deshalb stehe ich hier.']:['Alle haben gefragt, warum ich das mache.','Weil keiner so oft gegen dich gespielt hat wie ich.'],
  m:{milo:m=>{ const [a,b]=zu(m); return a+' zu '+b+' in deiner '+m.j+'. Saison, du gegen mich. Ich habe zwei Tage mit niemandem geredet.'; },titel:m=>je(m)+' wirst du Meister. Ich habe den Fernseher ausgemacht. Und dann wieder an.',siegwurf:m=>'Der Siegwurf gegen '+die(m)+'. Ich habe ein Kissen nach dem Fernseher geworfen. Daneben.',mvp:()=>'Dann auch noch MVP. Den hätte ich selbst gern gehabt.',rekord:m=>m.text+'. Ich habe nachgezählt. Stimmt leider.',triple:m=>'Triple-Double gegen '+die(m)+'. Ich dachte, die Anzeige ist kaputt.',verletzung:()=>'Als du verletzt warst, war mir langweilig. Sag das keinem.',debuet:m=>'Dein erstes Spiel: '+m.wert+(m.wert===1?' Punkt':' Punkte')+'. Ich habe jeden davon gesehen.'},
  schluss:K=>feind(K)?'Ohne dich wäre ich nur halb so gut geworden. So, jetzt ist es raus.':'Ohne dich wäre ich halb so gut geworden. Und hätte doppelt so gut geschlafen.'},
 {id:'coach',name:coach,staerke:K=>K.coach*.86,
  anfang:()=>['Ich habe eine Rede geschrieben. Sie hat vierzehn Seiten.','Keine Sorge. Ich habe sie im Auto vergessen.'],
  m:{milo:m=>'Das Duell mit Milo in deiner '+m.j+'. Saison zeige ich heute noch meinen jungen Spielern.',titel:m=>'Der Titel in der '+m.j+'. Saison. Danach hast du als Erstes gefragt, wann wieder Training ist.',siegwurf:m=>'Der letzte Wurf gegen '+die(m)+'. Ich hatte einen anderen Spielzug angesagt.',mvp:()=>'Zum MVP habe ich dir damals gratuliert. Und dir danach deine Ballverluste gezeigt.',rekord:m=>m.text+'. An dem Abend musste ich nichts tun. Ich saß einfach da.',triple:m=>'Triple-Double gegen '+die(m)+'. Ich wollte dich vorher auswechseln. Gut, dass ich es vergessen habe.',verletzung:()=>'Nach der schweren Verletzung warst du jeden Morgen vor mir in der Halle.',debuet:m=>'Vor deinem ersten Spiel hattest du die Schuhe falsch herum an. '+m.wert+(m.wert===1?' Punkt':' Punkte')+' hast du trotzdem gemacht.'},
  schluss:()=>'Ich habe viele gute Spieler trainiert. Zugehört haben nicht alle. Danke dafür.'},
 {id:'gus',name:()=>'Gus',staerke:K=>K.team*.9,
  anfang:()=>['Hallo, Kleiner. Setz dich, mein Knie will auch sitzen.','Ich habe nur einen Zettel. Den Rest weiß ich so.'],
  m:{milo:m=>'Das Duell mit Milo in deiner '+m.j+'. Saison. Mein Hund hat gebellt, ich habe geschrien.',titel:m=>'Meister in der '+m.j+'. Saison. Ich habe geweint. Es war kein Schweiß.',siegwurf:m=>'Der Siegwurf gegen '+die(m)+'. Danach konnte ich drei Nächte nicht schlafen. Vor Freude.',mvp:()=>'MVP! Ich habe es jedem erzählt. Auch meinem Zahnarzt. Während er gebohrt hat.',rekord:m=>m.text+'. Ich habe es auf den Kühlschrank geschrieben. Mit Filzstift. Geht nicht mehr ab.',triple:m=>'Triple-Double gegen '+die(m)+'. So eins hatte ich in siebzehn Jahren nie.',verletzung:()=>'Die schwere Verletzung. Du hast geflucht, und dann hast du weitergemacht.',debuet:m=>'Dein erstes Spiel, '+m.wert+(m.wert===1?' Punkt':' Punkte')+'. Du hast gezittert wie mein Hund beim Tierarzt.'},
  schluss:()=>'Die Regel gilt übrigens immer noch: Finger weg von meinem Spind.'},
 {id:'schuetzling',name:K=>(schuetzling(K)||{name:'Der Neue'}).name.split(' ')[0],staerke:K=>schuetzling(K)?78:0,
  anfang:()=>['Ich bin nervös. Du hast gesagt, das hört irgendwann auf.','Als ich neu war, hast du mein Training bezahlt. Du wolltest nie etwas dafür.'],
  m:{milo:m=>'Dein Duell mit Milo in der '+m.j+'. Saison habe ich hundertmal gesehen.',titel:m=>'Der Titel in der '+m.j+'. Saison. Das Foto hängt bei mir über dem Bett.',siegwurf:m=>'Den Siegwurf gegen '+die(m)+' habe ich im Hof nachgespielt. Das Fenster war danach kaputt.',mvp:()=>'Du warst MVP und hast mir trotzdem gezeigt, wo die Handtücher liegen.',rekord:m=>m.text+'. Das versuche ich seitdem auch. Ich bin noch nicht nah dran.',triple:m=>'Triple-Double gegen '+die(m)+'. Und danach hast du nur über die Defense geredet.',verletzung:()=>'Nach deiner schweren Verletzung haben alle gezweifelt. Du nicht.',debuet:m=>'Dein erstes Spiel, '+m.wert+(m.wert===1?' Punkt':' Punkte')+'. So habe ich auch angefangen.'},
  schluss:()=>'Ich habe jetzt auch einen Neuen, dem ich helfe. Das habe ich von dir.'}];
const redner=K=>[...REDNER].sort((a,b)=>b.staerke(K)-a.staerke(K))[0].id;
/* Die drei stärksten Momente der Karriere, jede Art höchstens einmal, in der richtigen Reihenfolge */
function momente(K){ const M=K.chronik.momente,max=(f,w)=>M.filter(f).sort((a,b)=>w(b)-w(a))[0], Q=[
  ['titel',M.find(m=>m.art==='titel')],['siegwurf',max(m=>m.art==='siegwurf'&&m.g,m=>m.po*10-m.wert)],['mvp',M.find(m=>m.art==='ehre'&&/^MVP/.test(m.text))],
  ['milo',max(m=>m.art==='milo'&&m.wert===1&&zu(m)[0]>zu(m)[1],m=>zu(m)[0]-zu(m)[1])],['triple',M.find(m=>m.art==='triple'&&m.g)],['rekord',max(m=>m.art==='rekord'&&/Punkte/.test(m.text),m=>m.wert)],['verletzung',M.find(m=>m.art==='verletzung')],['debuet',M.find(m=>m.art==='debuet')]].filter(q=>q[1]);
 return Q.slice(0,3).sort((a,b)=>a[1].j-b[1].j||a[1].sp-b[1].sp); }
function rede(K){ const r=REDNER.find(q=>q.id===K.ende.redner)||REDNER[2],n=r.name(K); return [...r.anfang(K),...momente(K).map(([art,m])=>r.m[art](m)),r.schluss(K)].map(t=>[n,t]); }

/* ---------- Szenen ---------- */
const WEG=[{t:'„Ich bin noch nicht fertig.“',e:{},merk:{scheide:'weiter'},echo:[[GU,'Gut. Ich habe die Karten für nächstes Jahr schon gekauft.']]},
 {t:'„Eine Saison noch. Die letzte.“',e:{},merk:{scheide:'tour'},echo:K=>[[GU,'Eine Abschiedstour? Ich bringe Taschentücher mit. Für den Coach.']]},
 {t:'„Ich höre auf.“',e:{},merk:{scheide:'ende'},echo:[[GU,'Einfach so? Dann hole ich den Karton.']]}];
const ORT={unsterblich:['Hall of Fame',K=>'Der Saal ist voll. Draußen, unter einem Tuch, steht etwas Großes.'],hof:['Hall of Fame',K=>'Der Saal ist voll. An der Wand hängt ein Rahmen, noch ist er leer.'],verein:['Volle Halle',K=>'Unter dem Dach der '+tm(K.ende.team)[0]+((K.trikots||{})[K.ende.team]?' hängt dein Trikot schon lange. Heute ist es verdeckt, für die große Feier.':' hängt ein Trikot. Noch ist es verdeckt.')],liebling:['Vor der Halle',K=>'Tausende Fans stehen auf der Straße. Viele haben ihr Schild selbst gemalt.'],profi:['Freiplatz',K=>'Kein Saal, keine Kameras. Aber alle, die dir wichtig sind, sitzen auf der Bank am Zaun.'],platz:['Freiplatz',K=>'An der Mauer hängt ein großes Tuch. Alle vom Platz sind da.']};
const Z={
 a_tour:{wer:'Pressekonferenz',text:K=>['„Das wird meine letzte Saison.“ Kurz ist es ganz still.',...(freund(K)?[[MI,'Und wer ärgert mich dann?']]:[[MI,'Endlich. Obwohl: schade.']]),[GU,'Dann machen wir es richtig, Kleiner. Jede Halle noch einmal.']],e:{image:2}},
 a_tour40:{wer:'Dein vierzigster Geburtstag',text:K=>['In der Kabine steht ein Kuchen mit vierzig Kerzen. Der Feuermelder geht an.',[GU,'Ein Jahr noch, Kleiner. Dann darfst du auch Eisbeutel sammeln.'],'Diese Saison ist deine letzte.'],e:{image:2}},
 /* Scheideweg nach Saison 10: a_weg nach einer normalen Saison, a_wegM als Meister */
 a_weg:{wer:'Sechs Uhr früh',text:K=>['Dein Handy brummt. Es gibt nur einen, der um diese Zeit schreibt.',[GU,K.her==='comeback'?(K.liga.jahr===6?'Sechs':K.liga.jahr)+' Jahre mit diesem Knie, Kleiner. Keiner hat geglaubt, dass es eins wird.':(K.liga.jahr===10?'Zehn':K.liga.jahr)+' Jahre, Kleiner. Mein Knie war da schon durch.'],[GU,'Du bist immer noch richtig gut. Willst du so gehen? Oder machst du weiter?']],wahl:WEG},
 a_wegM:{wer:'Nach der Parade',text:K=>['Der Pokal steht endlich auf seinem Platz. In deinen Schuhen ist immer noch Konfetti.',[GU,'Weißt du, was ich nie hatte? Einen guten Moment zum Aufhören.'],[GU,'Du hast gerade einen. Du musst ihn aber nicht nehmen.']],wahl:WEG},
 /* Abgang als Meister, statt a_ende */
 a_gipfel:{wer:'Letzter Tag in der Kabine',text:K=>['Der Pokal steht noch in deinem Spind. Keiner hat sich getraut, ihn zu holen.',freund(K)?[MI,'Du gehst? Jetzt? Dann kann ich dich ja nie mehr schlagen!']:feind(K)?[MI,'Als Meister abhauen. Das ist so gemein, dass es von mir sein könnte.']:[MI,'Du gehst als Meister. Ich hätte das nicht gekonnt.'],'Du klebst einen Zettel an den Spind, für den Nächsten: „Finger weg.“',[GU,'Fahr noch nicht nach Hause. Du weißt, wohin.']]},
 a_ende:{wer:'Letzter Tag in der Kabine',text:K=>[K.merk.keins?'Das Telefon bleibt still, den ganzen Sommer. Irgendwann legst du es weg.':'Du räumst deinen Spind aus. Alles passt in einen Karton.',[GU,'So habe ich damals auch dagestanden. Weißt du noch?'],[GU,'Fahr noch nicht nach Hause. Du weißt, wohin.']]},
 a_rede:{wer:K=>ORT[K.ende.art][0],text:K=>[ORT[K.ende.art][1](K),...(K.ende.gipfel?['Neben dem Pult steht der Pokal. Den nimmt dir keiner mehr ab.']:[]),...rede(K)],wahl:[
  {t:'„Danke. An alle.“',e:{},merk:{wort:'Danke. An alle.'},echo:K=>['Mehr sagst du nicht. Mehr braucht es nicht.','Alle stehen auf.']},
  {t:'„Der nächste Wurf geht immer rein.“',e:{},merk:{wort:'Der nächste Wurf geht immer rein.'},echo:K=>['Jemand ganz hinten ruft: „Meistens!“','Alle lachen. Dann stehen sie auf.']},
  {t:'„Wer hat einen Ball dabei?“',e:{},merk:{wort:'Wer hat einen Ball dabei?'},echo:K=>['Drei Leute haben einen dabei. Natürlich.','Alle stehen auf.']}]}
};
const szenen=(K,an)=>an==='tour'?['a_tour']:an==='tour40'?['a_tour40']:an==='ende'?[K.ende.gipfel&&!K.merk.keins?'a_gipfel':'a_ende']:['a_rede'];

/* ---------- Abschiedstour ---------- jedes Team schenkt etwas, einmal */
const GESCHENKE={WAS:'einen echten Zauberstab. Er tut nichts',UTA:'ein Saxofon ohne Mundstück',CHA:'ein leeres Hornissennest. Hoffentlich leer',BKN:'das WLAN-Passwort der Halle',POR:'eine Tüte Studentenfutter, halb gegessen',NOP:'einen ausgestopften Pelikan',TOR:'einen Dinosaurier zum Aufblasen',SAS:'ein Paar Sporen. Pferd nicht dabei',SAC:'eine sehr kleine Krone',PHI:'eine Glocke mit Sprung',PHX:'Sonnencreme, Faktor 100',CHI:'einen roten Teppich. Er riecht nach Stier',DAL:'einen Kuhglocken-Wecker',MEM:'eine Bärenfalle, unbenutzt',ATL:'eine Urkunde. Dein Name ist falsch geschrieben',IND:'ein Tempolimit-Schild',MIA:'einen Heizlüfter',MIL:'ein Rad Käse. Es ist 40 Kilo schwer',LAC:'warme Hausschuhe',DET:'einen Wagenheber',GSW:'einen Eimer voller Sorgen. So steht es drauf',ORL:'zwei Karten für ein trauriges Theaterstück',MIN:'einen Baumstamm',NYK:'nichts. Sie sind sehr stolz darauf',LAL:'ein Tretboot',BOS:'ein vierblättriges Kleeblatt aus Plastik',CLE:'eine Keule',HOU:'eine Hose mit elf Taschen',DEN:'zwanzig Nuggets. Eins fehlt',OKC:'einen Regenschirm, vom Blitz getroffen'};
function geschenk(K,g){ const L=K.liga,C=K.chronik; if(!L.tour||L.po) return ''; const Q=C.geschenke=C.geschenke||[]; if(Q.includes(g)) return ''; Q.push(g); return 'Die '+tm(g)[0]+' schenken dir '+GESCHENKE[g]+'.'; }

Object.assign(S0.SZENEN,Z);
const weg=K=>X.ruhm.gipfel(K)?'a_wegM':'a_weg';
X.abschied={weg,redner,rede,momente,szenen,geschenk,GESCHENKE,REDNER};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
