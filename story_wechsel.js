'use strict';
/* ACHTUNG, SPOILER: Szenen rund um den Vereinswechsel. Nichts davon in Antworten, PR-Texten oder ENTWICKLUNG.md verraten.
   Aufbau und Regeln wie in story_nba.js. K.ex ist der alte Verein, K.ex.mit der frühere Mitspieler, K.liga.team schon der neue. Folgen: coach und team gelten also dem neuen Verein.
   w_ab: Abschied (Ton je nach Teamwert, X.we.ton), w_an: Ankunft, w_fan: wenn viele das neue Trikot tragen, w_heim: zurück beim ersten Verein. K.merk.ab merkt sich, was beim Abschied war. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, S0=node?require('./story.js'):G.STORY, LISTE=(node?require('./story_nba.js'):G.STORYNBA).LISTE, N=node?require('./namen.js'):G.NAMEN;
const team=t=>X.nba.team(t).name, mit=K=>K.ex.mit.name, ton=K=>X.we.ton(K), titel=K=>K.ex.titel, V='Die Verkäuferin', H='Der Hausmeister', D='Der Mann';
const Z={
 w_ab1:{wer:'In der leeren Kabine',text:K=>['Alle Spinde sind leer. Nur auf deinem klebt noch dein Name.',...[
   [[mit(K),'Hey. Du hast ein Ladekabel vergessen.'],[mit(K),'Das war alles.']],
   ['In der Tür steht '+mit(K)+'.',[mit(K),'Ach, du bist noch da. Dann sag ich es doch noch: Viel Glück drüben.']],
   ['In der Tür steht '+mit(K)+'.',[mit(K),titel(K)?'Den Titel nimmt uns keiner mehr weg. Dich leider schon.':'Und wer ärgert mich jetzt im Training?']]][ton(K)]],wahl:[
  {t:'Ihm dein Trikot schenken',e:{image:2},merk:{ab:'trikot'},echo:K=>ton(K)?['Er schaut es lange an.',[mit(K),'Wenn ihr kommt, trage ich trotzdem meins.']]:[[mit(K),'Für mich?'],'Er weiß nicht, wohin er schauen soll. Dann nimmt er es doch.']},
  {t:'Das Namensschild abziehen',e:{en:3},merk:{ab:'schild'},echo:['Darunter klebt noch ein Name. Und darunter noch einer.']},
  {t:'„Wir sehen uns auf dem Feld.“',e:{coach:2},merk:{ab:'feld'},echo:K=>[[mit(K),ton(K)?'Dann decke ich dich. Versprochen.':'Oh ja. Darauf freue ich mich schon lange.']]}]},
 w_ab2:{wer:'Abends in der Kabine',text:K=>['Du räumst deinen Spind aus. Das Licht im Flur geht schon aus.',...[
   ['In deinem Spind stehen fremde Schuhe.',[mit(K),'Oh. Ich dachte, du bist schon weg.']],
   [[mit(K),'Brauchst du Hilfe mit dem Karton?'],'Ihr tragt ihn zu zweit zum Auto. Er ist gar nicht schwer.'],
   [[mit(K),'Nicht erschrecken. Wir sind alle noch da.'],'Es gibt Torte. Dein Name steht drauf, fast richtig.']][ton(K)]],wahl:[
  {t:'Noch einen letzten Korb werfen',e:{coach:2},merk:{ab:'wurf'},echo:['Drin. Keiner hat ihn gezählt, aber du merkst ihn dir.']},
  {t:'„Pass mir auf die Neuen auf.“',e:{image:2},merk:{ab:'neue'},echo:K=>[[mit(K),K.ex.mit.art==='talent'?'Mach ich. So wie du bei mir.':ton(K)?'Mach ich. Einer muss es ja jetzt tun.':'Auf mich hat auch keiner aufgepasst.']]},
  {t:'Nach Hause fahren',e:{en:4},merk:{ab:'weg'},echo:['Im Karton sind drei Socken, ein Eisbeutel und ein Foto vom ganzen Team.']}]},
 w_an1:{wer:'Fanshop der Arena',text:K=>K.image>=65?['Der Fanshop ist voll mit Trikots. Nur deins fehlt noch.',[V,'Der Drucker ist kaputt. Aber wir haben Schals! Wollen Sie einen Schal?']]:['Im Fanshop hängen die Trikots vom ganzen Team. Deins findest du nicht.',[V,'Wie war noch mal der Name?']],wahl:[
  {t:'Den Namen aufschreiben',e:{image:2},echo:['Sie klebt den Zettel an die Kasse. Er hängt dort die ganze Saison.']},
  {t:K=>K.image>=65?'Den Schal kaufen':'Trotzdem etwas kaufen',e:{team:2},echo:['Du kommst mit einem Schal zum Training. Bei 28 Grad.']},
  {t:'„Bald fragen alle nach mir.“',e:{coach:2},echo:[[V,'Das hat der Letzte auch gesagt.']]}]},
 w_an2:{wer:'Eine Stunde vor dem ersten Heimspiel',text:()=>['Du wärmst dich auf. Auf der Tribüne trägt genau einer dein Trikot.',[D,'Ich hab mich in der Nummer vertan!'],[D,'Aber jetzt bleibe ich dabei.']],wahl:[
  {t:'Ihm das Trikot unterschreiben',e:{image:2},echo:[[D,'Na toll. Jetzt kann ich es nicht mehr umtauschen.']]},
  {t:'Weiter werfen',e:{coach:2},echo:['Er zählt laut mit. Bei vierzig verzählt er sich und fängt von vorne an.']}]},
 w_fan1:{wer:'Fanshop der Arena',text:K=>['Vor dem Fanshop ist eine lange Schlange. Es hängt nur noch ein Trikot da, und es ist deins.',[V,'Das ist nicht zu verkaufen. Das gehört mir.']],e:{image:2}},
 w_fan2:{wer:'Nach dem Spiel',text:()=>['Der Mann mit der falschen Nummer ist wieder da. Er hat seine ganze Familie mitgebracht.',[D,'Sieben Trikots! Und alle mit Absicht.']],e:{image:2}},
 w_heim:{wer:'Zurück in der alten Halle',text:K=>['Der Hausmeister sperrt dir auf. Er kennt dich noch von deinem ersten Tag.',...(K.trikots[K.liga.team]?[[H,'Dein Trikot hängt unter dem Dach. Soll ich es wieder runterholen?']]:[[H,'Dein Spind klemmt immer noch. Ich wollte ihn nicht reparieren, falls du wiederkommst.']])],wahl:[
  {t:K=>K.trikots[K.liga.team]?'„Lass es hängen. Ich hab noch eins.“':'Mit der Schulter gegen den Spind',e:{team:3},echo:K=>K.trikots[K.liga.team]?[[H,'Gut. Die Leiter ist nämlich auch noch kaputt.']]:['Er geht sofort auf. Das verlernt man nicht.']},
  {t:'Erst mal eine Runde durch die Halle',e:{en:3},echo:['Es riecht noch genauso. Popcorn und Bodenwachs.']}]},
 /* ---------- Wiedersehen ---------- */
 w_vor:{wer:'Morgen gegen dein altes Team',text:K=>['Morgen spielst du gegen die '+team(K.ex.t)+'. Du kennst den Weg in die Halle noch im Schlaf.',[mit(K),{trikot:'Dein Trikot hängt bei mir zu Hause. Morgen will ich trotzdem gewinnen.',feld:'Du hast gesagt, wir sehen uns auf dem Feld. Ich bin bereit.',neue:'Die Neuen sind schon ganz aufgeregt. Ich auch.'}[K.merk.ab]||'Ich hab dem Coach gesagt, dass ich dich decken will.']],wahl:[
  {t:'„Du kennst meine Tricks doch alle.“',e:{team:2},echo:K=>[[mit(K),'Eben!']]},
  {t:'Früh schlafen gehen',e:{en:5},echo:['Du träumst, dass du in die falsche Kabine gehst.']},
  {t:'Dem alten Zeugwart Pizza schicken',e:{image:2,en:-1},echo:['Er schickt dir ein Foto. Die halbe Halle isst mit.']}]},
 w_buh:{wer:'Nach dem Spiel',text:K=>{ const q=K.liga.spiele[K.liga.spiele.length-1]; return q[1]>q[2]?['Am Ende hat keiner mehr gepfiffen. Man hört nur noch die Lüftung.',[mit(K),'Weißt du, warum die so laut waren? Weil du ihnen fehlst.']]:['Sie singen noch, als du schon im Bus sitzt. Dein Handy leuchtet.',[mit(K),'Nimm es nicht so schwer. Bei mir pfeifen sie auch, und ich spiele hier!']]; },e:{team:2}}
};
/* beliebt: einmal je Verein, passend zur Szene bei der Ankunft */
const letztes=L=>L.spiele[L.spiele.length-1], beliebt=(K,L,n,id)=>!!K.klub&&K.klub.an===n&&!(K.gesehen[id]>=K.klub.j)&&K.klub.v>=X.we.WE.fan.voll&&!L.po, gegenAlt=(K,L)=>!!K.ex&&!!letztes(L)&&letztes(L)[0]===K.ex.t;
LISTE.splice(2,0,
 {id:['w_buh'],an:'spiel',immer:1,jedes:1,wenn:(K,L)=>gegenAlt(K,L)&&!K.ex.lieb&&K.ex.n===1},
 {id:['w_vor'],an:'spiel',jedes:1,wenn:(K,L)=>!!L.ex&&!!K.ex&&!!K.ex.lieb&&!K.ex.n&&!L.po&&L.nr<20&&L.plan[Math.min(19,X.bl.naechstes(L))].g===L.ex},
 {id:['w_fan1'],an:'spiel',jedes:1,wenn:(K,L)=>beliebt(K,L,'w_an1','w_fan1')},
 {id:['w_fan2'],an:'spiel',jedes:1,wenn:(K,L)=>beliebt(K,L,'w_an2','w_fan2')});
Object.assign(S0.SZENEN,Z);
/* Der erste Satz auf dem Feld beim Wiedersehen, je nach Abschied */
X.we.gruss=K=>K.ex.n?'Schon wieder du?':['Heute kein Pass für dich.','Kennst du mich noch?','Na, '+K.spieler.name.split(/[ -]/)[0]+'?'][ton(K)];
if(node) module.exports=Z;
})(typeof window!=='undefined'?window:globalThis);
