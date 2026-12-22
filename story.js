'use strict';
/* ACHTUNG, SPOILER: die Geschichte der Karriere mit allen Wendungen. Lukas will überrascht werden, also nichts davon in Antworten, PR-Texten oder ENTWICKLUNG.md verraten.
   Szene: wer = Sprecher, text(K) = Absätze, wahl = [{t: Antwort, wer: Überschrift danach (sonst Sprecher), e: Folgen, echo: was danach passiert}]. Ohne wahl geht es mit „Weiter“ weiter, e gilt dann sofort.
   Folgen: coach, team, milo (Verhältnis), hype (Draft). merk = Merker in K.merk. */
(function(G){
const N=G.NAMEN||require('./namen.js'), letztes=K=>K.spiele[K.spiele.length-1], gew=K=>letztes(K).m>letztes(K).g;
const SZENEN={
 prolog1:{wer:'Letzter Sommer',text:()=>['Du und Milo Vance. Jeden Abend auf dem Freiplatz, bis die Laterne ausgeht. Das Netz am Korb ist seit Jahren weg.','„Wer es zuerst in die NBA schafft“, sagt Milo, „hängt hier ein neues auf.“','Ihr schlagt ein.']},
 prolog2:{wer:'Ein Anruf',text:()=>['Dann meldet sich Dook. Volle Halle, jedes Spiel im Fernsehen. Ein Platz ist frei, heißt es.','Milo bekommt ihn. Als du ihm gratulierst, schaut er dich seltsam an. Er sagt nichts und geht.','Du landest in Millbrook. Das Dach ist undicht. Der Bus auch.']},
 prolog3:{wer:N.COACH,text:()=>['„Ich verspreche dir nichts. Wer gut spielt, spielt viel. Wer Mist baut, sitzt neben mir. Und ich rede nicht gern.“','„Also. Warum bist du hier?“'],wahl:[
  {t:'Um zu gewinnen.',e:{coach:4},echo:'Er nickt. Bei ihm ist das eine Umarmung.'},
  {t:'Weil ich in die NBA will.',e:{hype:2,coach:-3},echo:'„Dann lauf erst mal zurück in die Defense.“'},
  {t:'Um besser zu werden.',e:{coach:2,team:3},echo:'„Das hören wir hier selten“, sagt Big Ben.'}]},

 nach1:{wer:N.REPORTER,text:K=>[gew(K)?'„Erstes College-Spiel, erster Sieg. Wie viel davon warst du?“':'„Erstes College-Spiel, gleich verloren. Woran lag es?“'],wahl:[
  {t:'Wir spielen zu fünft.',e:{team:6},echo:'Rico hängt das Interview in der Kabine auf.'},
  {t:'Ich habe gezeigt, was ich kann.',e:K=>letztes(K).note<=3?{hype:4,team:-4}:{hype:1,team:-4,coach:-5},echo:K=>letztes(K).note<=3?'Die Scouts schreiben mit. Die Kabine hört auch zu.':'Der Coach hat das Interview gehört. Und das Spiel gesehen.'},
  {t:'Ich habe Fehler gemacht.',e:{coach:5,hype:-1},echo:'„Gut“, sagt der Coach. „Morgen, sechs Uhr.“'}]},
 vorDook:{wer:N.REPORTER,text:()=>['„Jetzt kommt Dook. Milo Vance sagt, ihr wart mal Freunde.“','„Wart?“'],wahl:[
  {t:'Sind wir. Nur 40 Minuten lang nicht.',e:{milo:10},echo:'Eine Stunde später: Milo hat den Beitrag gesehen. Er schreibt nichts dazu.'},
  {t:'Er hat den leichten Weg genommen.',e:{milo:-14,hype:4},echo:'Das läuft abends in jeder Sendung. Milo wird heiß sein.'},
  {t:'Ich spiele gegen Dook, nicht gegen Milo.',e:{coach:4},echo:'„Endlich mal einer, der nichts sagt“, brummt der Coach.'}]},
 handschlag:{wer:'Nach der Sirene',text:K=>[gew(K)?'Handschlag. Milo hat verloren und hält deine Hand einen Moment zu lang.':'Handschlag. Milo hat gewonnen, aber er lächelt nicht. Er hält deine Hand einen Moment zu lang.','„Du hättest wenigstens selbst absagen können“, sagt er. „Wie ein Freund.“','Absagen? Wem? Bevor du fragen kannst, zieht ihn ein Kamerateam weg.']},
 pikeNett:{wer:N.COACH,text:K=>['Er setzt sich im Bus neben dich. Das macht er sonst nie.','„Ich habe um dich gekämpft“, sagt er. „Mehr, als du weißt.“','Dann schaut er zwei Stunden aus dem Fenster.'],e:{coach:2}},
 anruf:{wer:'Unbekannte Nummer',text:()=>['„Du kennst mich nicht. Ich war bis Herbst Co-Trainer in Dook.“','„Wir hatten zwei Plätze. Einen für Milo, einen für dich. Ich habe in Millbrook angerufen, weil du dort zum Probetraining warst. Dein Coach sagte, du hättest schon unterschrieben. Und dass du mit Dook nichts zu tun haben willst.“','„Milo haben wir das genau so erzählt.“'],wahl:[
  {t:'Den Coach zur Rede stellen',e:{coach:6},merk:{pike:'privat'},wer:N.COACH,echo:'„Ja“, sagt Pike. „Das war ich. In Dook hättest du zwei Jahre geklatscht. Hier spielst du. Es war trotzdem falsch.“ Zum ersten Mal schaut er weg.'},
  {t:'Lena Storm anrufen',e:{hype:7,coach:-18,team:-6},merk:{pike:'presse'},wer:'Abendnachrichten',echo:'Um 18 Uhr weiß es das ganze Land. In der Kabine ist es sehr still. Pike sagt nichts und schreibt die Aufstellung neu.'},
  {t:'Schweigen und spielen',e:{team:3},merk:{pike:'still'},wer:'Nachts',echo:'Du sagst keinem etwas. Aber du schläfst schlecht.'}]},
 nachricht:{wer:'Dein Handy, 23:40 Uhr',text:K=>K.merk.pike==='presse'?['Milo hat die Nachrichten gelesen. Drei Punkte erscheinen im Chat. Verschwinden. Erscheinen wieder.','Er schickt nichts ab.']:['Du öffnest den Chat mit Milo. Die letzte Nachricht ist vom Sommer: „Morgen wieder Platz?“'],wahl:[
  {t:'„Ich habe nie abgesagt. Ich wusste von nichts.“',e:{milo:18},merk:{wahr:1},echo:'Zehn Minuten nichts. Dann: „Ich hab dich ein halbes Jahr gehasst, du Idiot.“ Und: „Im letzten Spiel schenke ich dir trotzdem nichts.“'},
  {t:'„Letztes Spiel. Du und ich.“',e:{milo:4,hype:2},echo:'Er antwortet mit einem Bild vom Korb ohne Netz.'},
  {t:'Nichts schreiben',e:{milo:-8},echo:'Du legst das Handy weg. Er auch, vermutlich.'}]},
 vorFinale:{wer:N.REPORTER,text:()=>['„Letztes Spiel, wieder Dook, 40 Scouts in der Halle. Du oder Milo: Wem gönnst du den besseren Pick?“'],wahl:[
  {t:'Mir.',e:{hype:4,milo:-5},echo:'Ehrlich ist es wenigstens.'},
  {t:'Dem, der morgen besser ist.',e:{milo:6,hype:1},echo:'Milo teilt den Clip. Mit einem Basketball dahinter.'},
  {t:'Frag mich nach dem Spiel.',e:{coach:4},echo:'Der Coach macht das Licht aus. „Schlaf jetzt.“'}]},
 umschlag:{wer:'Büro von Coach Pike',text:K=>[K.merk.pike==='presse'?'Das Büro ist leer. Pike hat am Morgen gekündigt. Auf dem Tisch liegt ein Umschlag mit deinem Namen.':'Pike schiebt dir einen Umschlag über den Tisch. „Mach ihn später auf“, sagt er. Du machst ihn sofort auf.','Dreißig Briefe, an jedes NBA-Team einer. Alle handgeschrieben. In jedem steht derselbe letzte Satz:','„Ich habe diesem Spieler einmal eine Tür zugemacht. Machen Sie sie bitte auf.“'],e:{hype:3}},
 draftVor:{wer:'Draft Night',text:K=>['New York. Ein Anzug, der kneift. Zwei Tische weiter sitzt Milo.',K.milo>=10?'Er hebt sein Glas. Du auch.':'Ihr schaut beide auf die Bühne.','Wer früh gezogen wird, spielt sofort, aber bei einem schwachen Team. Wer spät gezogen wird, sitzt bei einem starken Team erst mal auf der Bank.','Commissioner Adam Kupfer geht ans Mikrofon.']},
 netz:{wer:'Eine Woche später',text:K=>{ const d=K.draft, ich=d.mein&&d.mein<d.milo, gut=K.milo>=10;
  return ich?(gut?['Der Freiplatz, kurz vor Mitternacht. Milo hält die Leiter, du hängst das neue Netz auf.','„Nur geliehen“, sagt er. „Den ersten Titel hole ich.“','Ihr spielt, bis die Laterne ausgeht.']:['Der Freiplatz, kurz vor Mitternacht. Du hängst das neue Netz auf. Allein.','Am nächsten Morgen ist es abgeschnitten. Am Ring klemmt ein Zettel:','„Hol dir ein neues. In der NBA. M.“'])
   :(gut?['Der Freiplatz, kurz vor Mitternacht. Am Korb hängt schon ein neues Netz.','Milo sitzt auf der Bank und wirft dir den Ball zu. „Wettschulden gab es keine. Aber allein wollte ich nicht werfen.“','Ihr spielt, bis die Laterne ausgeht.']:['Der Freiplatz, kurz vor Mitternacht. Am Korb hängt schon ein neues Netz.','Daran klemmt ein Zettel: „1:0. M.“','Du lässt es hängen. Vorerst.']); }}
};
/* Welche Szenen nach Spiel n (1..8) kommen */
const NACH={1:['nach1'],2:['vorDook'],3:['handschlag'],4:['pikeNett'],5:['anruf'],6:['nachricht'],7:['vorFinale'],8:['umschlag','draftVor']};
G.STORY={SZENEN,NACH,PROLOG:['prolog1','prolog2','prolog3'],EPILOG:['netz']};
if(typeof module!=='undefined') module.exports=G.STORY;
})(typeof window!=='undefined'?window:globalThis);
