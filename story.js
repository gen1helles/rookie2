'use strict';
/* ACHTUNG, SPOILER: die Geschichte der Karriere mit allen Wendungen. Lukas will überrascht werden, also nichts davon in Antworten, PR-Texten oder ENTWICKLUNG.md verraten.
   Szene: wer = Ort oder Anlass, text(K) = Zeilen, wahl = [{t: Antwort, wer: Überschrift danach (sonst dieselbe), e: Folgen, echo: Zeilen danach}]. Ohne wahl geht es mit „Weiter“ weiter, e gilt dann sofort.
   Zeile: 'Text' = Erzähler, ['Name','Text'] = Sprechblase. Höchstens zwei kurze Sätze je Zeile, gesprochene Sprache, keine Sprüche, die man erklären muss.
   So reden sie: Milo locker und frech („Alter“). Pike knapp, nur Hauptsätze, lobt nie direkt. Lena Storm schnell und neugierig („Sag mal“). Big Ben gemütlich, denkt ans Essen. Rico große Klappe.
   Folgen: coach, team, milo (Verhältnis), hype (Draft). merk = Merker in K.merk. */
(function(G){
const N=G.NAMEN||require('./namen.js'), letztes=K=>K.spiele[K.spiele.length-1], gew=K=>letztes(K).m>letztes(K).gg, stark=K=>letztes(K).note>=7.6;
const MI=N.RIVALE.kurz, PI=N.COACH, LE='Lena Storm', BEN='Big Ben', RI='Rico';
const SZENEN={
 /* Kurzer Beginn (PROLOG): je Szene ein, zwei Sätze, dann wird gespielt. „dook“ kommt vor dem ersten Duell. */
 deal:{wer:'Letzter Sommer',text:()=>['Du und Milo Vance, jeden Abend auf dem Freiplatz.',[MI,'Wer von uns zuerst in die NBA kommt, hängt hier ein echtes Netz auf. Deal?']],wahl:[{t:'Deal!'}]},
 deal_n:{wer:'Am selben Abend',text:()=>[[MI,'College? Alter! Und danach die NBA.'],[MI,'Wer von uns zuerst dort ist, hängt hier ein echtes Netz auf. Deal?']],wahl:[{t:'Deal!'}]},
 pike:{wer:'Herbst. Dein erstes College-Spiel',text:()=>[[PI,'Pike, dein Coach. Spielst du gut, spielst du viel.'],[PI,'Also. Warum bist du hier?']],wahl:[
  {t:'Ich will gewinnen.',e:{coach:4},echo:[[PI,'Gut. Dann geh raus und tu es.']]},
  {t:'Ich will in die NBA.',e:{hype:2,coach:-3},echo:[[PI,'Aha. Heute spielst du erst mal in Millbrook.']]},
  {t:'Ich will besser werden.',e:{coach:2,team:3},echo:[[PI,'Das höre ich hier selten. Raus mit dir.']]}]},
 dook:{wer:'Der nächste Gegner',text:()=>['Dook, das beste College-Team im Land. Im Sommer hatten sie noch einen Platz frei.','Milo hat ihn bekommen. Du hast ihm gratuliert, aber er drehte sich um und ging.']},
 /* Der lange Beginn: Kinder vom Freiplatz (PROLOG_ERBE) und Karrieren bis 0.16 */
 prolog1:{wer:'Letzter Sommer',text:()=>['Du und Milo Vance. Jeden Abend auf dem Freiplatz, bis das Licht ausgeht.',[MI,'Alter, am Korb hängt seit Jahren nur eine rostige Kette.'],[MI,'Wer von uns zuerst in die NBA kommt, hängt ein echtes Netz auf. Deal?'],'Ihr schlagt ein.']},
 prolog1_n:{wer:'Am selben Abend',text:()=>['Alle sind weg. Nur du und Milo Vance seid noch da, bis das Licht ausgeht.',[MI,'Alter, am Korb hängt seit Jahren nur eine rostige Kette.'],[MI,'Wer von uns zuerst in die NBA kommt, hängt ein echtes Netz auf. Deal?'],'Ihr schlagt ein.']},
 prolog2:{wer:'Ein paar Wochen später',text:()=>['Dook ruft an, das beste College-Team im Land. Sie haben noch einen Platz frei.','Milo bekommt ihn. Du gratulierst ihm, aber er dreht sich um und geht.','Du landest in Millbrook. In der Halle tropft es durchs Dach.']},
 prolog3:{wer:'Erstes Training',text:()=>[[PI,'Pike. Ich bin hier der Coach.'],[PI,'Spielst du gut, spielst du viel. Spielst du schlecht, sitzt du neben mir.'],[PI,'So. Warum bist du hier?']],wahl:[
  {t:'Ich will gewinnen.',e:{coach:4},echo:[[PI,'Gut. Dann lauf.'],[BEN,'Hey, er mag dich! Zu mir hat er eine Woche lang gar nichts gesagt.']]},
  {t:'Ich will in die NBA.',e:{hype:2,coach:-3},echo:[[PI,'Aha. Dann lauf erst mal zurück in die Defense.']]},
  {t:'Ich will besser werden.',e:{coach:2,team:3},echo:[[PI,'Das höre ich hier selten.'],[RI,'Ich bin halt schon perfekt, Coach.']]}]},

 nach1:{wer:'Interview',text:K=>gew(K)?[[LE,'Lena Storm, Campus Radio. Erstes Spiel, erster Sieg!'],[LE,'Sag mal: Wie viel davon warst du?']]:[[LE,'Lena Storm, Campus Radio. Erstes Spiel, leider verloren.'],[LE,'Sag mal: Woran lag es?']],wahl:[
  {t:K=>gew(K)?'Das waren wir alle zusammen.':'Wir verlieren zusammen, nicht einer allein.',e:{team:6},wer:'In der Kabine',echo:[[RI,'Leute, habt ihr das gehört? Endlich mal einer, der uns erwähnt.'],'Das Team mag dich jetzt lieber.']},
  {t:'An mir lag es nicht. Ich war gut.',e:K=>stark(K)?{hype:4,team:-4}:{hype:1,team:-4,coach:-5},wer:'In der Kabine',echo:K=>stark(K)?['Den Scouts gefällt das. Deinen Mitspielern nicht.',[RI,'Ach so. Und wir haben nur zugeschaut?']]:[[PI,'Gut? Ich habe das Spiel auch gesehen.']]},
  {t:'Ich habe noch zu viele Fehler gemacht.',e:{coach:5,hype:-1},wer:'In der Kabine',echo:[[PI,'Stimmt. Morgen, sechs Uhr, Halle.']]}]},
 vorDook:{wer:'Interview',text:()=>[[LE,'So, jetzt kommt Dook. Und Milo Vance!'],[LE,'Er sagt, ihr wart mal Freunde. Wart?']],wahl:[
  {t:'Wir sind Freunde. Nur nicht während des Spiels.',e:{milo:10},echo:['Milo sieht das Interview noch am selben Abend. Er schreibt nichts, aber er schaut es zweimal.']},
  {t:'Er hatte es halt immer leichter als ich.',e:{milo:-14,hype:4},echo:[[LE,'Oh. Das bringen wir heute Abend ganz groß.'],'Milo hört es auch. Er ist richtig sauer.']},
  {t:'Mir egal, wer da spielt.',e:{coach:4},wer:'In der Kabine',echo:[[PI,'Gute Antwort. Kurz.']]}]},
 handschlag:{wer:'Nach dem Spiel',text:K=>[gew(K)?'Ihr habt Dook geschlagen. Milo gibt dir die Hand und lässt nicht los.':'Dook hat gewonnen. Milo gibt dir die Hand, aber er freut sich nicht.',[MI,'Du hättest mir wenigstens selbst absagen können. Ich dachte, wir sind Freunde.'],['Du','Absagen? Was denn absagen?'],'Aber da ziehen ihn die Reporter schon weg.']},
 pikeNett:{wer:'Im Bus',text:()=>['Coach Pike setzt sich neben dich. Das hat er noch nie gemacht.',[PI,'Ich wollte dich hier haben. Unbedingt.'],[PI,'Vielleicht zu sehr.'],'Mehr sagt er nicht. Den Rest der Fahrt schaut er aus dem Fenster.'],e:{coach:2}},
 anruf:{wer:'Unbekannte Nummer',text:()=>[['Anrufer','Du kennst mich nicht. Ich war bis Herbst Co-Trainer bei Dook.'],['Anrufer','Wir hatten nicht einen Platz frei, sondern zwei. Einen für Milo, einen für dich.'],['Anrufer','Aber dein Coach sagte uns, du willst nicht. Du hättest keine Lust auf Dook und keine Lust auf Milo.'],['Anrufer','Milo glaubt das bis heute.']],wahl:[
  {t:'Mit Coach Pike reden',e:{coach:6},merk:{pike:'privat'},wer:'Büro von Coach Pike',echo:[[PI,'Ja. Das war ich.'],[PI,'Bei Dook hättest du nur auf der Bank gesessen. Hier spielst du.'],[PI,'Es war trotzdem falsch. Es tut mir leid.']]},
  {t:'Lena Storm anrufen',e:{hype:7,coach:-18,team:-6},merk:{pike:'presse'},wer:'Am Abend',echo:[[LE,'Wahnsinn. Das senden wir sofort!'],'Eine Stunde später weiß es das ganze Land. In der Kabine redet keiner mehr mit dir.']},
  {t:'Niemandem etwas sagen',e:{team:3},merk:{pike:'still'},wer:'In der Nacht',echo:['Du behältst es für dich. Schlafen kannst du trotzdem nicht.']}]},
 nachricht:{wer:'Dein Handy, 23:40 Uhr',text:K=>K.merk.pike==='presse'?['Milo hat die Nachrichten gesehen. Du siehst, dass er dir gerade schreibt.','Dann hört er auf. Es kommt nichts an.']:['Du öffnest den Chat mit Milo. Seine letzte Nachricht ist aus dem Sommer.',[MI,'Morgen wieder Platz?']],wahl:[
  {t:'„Ich habe Dook nie abgesagt. Pike hat gelogen.“',e:{milo:18},merk:{wahr:1},echo:['Zehn Minuten lang kommt nichts.',[MI,'Alter! Ich war ein halbes Jahr lang umsonst sauer auf dich.'],[MI,'Im letzten Spiel mach ich dich trotzdem fertig.']]},
  {t:'„Letztes Spiel. Du gegen mich.“',e:{milo:4,hype:2},echo:[[MI,'Ich freu mich schon. Du dich danach nicht mehr.']]},
  {t:'Nichts schreiben',e:{milo:-8},echo:['Du legst das Handy weg. Der Chat bleibt leer.']}]},
 vorFinale:{wer:'Interview',text:()=>[[LE,'Letztes Spiel, wieder gegen Dook. Und 40 Scouts schauen zu!'],[LE,'Sag mal ehrlich: Wer wird früher gedraftet, du oder Milo?']],wahl:[
  {t:'Ich.',e:{hype:4,milo:-5},echo:[[LE,'Ha! Das gefällt mir.']]},
  {t:'Der, der morgen besser spielt.',e:{milo:6,hype:1},echo:['Milo teilt das Video.',[MI,'Endlich sagt er mal was Schlaues.']]},
  {t:'Frag mich nach dem Spiel.',e:{coach:4},echo:[[PI,'Genau. Und jetzt ab ins Bett.']]}]},
 umschlag:{wer:'Büro von Coach Pike',text:K=>[...(K.merk.pike==='presse'?['Das Büro ist leer. Pike hat heute Morgen gekündigt.','Auf dem Tisch liegt ein dicker Umschlag. Dein Name steht drauf.']:[[PI,'Hier. Für dich.'],'Er gibt dir einen dicken Umschlag.']),'Darin sind Kopien von dreißig Briefen. Einer an jedes NBA-Team, alle mit der Hand geschrieben.',['Der Brief','Dieser Spieler sollte zu Dook, und ich habe es verhindert. Bitte geben Sie ihm die Chance, die ich ihm genommen habe.']],e:{hype:3}},
 draftVor:{wer:'Draft Night',text:K=>['New York. Dein Anzug ist zu eng, und zwei Tische weiter sitzt Milo.',K.milo>=10?[MI,'Hey! Dein Anzug sieht furchtbar aus.']:'Ihr schaut beide weg.','Ein früher Pick heißt: schwaches Team, viel Spielzeit. Ein später Pick heißt: starkes Team, erst mal Bank.','Dann geht das Licht aus. Es geht los.']},
 netz:{wer:'Eine Woche später',text:K=>{ const d=K.draft, ich=d.mein&&d.mein<d.milo, gut=K.milo>=10;
  return ich?(gut?['Nachts auf dem Freiplatz. Milo hält die Leiter, du hängst das neue Netz auf.',[MI,'Okay, das hast du gewonnen. Aber den ersten Titel hole ich.'],'Dann spielt ihr, bis das Licht ausgeht.']:['Nachts auf dem Freiplatz. Du hängst das neue Netz auf, ganz allein.','Am nächsten Morgen ist es weg. Am Pfosten klebt ein Zettel.',['Der Zettel','Das Netz hab ich. Hol es dir in der NBA. Milo']])
   :(gut?['Nachts auf dem Freiplatz. Am Korb hängt schon ein neues Netz.',[MI,'Tja, ich war schneller. Aber allein werfen ist langweilig.'],'Er wirft dir den Ball zu. Ihr spielt, bis das Licht ausgeht.']:['Nachts auf dem Freiplatz. Am Korb hängt schon ein neues Netz.',['Der Zettel daran','Eins zu null für mich. Milo'],'Du lässt das Netz hängen. Erst mal.']); }}
};
/* Welche Szenen nach Spiel n (1..8) kommen */
const NACH={1:['nach1'],2:['vorDook'],3:['handschlag'],4:['pikeNett'],5:['anruf'],6:['nachricht'],7:['vorFinale'],8:['umschlag','draftVor']};
/* Nach dem allerersten Spiel (einstieg.js), noch ohne Karriere */
const FR='Die Frau am Zaun', EIN={wer:'Nach dem Spiel',sieg:[[FR,'Frech gespielt! Ich suche Leute fürs College.'],[FR,'Du stehst jetzt auf meiner Liste. Wie heißt du?']],aus:[[FR,'Verloren. Aber du wolltest jeden Ball haben.'],[FR,'So jemanden suche ich fürs College. Wie heißt du?']],
 /* übersprungen oder gerade erst in der App */ frei:[[FR,'Hey, du mit dem Ball! Ich suche Leute fürs College.'],[FR,'Wie heißt du?']]};
G.STORY={EIN,SZENEN,NACH,NACH_KURZ:{2:['dook','vorDook']},PROLOG:['deal','pike'],PROLOG_ERBE:['prolog1','prolog2','prolog3'],EPILOG:['netz']};
if(typeof module!=='undefined') module.exports=G.STORY;
})(typeof window!=='undefined'?window:globalThis);
