'use strict';
/* ACHTUNG, SPOILER: die Geschichte ab der NBA mit allen Wendungen. Nichts davon in Antworten, PR-Texten oder ENTWICKLUNG.md verraten.
   Aufbau der Szenen wie in story.js. Folgen in der NBA: coach, team, milo, en (Energie).
   LISTE sagt, wann eine Szene kommt: an = Anlass (start: vor der Saison, spiel: nach einem Spiel, po: vor den Playoffs, serie: nach gewonnener Serie, ende: nach der Saison), wenn(K,L) = Bedingung.
   Je Anlass kommt höchstens eine, die erste passende. Jede Szene nur einmal je Karriere, mit jedes:1 einmal je Saison. */
(function(G){
const node=typeof module!=='undefined', S0=node?require('./story.js'):G.STORY, N=node?require('./namen.js'):G.NAMEN;
const tm=id=>N.NBA.find(t=>t[2]===id), ich=K=>tm(K.liga.team), star=K=>ich(K)[8][0], coach=K=>ich(K)[7], freund=K=>K.milo>=10, feind=K=>K.milo<=-10, GUS=N.GUS, M=N.RIVALE;
const letztes=L=>L.spiele[L.spiele.length-1], sieg=L=>{ const q=letztes(L); return !!q&&q[1]>q[2]; }, titelVorher=K=>K.chronik.saisons.filter(s=>s.titel).length, gegenMilo=L=>!!letztes(L)&&letztes(L)[0]===L.milo.team;
const naechster=L=>L.nr<20?L.plan[L.nr].g:null;
const Z={
 /* ---------- Erstes Jahr ---------- */
 n_ankunft:{wer:'Erster Tag',text:K=>[(K.merk.tausch?'Noch in der Draft Night klingelt es in jeder Redaktion: '+M.kurz+' wird weitergetauscht, zu den '+tm(K.liga.milo.team)[0]+'. Ihr hattet genau vierzig Minuten lang dasselbe Trikot.':'In der Kabine der '+ich(K)[0]+' hängt dein Name am Spind. Mit Klebeband.'),
  'Im Spind daneben sitzt ein Mann mit zwei Eisbeuteln auf den Knien. '+GUS+', 38 Jahre alt, siebzehnte Saison. Die anderen nennen ihn Opa, aber nur, wenn er es nicht hört.','„Regel eins“, sagt er. „Fass nichts in meinem Spind an.“'],wahl:[
  {t:'„Und Regel zwei?“',e:{team:3},echo:'„Gibt es nicht. Eine reicht den meisten.“ Er grinst.'},
  {t:'Reinschauen, sobald er weg ist',e:{team:-2},merk:{spind:1},echo:'Badelatschen, Salbe, ein Foto von einem Hund. Und ganz hinten, in einer Plastiktüte, ein altes graues Korbnetz. Dann räuspert sich jemand hinter dir.'},
  {t:'Nicken und umziehen',e:{coach:2},echo:'„Einer, der zuhört“, sagt er zu den Eisbeuteln.'}]},
 n_coach:{wer:'Büro des Coachs',text:K=>['An der Wand hängen dreißig Jahre Basketball. '+coach(K)+' zeigt auf keinen einzigen davon.','„Ich habe einen handgeschriebenen Brief über dich bekommen. Vorher hatte ich in zwanzig Jahren genau null handgeschriebene Briefe.“','„Was willst du in diesem Jahr lernen?“'],wahl:[
  {t:'Wie man verteidigt.',e:{coach:5},echo:'Er schreibt etwas auf. Du glaubst, es ist ein Smiley.'},
  {t:'Wie man enge Spiele gewinnt.',e:{coach:2,team:2},echo:'„Indem man vorher gut spielt. Aber hübsche Antwort.“'},
  {t:'Wie ich den Star hier ablöse.',e:{coach:-3,team:-3},echo:K=>'Hinter dir räuspert sich '+star(K)+'. „Tür war offen“, sagt er freundlich.'}]},
 n_flug:{wer:'Nachtflug',text:K=>['Drei Uhr früh, irgendwo über den Bergen. Alle schlafen. Nur '+GUS+' schaut sich alte Spiele an. Seine eigenen.','„Siebzehn Jahre“, sagt er, ohne aufzusehen. „Weißt du, wie viele Ringe?“','Er hält dir seine leere Hand hin.'],wahl:[
  {t:'„Dann holen wir einen.“',e:{team:4},merk:{ring:1},echo:'Er lacht so laut, dass zwei Reihen aufwachen. Dann lacht er nicht mehr. „Sag das nicht so dahin.“'},
  {t:'„Welche Szene schaust du?“',e:{coach:2,team:2},echo:'Eine Stunde lang zeigt er dir, wie er früher Verteidiger gelesen hat. Es ist die beste Stunde des Monats.'},
  {t:'Weiterschlafen',e:{en:6},echo:'Du bist weg, bevor er die Hand sinken lässt.'}]},
 n_milo1:{wer:'Dein Handy',text:K=>freund(K)?[M.kurz+' schickt ein Foto: sein Name auf einer Anzeigetafel, falsch geschrieben. „Milo Vanse“.','Darunter: „Reich und berühmt. Und du?“']:['Alle zeigen dir denselben Clip: '+M.kurz+' tanzt einen All-Star aus, trifft und legt den Finger an die Lippen.','Danach sagt er in die Kamera: „Ich weiß, wer zuschaut.“'],wahl:[
  {t:'Antworten: „Schön, dass wenigstens einer deinen Namen übt.“',e:{milo:5},echo:'Drei lachende Gesichter. Dann eine Pause. Dann: „Bis bald.“'},
  {t:'Handy weg, Halle auf',e:{coach:2,en:-3},echo:'Der Hausmeister kennt dich inzwischen beim Vornamen.'},
  {t:'Den Clip dem Team zeigen: „Den nehmen wir uns vor.“',e:{milo:-6,team:3},echo:K=>star(K)+' speichert ihn. „Für später.“'}]},
 n_weihnacht:{wer:'Weihnachten',text:K=>['Halle voll, Baum im Foyer, Socken mit Rentieren. '+(sieg(K.liga)?'Gewonnen habt ihr auch noch.':'Verloren habt ihr trotzdem.'),GUS+' lädt alle zu sich ein, die niemanden in der Stadt haben. Es gibt Kartoffelsalat.','Irgendwann fragt er, wo du herkommst. Du beschreibst den Freiplatz: die Laterne, den schiefen Ring. Ihm fällt die Gabel hin. „Kenne ich nicht“, sagt er viel zu schnell.'],wahl:[
  {t:'Nachfragen',e:{team:-1},merk:{gusFrage:1},echo:'„Iss deinen Kartoffelsalat“, sagt er. Den Rest des Abends schaut er dich immer wieder an, als hätte er etwas verloren.'},
  {t:'Das Thema wechseln',e:{team:3},echo:'Er atmet aus. Ihr redet bis Mitternacht über Hunde.'}]},
 n_knie:{wer:'Behandlungsraum',text:K=>['Die Tür steht einen Spalt offen. '+GUS+' sitzt auf der Liege, das Knie so dick wie ein Ball. Er wickelt heimlich eine Bandage darum.','Er sieht dich im Spiegel. „Zwei Monate noch“, sagt er. „Wenn '+coach(K)+' das erfährt, war es das. Kein Wort.“'],wahl:[
  {t:'Schweigen',e:{team:5,coach:-2},merk:{knie:'still'},wer:'Am nächsten Tag',echo:'Er humpelt aufs Feld und nickt dir zu. Du nickst zurück und fühlst dich schlecht dabei.'},
  {t:'Mit dem Coach reden',e:{coach:6,team:-6},merk:{knie:'coach'},wer:'Am nächsten Tag',echo:'Der Spind neben dir ist leer. Gus sitzt in Zivil auf der Bank und schaut durch dich hindurch.'},
  {t:'„Dann sag du es ihm. Heute noch.“',e:{coach:2,team:2},merk:{knie:'selbst'},wer:'Am nächsten Tag',echo:'Er redet eine Woche nicht mit dir. Dann liegt ein Zettel in deinem Spind: „Zehn Minuten pro Spiel. Hab gehandelt. Danke, Rotznase.“'}]},
 n_vorDuell:{wer:'Morgen gegen '+M.kurz,text:K=>[K.liga.jahr===1?'Zum ersten Mal in der NBA: du gegen '+M.name+'. Das Fernsehen zeigt alte Bilder vom Freiplatz. Woher haben die die?':'Wieder '+M.kurz+'. Wieder dieselben alten Bilder im Fernsehen.',freund(K)?'Um elf schreibt er: „Essen nach dem Spiel? Verlierer zahlt.“':'Um elf schreibt er nur eine Zahl: „0“. So viele Punkte gibt er dir morgen.'],wahl:[
  {t:'„Bring Geld mit.“',e:{milo:4},echo:'„Bring Taschentücher mit.“'},
  {t:'Nichts antworten, früh schlafen',e:{en:5,milo:-1},echo:'Acht Stunden. Wie ein Baby mit Wadenmassage.'},
  {t:'Bis zwei Uhr Videos von ihm schauen',e:{en:-6,coach:3},echo:'Er geht vor dem Wurf immer noch zuerst nach links. Wie mit vierzehn.'}]},
 n_nachDuell:{wer:'Kabinengang',text:K=>sieg(K.liga)?(freund(K)?[M.kurz+' lehnt an der Wand und zählt Scheine. „Ich zahle. Aber du nimmst keinen Nachtisch.“','Später, beim Essen, ist er still. „Bei uns redet keiner mit mir“, sagt er. „Sie finden, ich nehme zu viele Würfe.“']:[M.kurz+' geht an dir vorbei, bleibt stehen, geht weiter.','Am nächsten Tag steht in der Zeitung, er habe in der leeren Halle noch bis eins geworfen.']):(freund(K)?['„Du zahlst“, sagt '+M.kurz+'. Er bestellt dreimal Nachtisch.','Später wird er still. „Bei uns redet keiner mit mir. Sie finden, ich nehme zu viele Würfe.“']:[M.kurz+' wirft dir im Vorbeigehen den Spielball zu. „Damit du weißt, wie er sich anfühlt.“','Der Gang ist sehr lang.']),wahl:[
  {t:'„Dann spiel den Pass, den du hasst.“',e:{milo:6},merk:{rat:1},echo:'Er schaut dich lange an. Zwei Spiele später hat er elf Assists.'},
  {t:'„Wirf weiter. Die gewöhnen sich dran.“',e:{milo:2},merk:{rat:2},echo:'Zwei Spiele später nimmt er 34 Würfe. Er trifft neun.'},
  {t:'Schulterzucken',e:{milo:-5,coach:2},echo:'Er nickt, als hätte er nichts anderes erwartet.'}]},
 n_netz:{wer:GUS,text:K=>[(K.merk.knie==='coach'?'Wochenlang hat er kein Wort mit dir geredet. Jetzt steht er vor dir, die Plastiktüte in der Hand.':'Nach dem Training sind alle weg. Er stellt eine Plastiktüte zwischen euch auf die Bank.'),'Darin liegt ein altes, graues Korbnetz.','„Euer Freiplatz. Schiefer Ring, eine Laterne. Ich bin da aufgewachsen. In der Nacht, als ich gedraftet wurde, habe ich das Netz abgeschnitten. Ich habe geschworen, ich hänge es wieder auf, wenn ich einen Titel habe.“','„Siebzehn Jahre hat dort meinetwegen kein Netz gehangen.“']},
 n_netz2:{wer:GUS,text:K=>['Er schiebt dir die Tüte hin. „Im Sommer höre ich auf. Nimm du es. Und häng es erst auf, wenn du darfst.“'],wahl:[
  {t:'Das Netz nehmen',e:{team:4},merk:{netz:1},echo:'Es riecht nach Regen und Eisen. Er wischt sich über die Augen. „Staub“, sagt er.'},
  {t:'„Wir hängen es zusammen auf.“',e:{team:6},merk:{netz:2},echo:'Er sagt lange nichts. Dann schreibt er seine private Nummer auf die Tüte. „Ruf an. Egal, wie alt ich dann bin.“'},
  {t:'„Du hast uns das Netz geklaut?“',e:{team:2},merk:{netz:1},echo:'„Geliehen“, sagt er. Dann lacht ihr beide so lange, bis der Hausmeister das Licht ausmacht.'}]},
 n_poErst:{wer:'Vor den Playoffs',text:K=>['Playoffs. Die Halle klingt anders, sogar leer.',coach(K)+' malt einen einzigen Pfeil an die Tafel. „Ab jetzt schauen sie sich jedes eurer Spiele an. Jede Gewohnheit. Wer immer dasselbe macht, sitzt im Mai am Strand.“']},
 n_ende1:{wer:'Letzter Arbeitstag',text:K=>[K.liga.po.meister===K.liga.team?GUS+' sitzt noch im Trikot in der Kabine, den Pokal auf dem Schoß wie ein Enkelkind.':GUS+' räumt seinen Spind aus. Siebzehn Jahre passen in einen Karton.',K.liga.po.meister===K.liga.team?'„Einmal“, sagt er. „Ein einziges Mal. Hat gereicht.“':'„Kein Ring“, sagt er. „Aber einen guten Nachbarn.“ Er klebt dir sein altes Namensschild an den Spind.','An der Tür dreht er sich um. „Regel eins gilt weiter.“'],e:{team:3}},
 /* ---------- Der erste Titel, egal in welchem Jahr ---------- */
 n_titelNetz:{wer:'Freiplatz, 23:50 Uhr',text:K=>K.merk.netz?['Die Laterne flackert wie früher. Du hast die Tüte dabei.',(K.merk.netz===2?'Gus hält die Leiter. Er ist extra gefahren, neun Stunden, mit dem Knie.':'Jemand hustet im Dunkeln. Gus. „Ich habe das Finale gesehen“, sagt er. „Ich dachte, ich komme mal vorbei.“'),'Ihr hängt das graue Netz auf. Es hat ein Loch. Keiner von euch würde es je ersetzen.',freund(K)?M.kurz+' wirft als Erster. „Jetzt will ich auch eins“, sagt er.':'Am Zaun lehnt '+M.kurz+'. Er kommt nicht näher. Aber er klatscht. Einmal.']:['Die Laterne flackert wie früher. Unter dem Korb liegt ein Paket ohne Absender.','Darin ein altes, graues Netz. „Hättest du es damals genommen, hätte ich nicht zur Post gemusst. Häng es auf. Gus.“'],e:{milo:4,team:3}},
 /* ---------- Spätere Jahre ---------- */
 n_jahr2:{wer:'Zweites Jahr',text:K=>['Neuer Co-Trainer. Er trägt eine Trainingsjacke, die drei Nummern zu klein ist, und zwei Eisbeutel auf den Knien.','„Zuhause war es zu leise“, sagt '+GUS+'. „Und der Hund hört mir nicht zu.“','Der Spind neben dir gehört jetzt einem Neuling. Er starrt dich an, als wärst du ein Plakat.'],wahl:[
  {t:'„Regel eins: Fass nichts in meinem Spind an.“',e:{team:4},echo:'Hinter dir lacht Gus sein lautestes Lachen.'},
  {t:'Ihm die Halle zeigen',e:{team:3,coach:2},echo:'Er schreibt mit. Auf seiner Hand.'},
  {t:'Kopfhörer auf',e:{en:4,team:-2},echo:'Er traut sich drei Wochen lang nicht, dich anzusprechen.'}]},
 n_milo2:{wer:'Eilmeldung',text:K=>[M.name+' bricht ein Training ab und fährt nach Hause. Keiner weiß, warum. Im Netz weiß es natürlich jeder.',freund(K)?'Um zwei Uhr nachts ruft er an. Du hörst nur Regen und einen Ball. Er ist auf dem Freiplatz.':'Ein Reporter ruft dich an. Ob du etwas dazu sagen willst.'],wahl:[
  {t:K=>freund(K)?'Dranbleiben, bis der Ball aufhört':'„Lasst ihn in Ruhe.“',e:{milo:8,en:-4},merk:{milo2:1},echo:'Zwei Tage später spielt er wieder. Nach dem Spiel sagt er in jedes Mikrofon denselben Satz: „Ich habe mit einem Freund telefoniert.“'},
  {t:K=>freund(K)?'„Schlaf dich aus. Morgen reden wir.“':'Kein Kommentar',e:{milo:1},echo:'Er kommt eine Woche später zurück. Er sagt nichts dazu.'},
  {t:'„Der Druck ist nicht für jeden.“',e:{milo:-12,coach:-2},merk:{milo2:-1},echo:'Es wird die Überschrift des Tages. Er schneidet sie aus und klebt sie in seinen Spind. Es gibt ein Foto davon.'}]},
 n_brief:{wer:'Post',text:K=>['Ein Brief aus Millbrook, handgeschrieben. '+N.COACH+' hat einen neuen Spieler, einen Guard, schmal, stur.',K.merk.pike==='presse'?'Er trainiert wieder. Eine Schulmannschaft. „Du hattest recht, es laut zu sagen“, steht da. „Ich hätte es selbst tun müssen.“':'„Er erinnert mich an dich“, steht da. „Diesmal mache ich keine Tür zu.“','Im Umschlag liegt ein Zettel von dem Jungen: „Stimmt das mit dem Netz?“'],wahl:[
  {t:'Zurückschreiben, mit der Hand',e:{en:-2,team:3},echo:'Es dauert zwei Stunden. Deine Schrift ist eine Katastrophe. Der Junge rahmt den Brief trotzdem ein.'},
  {t:'Karten für das nächste Heimspiel schicken',e:{team:2},echo:'Der Bus aus Millbrook bleibt unterwegs zweimal liegen. Sie kommen zum letzten Viertel an und sind die Lautesten.'}]},
 n_poMilo:{wer:'Playoffs gegen '+M.kurz,text:K=>['Von allen Teams der Liga: seins. Eine ganze Serie.',freund(K)?'„Bis das vorbei ist, kenne ich dich nicht“, schreibt er. Und kurz danach: „Viel Glück. Kein Witz.“':'Er schreibt nichts. Er schickt ein Bild vom Freiplatz, aufgenommen heute Nacht. Er war dort.'],e:{milo:1}},
 n_finale:{wer:'Vor dem Finale',text:K=>['Drei Siege fehlen noch. Vor der Halle übernachten Leute in Zelten.',coach(K)+' redet genau einen Satz: „Ihr wisst alles, was ich weiß.“','Dann schaltet er das Licht aus, damit ihr endlich schlaft.'],e:{en:5}},
 n_titel2:{wer:'Nach der Parade',text:K=>['Schon wieder ein Pokal. '+GUS+' hat angefangen, sie nach Hunden zu benennen.','Auf dem Freiplatz stehen jetzt jeden Abend Kinder an. Das graue Netz hängt noch.'],e:{team:3}},
 n_leer:{wer:'Sommer',text:K=>[K.liga.po.dabei?'Die Playoffs laufen ohne euch weiter. Du schaust keine Minute. Na gut, jede Minute.':'Früh Sommer. Zu früh. Der Hausmeister gibt dir einen Schlüssel für die Halle. „Du kommst ja doch.“',K.liga.po.meister===K.liga.milo.team?M.kurz+' stemmt den Pokal in den Regen aus Konfetti. '+(freund(K)?'Zehn Minuten später klingelt dein Handy. Er weint und lacht und du verstehst kein Wort.':'Dann schaut er direkt in die Kamera.'):'Auf dem Freiplatz brennt abends Licht. Es fehlt nur der Ball.'],e:{en:0}},
 /* ---------- Kleine Vorfälle, eine Auswahl je Saison ---------- */
 v_karaoke:{wer:'Teamabend',text:K=>['Karaoke. '+star(K)+' singt eine Ballade, und es ist schlimm. Jetzt hält er dir das Mikrofon hin.'],wahl:[{t:'Singen',e:{team:5,en:-3},echo:'Es ist noch schlimmer. Du bist der Held des Abends.'},{t:'Den Coach vorschicken',e:{team:3,coach:-1},echo:'Er kann es. Niemand war darauf vorbereitet.'},{t:'Nach Hause fahren',e:{en:4,team:-3},echo:'Am nächsten Morgen summen alle dasselbe Lied. Du kennst es nicht.'}]},
 v_bus:{wer:'Autobahn, Kilometer 212',text:()=>['Der Bus steht. Motorschaden, drei Grad, bis zum Hotel sind es noch vier Kilometer.'],wahl:[{t:'Laufen',e:{team:4,en:-5},echo:'Sechs kommen mit. Ihr seid vor dem Ersatzbus da. Knapp.'},{t:'Auf den Ersatzbus warten',e:{en:1},echo:'Er kommt. Nach drei Stunden.'}]},
 v_kind:{wer:'Vor der Halle',text:K=>['Ein Mädchen wartet am Spielerausgang, ein Trikot mit deinem Namen in der Hand. Selbst gemalt. Der Bus fährt in zwei Minuten.'],wahl:[{t:'Unterschreiben und kurz werfen gehen',e:{coach:-3,team:3},echo:'Sie trifft drei von vier. Der Bus wartet. Der Coach auch.'},{t:'Unterschreiben',e:{coach:1},echo:'Sie rennt los und fällt fast über ihren Vater.'}]},
 v_schuhe:{wer:'Kabine',text:()=>['Deine Schuhe sind weg. An ihrer Stelle stehen zwei Badelatschen, Größe 52. Alle schauen sehr unauffällig zur Decke.'],wahl:[{t:'In Badelatschen trainieren',e:{team:5,coach:-2},echo:'Du triffst zweimal von draußen. Danach will keiner mehr zugeben, dass er es war.'},{t:'Rache planen',e:{team:3,en:-1},echo:'Drei Tage später riecht ein Auto auf dem Parkplatz sehr stark nach Fisch.'},{t:'Sauer werden',e:{team:-4},echo:'Die Schuhe stehen nach zehn Sekunden wieder da. Die Stimmung nicht.'}]},
 v_video:{wer:'Videoraum',text:K=>[coach(K)+' zeigt eine Szene, in der du stehen bleibst, während dein Mann trifft. Er zeigt sie noch mal. Und noch mal.'],wahl:[{t:'„Mein Fehler.“',e:{coach:5},echo:'Er spult weiter. Thema erledigt.'},{t:'„Die Hilfe kam zu spät.“',e:{coach:-3,team:-3},echo:'Er spielt es ein viertes Mal ab. Die Hilfe kam nicht zu spät.'},{t:'„Kann ich die Aufnahme haben?“',e:{coach:3,en:-3},echo:'Bis Mitternacht kennst du jede Bewegung. Vor allem die fehlende.'}]},
 v_kochen:{wer:'Dienstag',text:K=>['Der Neuling im Team wohnt seit zwei Monaten im Hotel und lebt von Toast. Er fragt, ob du kochen kannst.'],wahl:[{t:'Kochen',e:{team:4,en:-2},echo:'Nudeln. Verbrannt. Er nimmt dreimal nach.'},{t:'Ihm das Rezept schicken',e:{team:1},echo:'Er schickt ein Foto zurück. Die Feuerwehr ist auch drauf.'}]},
 v_schnee:{wer:'Flughafen',text:()=>['Schneesturm. Alle Flüge gestrichen. Zwölf Riesen schlafen auf Bänken, die für normale Menschen gebaut sind.'],wahl:[{t:'Auf dem Boden schlafen',e:{en:-3,team:2},echo:'Morgens hast du das Muster des Teppichs im Gesicht.'},{t:'Ein Korbspiel mit Mülleimer organisieren',e:{team:5,en:-4},echo:'Der Endstand ist 40:38. Eine Putzfrau trifft den letzten Wurf.'},{t:'Kopfhörer, Mütze, Augen zu',e:{en:3},echo:'Du schläfst wie ein Stein. Ein sehr langer Stein.'}]},
 v_wette:{wer:'Nach dem Training',text:K=>[star(K)+' wettet, dass du von der Mittellinie nicht triffst. Einsatz: Wer verliert, trägt eine Woche lang alle Taschen.'],wahl:[{t:'Werfen',e:K=>K.werte.drei>=60?{team:4}:{team:3,en:-4},echo:K=>K.werte.drei>=60?'Nur Netz. '+star(K)+' trägt eine Woche lang Taschen und erzählt überall, die Sonne habe geblendet. In der Halle.':'Du triffst die Kameraplattform. Taschen sind schwerer, als man denkt.'},{t:'„Du zuerst.“',e:{team:2},echo:'Er wirft vierzigmal. Dann ist das Licht aus.'}]}
};
const VOR=Object.keys(Z).filter(k=>k.startsWith('v_'));
const LISTE=[
 {id:['n_ankunft','n_coach'],an:'start',wenn:(K,L)=>L.jahr===1},
 {id:['n_jahr2'],an:'start',wenn:(K,L)=>L.jahr===2},
 {id:['n_vorDuell'],an:'spiel',jedes:1,wenn:(K,L)=>naechster(L)===L.milo.team&&!L.po},
 {id:['n_nachDuell'],an:'spiel',wenn:(K,L)=>gegenMilo(L)&&!L.po},
 {id:['n_flug'],an:'spiel',wenn:(K,L)=>L.jahr===1&&L.nr>=2},
 {id:['n_milo1'],an:'spiel',wenn:(K,L)=>L.jahr===1&&L.nr>=5},
 {id:['n_weihnacht'],an:'spiel',wenn:(K,L)=>L.jahr===1&&L.nr===8},
 {id:['n_knie'],an:'spiel',wenn:(K,L)=>L.jahr===1&&L.nr>=10&&naechster(L)!==L.milo.team},
 {id:['n_netz','n_netz2'],an:'spiel',wenn:(K,L)=>L.jahr===1&&L.nr>=18},
 {id:['n_milo2'],an:'spiel',wenn:(K,L)=>L.jahr===2&&L.nr>=7&&!gegenMilo(L)},
 {id:['n_brief'],an:'spiel',wenn:(K,L)=>L.jahr>=2&&L.nr>=14},
 {id:['n_poMilo'],an:'po',jedes:1,wenn:(K,L)=>L.po.ich.g===L.milo.team},
 {id:['n_poErst'],an:'po',wenn:()=>true},
 {id:['n_poMilo'],an:'serie',jedes:1,wenn:(K,L)=>L.po.ich.g===L.milo.team},
 {id:['n_finale'],an:'serie',jedes:1,wenn:(K,L)=>L.po.runde===4},
 {id:['n_ende1'],an:'ende',wenn:(K,L)=>L.jahr===1,mit:1},
 {id:['n_titelNetz'],an:'ende',wenn:(K,L)=>L.po.meister===L.team&&titelVorher(K)===1},
 {id:['n_titel2'],an:'ende',jedes:1,wenn:(K,L)=>L.po.meister===L.team&&titelVorher(K)>1},
 {id:['n_leer'],an:'ende',jedes:1,wenn:(K,L)=>L.jahr>1&&L.po.meister!==L.team}
];
/* mit:1 = danach darf noch eine weitere Szene kommen */
function szenen(K,an){ const L=K.liga,R=[],da=K.gesehen; for(const q of LISTE){ const m=da[q.id[0]]; if(q.an!==an||(q.jedes?m===L.jahr:m)||!q.wenn(K,L)) continue; for(const i of q.id) da[i]=L.jahr; R.push(...q.id); if(!q.mit) return R; }
 if(an==='spiel'&&!L.po&&!R.length&&L.nr<20&&L.nr>2&&Math.random()<.24){ const v=VOR.filter(i=>!da[i]||L.jahr-da[i]>=2); if(v.length&&(L.vor||0)<3){ const i=v[Math.floor(Math.random()*v.length)]; da[i]=L.jahr; L.vor=(L.vor||0)+1; R.push(i); } }
 return R; }
Object.assign(S0.SZENEN,Z);
G.STORYNBA={szenen,LISTE};
if(node) module.exports=G.STORYNBA;
})(typeof window!=='undefined'?window:globalThis);
