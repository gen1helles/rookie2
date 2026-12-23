'use strict';
/* ACHTUNG, SPOILER: neue Stars, ihre Szenen und die Sprüche der Liga-Neuigkeiten. Nichts davon in Antworten, PR-Texten oder ENTWICKLUNG.md verraten.
   NEU: Kandidaten, höchstens drei je Karriere (sterne.js wählt aus). ab = frühestens in dieser Saison. So reden sie: Jaxon laut, für die Kamera; Nilo fast gar nicht, dafür seine Oma; Ole übertrieben höflich; Rocco begeistert wie ein Fan; Dash trocken, in Zahlen.
   Je Star drei Szenen: _ein (vor seiner ersten Saison), _nach (nach dem ersten Duell), _alt (wenn er ganz oben ist). Aufbau wie in story_nba.js. */
(function(G){
const node=typeof module!=='undefined', S0=node?require('./story.js'):G.STORY, KA=()=>node?require('./karriere.js'):G.KARRIERE;
const L=(skin,hair,hairCol,shoe,num)=>({skin,hair,hairCol,shoe,num});
const NEU={
 n1:{name:'Jaxon Blitz',pos:'g',num:'00',stil:'ball',look:L(0xc98658,'iro',0xffd23f,0xff5a9a,'00')},
 n2:{name:'Nilo Tempesta',pos:'g',num:'9',stil:'scharf',look:L(0xe0aa7d,'band',0x241a1a,0x3fc96a,'9')},
 n3:{name:'Ole Nordahl',pos:'f',num:'14',stil:'wucht',look:L(0xf0c19a,'zopf',0xe8d9a0,0x8fd0ea,'14')},
 n4:{name:'Rocco Steele',pos:'g',num:'6',stil:'mitte',ab:6,look:L(0x7d4c31,'dutt',0x241a1a,0xffd23f,'6')},
 n5:{name:'Dash Monroe',pos:'f',num:'31',stil:'scharf',look:L(0x8a5638,'afro',0x241a1a,0xffffff,'31')}};
const sieg=K=>{ const q=K.liga.spiele[K.liga.spiele.length-1]; return !!q&&q[1]>q[2]; };
const JA='Jaxon', OR='Oma Rosa', NI='Nilo', OL='Ole', RO='Rocco', DA='Dash';
const Z={
 n1_ein:{wer:'Sommer, dein Handy',text:()=>['Ein Neunzehnjähriger zeigt im Netz deine schlimmsten Fehlwürfe. Und lacht dabei.',[JA,'Leute, DER soll gut sein? Ab Herbst spiele ich gegen ihn. Schaut zu!'],'Neun Millionen haben es schon gesehen.'],wahl:[
  {t:'„Dann film auch das Ergebnis.“',e:{image:3,team:-1},merk:{n1:'frech'},echo:[[JA,'Er hat geantwortet! LEUTE! Er hat geantwortet!']]},
  {t:'Nur „Süß.“ darunter schreiben',e:{image:2,coach:-1},merk:{n1:'suess'},echo:['Vierzigtausend Herzen für ein einziges Wort.']},
  {t:'Nicht reagieren',e:{coach:2,image:-1},merk:{n1:'still'},echo:['Am nächsten Tag kommt Teil zwei. Er ist länger.']}]},
 n1_nach:{wer:'Nach dem Spiel',text:K=>sieg(K)?['Jaxon sitzt auf dem Boden vor eurer Kabine. Sein Handy ist aus. Zum ersten Mal.',[JA,'Das lade ich nicht hoch.']]:['Jaxon filmt sich, wie er vom Feld läuft. Du bist auch im Bild. Ganz hinten.',[JA,'Sag mal Hallo zu meinen Leuten!']],wahl:[
  {t:K=>sieg(K)?'„Schau es dir wenigstens an.“':'In die Kamera winken',e:{image:2,team:-1},echo:K=>sieg(K)?[[JA,'Mach ich. Heute Nacht. Ohne Ton.']]:['Dein Winken schauen sich mehr Leute an als seinen Dunk.']},
  {t:'Einfach weitergehen',e:{coach:2,image:-1},echo:['Hinter dir hörst du ihn tippen.']}]},
 n1_alt:{wer:'Vor der Halle',text:K=>['Jaxon wartet neben eurem Bus. Kein Handy, keine Kopfhörer.',[JA,'Weißt du, was keiner weiß? Vor jedem Spiel gegen dich schaue ich alte Videos von dir.'],[JA,'Und ich lache nicht mehr.']],wahl:[
  {t:'„Ich schaue deine auch.“',e:{image:2,en:-1},echo:[[JA,'Echt? Darf ich das posten?'],[JA,'Spaß. Das bleibt unter uns.']]},
  {t:'„Dann weißt du ja, was kommt.“',e:{team:2,image:-1},echo:[[JA,'Ja! Und es hilft mir überhaupt nichts!']]}]},

 n2_ein:{wer:'Pressetermin der Neuen',text:()=>['Ein stiller Junge aus Neapel sitzt am Mikrofon. Neben ihm sitzt seine Oma.',[OR,'Nilo redet nicht so viel. Er trifft lieber.'],'Nilo nickt.',[OR,'Und er sagt, du bist zu dünn.']],wahl:[
  {t:'„Was gibt es denn zu essen?“',e:{image:2,en:-1},merk:{n2:'essen'},echo:['Zwei Tage später kommt ein Paket: zwölf Gläser Soße.']},
  {t:'„Sag ihm, wir sehen uns auf dem Feld.“',e:{team:2,image:-1},merk:{n2:'feld'},echo:[[OR,'Er sitzt neben mir, mein Junge. Er hört dich.']]}]},
 n2_nach:{wer:'Nach dem Spiel',text:K=>sieg(K)?['Nilo gibt dir die Hand. Auf der Tribüne schüttelt jemand den Kopf.',[OR,'Dreimal stand er frei! Dreimal! Wo hat er denn hingeschaut?']]:['Nilo gibt dir die Hand und sagt nichts. Seine Oma schon.',[OR,'Schön gespielt! Aber deine linke Seite, mein Junge. Da fährt ja ein Bus durch.']],wahl:[
  {t:'Ihr recht geben',e:{coach:2,image:-1},echo:[[OR,'Siehst du, Nilo? Der hört wenigstens zu.']]},
  {t:'Nilo selbst fragen',e:{image:2,en:-1},echo:['Nilo überlegt sehr lange.',[NI,'Gutes Spiel.'],'Alle Reporter schreiben mit. Das waren seine ersten Worte seit Oktober.']}]},
 n2_alt:{wer:'Vor deiner Kabine',text:K=>['Nilo steht allein im Gang. Der Platz neben ihm ist leer.',[NI,'Oma schaut heute daheim. Das Knie.'],[NI,'Sie sagt, gegen dich bin ich am besten. Sie hat leider immer recht.']],wahl:[
  {t:'„Ruf sie an. Jetzt gleich.“',e:{image:3,en:-2},echo:['Ihr redet eine Stunde zu dritt. Nilo sagt vier Sätze. Rekord.']},
  {t:'Ihm dein Trikot für sie mitgeben',e:{image:2,team:-1},echo:['Eine Woche später kommt ein Foto. Dein Trikot hängt in ihrer Küche, direkt neben seinem.']}]},

 n3_ein:{wer:'Im Fernsehen',text:()=>['Alle reden über Ole Nordahl aus Norwegen. Zwei Meter sechs, und schneller als du.',[OL,'Ich möchte mich schon einmal entschuldigen. Ich werde vermutlich über ihn drüberspringen.'],'Er meint das wirklich nett.'],wahl:[
  {t:'„Entschuldigung angenommen.“',e:{image:2,team:-1},merk:{n3:'nett'},echo:[[OL,'Oh, vielen Dank! Ich habe deswegen schlecht geschlafen.']]},
  {t:'„Das will ich sehen.“',e:{team:2,image:-1},merk:{n3:'hart'},echo:[[OL,'Sehr gern. Passt es dir im Winter?']]}]},
 n3_nach:{wer:'Nach dem Spiel',text:K=>sieg(K)?[[OL,'Herzlichen Glückwunsch! Ich habe heute sehr viel gelernt.'],'Er hat mitgeschrieben. Auf Papier. Während der Auszeiten.']:[[OL,'Das tut mir leid. Also, nicht der Sieg. Der Ellbogen.'],'Er hat dir einen Eisbeutel mitgebracht. Mit Schleife.'],wahl:[
  {t:K=>sieg(K)?'„Zeig mal, was da steht.“':'Den Eisbeutel nehmen',e:{en:3,team:-1},echo:K=>sieg(K)?['Ganz oben steht: „Nicht hinschauen, wenn er lächelt.“']:['Auf der Schleife steht: „Bis zum nächsten Mal.“']},
  {t:'„Sei doch mal wütend!“',e:{team:2,image:-1},echo:[[OL,'Das wäre mir unangenehm.']]}]},
 n3_alt:{wer:'Nach dem Spiel',text:K=>['Heute hat Ole geschrien. Laut und auf Norwegisch. Danach war die ganze Halle still.',[OL,'Verzeihung. Bei dir vergesse ich jedes Mal meine Erziehung.']],wahl:[
  {t:'„Na endlich!“',e:{image:2,coach:-1},echo:[[OL,'Meine Mutter hat schon angerufen.']]},
  {t:'Fragen, was er geschrien hat',e:{team:2,en:-1},echo:[[OL,'Übersetzt? „Wieso trifft der schon wieder?“']]}]},

 n4_ein:{wer:'Im Fernsehen',text:()=>['Der beste Neue der Liga zeigt den Kameras sein Kinderzimmer. Über dem Bett hängst du.',[RO,'Ich hab jeden Wurf von ihm nachgemacht. Jeden!'],[RO,'Und jetzt spiele ich gegen ihn. Kneift mich mal einer?']],wahl:[
  {t:'Ihm das Poster unterschreiben',e:{image:3,en:-1},merk:{n4:'poster'},echo:['Er bedankt sich fünfmal. Dann fragt er, von wo du nicht so gern wirfst.']},
  {t:'„Häng das mal lieber ab.“',e:{team:2,image:-1},merk:{n4:'ab'},echo:[[RO,'Erst wenn ich gegen dich gewonnen habe.']]}]},
 n4_nach:{wer:'Nach dem Spiel',text:K=>sieg(K)?[[RO,'Ich wusste vorher, was du machst. Jedes einzelne Mal!'],[RO,'Und es hat mir nichts gebracht. Gar nichts!']]:[[RO,'Ich hab gegen dich gewonnen. Gegen DICH!'],'Er muss sich kurz hinsetzen.'],wahl:[
  {t:'Trikots tauschen',e:{image:2,team:-1},echo:['Er zieht deins sofort an. Im Interview trägt er es immer noch.']},
  {t:K=>sieg(K)?'„Üb weiter.“':'„Freu dich nicht zu früh.“',e:{team:2,image:-1},echo:K=>sieg(K)?[[RO,'Das hast du auch im Interview gesagt, als ich elf war!']]:[[RO,'Er redet mit mir. Habt ihr das gehört? Er redet mit mir!']]}]},
 n4_alt:{wer:'Am Spielertunnel',text:K=>['Ein kleiner Junge wartet auf euch, mit zwei Postern. Auf einem bist du.','Auf dem anderen ist Rocco.',[RO,'Oh. Jetzt bin ich dran, oder? Wie hältst du das aus?']],wahl:[
  {t:'„Du wirst langsam alt, mein Lieber.“',e:{team:2,image:-1},echo:[[RO,'Ich bin dreiundzwanzig!']]},
  {t:'Auf Roccos Poster unterschreiben',e:{image:2,team:-1},echo:['Rocco unterschreibt auf deinem. Der Junge hält euch beide für verrückt.']}]},

 n5_ein:{wer:'An deinem Spind',text:()=>['Auf deinem Platz liegt ein dicker Umschlag. Absender: Dash Monroe, neu in der Liga.','Drin sind vierzig Seiten. Alle über dich.','Vorn klebt ein Zettel: „Seite zwölf bitte im Sitzen lesen.“'],wahl:[
  {t:'Seite zwölf lesen',e:{coach:3,en:-2},merk:{n5:'lesen'},echo:['Da steht, wie oft du beim Freiwurf blinzelst. Du probierst es aus. Es stimmt.']},
  {t:'Ungelesen zurückschicken',e:{team:2,coach:-1},merk:{n5:'zurueck'},echo:['Der Umschlag kommt wieder. Jetzt sind es einundvierzig Seiten.']}]},
 n5_nach:{wer:'Nach dem Spiel',text:K=>sieg(K)?[[DA,'Das kann nicht sein. Ich hatte einundachtzig Prozent für uns.'],'Er schüttelt sein Tablet.']:[[DA,'Alles wie berechnet. Nur ein Wurf von dir passt nicht.'],[DA,'Wie hast du den gemacht? Bitte. Ich kann sonst nicht schlafen.']],wahl:[
  {t:'„Das war Gefühl.“',e:{image:2,coach:-1},echo:[[DA,'Gefühl. Wie schreibt man das als Zahl?']]},
  {t:'„Rechne noch mal nach.“',e:{team:2,en:-1},echo:['Um drei Uhr nachts bekommst du eine Tabelle.']}]},
 n5_alt:{wer:'Nach dem Spiel',text:K=>['Dash sitzt neben dem Feld. Ohne Tablet.',[DA,'Hab ich verschenkt. Bei allen stimmen meine Zahlen, nur bei dir nicht.'],[DA,'Also schaue ich dir ab jetzt einfach zu.']],wahl:[
  {t:'„Und, was siehst du?“',e:{image:2,en:-1},echo:[[DA,'Dass es dir Spaß macht. Das stand auf keiner Seite.']]},
  {t:'„Dann gib mir die vierzig Seiten.“',e:{coach:2,team:-1},echo:['Es sind inzwischen zweihundertzehn.']}]}
};
/* Jedes Jahr dasselbe Versprechen. Der Reihe nach, damit es sich aufbaut */
const LETZTE=['Das wird meine letzte Saison.','Also, das hier ist jetzt wirklich meine letzte Saison.','Letzte Saison. Der Kuchen ist schon bestellt.','Das ist mein Abschied. Letztes Jahr war nur die Probe.','Ich höre auf. Fragt meine Frau, sie hat es schriftlich.','Eine Saison noch. Diesmal ohne Kuchen.','Letztes Mal war es zu 90 Prozent sicher. Jetzt sind es 95.','Ich sage nur ein Wort: Schluss. Also, nächsten Sommer.','Meine letzte Saison! Warum lacht ihr?','Die Abschiedsgeschenke dürft ihr dieses Jahr behalten. Ich hab keinen Platz mehr.','Das ist meine letzte Saison. Ich sag das nicht einfach so.','Meine Knie haben gekündigt. Ich folge ihnen im Sommer.','Noch ein Jahr. Mein Sohn meint, ich soll langsam mal ausziehen.','Letzte Saison. Steht sogar auf meinen Schuhen.','Dieses Mal habe ich es meiner Mutter versprochen.','Ich habe schon eine Angel gekauft. Es ist ernst.','Letzte Saison. Die Angel hab ich wieder zurückgegeben.','Wer jetzt noch lacht, bekommt keine Karte fürs letzte Spiel.','Das ist meine letzte Pressekonferenz über meine letzte Saison.','Schluss. Aus. Ende. Bis nächstes Jahr.','Mein Enkel sagt, ich soll noch eins machen. Aber dann!','Ich höre auf, wenn du aufhörst. Vorher nicht.','Letzte Saison. Du weißt ja, wie das läuft.'];
const LISTE=Object.keys(NEU).flatMap(k=>{ const q=K=>KA().st.neu(K,k), da=(K,L)=>{ const s=q(K),z=L.spiele[L.spiele.length-1]; return !!s&&!!z&&z[0]===s.t&&!L.po?s:null; }; return [
 {id:[k+'_ein'],an:'start',wenn:(K,L)=>!!q(K)&&q(K).j===L.jahr},
 {id:[k+'_nach'],an:'spiel',immer:1,wenn:(K,L)=>{ const s=da(K,L); return !!s&&s.d[0]+s.d[1]<=2; }},
 {id:[k+'_alt'],an:'spiel',immer:1,wenn:(K,L)=>{ const s=da(K,L); return !!s&&L.jahr-s.j>=3&&s.d[0]+s.d[1]>=3; }}]; });
Object.assign(S0.SZENEN,Z); (node?require('./story_nba.js'):G.STORYNBA).LISTE.unshift(...LISTE);
G.STORYSTERNE={NEU,LETZTE};
if(node) module.exports=G.STORYSTERNE;
})(typeof window!=='undefined'?window:globalThis);
