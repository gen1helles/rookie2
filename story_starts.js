'use strict';
/* SPOILER! Szenen der Karrieren ohne College und nach einer Verletzung (starts.js). Aufbau wie story.js.
   Eigene Szenen beginnen mit s_ und c_. Kennung_s und Kennung_c ersetzen eine Szene aus story_nba.js, mit und ohne Vorgänger am Platz (K.erbe). */
(function(G){
const node=typeof module!=='undefined', S0=node?require('./story.js'):G.STORY, N=node?require('./namen.js'):G.NAMEN, X=node?require('./karriere.js'):G.KARRIERE;
const Q0=S0.SZENEN, MI=N.RIVALE.kurz, GU='Gus', WL='Walter', BR='Dein Berater', MG='Der Manager', tm=id=>N.NBA.find(t=>t[2]===id), ich=K=>tm(K.liga.team), coach=K=>ich(K)[7], freund=K=>K.milo>=10, alt=(id,o)=>({...Q0[id],...o});
const tuete=K=>['Badelatschen, Salbe, ein Foto von einem Hund. Und ganz hinten eine Tüte'+(K.erbe?', in der es rasselt.':' mit einem alten Korbnetz.'),[GU,'Ich hab eine einzige Regel. Eine!']], spind=Q0.n_ankunft.wahl.map((w,i)=>i===1?{...w,echo:tuete}:w);
const Z={
 /* ---------- Von der Straße ---------- */
 s_brief:{wer:'Letzter Sommer',text:K=>['Milo hat Post von Dook, dem besten College-Team im Land. Dein Briefkasten ist leer.',[MI,K.erbe?'Alter, wer von uns zuerst in die NBA kommt, malt seine Nummer an die Mauer. Deal?':'Alter, wer von uns zuerst in die NBA kommt, hängt hier ein echtes Netz auf. Deal?'],'Er fährt am nächsten Morgen. Du bleibst und spielst. Ein Jahr lang, jeden Tag.'],wahl:[
  {t:'„Deal. Auch ohne College.“',e:{milo:6},echo:[[MI,'Du spinnst. Ruf mich an, wenn du da bist.']]},
  {t:'„Ich warte dort auf dich.“',e:{milo:-6},echo:['Er lacht. Du nicht.']}]},
 s_stuhl:{wer:'Nach dem Spiel',text:()=>['Am Zaun sitzt ein alter Mann auf einem Klappstuhl. Er schreibt etwas in ein Heft.',['Du','Sind Sie Scout?'],['Der alte Mann','Nein. Ich sitze hier nur gern.'],'Am nächsten Tag sitzt er wieder da.']},
 s_draft:{wer:'Draft Night',text:K=>['Ihr schaut auf dem Freiplatz zu, zu fünft auf einem Handy. Milo geht zu den '+K.nba.milo+'.','Deinen Namen liest keiner vor.','Der alte Mann klappt seinen Stuhl zu. Er nickt dir zu und geht telefonieren.']},
 s_ruf:{wer:'Unbekannte Nummer',text:K=>{ const s=X.starts.siege(K); return [[MG,'Guten Abend, hier sind die '+K.nba.team+'. Kein Scherz, bitte nicht auflegen.'],[MG,s===3?'Drei Spiele, drei Siege. Das hat mir jemand erzählt, auf den ich höre.':s?'Jemand, auf den ich höre, hat dich spielen sehen. Dreimal.':'Du hast alle drei Spiele verloren. Und danach jedes Mal noch eine Stunde geworfen.'],[MG,'Ein Jahr Vertrag. Mehr traut sich hier keiner.']]; },wahl:[
  {t:'„Ein Jahr reicht mir.“',e:{},echo:[[MG,'Genau das hat er auch gesagt.']]},
  {t:'„Wer hat Ihnen das erzählt?“',e:{},echo:[[MG,'Das wirst du sehen. Bring gute Schuhe mit.']]}]},
 s_netz:{wer:'Eine Woche später',text:K=>Q0[K.erbe?'netz_e':'netz'].text({...K,draft:{mein:0,milo:1}})},
 n_ankunft_s:alt('n_ankunft',{text:K=>['Die Kabine der '+ich(K)[0]+'. Auf deinem Spind klebt ein Stück Klebeband: „Der Neue“.','Neben dir sitzt ein älterer Spieler. Auf jedem Knie liegt ein Eisbeutel.',[GU,'Gus Pfister, 38. Kein College? Ich hab meins auch nur von außen gesehen.'],[GU,'Eine Regel, Kleiner: Finger weg von meinem Spind.']],wahl:spind}),
 n_coach_s:alt('n_coach',{text:K=>[[coach(K),'Kein College, kein Pick. Ich habe nur diesen Zettel über dich.'],[coach(K),'Von Walter, unserem Hausmeister.'],'Im Gang steht ein alter Mann mit einem Klappstuhl.',[coach(K),'Er irrt sich nie. Was willst du dieses Jahr lernen?']]}),
 n_brief_s:{wer:'Ein Paket für dich',text:K=>['Walter geht in Rente. Er schickt dir sein Heft.','Auf der ersten Seite stehst du: elf Jahre alt, zu große Schuhe, vierzig Würfe daneben.',[WL,'Früher habe ich mich um euren Freiplatz gekümmert. Um neun musste ich das Licht ausmachen.'],[WL,'Ich habe jeden Abend gewartet, bis du einmal triffst.']],wahl:[
  {t:'Ihn anrufen',e:{team:2,en:3},echo:[[WL,'Manchmal war es nach elf. Meine Frau war sehr geduldig.']]},
  {t:'Ihm zwei Karten schicken, erste Reihe',e:{image:2,team:2},echo:['Er kommt. Und er bringt seinen eigenen Stuhl mit.']},
  {t:'Eine Seite dazuschreiben',e:{coach:3},echo:['„Heute getroffen. Sie können das Licht ausmachen.“','Drei Tage später kommt eine Antwort. Es ist nur ein Smiley, sehr krumm gemalt.']}]},
 /* ---------- Nach der Verletzung ---------- */
 c_start:{wer:'Vierzehn Monate später',text:()=>['Acht Jahre NBA. Dann ein falscher Schritt, und dein Knie war kaputt.','Der Vertrag ist weg. Dein Handy ist still.',[BR,'Ein Team lädt dich zum Probetraining ein. Eins von dreißig. Morgen früh um sechs.']],wahl:[
  {t:'„Eins reicht.“',e:{},echo:[[BR,'Dann schlaf jetzt. Und kühl das Knie.']]},
  {t:'„Warum gerade die?“',e:{},echo:[[BR,'Das wollten sie mir nicht sagen.']]}]},
 c_vertrag:{wer:'Sechs Uhr zwanzig',text:K=>{ const n=K.probe.n; return [n>=15?'In der leeren Halle klatscht jemand. Es ist der Putzmann.':n>=9?'Keiner sagt etwas. Der Coach schreibt eine Zahl auf.':'Der letzte Ball rollt unter die Bank. Keiner hebt ihn auf.',[MG,n>=15?'Der Arm ist noch da. Beim Knie bin ich mir nicht sicher.':n>=9?'Das war ordentlich. Früher warst du besser.':'Das war nicht gut. Aber du bist um fünf hier gewesen, nicht um sechs.'],[MG,'Ein Jahr, das kleinste Gehalt, das es gibt. Was früher war, zählt hier nicht.']]; }},
 c_milo:{wer:'Dein Handy, 23:40 Uhr',text:()=>['Milo Vance. Zweimal All-Star, sein Gesicht hängt an jedem Bus.',[MI,'Ich hab gehört, du spielst wieder. Mit dem Knie?']],wahl:[
  {t:'„Freiplatz. In zehn Minuten.“',e:{milo:16},echo:K=>['Ihr werft, bis das Licht ausgeht. Er lässt dich nicht gewinnen.',[MI,'Alter, dein Wurf ist noch da. Mist.']]},
  {t:'„Du wirst es sehen.“',e:{milo:2},echo:[[MI,'Darauf warte ich seit vierzehn Monaten.']]},
  {t:'„Spar dir dein Mitleid.“',e:{milo:-16},echo:['Er liest es sofort. Er antwortet nicht.']}]},
 n_ankunft_c:alt('n_ankunft',{text:K=>['Die Kabine der '+ich(K)[0]+'. Einer der Jungen hatte früher dein Poster.','Neben dir sitzt ein älterer Spieler. Er gibt dir einen von seinen zwei Eisbeuteln.',[GU,'Gus Pfister, 38. Du hast mal vierzig Punkte gegen mich gemacht.'],[GU,'Eine Regel, Kleiner: Finger weg von meinem Spind.']],wahl:spind}),
 n_coach_c:alt('n_coach',{text:K=>[[coach(K),'Setz dich. Welches Knie ist es?'],['Du','Das linke.'],[coach(K),'Ich frage nie wieder danach.'],[coach(K),'Also. Was willst du mir in diesem Jahr zeigen?']]}),
 n_milo1_c:alt('n_milo1',{text:K=>freund(K)?['Milo schickt ein Foto von einem Schuhkarton. Auf dem Karton ist sein Gesicht.',[MI,'Mein eigener Schuh, Alter. Der drückt. Sag es keinem.']]:['Alle schicken dir dasselbe Video: Milo trifft von der Mittellinie, ohne hinzuschauen.','Danach fragt ihn einer nach dir.',[MI,'Wer? Ach so. Spielt der noch?']]}),
 n_vorDuell_c:alt('n_vorDuell',{text:K=>K.liga.jahr===1?['Das erste Duell seit deiner Verletzung. Das Fernsehen zeigt den ganzen Tag nur dein Knie.',freund(K)?[MI,'Nach dem Spiel Pizza? Ich schone dich nicht.']:[MI,'Morgen siehst du, was du verpasst hast.']]:Q0.n_vorDuell.text(K)}),
 n_jahr2_c:alt('n_jahr2',{wer:'Immer noch da',text:()=>['Es gibt einen neuen Co-Trainer. Seine Jacke ist zu klein, und auf den Knien liegen zwei Eisbeutel.',[GU,'Zu Hause war mir langweilig. Hier, der dritte Eisbeutel ist für dich.'],'Neben dir sitzt ein Neuer. Er war zehn, als du in die NBA kamst.']}),
 n_brief_c:{wer:'Bei deinem Berater',text:K=>['Er räumt sein Büro auf und gibt dir ein Blatt Papier. „Das kam damals mit der Post.“','Dreißig Teams, dreißig Telefonnummern. Hinter 29 steht: Nein.','Hinter dem letzten steht: „Na gut. Ein Probetraining.“ Du kennst diese Schrift.','Milo hat sie alle angerufen.'],wahl:[
  {t:'Ihn sofort anrufen',e:{milo:12},echo:K=>K.milo>=10?[[MI,'Alter, ohne dich war es langweilig.'],'Dann legt er auf, weil er weint. Er sagt, es war der Akku.']:[[MI,'Bild dir nichts ein. Ich will dich gesund schlagen. Alles andere zählt nicht.']]},
  {t:'Ihm das Blatt schicken, mit einem Danke darauf',e:{milo:9,team:1},echo:['Beim nächsten Interview hängt es hinter ihm an der Wand. In einem goldenen Rahmen.']},
  {t:'Nichts sagen',e:{milo:3,en:3},echo:['Du faltest das Blatt und legst es in deinen linken Schuh. Dort bleibt es.']}]}
};
Object.assign(Q0,Z);
S0.STARTS={strasse:{PROLOG:['s_brief'],NACH:{1:['s_stuhl']},EPILOG:['s_draft','s_ruf','s_netz']},comeback:{PROLOG:['c_start'],EPILOG:['c_vertrag','c_milo']}};
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
