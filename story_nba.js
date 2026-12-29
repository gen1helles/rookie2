'use strict';
/* ACHTUNG, SPOILER: die Geschichte ab der NBA mit allen Wendungen. Nichts davon in Antworten, PR-Texten oder ENTWICKLUNG.md verraten.
   Aufbau und Regeln wie in story.js. So reden sie: Gus warm und trocken („Kleiner“), der Coach höflich und ruhig, der Star laut und selbstsicher. Folgen in der NBA: coach, team, milo, en (Energie).
   LISTE sagt, wann eine Szene kommt: an = Anlass (start: vor der Saison, spiel: nach einem Spiel, po: vor den Playoffs, serie: nach gewonnener Serie, ende: nach der Saison), wenn(K,L) = Bedingung.
   Je Anlass kommt höchstens eine, die erste passende. Jede Szene nur einmal je Karriere, mit jedes:1 einmal je Saison. */
(function(G){
const node=typeof module!=='undefined', S0=node?require('./story.js'):G.STORY, N=node?require('./namen.js'):G.NAMEN;
const tm=id=>N.NBA.find(t=>t[2]===id), ich=K=>tm(K.liga.team), star=K=>KA().nba.team(K.liga.team).star.name, coach=K=>ich(K)[7], freund=K=>K.milo>=10, feind=K=>K.milo<=-10, M=N.RIVALE, GU='Gus', MI=M.kurz, PI=N.COACH;
const letztes=L=>L.spiele[L.spiele.length-1], sieg=L=>{ const q=letztes(L); return !!q&&q[1]>q[2]; }, titelVorher=K=>K.chronik.saisons.filter(s=>s.titel).length, gegenMilo=L=>!!letztes(L)&&letztes(L)[0]===L.milo.team, alt=K=>tm(K.ex.t)[0];
const KA=()=>node?require('./karriere.js'):G.KARRIERE, naechster=L=>L.nr<20?L.plan[Math.min(19,KA().bl.naechstes(L))].g:null;
const Z={
 /* ---------- Erstes Jahr ---------- */
 n_ankunft:{wer:'Erster Tag',text:K=>[K.merk.tausch?M.kurz+' und du, vom selben Team gezogen! Vierzig Minuten später tauschen sie ihn weg, zu den '+tm(K.liga.milo.team)[0]+'.':'Die Kabine der '+ich(K)[0]+'. Dein Name klebt schon am Spind.','Neben dir sitzt ein älterer Spieler. Auf jedem Knie liegt ein Eisbeutel.',[GU,'Gus Pfister, 38 Jahre alt. Sag bloß nicht Opa.'],[GU,'Eine Regel, Kleiner: Finger weg von meinem Spind.']],wahl:[
  {t:'„Und was ist die zweite Regel?“',e:{team:3},echo:[[GU,'Dass du nicht so viel fragst.'],'Er grinst.']},
  {t:'Reinschauen, sobald er weg ist',e:{team:-2},merk:{spind:1},echo:['Badelatschen, Salbe, ein Foto von einem Hund. Und ganz hinten eine Tüte mit einem alten Korbnetz.',[GU,'Ich hab eine einzige Regel. Eine!']]},
  {t:'„Verstanden.“',e:{coach:2},echo:[[GU,'Einer, der zuhört! Das wird ja ein schönes Jahr.']]}]},
 n_coach:{wer:'Büro des Coachs',text:K=>[[coach(K),'Setz dich. Dein College-Coach hat mir einen Brief geschrieben.'],[coach(K),'Mit der Hand! So etwas bekomme ich sonst nie.'],[coach(K),'Was möchtest du in diesem Jahr lernen?']],wahl:[
  {t:'Bessere Defense.',e:{coach:5},echo:K=>[[coach(K),'Das sagt sonst wirklich niemand. Schön.']]},
  {t:'Wie man enge Spiele gewinnt.',e:{coach:2,team:2},echo:K=>[[coach(K),'Mit Ruhe. Und mit Freiwürfen.']]},
  {t:'Wie ich hier der Star werde.',e:{coach:-3,team:-3},echo:K=>['In der Tür steht '+star(K)+'.',[star(K),'Da bin ich aber gespannt.']]}]},
 n_flug:{wer:'Flug nach Hause, 3 Uhr nachts',text:()=>['Alle schlafen. Nur Gus schaut auf seinem Tablet alte Spiele von sich selbst.',[GU,'Siebzehn Jahre in dieser Liga. Rate mal, wie viele Titel.'],[GU,'Null. Kein einziger.']],wahl:[
  {t:'„Dann holen wir einen.“',e:{team:4},merk:{ring:1},echo:[[GU,'Haha! Der war gut.'],'Dann schaut er dich lange an.',[GU,'Du meinst das ernst, oder?']]},
  {t:'„Zeig mal, was schaust du da?“',e:{coach:2,team:2},echo:['Eine Stunde lang zeigt er dir, wie er früher seine Gegner ausgespielt hat.',[GU,'Und das alles mit den Haaren. Schau dir die Haare an!']]},
  {t:'Weiterschlafen',e:{en:6},echo:[[GU,'Ja, ja. Schlaf du nur.']]}]},
 n_milo1:{wer:'Dein Handy',text:K=>freund(K)?['Milo schickt ein Foto von einer Anzeigetafel. Darauf steht „Milo Vanse“.',[MI,'NBA, Alter. Und die können nicht mal meinen Namen schreiben.']]:['Alle schicken dir dasselbe Video: Milo spielt einen All-Star aus und trifft.','Danach schaut er direkt in die Kamera.',[MI,'Ich weiß genau, dass du das siehst.']],wahl:[
  {t:'„Gewöhn dich nicht dran. Bald reden alle über mich.“',e:{milo:5},echo:[[MI,'Träum weiter. Bis bald!']]},
  {t:'Handy weg und trainieren',e:{coach:2,en:-3},echo:['Du bleibst zwei Stunden allein in der Halle. Danach fühlst du dich besser.']},
  {t:K=>freund(K)?'Das Foto dem ganzen Team zeigen':'Das Video dem ganzen Team zeigen',e:{milo:-6,team:3},echo:K=>[[star(K),freund(K)?'Vanse! So nennen wir ihn ab jetzt.':'Alles klar. Den nehmen wir uns vor.']]}]},
 n_weihnacht:{wer:'Weihnachten',text:K=>[(sieg(K.liga)?'Gewonnen!':'Verloren.')+' Danach lädt Gus alle ein, die hier keine Familie haben.',[GU,'Es gibt Kartoffelsalat. Und zum Nachtisch gibt es auch Kartoffelsalat.'],'Du erzählst vom Freiplatz: der schiefe Korb, das eine Licht. Gus hört plötzlich auf zu essen.',[GU,'Kenn ich nicht. Nie gehört.']],wahl:[
  {t:'„Dich hat doch gar keiner gefragt, ob du ihn kennst.“',e:{team:-1},merk:{gusFrage:1},echo:[[GU,'Iss deinen Kartoffelsalat.'],'Den ganzen Abend schaut er immer wieder zu dir rüber.']},
  {t:'Über etwas anderes reden',e:{team:3},echo:['Ihr redet bis Mitternacht über seinen Hund. Er hat sehr viele Fotos.']}]},
 n_knie:{wer:'Behandlungsraum',text:K=>['Gus sitzt auf der Liege. Sein Knie ist doppelt so dick wie sonst.',[GU,'Mach die Tür zu! Und sag dem Coach nichts.'],[GU,'Wenn er das sieht, ist meine Karriere vorbei. Ich brauche nur noch zwei Monate.']],wahl:[
  {t:'„Okay. Ich sage nichts.“',e:{team:5,coach:-2},merk:{knie:'still'},wer:'Am nächsten Tag',echo:['Gus spielt, obwohl es wehtut. Du siehst jeden einzelnen Schritt.']},
  {t:'Es dem Coach sagen',e:{coach:6,team:-6},merk:{knie:'coach'},wer:'Am nächsten Tag',echo:['Gus darf nicht mehr spielen. Er sitzt auf der Bank und redet kein Wort mit dir.']},
  {t:'„Sag es ihm selbst. Heute noch.“',e:{coach:2,team:2},merk:{knie:'selbst'},wer:'Eine Woche später',echo:['Gus war beim Coach. Er darf weiterspielen, aber nur kurz.',[GU,'Du nervst, Kleiner. Danke.']]}]},
 n_vorDuell:{wer:'Morgen gegen '+M.kurz,text:K=>[K.liga.jahr===1?'Zum ersten Mal in der NBA: du gegen Milo. Im Fernsehen läuft nichts anderes mehr.':'Wieder du gegen Milo. Das Fernsehen kann nicht genug davon bekommen.',freund(K)?[MI,'Nach dem Spiel Pizza? Wer verliert, zahlt.']:[MI,'Morgen machst du null Punkte. Versprochen.']],wahl:[
  {t:K=>freund(K)?'„Bring viel Geld mit.“':'„Wir sehen uns morgen.“',e:{milo:4},echo:K=>[freund(K)?[MI,'Bring du Taschentücher mit.']:[MI,'Oh ja.']]},
  {t:'Nicht antworten, früh schlafen',e:{en:5,milo:-1},echo:['Acht Stunden Schlaf. Du fühlst dich super.']},
  {t:'Bis zwei Uhr Videos von ihm anschauen',e:{en:-6,coach:3},echo:['Er zieht immer noch am liebsten nach links. Genau wie früher auf dem Freiplatz.']}]},
 n_nachDuell:{wer:'Nach dem Spiel',text:K=>freund(K)?[sieg(K.liga)?[MI,'Na gut, ich zahle. Aber du bekommst keinen Nachtisch.']:[MI,'Du zahlst! Ich nehme drei Pizzen.'],'Beim Essen wird er leise.',[MI,'Bei uns redet keiner mit mir. Sie sagen, ich werfe zu viel.']]:[sieg(K.liga)?'Milo läuft an dir vorbei. Dann bleibt er doch stehen.':'Milo wirft dir den Spielball zu und grinst. Dann wird er ernst.',[MI,'Sag mal, werfe ich zu viel? Bei uns sagen das alle.']],wahl:[
  {t:'„Ja. Pass den Ball öfter ab.“',e:{milo:6},merk:{rat:1},wer:'Zwei Spiele später',echo:['Milo macht elf Assists. So viele hatte er noch nie.']},
  {t:'„Nein. Wirf einfach weiter.“',e:{milo:2},merk:{rat:2},wer:'Zwei Spiele später',echo:['Milo wirft 34 Mal und trifft neun Mal. Sein Coach tobt.']},
  {t:'„Das musst du selbst wissen.“',e:{milo:-5,coach:2},echo:[[MI,'Alles klar. Danke für nichts.']]}]},
 n_netz:{wer:'Nach dem Training',text:K=>[K.merk.knie==='coach'?'Wochenlang hat Gus nicht mit dir geredet. Jetzt setzt er sich neben dich, mit einer Tüte in der Hand.':'Alle sind weg, nur Gus nicht. Er setzt sich neben dich, mit einer Tüte in der Hand.','In der Tüte liegt ein altes, graues Korbnetz.',[GU,'Dein Freiplatz mit dem schiefen Korb: Da habe ich spielen gelernt.'],[GU,'Als ich in die NBA kam, habe ich das Netz mitgenommen. Ich wollte es mit einem Titel zurückbringen.'],[GU,'Das ist siebzehn Jahre her. Ihr hattet nur noch eine Kette, und ich war schuld.']]},
 n_netz2:{wer:'Nach dem Training',text:()=>[[GU,'Im Sommer höre ich auf. Nimm du es.'],[GU,'Aber häng es erst auf, wenn du einen Titel hast. Versprochen?']],wahl:[
  {t:'„Versprochen.“',e:{team:4},merk:{netz:1},echo:['Gus wischt sich über die Augen.',[GU,'Ich weine nicht. Das ist Schweiß.']]},
  {t:'„Wir hängen es zusammen auf.“',e:{team:6},merk:{netz:2},echo:['Gus sagt lange nichts. Dann schreibt er seine Nummer auf die Tüte.',[GU,'Ruf mich an, wenn es so weit ist. Egal wann.']]},
  {t:'„Du hast uns das Netz geklaut?!“',e:{team:2},merk:{netz:1},echo:[[GU,'Ausgeliehen!'],[GU,'Na gut. Geklaut.'],'Ihr lacht, bis euch der Bauch wehtut.']}]},
 n_poErst:{wer:'Vor den Playoffs',text:K=>[[coach(K),'Ab jetzt ist alles anders. Der Gegner schaut sich jedes Spiel von uns an.'],[coach(K),'Wer immer dasselbe macht, wird gestoppt. Also überrascht sie.']]},
 n_ende1:{wer:'Letzter Tag der Saison',text:K=>K.liga.po.meister===K.liga.team?['Gus sitzt noch im Trikot in der Kabine. Er hält den Pokal fest.',[GU,'Siebzehn Jahre, Kleiner. Und dann kommst du.'],[GU,'Meinen Spind kannst du haben. Die Regel ist aufgehoben.']]:['Gus räumt seinen Spind aus. Alles passt in einen Karton.',[GU,'Kein Titel. Aber ein gutes letztes Jahr.'],[GU,'Meinen Spind kannst du haben. Die Regel ist aufgehoben.']],e:{team:3}},
 /* ---------- Der erste Titel, egal in welchem Jahr ---------- */
 n_titelNetz:{wer:'Freiplatz, kurz vor Mitternacht',text:K=>K.merk.netz?['Du hast die Tüte dabei. Und du bist nicht allein.',K.merk.netz===2?[GU,'Neun Stunden Fahrt, mit diesem Knie! Wo ist die Leiter?']:[GU,'Ich hab das Finale gesehen. Da bin ich sofort losgefahren.'],'Ihr hängt das alte Netz auf. Es hat ein Loch, aber das stört keinen.',freund(K)?[MI,'Alter, jetzt will ich auch einen Titel. Los, wirf!']:'Am Zaun steht Milo. Er kommt nicht näher, aber er klatscht.']:['Unter dem Korb liegt ein Paket. Darin ist ein altes, graues Netz.',['Der Zettel dazu','Du hast dein Versprechen gehalten, ohne es zu geben. Häng es auf, Kleiner. Gus']],e:{milo:4,team:3}},
 /* ---------- Spätere Jahre ---------- */
 n_jahr2:{wer:'Das zweite Jahr',text:()=>['Es gibt einen neuen Co-Trainer. Seine Jacke ist zu klein, und auf den Knien liegen zwei Eisbeutel.',[GU,'Zu Hause war mir langweilig. Und mein Hund hört nicht auf mich.'],'Neben dir sitzt jetzt ein Neuer. Er ist so nervös, wie du es warst.'],wahl:[
  {t:'„Eine Regel: Finger weg von meinem Spind.“',e:{team:4},echo:['Gus lacht so laut, dass der Neue erschrickt.']},
  {t:'Ihm alles zeigen',e:{team:3,coach:2},echo:[['Der Neue','Danke! Kann ich mir das aufschreiben?'],'Er schreibt es sich auf die Hand.']},
  {t:'Kopfhörer aufsetzen',e:{en:4,team:-2},echo:['Der Neue traut sich drei Wochen lang nicht, dich anzusprechen.']}]},
 n_milo2:{wer:'Eilmeldung',text:K=>['Milo ist mitten im Training nach Hause gefahren. Keiner weiß, warum.',...(freund(K)?['Um zwei Uhr nachts ruft er an.',[MI,'Ich kann nicht mehr. Alle wollen was von mir.']]:[['Reporter','Was sagst du dazu? Du kennst ihn doch.']])],wahl:[
  {t:K=>freund(K)?'„Erzähl. Ich hab Zeit.“':'„Lasst ihn in Ruhe.“',e:{milo:8,en:-4},merk:{milo2:1},wer:'Zwei Tage später',echo:K=>['Milo spielt wieder. Nach dem Spiel fragen sie ihn, was ihm geholfen hat.',[MI,freund(K)?'Ich hab mit einem Freund telefoniert.':'Jemand hat etwas Nettes gesagt. Damit hab ich nicht gerechnet.']]},
  {t:K=>freund(K)?'„Schlaf erst mal. Wir reden morgen.“':'„Dazu sage ich nichts.“',e:{milo:1},wer:'Eine Woche später',echo:['Milo ist wieder da. Er redet nicht darüber.']},
  {t:K=>freund(K)?'„Reiß dich zusammen. Das geht jedem so.“':'„Manche halten den Druck eben nicht aus.“',e:{milo:-12,coach:-2},merk:{milo2:-1},echo:K=>freund(K)?[[MI,'Okay. Vergiss es.'],'Er legt auf.']:['Am nächsten Tag steht dein Satz in jeder Zeitung. Milo hat ihn auch gelesen.']}]},
 n_brief:{wer:'Post aus Millbrook',text:K=>['Ein Brief von Coach Pike. Natürlich mit der Hand geschrieben.',...(K.merk.pike==='presse'?[[PI,'Ich trainiere wieder, eine Schulmannschaft. Du hattest recht, und ich war feige.']]:[[PI,'Ich habe einen neuen Spieler. Er ist stur, so wie du.'],[PI,'Diesmal lasse ich ihn selbst entscheiden.']]),'Dabei liegt ein Zettel von einem Jungen.',['Der Junge','Stimmt die Geschichte mit dem Netz?']],wahl:[
  {t:'Ihm einen Brief schreiben',e:{en:-2,team:3},echo:['Du brauchst zwei Stunden und drei Blätter. Er hängt den Brief über sein Bett.']},
  {t:'Der ganzen Mannschaft Karten schicken',e:{team:2},echo:['Ihr Bus bleibt unterwegs liegen. Sie kommen erst zum letzten Viertel und sind trotzdem die Lautesten.']}]},
 n_poMilo:{wer:'Playoffs gegen '+M.kurz,text:K=>['Ausgerechnet Milos Team. Eine ganze Serie lang.',freund(K)?[MI,'Ab heute kenne ich dich nicht. Danach wieder!']:[MI,'Diesmal zählt es wirklich. Ich bin bereit.']],e:{milo:1}},
 n_finale:{wer:'Vor dem Finale',text:K=>['Das Finale. Vor der Halle schlafen Fans in Zelten.',[coach(K),'Ich hatte eine lange Rede vorbereitet. Ihr braucht sie nicht.'],[coach(K),'Geht schlafen. Morgen spielen wir.']],e:{en:5}},
 n_titel2:{wer:'Nach der Feier',text:()=>['Schon wieder Meister!',[GU,'Langsam wird mein Regal zu klein.'],'Auf dem Freiplatz spielen jetzt jeden Abend Kinder. Das alte Netz hängt noch.'],e:{team:3}},
 n_leer:{wer:'Sommer',text:K=>[K.liga.po.dabei?'Die Playoffs laufen ohne euch weiter. Du schaust trotzdem jedes Spiel.':'Die Saison ist vorbei, viel zu früh. Schon am nächsten Tag stehst du wieder in der Halle.',...(K.liga.po.meister===K.liga.milo.team?['Milo ist Meister. Du siehst im Fernsehen, wie er den Pokal hochhält.',freund(K)?[MI,'ALTER! Ich ruf dich gleich an!!!']:'Du schaltest aus und gehst werfen.']:['Nächstes Jahr. Ganz sicher.'])],e:{en:0}},
 /* ---------- Trades ---------- (trade.js) K.ex ist der alte Verein, K.liga.team schon der neue */
 t_weg:{wer:'3:12 Uhr nachts',text:K=>['Dein Handy klingelt. Es ist der Manager der '+alt(K)+'.',['Der Manager','Du spielst ab sofort für die '+ich(K)[0]+'. Danke für alles.'],'Du willst etwas sagen. Er hat schon aufgelegt.'],wahl:[
  {t:'Den Fans eine Nachricht schreiben',e:{image:2,en:-3},echo:['Um vier Uhr haben es zwei Millionen Leute gelesen. Einer hat einen Rechtschreibfehler gefunden.']},
  {t:'Packen und sofort losfahren',e:{coach:3,en:-4},echo:K=>['Du bist noch vor dem Hausmeister in der Halle.',[coach(K),'So früh war hier noch nie jemand. Ich auch nicht.']]},
  {t:'Handy aus und weiterschlafen',e:{en:5},echo:['Um neun stehen dreißig Reporter vor deiner Tür. Du öffnest im Schlafanzug.']}]},
 t_weg2:{wer:'Im Supermarkt',text:K=>['Über der Kasse hängt ein Fernseher. Darauf ist dein Gesicht.',['Die Kassiererin','Sie spielen jetzt für die '+ich(K)[0]+'?'],['Die Kassiererin','Dann gibt es hier leider keinen Rabatt mehr.']],wahl:[
  {t:'Ihr das alte Trikot schenken',e:{image:3},echo:['Sie zieht es sofort an. Den Rabatt bekommst du trotzdem nicht.']},
  {t:'Alles liegen lassen und den Coach anrufen',e:{coach:3},echo:K=>[[coach(K),'Willkommen! Hast du schon etwas gegessen?'],'Nein. Hast du nicht.']}]},
 t_wunsch:{wer:'Büro des Managers',text:K=>['Der Manager der '+alt(K)+' schiebt dir ein Blatt Papier über den Tisch.',['Der Manager','Du wolltest weg. Jetzt bist du weg.'],'Oben steht: '+ich(K)[0]+'.'],wahl:[
  {t:'„Danke für die Zeit hier.“',e:{image:3},echo:['Er steht auf und gibt dir die Hand. Damit hat keiner von euch gerechnet.']},
  {t:'„Wurde auch Zeit.“',e:{image:-3,en:5},echo:['Am Abend steht der Satz in jeder Zeitung. Du schläfst trotzdem gut.']}]},
 t_neu:{wer:'Neue Stadt, neue Kabine',text:K=>['Dein Name klebt schon am Spind. Auf der Bank daneben liegt ein Eisbeutel.',[GU,'Da bist du ja endlich, Kleiner.'],[GU,'Ich habe auch gekündigt. Ich lerne doch nicht noch mal neue Namen!']],wahl:[
  {t:'„Und die Regel mit dem Spind?“',e:{team:3},echo:[[GU,'Die gilt. In jeder Stadt.']]},
  {t:'Dich allen vorstellen',e:{team:4,en:-2},echo:['Du schüttelst vierzehn Hände. Danach weißt du noch drei Namen.']},
  {t:'Zuerst zum Coach gehen',e:{coach:4},echo:K=>[[coach(K),'Bei mir fangen alle bei null an. Das ist ein Geschenk.']]}]},
 t_neu2:{wer:'Erstes Training',text:K=>['Dein neues Trikot ist da. Dein Name ist falsch geschrieben.',[star(K),'Sieht doch gut aus. So nenne ich dich ab jetzt.']],wahl:[
  {t:'Genau so spielen',e:{team:5,coach:-1},echo:['Drei Fans wollen es sofort kaufen. Mit dem Fehler.']},
  {t:'Selbst neu beschriften',e:{team:2,en:-1},echo:['Jetzt ist es richtig. Aber schief.']}]},
 n_ex:{wer:'Morgen gegen dein altes Team',text:K=>['Morgen spielst du gegen die '+alt(K)+'. Im Internet üben sie schon das Pfeifen.',[MI,'Nimm Ohrstöpsel mit. Ich spreche aus Erfahrung.']],wahl:[
  {t:'„Sollen sie doch pfeifen.“',e:{team:3},echo:K=>[[star(K),'Lauter als mein Wecker kann es nicht sein.']]},
  {t:'Früh schlafen gehen',e:{en:5},echo:['Du träumst von Trillerpfeifen. Sonst ist alles ruhig.']},
  {t:'Dem alten Zeugwart Pizza schicken',e:{image:2,en:-1},echo:['Er schickt dir ein Foto. Die halbe Halle isst mit.']}]},
 n_exLieb:{wer:'Nach dem Spiel',text:()=>['Du hattest dich auf Pfiffe eingestellt. Stattdessen sind alle aufgestanden.','Ein alter Mann wartet noch am Ausgang. Er trägt dein altes Trikot.',['Der alte Mann','Bei uns bleibst du einer von uns. Aber verlieren musst du trotzdem.']],e:{image:2,team:2}},
 /* ---------- Kleine Vorfälle, eine Auswahl je Saison ---------- */
 v_karaoke:{wer:'Teamabend',text:K=>['Karaoke. '+star(K)+' singt, und es klingt schrecklich.',[star(K),'So, jetzt du!']],wahl:[{t:'Singen',e:{team:5,en:-3},echo:['Bei dir klingt es noch schlimmer. Alle feiern dich.']},{t:'„Der Coach zuerst!“',e:{team:3,coach:-1},echo:['Der Coach singt. Er kann es richtig gut, und keiner weiß, was er sagen soll.']},{t:'Nach Hause fahren',e:{en:4,team:-3},echo:['Du schläfst gut. Am nächsten Tag lachen alle über etwas, das du verpasst hast.']}]},
 v_bus:{wer:'Auf der Autobahn',text:()=>['Der Bus ist kaputt. Es ist kalt, und zum Hotel sind es noch vier Kilometer.'],wahl:[{t:'Laufen',e:{team:4,en:-5},echo:['Sechs Mitspieler kommen mit. Ihr seid eine Minute vor dem Ersatzbus da.']},{t:'Auf den Ersatzbus warten',e:{en:1},echo:['Er kommt nach drei Stunden.']}]},
 v_kind:{wer:'Vor der Halle',text:()=>['Ein Mädchen wartet auf dich. Dein Trikot hat sie selbst gemalt.',['Das Mädchen','Spielst du kurz mit mir?'],'Der Bus fährt in zwei Minuten.'],wahl:[{t:'„Klar!“',e:{coach:-3,team:3},echo:K=>['Sie trifft drei von vier Würfen.',[coach(K),'Wir warten alle auf dich. Alle!']]},{t:'„Keine Zeit, aber ich unterschreibe dir das Trikot.“',e:{coach:1},echo:['Sie strahlt und rennt zu ihrem Papa.']}]},
 v_schuhe:{wer:'In der Kabine',text:()=>['Deine Schuhe sind weg. Dafür stehen da Badelatschen, viel zu groß.','Alle schauen an die Decke.'],wahl:[{t:'In Badelatschen trainieren',e:{team:5,coach:-2},echo:['Du triffst sogar zwei Dreier. Das Team liegt am Boden vor Lachen.']},{t:'„Das gibt Rache.“',e:{team:3,en:-1},echo:['Drei Tage später sind alle Socken in der Kabine rosa. Keiner weiß, wer das war.']},{t:'Sauer werden',e:{team:-4},echo:['Du bekommst die Schuhe sofort zurück. Lustig findet es jetzt keiner mehr.']}]},
 v_video:{wer:'Videoraum',text:K=>['Der Coach zeigt eine Szene. Dein Mann trifft, und du stehst nur da.',[coach(K),'Was siehst du?']],wahl:[{t:'„Meinen Fehler.“',e:{coach:5},echo:K=>[[coach(K),'Genau. Danke, weiter geht es.']]},{t:'„Mir hat keiner geholfen.“',e:{coach:-3,team:-3},echo:K=>[[coach(K),'Dann schauen wir es uns noch mal an. Alle zusammen.']]},{t:'„Kann ich das Video haben?“',e:{coach:3,en:-3},echo:['Du schaust es bis Mitternacht. Morgen passiert dir das nicht mehr.']}]},
 v_kochen:{wer:'Dienstagabend',text:()=>[['Der Neue','Du, kannst du kochen? Ich esse seit zwei Monaten nur Toast.']],wahl:[{t:'„Komm vorbei.“',e:{team:4,en:-2},echo:['Die Nudeln sind angebrannt. Er isst drei Teller.']},{t:'Ihm ein Rezept schicken',e:{team:1},echo:['Er schickt dir ein Foto zurück. Man sieht viel Rauch.']}]},
 v_schnee:{wer:'Am Flughafen',text:()=>['Schneesturm, kein Flug geht mehr. Ihr müsst hier schlafen.'],wahl:[{t:'Auf den Boden legen',e:{en:-3,team:2},echo:['Am Morgen tut dir alles weh. Den anderen auch.']},{t:'„Wer trifft den Mülleimer?“',e:{team:5,en:-4},echo:['Ihr spielt bis drei Uhr früh. Den letzten Wurf trifft eine Frau vom Putzteam.']},{t:'Mütze ins Gesicht, Augen zu',e:{en:3},echo:['Du schläfst sofort ein. Auf der einzigen bequemen Bank.']}]},
 v_wette:{wer:'Nach dem Training',text:K=>[[star(K),'Wetten, du triffst nicht von der Mittellinie? Wer verliert, trägt eine Woche alle Taschen.']],wahl:[{t:'Werfen',e:K=>K.werte.drei>=60?{team:4}:{team:3,en:-4},echo:K=>K.werte.drei>=60?['Drin!',[star(K),'Das war Glück. Gib her, die Taschen.']]:['Daneben. Weit daneben.',[star(K),'Meine Tasche ist die schwere.']]},{t:'„Du zuerst.“',e:{team:2},echo:K=>[star(K)+' wirft vierzig Mal. Dann macht jemand das Licht aus.']}]},
 v_maskottchen:{wer:'Vor dem Spiel',text:()=>['Das Maskottchen ist krank. Jemand muss vor dem Spiel ins Kostüm.','Alle zeigen auf dich.'],wahl:[{t:'Reinschlüpfen',e:{team:5,en:-4},echo:['Du tanzt fünf Minuten lang. Erst danach erfährst du, dass das Maskottchen gar nicht krank war.']},{t:'Auf den Star zeigen',e:{team:2},echo:K=>[[star(K),'Niemals.'],'Zehn Minuten später tanzt er. Und er hört nicht mehr auf.']}]},
 v_hund:{wer:'Training',text:()=>['Ein Hund läuft in die Halle und klaut euch den Ball. Keiner kann ihn fangen.'],wahl:[{t:'Hinterherlaufen',e:{team:3,en:-3},echo:['Nach zehn Minuten gibst du auf. Der Hund legt dir den Ball vor die Füße.']},{t:'Einen neuen Ball holen',e:{coach:2},echo:K=>[[coach(K),'Der Hund ist schneller als ihr alle. Nur damit das klar ist.']]}]}
};
const VOR=Object.keys(Z).filter(k=>k.startsWith('v_')&&!['v_karaoke','v_wette','v_hund'].includes(k)); // diese drei gibt es ähnlich schon als Ereignis, sie bleiben nur für laufende Karrieren
const LISTE=[
 {id:['n_ankunft','n_coach'],an:'start',wenn:(K,L)=>L.jahr===1},
 {id:['n_jahr2'],an:'start',wenn:(K,L)=>L.jahr===2},
 {id:['n_exLieb'],an:'spiel',immer:1,jedes:1,wenn:(K,L)=>!!K.ex&&K.ex.lieb&&K.ex.n===1&&!!letztes(L)&&letztes(L)[0]===K.ex.t},
 {id:['n_ex'],an:'spiel',jedes:1,wenn:(K,L)=>!!L.ex&&!K.ex.lieb&&!K.ex.n&&naechster(L)===L.ex&&!L.po},
 {id:['n_vorDuell'],an:'spiel',jedes:1,wenn:(K,L)=>naechster(L)===L.milo.team&&!L.po},
 {id:['n_nachDuell'],an:'spiel',immer:1,wenn:(K,L)=>gegenMilo(L)&&!L.po},
 {id:['n_flug'],an:'spiel',wenn:(K,L)=>L.jahr===1&&L.nr>=2},
 {id:['n_milo1'],an:'spiel',wenn:(K,L)=>L.jahr===1&&L.nr>=5},
 {id:['n_weihnacht'],an:'spiel',wenn:(K,L)=>L.jahr===1&&(L.plan[L.nr-1]||{}).top==='Weihnachten'},
 {id:['n_knie'],an:'spiel',wenn:(K,L)=>L.jahr===1&&L.nr>=10&&naechster(L)!==L.milo.team},
 {id:['n_netz','n_netz2'],an:'spiel',wenn:(K,L)=>L.jahr===1&&L.nr>=18},
 {id:['n_milo2'],an:'spiel',wenn:(K,L)=>L.jahr===2&&L.nr>=7&&!gegenMilo(L)},
 {id:['n_brief'],an:'spiel',wenn:(K,L)=>L.jahr>=2&&L.nr>=14},
 {id:['n_poMilo'],an:'po',jedes:1,wenn:(K,L)=>L.po.ich.g===L.milo.team},
 {id:['n_poErst'],an:'po',wenn:()=>true},
 {id:['n_poMilo'],an:'serie',jedes:1,wenn:(K,L)=>L.po.ich.g===L.milo.team},
 {id:['n_finale'],an:'serie',jedes:1,wenn:(K,L)=>L.po.runde===4},
 {id:['x_hund2'],an:'spiel',wenn:(K,L)=>!!K.merk.hund&&L.jahr>K.gesehen.x_hund&&L.nr>=6},
 {id:['x_hund3'],an:'ende',wenn:(K,L)=>!!K.merk.hund&&L.po.meister===L.team,mit:1},
 {id:['n_ende1'],an:'ende',wenn:(K,L)=>L.jahr===1,mit:1},
 {id:['n_titelNetz'],an:'ende',wenn:(K,L)=>L.po.meister===L.team&&titelVorher(K)===1},
 {id:['n_titel2'],an:'ende',jedes:1,wenn:(K,L)=>L.po.meister===L.team&&titelVorher(K)>1},
 {id:['n_leer'],an:'ende',jedes:1,wenn:(K,L)=>L.jahr>1&&L.po.meister!==L.team}
];
/* mit:1 = danach darf noch eine weitere Szene kommen. Nach dem letzten Spiel eines Blocks kommt die Pause, da gibt es nur Szenen mit immer:1. */
/* Nach einem Trade: der Anruf, der Abschied und der erste Tag. Beim zweiten Mal sind es andere Szenen. */
const trade=K=>{ const n=K.merk.trades||1,W=KA().we; return [K.ex.art==='forderung'?'t_wunsch':n%2?'t_weg':'t_weg2',W.abschied(K),K.klub.heim?'w_heim':n===1&&K.gesehen.n_jahr2?'t_neu':'t_neu2'].filter(i=>{ const m=K.gesehen[i]; if(i[0]==='w') return true; K.gesehen[i]=K.liga.jahr; return m==null||K.liga.jahr-m>=3; }); };
function szenen(K,an){ if(an==='trade') return trade(K); const L=K.liga,R=[],da=K.gesehen,pause=an==='spiel'&&!L.po&&L.nr%5===0; for(const q of LISTE){ const m=da[q.id[0]]; if(pause&&!q.immer||q.an!==an||(q.jedes?m===L.jahr:m)||!q.wenn(K,L)) continue; for(const i of q.id) da[i]=L.jahr; R.push(...q.id); if(!q.mit) return R; }
 if(an==='spiel'&&!L.po&&!pause&&!R.length&&L.nr<20&&L.nr>2&&Math.random()<.06){ const v=VOR.filter(i=>!da[i]); if(v.length&&(L.vor||0)<1){ const i=v[Math.floor(Math.random()*v.length)]; da[i]=L.jahr; L.vor=(L.vor||0)+1; R.push(i); } }
 return R; }
Object.assign(S0.SZENEN,Z);
G.STORYNBA={szenen,LISTE};
if(node) module.exports=G.STORYNBA;
})(typeof window!=='undefined'?window:globalThis);
