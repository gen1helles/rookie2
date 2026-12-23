'use strict';
/* ACHTUNG, SPOILER: alle Fragen der Interviews. Lukas will überrascht werden.
   frage(id, Anlass, Reporter, F=>Zeilen, Antworten, wenn). Antwort: [Text, Folgen, Zeilen danach, Versprechen]. F sind die echten Fakten aus umfeld.js (fakten), Zahlen und Namen nur von dort nehmen.
   Regeln: Keine Antwort ist richtig. Jede bringt einem Wert etwas und kostet einen anderen, höchstens 3 Punkte. Höchstens zwei kurze Sätze je Zeile. dev/nba_test.js prüft das.
   So reden sie: Lena schnell und neugierig („Sag mal“). Walt ist alt, knurrig und siezt. Dex ist laut und liebt Klatsch. */
(function(G){
const node=typeof module!=='undefined', X=node?require('./karriere.js'):G.KARRIERE, S0=node?require('./story.js'):G.STORY, N=node?require('./namen.js'):G.NAMEN;
const LE='Lena Storm', WA='Walt Brummer', DX='Dex Fontaine', MI=N.RIVALE.kurz, sieg={art:'sieg'}, L=[], auf=(v,F)=>typeof v==='function'?v(F):v;
const frage=(id,an,r,q,a,wenn)=>L.push({id:'i_'+id,an,r,q,a,wenn,vers:a.some(z=>z[3])});
const co=t=>F=>[[F.coach,t]], st=t=>F=>[[F.star,t]];

/* ---------- Erstes Spiel ---------- */
frage('debuet','debuet',LE,F=>['Lena Storm, jetzt beim Fernsehen. Mich wirst du nicht los!','Dein erstes NBA-Spiel ist vorbei. Sag mal, wie war es?'],[
 ['Viel schneller als am College.',{coach:2,image:-1},co('Gut beobachtet. Dann lauf schneller.')],
 ['Ich hatte es mir schwerer vorgestellt.',{image:3,coach:-2},[[LE,'Oh, das hören die anderen Teams bestimmt gern!']]],
 [F=>'Ich habe einfach auf '+F.star+' gehört.',{team:3,image:-1},st('Endlich macht das mal einer.')]]);

/* ---------- Siegwurf ---------- */
frage('sw1','siegwurf',LE,F=>['Ihr gewinnt '+F.m+':'+F.gg+', und dein Treffer entscheidet das Spiel!','Sag mal, hattest du da überhaupt Puls?'],[
 ['Ich wollte diesen Ball unbedingt haben.',{image:3,team:-2},st('Nächstes Mal darf ich aber auch mal, okay?')],
 ['Der Spielzug kam vom Coach.',{coach:3,image:-1},co('Der Spielzug war für jemand anderen gedacht. Aber danke.')],
 ['Mir ist immer noch schlecht.',{team:2,image:-1},['In der Kabine steht am nächsten Tag ein Eimer auf deinem Platz. Mit Schleife.']]]);
frage('sw2','siegwurf',WA,()=>['Ich habe viele entscheidende Würfe gesehen.','War das Können oder Glück?'],[
 ['Können.',{image:3,team:-1},[[WA,'Das schreibe ich genau so auf.']]],
 ['Glück. Und viel Training.',{coach:3,image:-1},co('Das mit dem Training gefällt mir.')],
 [F=>'Fragen Sie die '+F.geg+'.',{image:2,coach:-2},co('Etwas mehr Respekt vor dem Gegner, bitte.')]]);
frage('sw3','siegwurf',DX,F=>['BOOM! Du entscheidest das Ding gegen die '+F.geg+'!','Machst du das jetzt jedes Mal?'],[
 ['Das nächste Spiel gewinnen wir auch. Versprochen.',{image:1,coach:-1},[[DX,'Ihr habt es gehört, Leute. Ich habe es aufgenommen!']],sieg],
 ['Mir wäre es lieber, wir führen vorher höher.',{coach:2,image:-1},co('Mir auch. Mein Arzt sagt das ebenfalls.')],
 ['Klar. Gebt mir einfach den Ball.',{image:3,team:-3},['In der Kabine wird es kurz still.']]]);
frage('sw4','siegwurf',LE,()=>['Kurz vor Schluss, die ganze Halle schaut auf dich.','Sag mal, woran denkst du da?'],[
 ['An den Freiplatz, abends mit Milo.',{milo:3,image:-1},F=>[[MI,F.feind?'Hab ich gesehen. Hör auf, nett zu sein.':'Da hast du nie getroffen, Alter.']]],
 ['An gar nichts.',{image:2,coach:-1},co('Das erklärt so manches.')],
 ['An meine Mitspieler.',{team:2,image:-1},st('Und warum hast du dann selbst geworfen?')]]);

/* ---------- Karrierebestwert ---------- */
frage('rek1','rekord',LE,F=>[F.rek.v+' '+F.rek.n+'! So viele hattest du in der NBA noch nie.','Sag mal, was war heute anders?'],[
 ['Ich hatte richtig Lust.',{image:2,coach:-1},co('Und an den anderen Tagen nicht?')],
 ['Das Team hat mir Platz gemacht.',{team:3,image:-1},st('Er hat Platz gesagt. Das war harte Arbeit!')],
 ['Der Coach hatte einen guten Plan.',{coach:3,team:-1},st('Streber.')]]);
frage('rek2','rekord',WA,F=>[F.rek.v+' '+F.rek.n+'. Ihr alter Bestwert lag bei '+F.rek.alt+'.','War das schon alles?'],[
 ['Da kommt noch viel mehr.',{image:3,coach:-1},[[WA,'Das sagen sie alle. Bei manchen stimmt es.']]],
 [F=>F.sieg?'Der Sieg ist mir wichtiger.':'Ein Sieg wäre mir lieber gewesen.',{team:2,image:-1},['Zwei Mitspieler klopfen dir im Vorbeigehen auf die Schulter.']],
 ['Morgen ist wieder Training.',{coach:3,image:-2},co('Um neun. Schön, dass du daran denkst.')]],F=>F.rek.alt>0);
frage('rek3','rekord',DX,F=>['Leute, '+F.rek.v+' Punkte! Ich hab meinen Kaffee verschüttet!','Und was kommt im nächsten Spiel?'],[
 [F=>'Mindestens '+F.ziel+' Punkte. Versprochen.',{image:1,team:-2},[[DX,'Ich zähle mit. Jeden einzelnen!']],F=>({art:'pkt',n:F.ziel})],
 ['Punkte sind mir nicht so wichtig.',{team:2,image:-2},st('Mir schon. Gib mir ruhig ein paar ab.')],
 ['Frag lieber, wer mich stoppen soll.',{image:3,coach:-2},co('Mir würden da einige einfallen.')]],F=>F.rek.k==='pkt');
frage('rek4','rekord',LE,F=>['Neuer Bestwert: '+F.rek.v+' '+F.rek.n+'!','Sag mal, wem widmest du den?'],[
 ['Allen, die mich im Draft nicht wollten.',{image:3,coach:-1},[[LE,'Das wird unsere Überschrift. Danke!']]],
 ['Unserem Zeugwart. Der arbeitet am meisten.',{team:3,image:-1},['Der Zeugwart hat Tränen in den Augen. Deine Socken sind ab jetzt gebügelt.']],
 ['Meinem Coach am College.',{coach:-1,image:2},co('Gern geschehen. Ach so, nicht ich.')]]);

/* ---------- Duell gegen Milo, gewonnen ---------- */
frage('ms1','miloS',LE,F=>['Du gegen Milo, und ihr gewinnt '+F.m+':'+F.gg+'!','Er hatte '+F.duell+' Punkte, du '+F.pkt+'. Sag mal, wer war besser?'],[
 ['Ich.',{image:3,milo:-3},F=>[F.pkt<F.duell?[LE,'Nach Punkten nicht. Aber der Sieg gehört dir!']:[MI,'Genieß es. Das passiert dir nicht oft.']]],
 ['Er ist der schwerste Gegner, den ich kenne.',{milo:3,image:-1},F=>[[MI,F.feind?'Was soll das denn jetzt?':'Danke. Verloren hab ich trotzdem ungern.']]],
 ['Unser Team war besser als seins.',{team:3,milo:-1},st('So sieht es aus.')]]);
frage('ms2','miloS',DX,()=>['Vance verliert gegen dich! Mein Podcast wird heute lang.','Was sagst du ihm jetzt?'],[
 ['Üb noch ein bisschen.',{image:3,milo:-3},['Milo hört den Podcast. Zweimal.']],
 ['Nichts. Ich rufe ihn später an.',{milo:3,image:-2},[[DX,'Anrufen? Das ist ja langweilig!']]],
 ['Dass wir morgen wieder früh trainieren.',{coach:2,milo:-1},co('Neun Uhr. Er kann gern zuschauen.')]]);
frage('ms3','miloS',WA,F=>['Es war Ihr '+F.duelle+'. NBA-Duell mit Vance. '+(F.duelleS===F.duelle?'Gewonnen haben Sie alle.':F.duelleS===1?'Gewonnen haben Sie nur dieses.':'Gewonnen haben Sie '+F.duelleS+'.'),'Sind Sie fertig mit ihm?'],[
 ['Nie. Er macht mich besser.',{milo:3,image:-1},[[WA,'Ein schöner Satz. Den nehme ich.']]],
 ['Er mit mir hoffentlich nicht.',{image:2,milo:-1},[[MI,'Ganz sicher nicht.']]],
 ['Mich interessiert nur die Tabelle.',{coach:2,image:-1},co('So hört man das gern.')]],F=>F.duelle>=2);
frage('ms4','miloS',LE,F=>['Nach dem Spiel standet ihr noch lange zusammen, Milo und du.','Sag mal, worüber redet man da?'],[
 ['Über früher.',{milo:3,image:-1},[[MI,'Er hat vor allem angegeben.']]],
 ['Über seine Defense. Die war schlecht.',{image:3,milo:-3},[[MI,'Das war privat, Alter!']]],
 ['Das bleibt unter uns.',{milo:2,image:-2},[[LE,'Ach Mann. Einen Versuch war es wert.']]]],F=>F.freund);

/* ---------- Duell gegen Milo, verloren ---------- */
frage('mn1','miloN',LE,F=>['Milo gewinnt heute '+F.gg+':'+F.m+'.','Sag mal, nervt dich das mehr als andere Niederlagen?'],[
 ['Ja. Viel mehr.',{image:2,coach:-1},F=>[[MI,F.feind?'Gut so.':'Mich hätte es auch genervt.']]],
 ['Er war heute richtig gut.',{milo:3,image:-1},[[MI,'Das schneide ich mir aus.']]],
 ['Nein. Verloren ist verloren.',{coach:2,milo:-1},co('Richtig. Und morgen verlieren wir nicht.')]]);
frage('mn2','miloN',DX,F=>['Vance macht '+F.duell+' Punkte und nimmt den Sieg mit!','Ist er der Bessere von euch beiden?'],[
 ['Heute ja.',{milo:3,image:-2},[[MI,'Heute? Schau mal in den Kalender. Jeden Tag.']]],
 ['Beim nächsten Mal nicht mehr.',{image:2,milo:-2},[[DX,'Ich reserviere mir schon mal einen Platz!']]],
 ['Er hatte die besseren Leute um sich.',{image:1,team:-3},st('Wie bitte?')]]);
frage('mn3','miloN',WA,()=>['Vance hat vorhin gesagt, Ihr Team sei leicht zu schlagen.','Was sagen Sie dazu?'],[
 ['Das soll er beim nächsten Mal wiederholen.',{image:3,milo:-3},['Milo wiederholt es noch am selben Abend. Dreimal.']],
 ['Das hat er bestimmt anders gemeint.',{milo:3,team:-2},st('Hat er nicht. Er hat gelacht dabei.')],
 ['Heute hatte er recht.',{coach:2,team:-2},co('Leider ja. Wir ändern das.')]],F=>F.milo<0);

/* ---------- Pleite ---------- */
frage('pl1','pleite',WA,F=>[F.m+':'+F.gg+'. Da brauche ich gar nicht viel zu schreiben.','Wer ist schuld?'],[
 ['Ich. Das war zu wenig von mir.',{coach:3,image:-2},F=>[[F.coach,F.note>=7?'Du warst heute der Beste von uns. Trotzdem danke.':'Das ist ehrlich. Damit kann ich arbeiten.']]],
 ['Wir alle.',{coach:2,team:-2},st('Alle? Ich hatte heute Rücken.')],
 ['Der Plan war falsch.',{image:2,coach:-3},co('Darüber reden wir morgen. Unter vier Augen.')]]);
frage('pl2','pleite',LE,F=>[F.d+' Punkte Unterschied. Autsch!','Sag mal, was ist jetzt in der Kabine los?'],[
 ['Das bleibt in der Kabine.',{team:3,image:-1},st('Danke. Es ist nämlich gerade sehr laut.')],
 ['Da fliegen gleich Schuhe.',{image:2,team:-2},['Es fliegen keine Schuhe. Aber jetzt schauen dich alle komisch an.']],
 ['Wir schauen uns jeden Fehler an.',{coach:3,team:-1},['Der Coach hat 41 Szenen vorbereitet. Um Mitternacht seid ihr bei Nummer 30.']]]);
frage('pl3','pleite',DX,()=>['Leute, war das schlimm! Meine Hörer wollen ihr Geld zurück.','Was sagst du den Fans?'],[
 ['Das nächste Spiel gewinnen wir. Versprochen.',{image:1,coach:-1},[[DX,'Ich nehme dich beim Wort!']],sieg],
 ['Es tut uns leid. Das war nichts.',{image:2,team:-2},st('Sprich bitte nur für dich.')],
 ['Echte Fans bleiben auch jetzt.',{team:2,image:-2},[[DX,'Zwei sind noch da. Einer davon schläft.']]]]);
frage('pl4','pleite',WA,F=>['Die '+F.geg+' haben heute gemacht, was sie wollten.','Haben Sie so etwas schon erlebt?'],[
 ['Ja. Am College hat es auch noch reingeregnet.',{image:2,coach:-1},[[WA,'Ich musste lachen. Das kommt selten vor.']]],
 ['Nein. Und ich will es nie wieder erleben.',{coach:2,team:-1},co('Dann sind wir uns einig.')],
 ['Morgen reden wir nicht mehr darüber.',{team:3,coach:-2},co('Doch. Morgen reden wir sehr lange darüber.')]]);

/* ---------- Knapp verloren ---------- */
frage('kn1','knapp',LE,F=>['Am Ende '+(F.d===1?'fehlt ein einziger Punkt':'fehlen '+F.d+' Punkte')+'.','Sag mal, welche Szene willst du noch mal spielen?'],[
 ['Meinen letzten Fehler.',{coach:2,image:-1},co('Den sehen wir uns morgen gemeinsam an.')],
 ['Jeden Pfiff der Schiris.',{image:2,coach:-2},co('Über Schiris reden wir nicht. Nie.')],
 ['Keine. Alle haben gekämpft.',{team:3,coach:-1},st('Und wie. Ich spüre meine Beine nicht mehr.')]]);
frage('kn2','knapp',WA,F=>['So eng verlieren nur Mannschaften, die nervös werden.','Waren Sie nervös?'],[
 ['Ja, ein bisschen.',{team:2,image:-1},st('Ich auch. Aber sag das keinem.')],
 ['Ich? Nie.',{image:2,team:-1},st('Deine Hände haben gezittert, als du getrunken hast.')],
 ['Wir üben das jeden Tag.',{coach:2,image:-1},co('Und ab morgen noch etwas länger.')]]);
frage('kn3','knapp',DX,F=>[F.m+':'+F.gg+'! Ich hab keine Fingernägel mehr!','Holt ihr euch das nächste Spiel?'],[
 ['Ja. Versprochen.',{image:1,coach:-1},[[DX,'Er hat es gesagt! Ihr seid alle Zeugen!']],sieg],
 ['Wenn wir so spielen, bestimmt.',{team:2,image:-1},['Euer Teamchat ist an diesem Abend ungewöhnlich freundlich.']],
 ['Kauf dir Handschuhe.',{image:2,coach:-1},[[DX,'Ha! Das druck ich mir auf ein T-Shirt.']]]]);

/* ---------- Serien ---------- */
frage('ss1','serieS',DX,F=>[F.serie+' Siege hintereinander! Ich komme aus dem Schreien nicht mehr raus!','Wann hört das auf?'],[
 ['Im nächsten Spiel nicht. Versprochen.',{image:1,coach:-1},[[DX,'Der traut sich was!']],sieg],
 ['Irgendwann. Das ist normal.',{coach:2,image:-2},[[DX,'Mit dir kann man echt keine Party feiern.']]],
 ['Solange ich spiele, gar nicht.',{image:3,team:-2},st('Wir spielen übrigens auch mit.')]]);
frage('ss2','serieS',LE,F=>[F.serie+' Siege am Stück!','Sag mal, wem verdankt ihr das?'],[
 ['Dem Coach.',{coach:3,team:-1},st('Er hat keinen einzigen Wurf getroffen. Nur mal so.')],
 ['Jedem in der Kabine.',{team:3,image:-1},['Sogar der dritte Ersatzcenter umarmt dich.']],
 ['Schau dir meine Zahlen an.',{image:2,team:-3},st('Wir schauen sie uns auch gerade an.')]]);
frage('ss3','serieS',WA,F=>[F.serie+' Siege in Folge. Ich kenne Teams, die danach abgehoben sind.','Ihres auch?'],[
 ['Nein. Dafür sorgt der Coach.',{coach:3,image:-1},co('Morgen, sieben Uhr, Sprints.')],
 ['Fliegen macht doch Spaß.',{image:2,coach:-2},co('Dann landen wir morgen früh. Um sieben.')],
 ['Dafür sind alle viel zu müde.',{team:2,image:-1},['Im Bus schlafen elf von zwölf. Der zwölfte fährt.']]]);
frage('sn1','serieN',LE,F=>[F.serie+' Niederlagen hintereinander.','Sag mal ehrlich, macht das noch Spaß?'],[
 ['Verlieren nicht. Spielen schon.',{team:2,image:-1},st('Gut gesagt. Morgen lachen wir wieder.')],
 ['Nein. Es muss sich etwas ändern.',{image:2,team:-2},['In der Kabine fragen sich alle, wen du meinst.']],
 ['Wir arbeiten jeden Tag daran.',{coach:2,image:-1},co('Das stimmt. Es wird sich auszahlen.')]]);
frage('sn2','serieN',WA,F=>['Viele sagen, '+F.coach+' ist schuld an den Niederlagen.','Sie auch?'],[
 ['Nein. Wir spielen, nicht er.',{coach:3,team:-2},co('Das vergesse ich dir nicht.')],
 ['Das muss er selbst wissen.',{team:1,coach:-3},co('Ich habe es gelesen.')],
 ['Dazu sage ich nichts.',{team:1,image:-2},[[WA,'Keine Antwort ist auch eine.']]]]);
frage('sn3','serieN',DX,()=>['Ich hab hundert Dollar gewettet, dass ihr wieder verliert.','Soll ich die Wette zurücknehmen?'],[
 ['Nimm sie zurück. Wir gewinnen, versprochen.',{image:1,coach:-1},[[DX,'Okay, okay! Ich wette auf dich!']],sieg],
 ['Kauf dir lieber was Schönes.',{team:2,image:-1},st('Er kann mir was Schönes kaufen.')],
 ['Verlierst du deine Wetten nicht immer?',{image:3,coach:-1},[[DX,'Aua. Ja.']]]]);

/* ---------- Topspiel gewonnen ---------- */
frage('to1','top',LE,F=>['Sieg gegen die '+F.geg+', vor dem ganzen Land!','Sag mal, redet ihr jetzt vom Titel?'],[
 ['Ich bin bereit. Die anderen hoffentlich auch.',{image:3,team:-2},st('Hoffentlich?')],
 ['Frag mich im Frühling noch mal.',{coach:2,image:-1},co('Sehr gut. Bis dahin ist viel zu tun.')],
 ['Mit diesem Team? Klar!',{team:3,coach:-2},co('Mir wäre lieber, wir reden vom nächsten Training.')]]);
frage('to2','top',WA,F=>[F.gegStar+' hatte '+F.duell+' Punkte. Gewonnen haben trotzdem Sie.','Ist er überschätzt?'],[
 ['Nein. Er ist einer der Besten.',{coach:2,image:-1},[[WA,'Höflich. Das verkauft keine Zeitungen.']]],
 ['Heute war ich jedenfalls besser.',{image:3,team:-1},F=>[[F.gegStar,'Wir sehen uns wieder.']]],
 ['Wir haben ihn zu fünft verteidigt.',{team:3,image:-1},st('Zu viert. Du hast zugeschaut.')]]);
frage('to3','top',DX,()=>['Gewonnen, und das an Weihnachten!','Was liegt bei dir unterm Baum?'],[
 ['Hoffentlich neue Schuhe.',{image:2,coach:-1},['Am nächsten Tag kommen elf Pakete. In keinem ist deine Größe.']],
 ['Ein freier Tag für alle. Oder, Coach?',{team:3,coach:-1},co('Netter Versuch.')],
 ['Nichts. Morgen ist Training.',{coach:3,team:-2},st('Du hättest frei sagen können! Er hat zugehört!')]],F=>F.top==='Weihnachten');
frage('to4','top',DX,F=>['Die Halle bebt! Ihr schlagt die '+F.geg+'!','Und jetzt? Noch einer hinterher?'],[
 ['Ja. Das nächste Spiel holen wir auch. Versprochen.',{image:1,coach:-1},[[DX,'Boom! Das ist mein Trailer für morgen.']],sieg],
 ['Jetzt erst mal essen.',{team:2,image:-1},st('Er zahlt! Habt ihr gehört?')],
 ['Wer will, kann kommen.',{image:3,coach:-2},co('Es kommen alle. Der Spielplan steht schon fest.')]]);

/* ---------- Stark gespielt, verloren ---------- */
frage('al1','allein',DX,F=>[F.P+' von dir, und ihr verliert trotzdem.','Musst du da alles allein machen?'],[
 ['Manchmal fühlt es sich so an.',{image:2,team:-3},st('Dann mach doch.')],
 ['Nein. Wir verlieren zusammen.',{team:3,image:-1},['Beim Essen rückt dir jemand einen Stuhl zurecht.']],
 ['Ich hätte öfter passen müssen.',{coach:2,image:-2},co('Den Gedanken behalten wir.')]]);
frage('al2','allein',WA,()=>['Sie waren heute der Beste auf dem Feld. Geholfen hat es nicht.','Ärgert Sie das?'],[
 ['Und wie.',{image:2,coach:-1},co('Den Ärger bitte mit ins Training bringen.')],
 ['Ein schlechtes Spiel und ein Sieg wären mir lieber.',{team:3,image:-1},st('Das nächste Mal gewinnen wir für dich.')],
 ['Fragen Sie mal meine Mitspieler.',{image:2,team:-3},st('Uns hat keiner gefragt.')]]);

/* ---------- Schwach gespielt, gewonnen ---------- */
frage('tr1','trotz',LE,()=>['Gewonnen! Aber dein Tag war das nicht, oder?','Sag mal, was war los?'],[
 ['Die anderen haben mich gerettet.',{team:3,image:-2},st('Gern. Das kostet dich ein Abendessen.')],
 ['Gewonnen ist gewonnen.',{image:1,coach:-2},co('Für die Tabelle ja. Für mich nicht.')],
 ['Ich gehe gleich noch werfen.',{coach:3,image:-1},['Um Mitternacht macht der Hausmeister das Licht aus. Er hat vorher zehn Minuten zugeschaut.']]]);
frage('tr2','trotz',WA,()=>['Ihr Team hat gewonnen. Sie waren auch in der Halle.','Ist das fair beschrieben?'],[
 ['Haben Sie überhaupt hingeschaut?',{image:2,coach:-2},[[WA,'Leider ja. Das ganze Spiel.']]],
 ['Ja. Nächstes Mal bin ich besser.',{coach:2,image:-1},co('Davon gehe ich aus.')],
 ['Das Team hat es ohne mich gemacht. Stark!',{team:3,image:-2},st('Merk dir das bitte für die Gehaltsverhandlung.')]]);

/* ---------- Viele Assists ---------- */
frage('pa1','pass',LE,F=>[F.a+' Assists!','Sag mal, wirfst du eigentlich nicht gern selbst?'],[
 ['Wer frei ist, bekommt den Ball.',{team:3,image:-1},st('Ich bin immer frei. Nur falls er fragt.')],
 ['Doch. Bald wieder mehr.',{image:2,team:-2},['Drei Mitspieler schauen kurz traurig.']],
 ['Der Coach wollte es so.',{coach:2,image:-1},co('Und es hat funktioniert.')]]);
frage('pa2','pass',DX,F=>[F.a+' Assists sind ja nett. Aber die Leute wollen Dunks!','Wann gibt es die von dir?'],[
 ['Ich spiele Basketball, keinen Zirkus.',{coach:3,image:-2},co('Diesen Satz hänge ich in die Kabine.')],
 ['Schalt beim nächsten Mal ein.',{image:2,coach:-1},[[DX,'Ich schalte immer ein. Ich habe sonst nichts vor.']]],
 ['Meine Mitspieler dunken doch.',{team:3,image:-1},st('Und zwar schöner als er.')]]);

/* ---------- Neue Rolle, zurück nach Verletzung ---------- */
frage('sta','starter',LE,()=>['Du stehst jetzt in der Startaufstellung!','Sag mal, wem hast du es zuerst erzählt?'],[
 ['Allen. Ich hab laut geschrien.',{image:2,coach:-1},co('Ich habe es gehört. Ich war im Nebenzimmer.')],
 ['Dem, der jetzt auf der Bank sitzt.',{team:3,image:-1},['Er hat sich bedankt. Leicht war es für euch beide nicht.']],
 ['Keinem. Erst muss ich den Platz behalten.',{coach:3,image:-1},co('Genau so behält man ihn.')]]);
frage('st1','star',WA,F=>['Ab jetzt läuft hier alles über Sie. Früher war das der Platz von '+F.star+'.','Gibt das keinen Ärger?'],[
 ['Er bleibt unser wichtigster Mann.',{team:3,image:-2},st('Hat er das wirklich gesagt? Spiel mir das noch mal vor.')],
 ['Zeiten ändern sich.',{image:3,team:-3},st('Aha.')],
 ['Der Coach hat entschieden, nicht ich.',{coach:-1,team:1},co('Danke, dass ich den Ärger bekomme.')]]);
frage('zu1','zurueck',LE,()=>['Du bist wieder da!','Sag mal, was hat dir am meisten gefehlt?'],[
 ['Der Applaus.',{image:2,team:-1},st('Uns hat er auch gefehlt. Der Applaus.')],
 ['Die Kabine. Und die schlechten Witze.',{team:3,image:-1},['Zur Begrüßung bekommst du sofort drei schlechte Witze.']],
 ['Das Training.',{coach:2,image:-1},co('Das glaubt ihm keiner. Aber ich freue mich.')]]);
frage('zu2','zurueck',DX,()=>['Er ist zurück, Leute!','Ganz ehrlich: Bist du wirklich schon wieder fit?'],[
 ['Fitter als du.',{image:3,coach:-1},[[DX,'Das ist keine Kunst.']]],
 ['Der Arzt sagt ja, also ja.',{coach:2,image:-1},co('Auf den Arzt hören wir hier.')],
 ['Fast. Aber sie brauchen mich.',{image:2,team:-2},st('Wir haben auch ohne ihn trainiert.')]]);

/* ---------- Sponsoren ---------- */
frage('sp1','sponsor',DX,F=>['Du machst jetzt Werbung für '+F.sp.id+'.','Spielst du für die oder für dein Team?'],[
 ['Für das Team. Immer.',{team:3,image:-1},st('Bringst du uns trotzdem was mit?')],
 ['Das geht beides.',{image:2,coach:-1},co('Das sehe ich mir genau an.')],
 ['Wer mich bezahlt, darf auch etwas erwarten.',{image:3,team:-3},st('Dann bezahle ich dich ab jetzt für Pässe.')]]);
frage('sp2','sponsor',LE,F=>['Dein Gesicht hängt an jeder Bushaltestelle, mit '+F.sp.id+'.','Sag mal, gefällst du dir da?'],[
 ['Ja. Ich fahre extra Bus.',{image:2,team:-1},st('Ich hab ihm einen Bart gemalt.')],
 ['Mein Team hat schon Bärte draufgemalt.',{team:3,image:-1},['An der Haltestelle vor der Halle bist du jetzt ein Pirat.']],
 ['Ich schaue beim Fahren auf die Straße.',{coach:1,image:-1},co('Vernünftig.')]]);
frage('sp3','sponsor',WA,F=>['Früher haben Spieler Basketball gespielt. Heute drehen sie Werbung.','Bleibt da noch Zeit zum Trainieren?'],[
 ['Mehr als genug.',{image:2,coach:-1},co('Dann haben wir ja noch Platz für eine Einheit.')],
 ['Ich drehe nur an freien Tagen.',{coach:2,image:-1},[[WA,'An freien Tagen habe ich früher Kohlen getragen.']]],
 ['Kommen Sie zum Training. Sie dürfen mitlaufen.',{team:2,coach:-1},['Walt kommt wirklich. Er schafft eine halbe Runde.']]]);

/* ---------- Tabelle ---------- */
frage('ob1','oben',LE,F=>['Platz '+F.platz+' im '+F.conf+'!','Sag mal, wer soll euch noch stoppen?'],[
 ['Keiner.',{image:3,coach:-2},co('Mir fallen neunundzwanzig Teams ein.')],
 ['Nur wir selbst, wenn wir nachlassen.',{coach:3,image:-1},co('Das hätte ich nicht besser sagen können.')],
 ['Unser Bus. Der geht ständig kaputt.',{team:2,image:-1},['Am nächsten Morgen springt der Bus nicht an.']]]);
frage('ob2','oben',WA,F=>['Platz '+F.platz+'. Im Winter waren schon viele oben.','Was macht Sie so sicher?'],[
 ['Gar nichts. Darum trainieren wir.',{coach:3,image:-1},co('Dem habe ich nichts hinzuzufügen.')],
 ['Ich.',{image:3,team:-3},st('Ich lese das jetzt mal laut in der Kabine vor.')],
 ['Dass hier jeder jedem hilft.',{team:3,image:-1},[[WA,'So klingt ein gutes Team. Oder ein guter Lügner.']]]]);
frage('ra1','rand',WA,F=>['Sie stehen auf Platz '+F.platz+'. Acht kommen in die Playoffs.','Reicht es am Ende?'],[
 ['Ja. Das nächste Spiel gewinnen wir, versprochen.',{image:1,coach:-1},[[WA,'Ich habe es notiert. Mit Datum.']],sieg],
 ['Wir kämpfen bis zum letzten Spiel.',{team:2,image:-1},st('Bis zur letzten Sekunde.')],
 ['Rechnen Sie. Ich spiele.',{image:2,coach:-1},co('Ein Blick auf die Tabelle schadet nicht.')]]);
frage('ra2','rand',DX,F=>['Platz '+F.platz+', es wird eng! Ich liebe das!','Schaust du nachts auf die Tabelle?'],[
 ['Alle fünf Minuten.',{image:2,coach:-1},co('Nachts wird geschlafen.')],
 ['Nein, das macht der Coach für uns.',{coach:-1,team:2},st('Er hat sie sogar auf seiner Kaffeetasse.')],
 ['Ich schaue Videos vom nächsten Gegner.',{coach:3,image:-1},co('Schick mir gern deine Notizen.')]]);
frage('ke1','keller',DX,F=>['Platz '+F.platz+' von 15. Leute, das tut weh!','Willst du da überhaupt bleiben?'],[
 ['Ja. Ich haue nicht ab.',{team:3,image:-1},['Im Teamchat kommen zwölf Herzen. Eins ist vom Coach.']],
 ['Ich will gewinnen. Egal, wo.',{image:3,team:-3},st('Die Tür ist da drüben.')],
 ['Frag mich im Sommer.',{image:2,coach:-2},co('Ich frage dich morgen.')]]);
frage('ke2','keller',LE,F=>['Platz '+F.platz+'. Eine schwere Saison.','Sag mal, was nimmst du daraus mit?'],[
 ['Dass ich hier viel spielen darf.',{coach:2,image:-1},co('Und du lernst jeden Tag dazu.')],
 ['Dass wir trotzdem zusammenhalten.',{team:3,image:-1},st('Was sollen wir auch sonst machen?')],
 ['Dass wir bessere Spieler brauchen.',{image:2,team:-3},['Am nächsten Tag ist der Platz neben dir leer.']]]);

/* ---------- Gerüchte ---------- */
frage('ge1','geruecht',WA,F=>['Man hört, '+F.coach+' und Sie reden kaum noch miteinander.','Stimmt das?'],[
 ['Nein. Wir reden jeden Tag.',{coach:3,image:-1},co('Dann fangen wir heute damit an.')],
 ['Er coacht, ich spiele. Das reicht.',{image:2,coach:-2},co('Mir reicht es nicht ganz.')],
 ['Wer erzählt denn so etwas?',{image:1,team:-2},['In der Kabine schauen plötzlich alle auf ihre Schuhe.']]],F=>F.coachW<35);
frage('ge2','geruecht',DX,()=>['Jemand aus eurer Kabine sagt, du gibst den Ball nicht ab.','Na? Was sagst du dazu?'],[
 ['Das soll er mir selbst sagen.',{image:3,team:-2},st('Hab ich doch. Drei Mal.')],
 ['Da ist etwas dran. Ich arbeite daran.',{team:3,image:-2},st('Okay. Das war stark von dir.')],
 ['Ich passe zu denen, die treffen.',{image:2,team:-3},['Im Training passt dir an diesem Tag keiner den Ball zu.']]],F=>F.teamW<38);
frage('ge3','geruecht',LE,F=>['Dein Vertrag endet nach dieser Saison.','Sag mal, bleibst du?'],[
 ['Ich fühle mich hier wohl.',{team:3,image:-1},st('Gut. Er schuldet mir nämlich noch ein Abendessen.')],
 ['Mal sehen, wer anruft.',{image:3,coach:-2},co('Mein Telefon ist auch an.')],
 ['Das bespreche ich nicht im Fernsehen.',{coach:2,image:-2},[[LE,'Einen Versuch war es wert!']]]],F=>F.vertrag.bis===F.jahr&&!F.vertrag.folge);
frage('ge4','geruecht',DX,F=>['Stimmt es, dass '+F.star+' und du euch um den letzten Wurf streitet?','Meine Quelle ist sehr sicher!'],[
 ['Quatsch. Wer frei ist, wirft.',{team:3,image:-1},st('Also ich. Ich bin immer frei.')],
 ['Den letzten Wurf nehme ich.',{image:3,team:-3},st('Das werden wir ja sehen.')],
 ['Das entscheidet der Coach.',{coach:3,image:-1},co('So ist es.')]],F=>F.rolle!=='Bank');
frage('ge5','geruecht',DX,()=>['Man hat dich mit Vance in einer Pizzeria gesehen!','Ihr seid doch Rivalen, oder nicht?'],[
 ['Nur 48 Minuten lang.',{milo:3,image:-1},[[MI,'Und beim Bezahlen.']]],
 ['Er musste zahlen. Darum war ich da.',{image:2,milo:-1},[[MI,'Ich hab nur meine eigene bezahlt!']]],
 ['Im Spiel kenne ich ihn nicht.',{coach:2,milo:-2},co('Das will ich sehen.')]],F=>F.freund);
frage('ge6','geruecht',DX,()=>['Vance erzählt in jeder Show, dass er besser ist als du.','Lässt du dir das gefallen?'],[
 ['Dann hat er ja viel Freizeit.',{image:3,milo:-3},['Milo schickt dir ein Foto von sich in der Halle. Es ist drei Uhr nachts.']],
 ['Soll er. Ich mag ihn trotzdem.',{milo:3,image:-1},['Milo sagt die nächste Show ab. Keiner weiß, warum.']],
 ['Ich habe keinen Fernseher.',{coach:2,image:-1},co('Ich auch nicht. Man schläft besser.')]],F=>F.feind);
frage('ge7','geruecht',WA,F=>['Am College machten Sie '+F.colT+' Punkte im Schnitt. Hier sind es '+F.schnittT+'.','Ist die NBA schwerer, als Sie dachten?'],[
 ['Ja. Aber ich lerne schnell.',{coach:2,image:-1},co('Das sehe ich auch so.')],
 ['Nein. Ich brauche nur mehr Minuten.',{image:2,coach:-2},co('Die Minuten verteile immer noch ich.')],
 ['Hier haben wir eben mehr gute Leute.',{team:3,image:-1},st('Vor allem einen. Mich.')]],F=>F.jahr===1&&F.col-F.schnitt>=1.5);
frage('ge8','geruecht',LE,F=>['Pick '+F.college.pick+' im Draft. '+(F.college.pick-1)+' andere waren vor dir dran.','Sag mal, denkst du da noch dran?'],[
 ['Jeden Tag. Ich kenne alle Namen.',{image:3,coach:-1},[[LE,'Alle Namen? Schreibst du mir die Liste?']]],
 ['Nein. Heute zählt nur, wie ich spiele.',{coach:2,image:-1},co('Und da gibt es noch genug zu tun.')],
 ['Sonst wäre ich ja nicht bei diesem Team.',{team:3,image:-1},st('Oh. Jetzt werde ich weich.')]],F=>F.college.pick>=6);
frage('ge9','geruecht',DX,()=>['Kinder auf der Straße tragen jetzt deine Frisur. Kein Witz!','Wie findest du das?'],[
 ['Sie sollen lieber Defense üben.',{coach:3,image:-1},co('Sehr richtig. Du übrigens auch.')],
 ['Guter Geschmack.',{image:2,team:-1},st('Mir hat noch keiner die Frisur geklaut. Warum eigentlich nicht?')],
 ['Meine Mitspieler lachen mich dafür aus.',{team:2,image:-1},['Zum nächsten Training kommen alle mit deiner Frisur. Aus Pappe.']]],F=>F.image>=65);
frage('ge10','geruecht',WA,F=>['Sie sind jetzt '+F.alter+'.','Wie lange wollen Sie das noch machen?'],[
 ['Bis mich einer vom Feld trägt.',{image:2,coach:-1},co('Bitte nicht wörtlich nehmen.')],
 ['Solange die Jungen etwas von mir lernen.',{team:3,image:-1},[['Ein Rookie','Er hat mir gezeigt, wie man im Bus schläft!']]],
 ['Länger als Sie schreiben.',{image:3,coach:-1},[[WA,'Das wollen wir doch mal sehen.']]]],F=>F.alter>=30);
frage('ge11','geruecht',LE,F=>[F.rang===1?'Du führst die Liste der Topscorer an!':'Platz '+F.rang+' bei den Topscorern. Ganz oben steht '+F.erster+'.','Sag mal, wie wichtig ist dir das?'],[
 [F=>F.rang===1?'Sehr. Ich will da bleiben.':'Sehr. Ich will ganz nach oben.',{image:3,team:-2},st('Dann brauchst du wohl meine Bälle auch noch.')],
 ['Nur, wenn wir auch gewinnen.',{coach:2,image:-1},co('In dieser Reihenfolge, genau.')],
 ['Die Hälfte davon gehört meinen Mitspielern.',{team:3,image:-1},st('Zwei Drittel. Aber lassen wir das.')]],F=>F.rang>0&&F.rang<=8&&F.nr>=8);
frage('ge12','geruecht',WA,F=>['Ihr Coach lobt Sie. Er lobt sonst keinen.','Wie haben Sie das geschafft?'],[
 ['Ich höre ihm zu.',{coach:2,team:-1},st('Er schreibt sogar mit.')],
 ['Ich bringe ihm Kaffee.',{team:2,coach:-1},co('Er bringt mir keinen Kaffee. Leider.')],
 ['Er weiß eben, was gut ist.',{image:3,coach:-2},co('Vorsicht.')]],F=>F.coachW>=78);

/* ---------- Playoffs ---------- */
frage('ps1','poS',DX,F=>['Playoffs, und ihr gewinnt! '+F.stand+'.','Und das nächste Spiel?'],[
 ['Holen wir uns auch. Versprochen.',{image:1,coach:-1},[[DX,'Der Mann hat Nerven!']],sieg],
 ['Wird viel schwerer als das heute.',{coach:2,image:-1},co('Genau das habe ich allen gesagt.')],
 ['Reden wir morgen drüber. Heute feiern wir.',{team:3,coach:-2},co('Heute wird geschlafen.')]]);
frage('ps2','poS',WA,F=>['In den Playoffs sieht man, wer Nerven hat.','Wie sind Ihre?'],[
 ['Welche Nerven?',{image:2,coach:-1},[[WA,'Das hat vor dreißig Jahren schon mal einer gesagt. Der wurde Meister.']]],
 ['Ich habe kaum geschlafen.',{team:2,image:-1},st('Ich auch nicht. Er hat geschnarcht.')],
 ['Gut, weil der Coach so ruhig bleibt.',{coach:3,team:-1},co('Innen drin bin ich gar nicht ruhig.')]]);
frage('pn1','poN',DX,F=>[F.stand+'. Uiuiui.','Ist die Serie schon vorbei?'],[
 ['Nein. Das nächste Spiel gewinnen wir. Versprochen.',{image:1,coach:-1},[[DX,'Das will ich sehen. In der ersten Reihe!']],sieg],
 ['Sie sind gerade besser. Noch.',{coach:2,image:-1},co('Noch. Daran arbeiten wir heute Nacht.')],
 ['Schalt einfach wieder ein.',{image:2,team:-1},st('Er hat gut reden. Ich kann nicht mal hinschauen.')]],F=>F.s<=F.n);
frage('pn2','poN',LE,F=>['Sie haben sich genau auf dich eingestellt. Dein Lieblingsmittel zurzeit: '+F.anp+'.','Sag mal, was machst du jetzt?'],[
 ['Etwas ganz anderes.',{coach:3,image:-1},co('Dann denken wir uns heute etwas aus.')],
 ['Das Gleiche. Nur besser.',{image:3,coach:-2},co('Da bin ich anderer Meinung.')],
 ['Dann werden eben andere frei.',{team:3,image:-1},st('Ich stehe bereit!')]],F=>!!F.anp);
frage('rs1','raus',WA,F=>['Aus gegen die '+F.geg+'. Die Saison ist vorbei.','Was bleibt?'],[
 ['Wut.',{image:2,team:-1},[[WA,'Heben Sie sich die auf. Bis zum Herbst.']]],
 ['Ein gutes Team.',{team:3,image:-1},st('Im Sommer grillen wir. Du bringst das Fleisch mit.')],
 ['Viel Arbeit für den Sommer.',{coach:3,image:-1},co('Ich schicke dir eine Liste. Sie ist lang.')]]);
frage('rs2','raus',LE,F=>[F.po.runde===4?'Finale verloren, die '+F.geg+' sind Meister.':'Schluss, die '+F.geg+' sind weiter.','Sag mal, woran lag es?'],[
 ['Sie waren besser als wir.',{coach:2,team:-1},co('Ja. Diesmal.')],
 ['Uns fehlen noch ein, zwei gute Leute.',{image:2,team:-3},st('Wir stehen alle hinter dir. Wörtlich, gerade jetzt.')],
 ['An mir. Nächstes Jahr werde ich besser.',{team:2,image:-2},st('An uns allen. Komm jetzt mit rein.')]]);
frage('we1','weiter',LE,F=>[F.runde+' geschafft!','Sag mal, wird jetzt gefeiert?'],[
 ['Nein. Wir haben noch nichts gewonnen.',{coach:3,team:-1},co('Ich habe trotzdem Kuchen besorgt. Einen kleinen.')],
 ['Heute schon!',{team:3,coach:-1},['Die Feier dauert bis 23 Uhr. Dann schickt euch der Coach ins Bett.']],
 ['Wer will als Nächstes verlieren?',{image:3,coach:-2},co('So reden wir nicht. Jedenfalls nicht vor der Kamera.')]]);

/* ---------- Neues Team ---------- */
frage('nt1','neuteam',WA,F=>['Sie spielen jetzt bei den '+F.team+'.','Warum gerade hier?'],[
 ['Weil wir hier gewinnen können.',{coach:3,image:-1},co('Dann fangen wir gleich damit an.')],
 ['Weil sie angerufen haben.',{image:2,team:-2},st('Also ich war das nicht.')],
 ['Wegen der Mitspieler.',{team:3,image:-1},st('Gute Antwort. Hast du die geübt?')]]);
frage('nt2','neuteam',DX,F=>['Die Fans der '+F.altTeam+' sind richtig traurig!','Was sagst du ihnen?'],[
 ['Danke für alles.',{image:2,coach:-1},co('Schön. Und jetzt bitte alles für uns.')],
 ['Schaut mir einfach weiter zu.',{image:3,team:-2},st('Und wir? Uns schaut keiner zu?')],
 ['Ich denke nur noch an mein neues Team.',{team:3,image:-2},st('So gehört sich das.')]]);
frage('nt3','neuteam',LE,()=>['Neue Stadt, neue Kabine.','Sag mal, kennst du schon alle Namen?'],[
 ['Klar. Frag mich ab!',{image:2,team:-2},['Drei von vierzehn. Das ganze Team schaut zu.']],
 ['Ich lerne noch.',{team:3,image:-1},['Am nächsten Tag kommen alle mit Namensschild. Auch der Coach.']],
 ['Den vom Coach auf jeden Fall.',{coach:3,team:-1},co('Sehr gut. Fehlen noch vierzehn.')]]);

/* ---------- Vor der Saison ---------- */
frage('va1','start',WA,()=>['Sie sind Meister. Ab jetzt will jeder Sie schlagen.','Macht Ihnen das Angst?'],[
 ['Nein. Sollen sie es versuchen.',{image:3,coach:-1},co('Sie werden es versuchen. Zwanzigmal.')],
 ['Der Pokal steht im Schrank. Es geht bei null los.',{coach:3,image:-1},co('Bei minus eins. Ihr habt alle zugenommen.')],
 ['Mit dieser Kabine holen wir noch einen.',{team:3,coach:-1},st('Noch einen? Noch drei!')]],F=>F.vor&&F.vor.titel);
frage('va2','start',LE,()=>['Milo ist Meister, und du hast noch keinen Titel.','Sag mal, wie fühlt sich das an?'],[
 ['Ich freue mich für ihn.',{milo:3,image:-1},F=>[[MI,F.feind?'Sicher.':'Komm vorbei. Du darfst den Pokal mal anfassen.']]],
 ['Dieses Jahr bin ich dran.',{image:2,milo:-1},[[MI,'Stell dich hinten an.']]],
 ['Gut. Dann laufe ich im Training schneller.',{coach:2,image:-1},co('Dafür kaufe ich mir ein Foto von ihm.')]],F=>F.vor&&F.vor.liga.meister===F.vor.milo.team&&!F.titel);
frage('va3','start',DX,F=>['Letzte Saison: '+F.vor.s+' Siege, keine Playoffs.','Warum soll ich euch diesmal zuschauen?'],[
 ['Weil ich besser geworden bin.',{image:3,team:-2},st('Wir haben im Sommer auch trainiert.')],
 ['Weil wir jetzt ein Team sind.',{team:3,image:-1},['Ihr habt im Sommer oft zusammen trainiert. Man merkt es.']],
 ['Musst du nicht.',{coach:1,image:-2},[[DX,'Hey! Ich brauche dich für meine Quote!']]]],F=>F.vor&&!F.vor.po);
frage('va4','start',LE,F=>['Letztes Jahr war im '+F.vorR+' Schluss.','Sag mal, wie weit geht es diesmal?'],[
 ['Bis zum Titel.',{image:3,coach:-2},co('Fangen wir mit dem ersten Spiel an.')],
 ['Erst mal in die Playoffs.',{coach:2,image:-1},co('Schritt für Schritt. Danke.')],
 ['Weiter. Alle hier haben Lust.',{team:3,coach:-1},st('Und Hunger. Gibt es hier was zu essen?')]],F=>F.vor&&F.vor.po&&!F.vor.titel&&F.vor.po.runde>1);
frage('va5','start',WA,F=>['Letzte Saison machten Sie '+F.vorT+' Punkte im Schnitt.','Und diesmal?'],[
 ['Mehr.',{image:3,team:-2},st('Von wem will er die denn haben?')],
 ['Weniger, wenn wir dafür öfter gewinnen.',{team:3,image:-1},st('Den Satz lasse ich mir einrahmen.')],
 ['Ich will vor allem besser verteidigen.',{coach:3,image:-1},co('Mir wird ganz warm ums Herz.')]],F=>F.vor&&F.vor.sum.sp>=8);

/* Aus jeder Frage wird eine Szene wie in story.js */
const fakten=K=>{ const F=X.um.fakten(K),c=F.college,v=F.vor; F.col=c&&c.sp?c.box.pkt/c.sp:0; F.colT=F.col.toFixed(1).replace('.',','); if(v){ F.vorR=v.po?X.nba.RUNDEN[v.po.runde-1]:''; F.altTeam=X.nba.team(v.team).name; F.vorT=(v.sum.sp?v.sum.box.pkt/v.sum.sp:0).toFixed(1).replace('.',','); } const T=X.lg.rangliste(K); F.rang=T.findIndex(q=>q.ich)+1; F.erster=T[0]?T[0].name:''; return F; };
for(const q of L) S0.SZENEN[q.id]={wer:'Interview',text:K=>q.q(fakten(K)).map(t=>[q.r,t]),wahl:q.a.map(a=>({t:K=>auf(a[0],fakten(K)),e:a[1],echo:K=>auf(a[2],fakten(K)),vers:a[3]?K=>auf(a[3],fakten(K)):null}))};
X.fragen=L; X.fakten=fakten;
if(node) module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
