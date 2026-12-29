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
frage('debuet','debuet',LE,F=>[F.her?'Lena Storm, Fernsehen. Ab heute wirst du mich nicht mehr los!':'Lena Storm, jetzt beim Fernsehen. Mich wirst du nicht los!','Dein erstes NBA-Spiel ist vorbei. Sag mal, wie war es?'],[
 [F=>F.her==='strasse'?'Viel schneller als auf dem Freiplatz.':'Viel schneller als am College.',{coach:2,image:-1},co('Gut beobachtet. Dann lauf schneller.')],
 ['Ich hatte es mir schwerer vorgestellt.',{image:3,coach:-2},[[LE,'Oh, das hören die anderen Teams bestimmt gern!']]],
 [F=>'Ich habe einfach auf '+F.star+' gehört.',{team:3,image:-1},st('Endlich macht das mal einer.')]]);

/* Nach langer Pause (starts.js) */
frage('comeback','comeback',LE,F=>['Lena Storm, Fernsehen. Vierzehn Monate Pause, und heute wieder NBA!','Sag mal, was macht das Knie?'],[
 ['Welches Knie?',{image:3,coach:-1},[[LE,'Ha! Genau so senden wir das.']]],
 ['Es tut weh. Aber es hält.',{team:3,image:-1},st('Meins auch. Und ich habe gar nichts.')],
 ['Fragt lieber nach meiner Defense.',{coach:3,image:-2},co('Danke. Ich hätte da ein paar Fragen.')]]);
frage('comeback2','comeback',WA,F=>['Früher waren Sie hier ein Star. Heute war Ihr erster Abend zurück.','Hatten Sie Angst?'],[
 ['Ja. Bis zum ersten Pass.',{team:3,image:-1},st('Der Pass war gut. Der zweite weniger.')],
 ['Angst hatten die anderen.',{image:3,coach:-2},co('Vor allem ich, bei deinen Würfen.')],
 ['Dafür war keine Zeit. Es war ein Spiel.',{coach:2,image:-1},co('So will ich das hören.')]]);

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
 [F=>F.her==='comeback'?'Allen, die mich abgeschrieben hatten.':'Allen, die mich im Draft nicht wollten.',{image:3,coach:-1},[[LE,'Das wird unsere Überschrift. Danke!']]],
 ['Unserem Zeugwart. Der arbeitet am meisten.',{team:3,image:-1},['Der Zeugwart hat Tränen in den Augen. Deine Socken sind ab jetzt gebügelt.']],
 [F=>F.her==='comeback'?'Meinem ersten Coach.':F.her?'Dem Freiplatz.':'Meinem Coach am College.',{coach:-1,image:2},co('Gern geschehen. Ach so, nicht ich.')]]);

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

/* ---------- Knapp verloren ---------- */
frage('kn1','knapp',LE,F=>['Am Ende '+(F.d===1?'fehlt ein einziger Punkt':'fehlen '+F.d+' Punkte')+'.','Sag mal, welche Szene willst du noch mal spielen?'],[
 ['Meinen letzten Fehler.',{coach:2,image:-1},co('Den sehen wir uns morgen gemeinsam an.')],
 ['Jeden Pfiff der Schiris.',{image:2,coach:-2},co('Über Schiris reden wir nicht. Nie.')],
 ['Keine. Alle haben gekämpft.',{team:3,coach:-1},st('Und wie. Ich spüre meine Beine nicht mehr.')]]);
frage('kn3','knapp',DX,F=>[F.m+':'+F.gg+'! Ich hab keine Fingernägel mehr!','Holt ihr euch das nächste Spiel?'],[
 ['Ja. Versprochen.',{image:1,coach:-1},[[DX,'Er hat es gesagt! Ihr seid alle Zeugen!']],sieg],
 ['Wenn wir so spielen, bestimmt.',{team:2,image:-1},['Euer Teamchat ist an diesem Abend ungewöhnlich freundlich.']],
 ['Kauf dir Handschuhe.',{image:2,coach:-1},[[DX,'Ha! Das druck ich mir auf ein T-Shirt.']]]]);

/* ---------- Serien ---------- */
frage('ss1','serieS',DX,F=>[F.serie+' Siege hintereinander! Ich komme aus dem Schreien nicht mehr raus!','Wann hört das auf?'],[
 ['Im nächsten Spiel nicht. Versprochen.',{image:1,coach:-1},[[DX,'Der traut sich was!']],sieg],
 ['Irgendwann. Das ist normal.',{coach:2,image:-2},[[DX,'Mit dir kann man echt keine Party feiern.']]],
 ['Solange ich spiele, gar nicht.',{image:3,team:-2},st('Wir spielen übrigens auch mit.')]]);
frage('ss3','serieS',WA,F=>[F.serie+' Siege in Folge. Ich kenne Teams, die danach abgehoben sind.','Ihres auch?'],[
 ['Nein. Dafür sorgt der Coach.',{coach:3,image:-1},co('Morgen, sieben Uhr, Sprints.')],
 ['Fliegen macht doch Spaß.',{image:2,coach:-2},co('Dann landen wir morgen früh. Um sieben.')],
 ['Dafür sind alle viel zu müde.',{team:2,image:-1},['Im Bus schlafen elf von zwölf. Der zwölfte fährt.']]]);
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
 ['Sonst wäre ich ja nicht bei diesem Team.',{team:3,image:-1},st('Oh. Jetzt werde ich weich.')]],F=>!!F.college&&F.college.pick>=6);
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

/* ========== Seit 1.0.10 ========== */
/* ---------- Früheres: was du gesagt oder entschieden hast ---------- */
frage('f1','frueher',LE,()=>['Im Winter sollte ich dich im Frühling noch mal fragen.','Sag mal, es ist Frühling. Redet ihr jetzt vom Titel?'],[
 ['Ja. Jetzt schon.',{image:3,coach:-2},co('Ich hatte gehofft, sie vergisst das.')],
 ['Frag mich im Sommer.',{coach:2,image:-2},[[LE,'Ich schreibe es mir auf. Wieder.']]],
 ['Wir reden beim Essen von nichts anderem.',{team:3,coach:-1},st('Stimmt. Neulich hat er sogar den Kellner gefragt.')]],F=>F.sagte('to1',1,1)&&F.nr>=16);
frage('f2','frueher',WA,()=>['Sie wollten länger spielen, als ich schreibe.','Ich schreibe noch. Und Sie?'],[
 ['Ich fange gerade erst an.',{image:3,coach:-1},[[WA,'Ich auch. Ich habe mir einen neuen Stift gekauft.']]],
 ['Sagen wir unentschieden.',{coach:2,image:-1},[[WA,'Unentschieden gibt es im Basketball nicht.']]],
 ['Mein Rücken möchte heute nicht antworten.',{team:3,image:-1},st('Meiner auch nicht.')]],F=>F.sagte('ge10',2));
frage('f3','frueher',DX,()=>['Du hast gesagt, ich soll mir Handschuhe kaufen. Schau!','Wie stehen sie mir?'],[
 ['Die sind für Skifahrer.',{image:3,coach:-1},[[DX,'Darum war der Verkäufer so verwirrt!']]],
 ['Super. Behalt sie an.',{image:2,team:-1},['Dex moderiert drei Wochen lang mit Handschuhen. Keiner versteht ihn am Telefon.']],
 ['Schenk sie unserem Zeugwart.',{team:3,image:-1},['Der Zeugwart trägt sie jetzt beim Socken sortieren.']]],F=>F.sagte('kn3',2));
frage('f4','frueher',WA,()=>['Seit ich bei Ihrem Training mitgelaufen bin, habe ich Muskelkater.','Geht der wieder weg?'],[
 ['Nur, wenn Sie wiederkommen.',{team:3,coach:-1},['Walt kommt wieder. Er schafft jetzt eine ganze Runde.']],
 ['Bei mir seit Jahren nicht.',{coach:2,image:-1},co('Dann machen wir etwas richtig.')],
 ['Schreiben Sie das bitte in die Zeitung.',{image:3,team:-1},['Die Überschrift am nächsten Tag: „Ich lief. Ich litt.“']]],F=>F.sagte('sp3',2));
frage('f5','frueher',DX,F=>['Du spielst Basketball und keinen Zirkus, hast du gesagt.','Und was waren das heute für Dunks?'],[
 ['Der Korb stand halt gerade da.',{image:3,coach:-1},[[DX,'Der steht da IMMER!']]],
 ['Der Coach hatte kurz weggeschaut.',{team:2,coach:-2},co('Ich schaue nie weg.')],
 ['Zwei Punkte sind zwei Punkte.',{coach:3,image:-1},co('Auch schöne. Ausnahmsweise.')]],F=>F.sagte('pa2',0)&&F.dunks>=2);
frage('f6','frueher',LE,()=>['Keiner kann euch stoppen, hast du mir gesagt.','Sag mal, was war das dann heute?'],[
 ['Ein Versehen.',{image:2,coach:-2},co('Es sah sehr geplant aus.')],
 ['Meine große Klappe.',{team:3,image:-1},st('Endlich sagt es mal jemand.')],
 ['Ein guter Grund, morgen früh aufzustehen.',{coach:3,image:-1},co('Dem schließe ich mich an.')]],F=>F.sagte('ob1',0,1)&&!F.sieg);
frage('f7','frueher',WA,F=>['Im Herbst sagten Sie: bis zum Titel. Jetzt stehen Sie auf Platz '+F.platz+'.','Gilt das noch?'],[
 ['Natürlich.',{image:3,coach:-1},[[WA,'Kurz und stur. Gefällt mir.']]],
 ['Erst kommt das nächste Spiel.',{coach:3,image:-2},co('Er hat zugehört. Ich bin gerührt.')],
 [F=>F.platz<=4?'Schauen Sie sich diese Kabine an!':'Mit dieser Kabine? Jederzeit.',{team:3,image:-1},st('Er meint vor allem mich.')]],F=>F.sagte('va4',0,1)&&F.nr>=9);
frage('f9','frueher',LE,()=>['Beim letzten Mal kanntest du drei Namen aus deinem Team.','Sag mal, und heute?'],[
 ['Alle! Und die Schuhgrößen.',{team:3,image:-1},['Es stimmt. Nur beim Physio liegst du zwei Nummern daneben.']],
 ['Vier.',{image:3,team:-2},st('Bin ich dabei? Bin ich wenigstens dabei?')],
 ['Der Coach heißt Coach. Das reicht.',{coach:-1,image:2},co('Meine Mutter sieht das anders.')]],F=>F.sagte('nt3',0,1));
frage('f12','frueher',DX,F=>['Du hast den Leuten was versprochen. Und du hast geliefert!','Machst du das jetzt öfter?'],[
 ['Klar. Das nächste Spiel gewinnen wir auch.',{image:1,coach:-1},[[DX,'ER HAT ES WIEDER GETAN!']],sieg],
 ['Nein. Mein Herz macht das nicht mit.',{team:3,image:-1},st('Meins auch nicht. Und ich muss danach mitrennen.')],
 ['Der Coach hat es mir verboten.',{coach:2,image:-1},co('Verboten nicht. Ich habe sehr laut geseufzt.')]],F=>F.wort===1);
frage('f13','frueher',WA,()=>['Ich habe Ihr Versprechen noch in meinem Notizbuch. Gebrochen.','Was soll ich damit machen?'],[
 ['Die Seite herausreißen.',{image:2,coach:-1},[[WA,'Das ist ein Notizbuch, kein Kalender. Hier bleibt alles.']]],
 ['Stehen lassen. Ich habe es verdient.',{coach:3,image:-2},co('So redet jemand, der es besser machen will.')],
 ['Das Team hat alles gegeben.',{team:3,image:-2},['Zwei Mitspieler nicken. Einer schaut auf seine Schuhe.']]],F=>F.wort===0);
frage('f14','frueher',DX,()=>['Leute, er hat sein Geld in ein Hotel für HAMSTER gesteckt!','Warum? Einfach nur: warum?'],[
 ['Familie.',{team:3,image:-1},['Drei Mitspieler nicken. Jeder hat so einen Cousin.']],
 ['Es hat vier Sterne.',{image:3,coach:-1},[[DX,'Wer vergibt die? DIE HAMSTER?']]],
 ['Über Geld rede ich nicht.',{coach:2,image:-1},co('Über Hamster bitte auch nicht.')]],F=>F.war('geld1',0));
frage('f16','frueher',LE,()=>['Ich habe das Foto vom Yoga gesehen. Mit Gus.','Sag mal, wie kommt man aus so etwas wieder heraus?'],[
 ['Gar nicht. Wir sitzen noch da.',{image:3,coach:-1},[['Gus','Ich spüre meinen linken Fuß nicht. Ist das deiner?']]],
 ['Mit Hilfe vom ganzen Team.',{team:3,image:-1},['Vier Leute haben gezogen. Zwei in die falsche Richtung.']],
 ['Es hilft wirklich.',{coach:2,image:-1},co('Dann machen wir das ab morgen alle.')]],F=>F.war('alt1',0));
frage('f18','frueher',DX,()=>['Alle reden vom Lama. Wie ist es privat?','Seid ihr noch in Kontakt?'],[
 ['Es meldet sich nie.',{image:3,team:-1},[[DX,'So sind sie, wenn sie berühmt sind.']]],
 ['Ich rede lieber über Basketball.',{coach:3,image:-2},co('Danke. Es war ohnehin überschätzt.')],
 ['Frag die Kabine. Die liebt es.',{team:3,image:-1},st('Es hat mich angespuckt. Ich fühlte mich geehrt.')]],F=>F.war('fotos',0));
frage('f19','frueher',WA,()=>['Der Mann von Platz 7, der immer pfeift. Ich habe mit ihm gesprochen.','Er sagt, Sie hätten Talent. Was sagen Sie über ihn?'],[
 ['Er hat das bessere Auge von uns beiden.',{coach:3,image:-1},['Am nächsten Abend pfeift er nicht. Er muss sich setzen.']],
 ['Er soll bitte weiterpfeifen.',{image:3,team:-1},[[WA,'Ich richte es aus. Er hört Sie aber sicher selbst.']]],
 ['Ohne ihn wäre es zu leise.',{team:2,image:-1},st('Ohne ihn wäre ich nicht halb taub.')]],F=>F.gesch('pfeifer'));
frage('f21','frueher',WA,()=>['Karl hat vierzig Jahre Ihre Trikots gewaschen. Jetzt ist er weg.','Merkt man das?'],[
 ['Jeden Tag. Keiner faltet wie er.',{team:3,image:-1},['Karl liest es am Strand. Er faltet die Zeitung. Sehr ordentlich.']],
 ['Meine Nummer ist jetzt rosa.',{image:3,coach:-1},[[WA,'Ich dachte, das sei Mode.']]],
 ['Der Neue lernt schnell.',{coach:2,team:-1},co('Heute lagen immerhin alle Hosen bereit.')]],F=>F.gesch('zeugwart'));
frage('f22','frueher',LE,F=>[F.freund?'Du und Milo, zusammen mit hundert Kindern im Camp. Wie süß!':'Du und Milo, zusammen im Camp. Und keiner wurde verletzt!','Sag mal, wer war der bessere Trainer?'],[
 ['Er. Die Kinder hören auf ihn.',{milo:3,image:-1},[[MI,'Sie hatten Angst, dass ich singe.']]],
 ['Ich. Mein Team hat gewonnen.',{image:3,milo:-3},[[MI,'Gegen Achtjährige. Glückwunsch, Alter.']]],
 ['Die Kinder. Wir haben nur Bälle geholt.',{team:2,image:-1},['Ein Kind schreibt dir: „Du holst gut Bälle.“']]],F=>F.gesch('camp'));
frage('f25','frueher',LE,()=>['Dein Doppelgänger hat mir gestern ein Interview gegeben. Zehn Minuten!','Sag mal, bist du heute der echte?'],[
 ['Frag mich etwas, das nur ich weiß.',{image:3,team:-1},[[LE,'Wie heiße ich?'],'Du brauchst einen Moment zu lang.']],
 ['Der andere ist netter. Nimm den.',{team:3,image:-2},st('Stimmt. Er hat mir gestern Kaffee gebracht.')],
 ['Der echte war beim Training.',{coach:2,image:-1},co('Da war einer. Ich habe nicht nachgefragt.')]],F=>F.war('doppel'));
frage('f26','frueher',WA,()=>['Sie haben Ihrer alten Schule einen neuen Hallenboden bezahlt.','Warum haben Sie das keinem erzählt?'],[
 ['Mein Name steht falsch geschrieben drauf.',{image:3,coach:-1},[[WA,'Ich drucke ihn richtig. Versprochen.']]],
 ['Weil es keiner wissen muss.',{coach:3,image:-2},co('Jetzt weiß es jeder. Trotzdem: gut gemacht.')],
 ['Dort hat mir auch mal jemand geholfen.',{team:3,image:-1},[[WA,'Das ist mein letzter Satz. Besser wird es nicht mehr.']]]],F=>F.war('geld3',0));

/* ---------- Siegwurf ---------- */
frage('sw5','siegwurf',DX,F=>['Drei Leute in Reihe 2 sind umgefallen! Vor Freude!','Übst du solche Würfe?'],[
 ['Jeden Abend auf dem Freiplatz.',{image:2,coach:-1},co('Und ich dachte, abends schläfst du.')],
 ['Der Wurf war eigentlich ein Pass.',{team:3,image:-2},st('Ich WUSSTE es. Ich stand frei!')],
 ['Zähl mal, wie viele ich vorher danebenwerfe.',{coach:3,image:-1},co('Heute Morgen waren es elf.')]]);
frage('sw7','siegwurf',LE,()=>['Nach deinem Treffer bist du einfach stehen geblieben.','Sag mal, warum bist du nicht losgerannt?'],[
 ['Meine Beine waren noch bei der Defense.',{coach:3,image:-1},co('Dort gehören sie hin.')],
 ['Ich wollte es genießen.',{image:3,coach:-1},['Das Foto davon hängt am nächsten Tag an jeder Bushaltestelle.']],
 ['Es saßen schon sechs Leute auf mir.',{team:3,image:-1},st('Sieben. Ich lag ganz oben.')]]);

/* ---------- Rekord ---------- */
frage('rek5','rekord',WA,F=>[F.rek.v+' '+F.rek.n+'. Ich musste zweimal nachzählen.','Wussten Sie es während des Spiels?'],[
 ['Die Bank hat laut mitgezählt.',{team:3,coach:-1},st('Bei zwölf habe ich mich verzählt. Tut mir leid.')],
 ['Natürlich.',{image:3,coach:-2},co('Dann hattest du ja Zeit zum Rechnen.')],
 ['Nein. Ich sehe es gerade bei Ihnen.',{coach:2,image:-1},[[WA,'Sie schauen auf meine Einkaufsliste.']]]]);
frage('rek6','rekord',LE,F=>['Neuer Bestwert, und danach hast du sofort jemanden angerufen.','Sag mal, wen?'],[
 ['Gus. Er schläft um die Zeit schon.',{team:3,image:-1},[['Gus','Jetzt nicht mehr, Kleiner.']]],
 ['Milo. Er sollte es von mir hören.',{milo:-2,image:2},[[MI,'Er hat nur die Zahl gesagt. Und aufgelegt.']]],
 ['Den Pizzadienst.',{image:2,coach:-2},co('Das besprechen wir auf der Waage.')]],F=>F.jahr>1);
frage('rek8','rekord',WA,F=>['Bestwert, und trotzdem verloren.','Was machen Sie mit so einem Abend?'],[
 ['Vergessen.',{coach:2,image:-1},co('Nicht alles, bitte. Der Rebound war schön.')],
 ['Den Bestwert behalten, den Rest zurückgeben.',{image:3,team:-2},st('Zurück an wen? An uns?')],
 ['Den anderen einen ausgeben.',{team:3,image:-1},['Es wird ein langer Abend. Keiner redet über das Spiel. Genau richtig.']]],F=>!F.sieg);

/* ---------- Milo ---------- */
frage('ms5','miloS',WA,F=>['Vance und Sie, vom selben Freiplatz.','Was hatten Sie dort, was die anderen nicht hatten?'],[
 ['Einander.',{milo:3,image:-1},F=>[[MI,F.feind?'Und einen schiefen Korb. Mehr sag ich nicht.':'Alter. Jetzt muss ich kurz raus.']]],
 ['Einen Korb, der schief hing.',{image:2,coach:-1},[[WA,'Das erklärt Ihre Würfe. Und seine.']]],
 ['Den besseren Spieler. Mich.',{image:3,milo:-3},[[MI,'Er hat jeden Abend geheult. JEDEN.']]]]);
frage('ms7','miloS',LE,F=>['Ihr zwei redet im Spiel ununterbrochen miteinander.','Sag mal, was sagt ihr da eigentlich?'],[
 ['Er fragt, wann es vorbei ist.',{image:3,milo:-3},[[MI,'Ich hab gefragt, wann ER vorbei ist!']]],
 ['Meistens geht es um Pizza.',{milo:3,coach:-1},co('Um was?')],
 ['Ich sage nichts. Er redet für zwei.',{coach:2,milo:-1},[[MI,'Einer muss ja für Stimmung sorgen.']]]]);
frage('mn4','miloN',LE,F=>['Milo hat dir nach dem Spiel etwas ins Ohr gesagt.','Sag mal, was war das?'],[
 ['Dass ich gut war.',{milo:2,image:-1},[[MI,'Ich hab „gut geschlafen?“ gefragt.']]],
 ['Etwas über meine Schuhe.',{image:2,milo:-1},[[MI,'Sie waren offen. Das ganze letzte Viertel!']]],
 ['Dass er mich im Rückspiel fürchtet.',{image:3,milo:-3},[[MI,'NEIN! Schneidet das raus!']]]]);
frage('mn6','miloN',DX,F=>['Vance trägt ab heute ein T-Shirt mit eurem Ergebnis!','Willst du eins?'],[
 ['Klar. In seiner Größe, zum Putzen.',{image:3,milo:-3},['Milo schickt dir zwölf Stück. Zum Wechseln.']],
 ['Nein. Ich merke mir das auch so.',{coach:3,image:-1},co('Ich auch.')],
 ['Ja. Es steht ihm wirklich gut.',{milo:3,team:-2},st('Du hast WAS gesagt?')]]);

/* ---------- Pleite ---------- */
frage('pl5','pleite',DX,F=>['Zur Halbzeit sind die ersten Fans gegangen. Ich auch, kurz. Hunger.','Hab ich was verpasst?'],[
 ['Den besten Teil. Die Pause.',{image:3,coach:-2},co('Der Teil war auch nicht gut.')],
 ['Fünf Leute, die nicht aufgeben.',{team:3,image:-1},st('Vier. Ich hatte kurz aufgegeben.')],
 ['Nein. Ich wäre gern mitgekommen.',{image:2,team:-2},[[DX,'Es gab Hotdogs. Ich heb dir nächstes Mal einen auf.']]]]);
frage('pl6','pleite',LE,F=>['Euer Bus fährt erst in einer Stunde.','Sag mal, worüber redet man nach so einem Spiel?'],[
 ['Über alles außer Basketball.',{team:3,coach:-1},['Ihr streitet eine Stunde, ob Ananas auf Pizza gehört. Es hilft.']],
 ['Über jeden einzelnen Fehler.',{coach:3,team:-2},co('Eine Stunde wird knapp.')],
 ['Über den Bus. Er ist zu spät.',{image:2,coach:-1},['Der Busfahrer hat zugehört. Ihr wartet zwei Stunden.']]]);

/* ---------- Knapp verloren ---------- */
frage('kn5','knapp',LE,F=>['Der Coach hat am Ende seine Tafel zerbrochen.','Sag mal, war das für euch oder für ihn?'],[
 ['Für uns. Wir haben es verstanden.',{coach:3,image:-1},co('Sie war ohnehin alt.')],
 ['Der Spielzug darauf war jedenfalls kaputt.',{image:3,coach:-3},co('Vorsicht.')],
 ['Wir haben sie geklebt.',{team:3,image:-1},['Mit Tape vom Physio. Der Coach benutzt sie ab jetzt immer.']]]);
frage('kn6','knapp',WA,F=>[F.m+':'+F.gg+'. In zwanzig Jahren weiß das keiner mehr.','Hilft Ihnen das?'],[
 ['Nein. Ich weiß es dann noch.',{coach:2,image:-1},[[WA,'Ich auch. Leider.']]],
 ['Ja. Danke, Walt.',{team:2,image:-1},[[WA,'Ich wollte Sie nicht trösten. Es kam so heraus.']]],
 ['In zwanzig Jahren schreiben Sie noch darüber.',{image:3,coach:-1},[[WA,'Dann bin ich vierundneunzig. Ich mache mir eine Notiz.']]]]);
frage('kn7','knapp',LE,F=>['Nach der Sirene saßt du noch lange allein auf der Bank.','Sag mal, was macht man da?'],[
 ['Die letzte Szene, hundertmal.',{coach:3,image:-1},co('Und bei der wievielten hast du es gesehen?')],
 ['Auf den ersten warten, der sich dazusetzt.',{team:3,image:-1},st('Ich. Ich hatte Chips dabei.')],
 ['Schnürsenkel zählen. Zwei.',{image:2,coach:-1},[[LE,'Das stimmt. Ich hab nachgezählt.']]]]);
/* ---------- Serien ---------- */
frage('ss4','serieS',WA,F=>[F.serie+' Siege in Folge. Ihr Coach hat gelächelt. Ich habe Zeugen.','Wie lange hält so etwas?'],[
 ['Bis zum nächsten Training.',{coach:2,image:-1},co('Das war kein Lächeln. Die Sonne hat geblendet.')],
 ['Das müssen wir einrahmen.',{team:3,coach:-1},['In der Kabine hängt jetzt ein Foto. Unscharf, aber eindeutig.']],
 ['Solange ich treffe.',{image:3,team:-2},st('Er hat wegen MIR gelächelt.')]]);
frage('ss5','serieS',DX,F=>[F.serie+' Siege! Ich trage seitdem dasselbe Hemd!','Soll ich es waschen?'],[
 ['Bloß nicht!',{image:3,coach:-1},['Beim nächsten Interview hat Dex sehr viel Platz um sich.']],
 ['Bitte. Wir gewinnen auch so.',{coach:2,image:-1},co('Und vielen Dank von allen in Reihe 1.')],
 ['Unser Zeugwart macht das für dich.',{team:3,image:-1},['Es kommt gebügelt zurück. Dex weint fast.']]]);
frage('sn4','serieN',DX,F=>[F.serie+' Niederlagen. Mein Hund geht raus, wenn ihr spielt!','Was soll ich ihm sagen?'],[
 ['Er soll morgen drinbleiben. Wir gewinnen, versprochen.',{image:1,coach:-1},[[DX,'Er wedelt! Er glaubt dir!']],sieg],
 ['Er hat Geschmack.',{image:2,team:-2},st('Sogar der Hund? SOGAR DER HUND?')],
 ['Dass wir trotzdem jeden Tag aufstehen.',{coach:3,image:-1},co('Um halb sieben. Sag ihm das ruhig dazu.')]]);

/* ---------- Topspiel ---------- */
frage('to6','top',LE,F=>[F.gegStar+' hat dir nach dem Spiel lange die Hand geschüttelt.','Sag mal, was sagt so ein Star da?'],[
 ['„Bis bald.“ Es klang wie eine Drohung.',{image:3,coach:-1},F=>[[F.gegStar,'Es war eine.']]],
 ['Er wollte wissen, wie wir trainieren.',{coach:3,image:-1},co('Und du hast nichts gesagt. Richtig?')],
 ['Dass unser ganzes Team stark war.',{team:3,image:-1},st('Er hat MICH angeschaut dabei.')]]);
frage('to7','top',DX,F=>['Ganz Amerika hat zugeschaut! Sogar meine Mutter! Und die hasst Sport!','Grüßt du sie?'],[
 ['Hallo, Dex’ Mama! Er isst zu wenig.',{image:3,coach:-1},['Um Mitternacht hat Dex vier Anrufe in Abwesenheit. Und einen Auflauf vor der Tür.']],
 ['Nur, wenn alle mitgrüßen.',{team:3,image:-1},st('HALLO MAMA VON DEX!')],
 ['Morgen ist Training. Keine Grüße.',{coach:2,image:-2},co('Einen Gruß hätte ich erlaubt.')]]);

/* ---------- Stark, verloren ---------- */
frage('al6','allein',LE,F=>['Der Coach hat dir nach dem Spiel nur auf die Schulter geklopft.','Sag mal, was heißt das bei ihm?'],[
 ['Für ihn war das eine lange Rede.',{coach:2,image:-1},co('Ja.')],
 ['Dass morgen alle früh aufstehen.',{coach:1,team:-1},co('Er kennt mich inzwischen gut.')],
 ['Dass ich gut war. Endlich merkt er es.',{image:3,coach:-3},co('Es war eine Fliege.')]]);

/* ---------- Schwach, gewonnen ---------- */
frage('tr3','trotz',DX,()=>['Ihr gewinnt, und du triffst nur die Leute in Reihe 3!','Waren das neue Freunde?'],[
 ['Ich habe jedem ein Handtuch gebracht.',{image:3,coach:-2},['Ein Fan verkauft sein Handtuch. Ein anderer kauft es. Es ist noch feucht.']],
 ['Zum Glück können die anderen zielen.',{team:3,image:-1},st('Ich vor allem. Schreib das auf, Dex.')],
 ['Ich gehe gleich in die Halle.',{coach:3,image:-1},co('Nimm den Helm für Reihe 3 mit.')]]);
frage('tr5','trotz',WA,()=>['Ihr schwächstes Spiel seit Wochen. Und keiner redet darüber, weil Sie gewonnen haben.','Außer mir. Und?'],[
 ['Danke, dass es wenigstens einer merkt.',{coach:3,image:-1},[[WA,'Dafür bin ich da. Einen schönen Abend noch.']]],
 ['Haben Sie keine Familie?',{image:3,coach:-2},[[WA,'Doch. Die redet auch nicht darüber.']]],
 ['Meine Mitspieler wissen, was sie bei mir guthaben.',{team:3,image:-1},st('Zwei Abendessen. Mit Vorspeise.')]]);
frage('tr6','trotz',DX,()=>['Heute hat jeder getroffen, nur du nicht. Sogar der Mann mit dem Wischmopp!','Geht es dir gut?'],[
 ['Der Mann mit dem Mopp hat Talent.',{team:2,image:-1},['Er heißt Bernie. Ab jetzt wirft er in jeder Halbzeit einmal. Die Halle liebt ihn.']],
 ['Ich spare meine Treffer.',{image:3,coach:-2},co('Man kann sie nicht sparen. Ich habe nachgeschaut.')],
 ['Mir geht es gut. Meinem Wurf nicht.',{coach:2,image:-1},co('Bring ihn morgen mit. Wir sehen ihn uns an.')]]);

/* ---------- Assists ---------- */
frage('pa3','pass',WA,F=>[F.a+' Assists. Sie sehen Dinge, die andere nicht sehen.','Wie machen Sie das?'],[
 ['Ich höre hin. Irgendeiner schreit immer.',{team:3,image:-1},st('Irgendeiner? ICH schreie!')],
 ['Augen auf, Mund zu.',{coach:3,image:-1},co('So einfach ist Basketball. Und so schwer.')],
 ['Ich habe hinten auch welche.',{image:3,coach:-1},['Eine Zeitung bringt es ernsthaft als Schlagzeile: „Star mit vier Augen?“']]]);
frage('pa4','pass',LE,F=>['Nach deinem schönsten Pass heute hat der Coach geklatscht. Zweimal!','Sag mal, macht er das sonst nie?'],[
 ['Ich habe es mir im Kalender eingetragen.',{coach:2,image:-1},co('Bitte streichen. Es war einmal und ein Echo.')],
 ['Das Klatschen gehört dem, der getroffen hat.',{team:3,image:-1},st('Danke. Ich nehme es an.')],
 ['Dann passe ich nächstes Mal zum Coach.',{image:3,coach:-2},co('Ich stehe gut. Aber ich stehe draußen.')]]);

/* ---------- Rolle, Rückkehr ---------- */
frage('sta2','starter',DX,()=>['Startaufstellung, Leute! Ab jetzt wird dein Name GERUFEN! Mit Licht aus und allem!','Hast du schon einen Einlauf?'],[
 ['Einen Rückwärtssalto. Fast.',{image:3,coach:-2},co('Fast ist mein Lieblingswort. Bitte fast.')],
 ['Ich klatsche alle ab. Mehr nicht.',{team:3,image:-1},['Du brauchst vier Minuten. Du hast auch den Busfahrer abgeklatscht.']],
 ['Laufen. Ganz normal laufen.',{coach:2,image:-1},[[DX,'Er LÄUFT! Hört ihr das? Er LÄUFT!']]]]);
frage('st2','star',DX,()=>['Du bist jetzt DER Mann hier! Dein Gesicht ist auf den Eintrittskarten!','Schläfst du da noch gut?'],[
 ['Auf dem Bild hab ich die Augen zu.',{team:3,image:-1},st('Ich hab das Foto ausgesucht. Bitte schön.')],
 ['Wie ein Baby. Ein berühmtes.',{image:3,team:-2},['Am nächsten Tag liegt ein Schnuller in deinem Spind.']],
 ['Ich schlafe weniger. Ich trainiere mehr.',{coach:3,image:-1},co('Schlafen gehört zum Training. Schreib dir das auf.')]]);
frage('zu3','zurueck',WA,()=>['Während Sie weg waren, habe ich dreimal Ihren Namen falsch geschrieben.','Haben Sie es gemerkt?'],[
 ['Ich habe alle drei ausgeschnitten.',{image:3,coach:-1},[[WA,'Jetzt habe ich ein schlechtes Gewissen. Das hatte ich zuletzt 1988.']]],
 ['Ich habe nur unsere Ergebnisse gelesen.',{team:3,image:-1},st('Auch die mit meinen Punkten?')],
 ['Ich hatte Training. Mit einem Bein.',{coach:3,image:-1},co('Er war jeden Tag da. Jeden.')]]);

/* ---------- Sponsoren ---------- */
frage('sp4','sponsor',LE,F=>['Ich habe die Werbung für '+F.sp.id+' gesehen. Du lächelst elf Sekunden am Stück.','Sag mal, tut das nicht weh?'],[
 ['Bis Dienstag.',{image:3,coach:-1},co('Darum hat er am Montag so freundlich ausgesehen.')],
 ['Sie haben dreiundsechzig Versuche gebraucht.',{team:2,image:-1},st('Und ich bekomme nie eine Anfrage. Ich lächle SOFORT.')],
 ['Weniger als Sprints.',{coach:2,image:-1},co('Das können wir morgen vergleichen.')]]);

/* ---------- Tabelle ---------- */
frage('ob4','oben',LE,F=>['Ihr steht auf Platz '+F.platz+', und der Coach schaut trotzdem böse.','Sag mal, was braucht der Mann?'],[
 ['Urlaub.',{team:3,coach:-2},co('Im Juli. Vier Tage.')],
 ['Einen Rebound mehr von mir.',{coach:3,image:-1},co('Zwei.')],
 ['Der schaut nicht böse. Das ist sein Gesicht.',{image:3,coach:-1},co('Das stimmt leider.')]]);
frage('ra3','rand',LE,F=>['Noch '+(20-F.nr)+' Spiele, und ihr steht auf Platz '+F.platz+'.','Sag mal, rechnet ihr in der Kabine?'],[
 ['Der Physio rechnet. Er war gut in Mathe.',{team:3,image:-1},['Er hat sich verrechnet. Ihr seid laut seiner Tabelle Vierter in Italien.']],
 ['Nein. Gewinnen ist einfacher als rechnen.',{image:3,coach:-1},co('Beides zusammen wäre ideal.')],
 ['Der Coach hat es verboten.',{coach:3,image:-1},co('Und dann habe ich selbst die halbe Nacht gerechnet.')]],F=>F.nr<=18);
frage('ke3','keller',WA,F=>['Platz '+F.platz+'. Früher habe ich über solche Teams nur drei Zeilen geschrieben.','Geben Sie mir einen Grund für vier.'],[
 ['Wir geben trotzdem nicht auf.',{coach:3,image:-1},[[WA,'Das reicht für vier. Sogar für fünf.']]],
 ['Mich.',{image:3,team:-3},st('Und mich! Sechs Zeilen!')],
 ['Der Neue hat heute seinen ersten Korb gemacht.',{team:3,image:-1},['Der Neue schneidet die vier Zeilen aus. Er trägt sie im Schuh.']]]);
frage('ke4','keller',DX,F=>['Ich sag es, wie es ist: Platz '+F.platz+'. Wer schaut sich das noch an?','Ernsthaft, wer?'],[
 ['Du. Jeden Abend.',{image:3,coach:-1},[[DX,'Ja. Und ich hab sogar geweint. ZWEIMAL.']]],
 ['Die Leute, die uns wirklich mögen.',{team:3,image:-1},['Beim nächsten Heimspiel hängt ein Banner: „Wir sind die, die euch wirklich mögen.“']],
 ['Der Coach. Danach noch mal auf Video.',{coach:2,image:-1},co('Dreimal. Es wird nicht besser, aber ich verstehe es langsam.')]]);
/* ---------- Playoffs ---------- */
frage('ps4','poS',WA,F=>['Heute haben Sie so gespielt, als wäre es ein Dienstag im November.','Ist das ein Trick?'],[
 ['Für mich ist immer Dienstag.',{image:3,coach:-1},['Ein Fan gründet den „Club der ewigen Dienstage“. Er hat schon neunhundert Mitglieder.']],
 ['Der Coach redet auch heute wie im November.',{coach:3,image:-1},co('Der Ball ist im Frühling genauso rund.')],
 ['Mir war den ganzen Tag schlecht.',{team:3,image:-2},st('Mir auch! Seid ihr sicher, dass es nicht der Fisch war?')]]);
frage('pn3','poN',WA,F=>[F.stand+'. Ich habe Teams gesehen, die sind an so einem Abend zerbrochen.','Und Ihres?'],[
 ['Meins isst gerade zusammen.',{team:3,image:-1},['Es stimmt. Vierzehn Leute, ein Tisch, und keiner schaut auf sein Handy.']],
 ['Fragen Sie nach dem nächsten Spiel noch mal.',{coach:2,image:-1},co('Dann haben wir eine bessere Antwort.')],
 ['Ich zerbreche nicht.',{image:3,team:-2},st('Hat er „wir“ gesagt? Nein. Hat er nicht.')]],F=>F.weiter);
frage('pn5','poN',LE,F=>['Heute Abend sitzt du bestimmt noch lange wach.','Sag mal, was schaust du dir an?'],[
 ['Jeden Ballverlust. In Zeitlupe.',{coach:3,image:-1},co('Schau dir danach einen Tierfilm an. Das ist wichtig.')],
 ['Einen Film mit Hund. Aus Prinzip.',{image:2,coach:-1},['Der halbe Teamchat schaut mit. Beim Ende weinen alle. Es hilft.']],
 ['Die alten Spiele, die wir gewonnen haben.',{team:3,image:-1},st('Nimm das mit meinen Punkten. Du weißt, welches.')]]);
frage('rs4','raus',LE,F=>['Die '+F.geg+' feiern, und du hast ihnen trotzdem allen die Hand gegeben.','Sag mal, wie schwer war das?'],[
 ['Bei dreien habe ich fest gedrückt.',{image:3,coach:-1},['Einer von ihnen trägt am nächsten Tag einen Verband. Er lacht dabei.']],
 ['Es gehört dazu.',{coach:3,image:-1},co('Das hat mich mehr gefreut als mancher Sieg.')],
 ['Danach habe ich unsere umarmt. Das ging leichter.',{team:3,image:-1},st('Meine Schulter ist noch nass.')]]);
frage('rs5','raus',WA,F=>['Ich schreibe heute den letzten Bericht über Ihre Saison.','Wie soll er heißen?'],[
 ['„Fortsetzung folgt.“',{image:3,coach:-1},[[WA,'Ich bin zu alt für Fortsetzungen. Aber gut.']]],
 ['„Knapp daneben.“',{coach:2,image:-1},[[WA,'So hieß schon meine Hochzeitsrede.']]],
 ['Fragen Sie die Kabine. Alle zusammen.',{team:3,image:-1},['Es kommen vierzehn Vorschläge. Dreizehn kann er nicht drucken.']]]);
frage('we2','weiter',WA,F=>['Die '+F.geg+' sind raus. Ich hatte auf sie getippt.','Sind Sie mir böse?'],[
 ['Nein. Tippen Sie bitte weiter gegen uns.',{image:3,coach:-1},[[WA,'Wenn es hilft. Meine Quote ist ohnehin schrecklich.']]],
 ['Der Coach hat den Tipp aufgehängt.',{coach:3,image:-1},co('In Großbuchstaben. Danke dafür.')],
 ['Meine Mitspieler schon. Laufen Sie.',{team:3,image:-1},st('Ich will nur reden. Wo ist er hin?')]]);
frage('we3','weiter',DX,F=>[F.runde+' ÜBERSTANDEN! Ich umarme gerade einen fremden Mann!','Wen hast du als Erstes umarmt?'],[
 ['Den Coach. Er wurde ganz steif.',{coach:2,image:-1},co('Es kam überraschend. Es war in Ordnung.')],
 ['Den Zeugwart. Er war am schnellsten.',{team:3,image:-1},['Er ist einundsechzig. Er hat drei Ordner überholt.']],
 ['Den Ball.',{image:3,team:-1},[[DX,'Ich hab ein Foto! Der Ball schaut sehr glücklich!']]]]);
frage('we4','weiter',LE,F=>['Weiter! Und du humpelst ein bisschen.','Sag mal, muss man sich Sorgen machen?'],[
 ['Nein. Mir ist einer auf den Fuß gesprungen. Beim Jubeln.',{team:3,image:-1},st('Es tut mir sehr leid. Aber ich war so glücklich!')],
 ['Der Physio macht das schon.',{coach:2,image:-1},co('Er hat jetzt Eis, Tee und ein Verbot, Treppen zu steigen.')],
 ['Das ist mein neuer Gang.',{image:3,coach:-1},['Am nächsten Tag humpeln überall Kinder. Die Eltern sind verwirrt.']]]);

/* ---------- Neues Team ---------- */
frage('nt6','neuteam',LE,F=>['Dein erstes Training mit den '+F.team+'!','Sag mal, was war anders als sonst?'],[
 ['Ich habe mich zweimal verlaufen.',{team:3,image:-1},['Beim zweiten Mal standst du in der Damendusche. Leer, zum Glück.']],
 ['Der Coach redet leiser. Alle hören besser zu.',{coach:3,team:-1},co('Das merkt sonst keiner. Danke.')],
 ['Ich war der Beste.',{image:3,team:-3},st('Es war Aufwärmen.')]]);

/* ---------- Vor der Saison ---------- */
frage('va6','start',WA,()=>['Sie wollten sich Ihre Wut bis zum Herbst aufheben. Es ist Herbst.','Haben Sie sie noch?'],[
 ['Frisch wie am ersten Tag.',{image:3,team:-1},[[WA,'Dann stelle ich mich ein Stück weiter weg.']]],
 ['Ich habe sie im Kraftraum gelassen.',{coach:3,image:-1},co('Zwei Geräte sind kaputt. Es war also viel.')],
 ['Weg. Das Grillen mit dem Team hat geholfen.',{team:3,image:-1},st('Er hat elf Würste gegessen. Voller Wut.')]],F=>F.sagte('rs1',0));
frage('va7','start',LE,()=>['Nach dem Aus hast du gesagt: Nächstes Jahr werde ich besser.','Sag mal, bist du es?'],[
 ['Ja. Schau zu.',{image:3,coach:-1},[[LE,'Mach ich. Ich hab schon das ganze Jahr frei gehalten.']]],
 ['Fragen wir den Coach im Winter.',{coach:3,image:-1},co('Ich habe es mir notiert. Es steht auf Seite eins.')],
 ['Wir sind es alle.',{team:3,image:-1},st('Ich konnte ja nicht mehr viel besser werden. Hab es trotzdem versucht.')]],F=>F.sagte('rs2',2));
frage('va8','start',DX,()=>['Ich sollte dich im Sommer noch mal fragen. Jetzt ist Herbst. Ich hatte Urlaub.','Also: Willst du hier noch bleiben?'],[
 ['Ja. Sonst wäre ich nicht hier.',{team:3,image:-1},['In der Kabine hängt ein Zettel: „Er bleibt!“ Mit Datum.']],
 ['Wenn wir gewinnen, gern.',{image:3,team:-2},st('Dann gewinnen wir halt. Meine Güte.')],
 ['Wie war dein Urlaub?',{coach:1,image:-1},[[DX,'SCHÖN, ich hab einen Tintenfisch gesehen! Moment. Hey!']]]],F=>F.sagte('ke1',2));
frage('va9','start',LE,F=>['Letzte Saison warst du der wertvollste Spieler der Liga.','Sag mal, wo steht die Trophäe?'],[
 ['Auf dem Kühlschrank. Neben den Bananen.',{image:3,coach:-1},['Eine Firma bietet dir viel Geld für die Bananen.']],
 ['Sie wandert. Jede Woche bei einem anderen.',{team:3,image:-1},st('Bei mir war sie am saubersten. Und am längsten.')],
 ['Im Keller. Es geht wieder bei null los.',{coach:3,image:-2},co('Im Keller. Bitte lüften.')]],F=>F.mvpVor);
frage('va10','start',WA,F=>[F.mvpName+' ist wertvollster Spieler geworden. Nicht Sie.','Hat Ihnen jemand Bescheid gesagt?'],[
 ['Dieses Jahr sage ich ihm Bescheid.',{image:3,team:-1},[[WA,'Das drucke ich. Er liest mich, glaube ich.']]],
 ['Er war besser. Letztes Jahr.',{coach:3,image:-1},co('Zwei kurze Sätze. Beide richtig.')],
 ['Ich will lieber den großen Pokal.',{team:3,image:-1},st('Den für alle. Den mit genug Griffen.')]],F=>F.mvpName&&F.rolle==='Star');
frage('va11','start',DX,F=>['LeBaron sagt, das wird seine letzte Saison! Schon wieder!','Glaubst du ihm?'],[
 ['Ich habe schon drei Abschiedsgeschenke gekauft.',{image:3,team:-1},[['LeBaron','Der Toaster war super. Danke noch mal.']]],
 ['Ja. Man muss ihm glauben. Er ist so groß.',{team:2,image:-1},[['LeBaron','Danke. Endlich einer.']]],
 ['Ich will so lange spielen wie er.',{coach:3,image:-1},co('Dann iss bitte dein Gemüse.')]],F=>F.leb&&F.jahr>=4);
frage('va12','start',WA,F=>['Ihre '+F.jahr+'. Saison. Ich war bei Ihrem ersten Spiel dabei.','Was würden Sie dem Jungen von damals sagen?'],[
 ['Kauf weniger Schuhe.',{image:3,coach:-1},[[WA,'Das hätte ich ihm damals auch gesagt.']]],
 ['Hör auf den Coach. Er hat meistens recht.',{coach:3,image:-2},co('Meistens?')],
 ['Merk dir die Namen. Sie werden dir fehlen.',{team:3,image:-1},['Am Abend klingelt dein Handy. Es sind fünf alte Mitspieler. Auf einmal.']]],F=>F.jahr>=8&&F.her!=='comeback');

/* ---------- Neue Stars, Bestenliste, Pokal, MVP ---------- */
frage('ns2','stern',WA,F=>[F.neuS.name+' ist jung, schnell und hungrig.','Wie lange können Sie ihn noch aufhalten?'],[
 ['Fragen Sie ihn, wie lange er das noch aushält.',{image:3,coach:-1},[[WA,'Das mache ich. Sofort. Bleiben Sie stehen.']]],
 ['Allein gar nicht. Zusammen schon.',{team:3,image:-1},st('Ich nehme ihn links. Er nimmt ihn rechts. Und hinten beten wir.')],
 ['Ich habe mir jedes Spiel von ihm angeschaut.',{coach:3,image:-1},co('Er hat sogar Fragen gestellt. Gute.')]]);
frage('ns4','stern',LE,F=>[F.neuS.name+' und du, zum '+(F.neuS.n)+'. Mal gegeneinander.','Sag mal, wird das langsam eine Freundschaft?'],[
 ['Wir reden kein Wort. Es ist wunderbar.',{image:3,coach:-1},['Im Netz gibt es schon ein Lied über euch. Es hat auch keinen Text.']],
 ['Ich freue mich jedes Mal auf ihn.',{coach:2,image:-1},co('Das merkt man. Du kommst dann pünktlich.')],
 ['Freunde habe ich in meiner Kabine.',{team:3,image:-1},st('Er hat mich angeschaut. Ich bin gemeint.')]],F=>F.neuS.n>=3);
frage('le1','leg',WA,F=>['Sie haben '+F.legN+' überholt. Den habe ich noch spielen sehen.','Wissen Sie, wie gut der war?'],[
 ['Darum bin ich heute so stolz.',{coach:2,image:-1},[[WA,'Er hat vorhin angerufen. Er ist auch stolz. Er würde es nie zugeben.']]],
 ['Gut. Aber jetzt ist er hinter mir.',{image:3,coach:-2},[[WA,'Eines Tages sagt das einer über Sie. Und ich schreibe es auf.']]],
 ['Dahinter stecken sehr viele gute Pässe zu mir.',{team:3,image:-1},st('Ich will meinen Namen auch auf der Liste. Klein. Darunter.')]]);
frage('le2','leg',DX,F=>[F.legN+' ÜBERHOLT! Mein Vater hatte sein Poster!','Hängt er jetzt dich auf?'],[
 ['Er soll beide hängen lassen.',{coach:2,image:-1},[[DX,'Mein Vater nickt. Er sagt, du bist erzogen.']]],
 ['Ich schicke ihm eins. In Lebensgröße.',{image:3,team:-1},['Dex’ Vater hat jetzt keine Aussicht mehr aus dem Fenster.']],
 ['Eins vom ganzen Team, bitte.',{team:3,image:-1},st('Ich bin der Große links. Der Schöne.')]]);
frage('pk1','pokalS',LE,F=>[F.top==='Pokalfinale'?'Pokalsieger! Der Pokal hat schon eine Delle.':'Ihr steht im Pokalfinale!',F.top==='Pokalfinale'?'Sag mal, wer war das?':'Sag mal, wer hat in der Kabine am lautesten geschrien?'],[
 ['Unser Star. Eindeutig.',{team:-1,image:2},st('Es gibt keine Beweise. Es gibt nur Zeugen.')],
 ['Der Coach.',{team:3,coach:-1},co('Ich war sehr erleichtert. Man darf das einmal im Jahr.')],
 ['Morgen ist trotzdem Training.',{coach:3,image:-1},co('Um elf. Ausnahmsweise.')]]);
frage('pk3','pokalN',DX,F=>['Raus aus dem Pokal! Ich hatte schon den Hut mit Glitzer auf!','Was mach ich jetzt mit dem Hut?'],[
 ['Aufheben. Nächstes Jahr brauchst du ihn.',{image:3,coach:-1},[[DX,'Er kommt in den Schrank! Neben die anderen vier!']]],
 ['Schenk ihn unserem Physio.',{team:3,image:-1},['Der Physio massiert jetzt mit Glitzerhut. Es glitzert überall.']],
 ['Wir haben gerade andere Sorgen.',{coach:2,image:-2},co('Zum Beispiel unsere Defense.')]]);
frage('pk2','pokalS',WA,F=>[F.top==='Pokalfinale'?'Sie haben den Pokal eben fallen lassen. Ich habe es gehört.':'Im Finale stehen Sie. Vor der Saison hat das keiner geschrieben. Ich auch nicht.',F.top==='Pokalfinale'?'Lag das am Gewicht?':'Wollen Sie eine Entschuldigung?'],[
 ['Ja. Gern schriftlich.',{image:3,coach:-1},[[WA,'Auf Seite neun, unten links. Kleiner geht es nicht.']]],
 ['Das war unser Center.',{image:1,team:-2},st('Er sagt, das warst du. Er sagt es sehr laut.')],
 ['Fragen Sie den Coach. Der wusste es.',{coach:3,image:-1},co('Ich wusste gar nichts. Aber danke.')]]);
frage('pk5','pokalS',DX,F=>[F.top==='Pokalfinale'?'POKALSIEGER! Ich hab meine Schuhe in die Menge geworfen!':'FINALE! Ich hab meine Schuhe in die Menge geworfen!','Leihst du mir deine?'],[
 ['Klar. Größe 49.',{image:3,en:-1},['Dex fährt in deinen Schuhen nach Hause. Er muss zweimal anhalten, weil sie auf beide Pedale passen.']],
 ['Nimm die vom Star.',{team:-1,image:2},st('Wo sind meine Schuhe?')],
 ['Die brauche ich noch.',{coach:3,image:-1},co('Richtig. Morgen um zehn.')]]);
frage('pk4','pokalN',LE,()=>['Im Pokal ist Schluss.','Sag mal, was hat der Coach in der Kabine gesagt?'],[
 ['Nichts. Das war das Schlimme.',{coach:-1,team:2},co('Ich habe gezählt. Bis vierhundert.')],
 ['Dass wir jetzt mehr Zeit für die Liga haben.',{coach:2,image:-1},['In der Kabine hängt am nächsten Tag ein neuer Trainingsplan. Er hat zwei Seiten.']],
 ['Das bleibt in der Kabine.',{team:3,image:-2},st('Danke. Es war auch ein Schimpfwort dabei.')]]);
frage('pk6','pokalN',WA,()=>['Ein Spiel, und der Pokal ist weg. Ich mag diesen Wettbewerb. Er ist ehrlich.','Mögen Sie ihn auch noch?'],[
 ['Nächstes Jahr wieder.',{image:2,coach:-1},[[WA,'Das schreibe ich mir auf. Ich hebe alles auf.']]],
 ['Heute war ich nicht gut genug.',{coach:3,image:-2},co('Das waren mehrere. Aber er hat es gesagt.')],
 ['Wir haben zusammen verloren.',{team:3,image:-1},st('Er hat mir danach sein Handtuch gegeben. Es war nass.')]]);
frage('mv1','mvp',WA,F=>['Man nennt Ihren Namen, wenn es um den wertvollsten Spieler geht.','Haben Sie eine Rede?'],[
 ['Seit ich neun bin.',{image:3,coach:-1},['Die Rede lag jahrelang unter deinem Bett. Milo hat sie damals mitgeschrieben.']],
 ['Nein. Der Coach würde sie kürzen.',{coach:2,image:-1},co('Auf „Danke“. Ja.')],
 ['Sie beginnt mit vierzehn Namen.',{team:3,image:-1},st('In welcher Reihenfolge?')]]);
frage('mv2','mvp',DX,F=>['MVP! MVP! Ich üb schon mal das Rufen!','Wer kann dir das noch wegschnappen?'],[
 ['Meine Mitspieler, wenn sie so weitermachen.',{team:3,image:-1},st('Moment. Kann man das noch beantragen?')],
 ['Keiner.',{image:3,coach:-2},co('Ein schlechter Monat. Der kann es immer.')],
 ['Ich selbst, wenn ich nachlasse.',{coach:3,image:-1},co('Dann lassen wir es lieber.')]]);

/* ---------- Gerüchte ---------- */
frage('ge13','geruecht',DX,F=>['Dein Hund hat jetzt eigene Fans! Er heißt '+F.hund+', oder?','Stimmt es, dass er besser verteidigt als du?'],[
 ['Er beißt sich eben fest.',{image:3,coach:-1},co('Er ist auch pünktlicher.')],
 ['Er darf leider nicht mitspielen.',{coach:2,image:-1},co('Ich habe die Regeln geprüft. Leider.')],
 ['Das Team liebt ihn mehr als mich.',{team:3,image:-1},st('Er hört zu. Er widerspricht nicht. Er ist perfekt.')]],F=>!!F.hund);
frage('ge14','geruecht',LE,F=>['Du fährst einen Supersportwagen. Der Parkplatz hier hat Schlaglöcher.','Sag mal, wie kommst du da durch?'],[
 ['Sehr langsam. Kinder überholen mich.',{team:3,image:-1},st('Zu Fuß. Ich habe ihn zu Fuß überholt.')],
 ['Mit Schwung.',{image:3,coach:-2},co('Das war also der Lärm.')],
 ['Gar nicht. Ich parke vorn und laufe.',{coach:3,image:-2},co('Vierhundert Meter. Jeden Tag. Ich mag dieses Auto.')]],F=>F.auto==='super');
frage('ge15','geruecht',DX,F=>['Du verdienst Millionen und kommst mit DIESEM Auto? Das hat eine Wäscheklammer am Auspuff!','Ist das Absicht?'],[
 ['Die Klammer ist neu.',{image:3,coach:-1},['Am nächsten Tag klemmen überall in der Stadt Wäscheklammern an Autos.']],
 ['Es fährt. Meistens. Bergab.',{team:2,image:-1},st('Ich habe schon dreimal geschoben. Es ist ein tolles Training.')],
 ['Es erinnert mich daran, wo ich herkomme.',{coach:3,image:-1},co('Und daran, früh genug loszufahren.')]],F=>F.auto==='rost'&&F.jahr>=2);
frage('ge17','geruecht',WA,F=>['Auf Ihrem alten Freiplatz spielen wieder Kinder. Man sagt, das war Ihr Geld.','Stimmt das?'],[
 ['Es war mein Geld, aber ihr Platz.',{image:3,coach:-1},[[WA,'Ich war dort. Ein Mädchen hat mich ausgespielt. Ich bin vierundsiebzig.']]],
 ['Ein paar Bretter. Mehr nicht.',{coach:3,image:-2},co('Die Kinder erzählen es anders.')],
 ['Das halbe Team hat mitgeschraubt.',{team:3,image:-1},st('Ich habe die Musik ausgesucht. Auch das ist Arbeit.')]],F=>F.fp>=1);
frage('ge20','geruecht',WA,F=>['Ich beobachte Sie seit Jahren. Beim Freiwurf bewegen sich Ihre Lippen.','Was sagen Sie da?'],[
 ['Einkaufslisten.',{image:3,coach:-1},['Beim nächsten Freiwurf ruft die ganze Halle: „MILCH! EIER!“']],
 ['Was mir der Coach beigebracht hat.',{coach:3,image:-1},co('Ich habe nur gesagt: atmen.')],
 ['Den Namen von dem, der den Rebound holt.',{team:3,image:-1},st('Er sagt meinen. Immer. Ich habe es gesehen.')]],F=>F.jahr>=3);
frage('ge21','geruecht',LE,F=>['Ihr habt in der Kabine eine Kasse für Verspätungen.','Sag mal, wer zahlt am meisten?'],[
 ['Unser Star. Er hat ein Abo.',{image:2,team:-1},st('Große Auftritte brauchen Zeit.')],
 ['Der Coach. Er kam einmal eine Minute zu spät.',{team:3,coach:-2},co('Vierzig Sekunden. Ich habe trotzdem gezahlt.')],
 ['Ich. Aber von dem Geld gibt es Kuchen.',{team:3,image:-2},['Seitdem hoffen alle, dass du verschläfst.']]]);
frage('ge23','geruecht',WA,F=>['Bei den Leuten kommen Sie gerade nicht gut an.','Woran liegt das?'],[
 ['Vielleicht an Ihren Artikeln.',{image:-1,team:2},[[WA,'Vielleicht. Ich nehme mir das zu Herzen. Bis morgen.']]],
 ['Sie kennen mich noch nicht. Kommt noch.',{image:3,coach:-1},['Du bleibst nach dem Training und unterschreibst zwei Stunden lang. Es sind dreißig Leute.']],
 ['Ich will Spiele gewinnen, keine Umfragen.',{coach:3,image:-2},co('Beides wäre auch erlaubt.')]],F=>F.image<=40);
frage('ge24','geruecht',LE,F=>['Dein Team hat dich zum besten Mitspieler gewählt. Heimlich. Ich weiß es trotzdem.','Sag mal, was machst du anders?'],[
 ['Ich verliere beim Kartenspielen.',{team:2,image:-1},st('Jedes Mal! Ich habe mir davon einen Fernseher gekauft.')],
 ['Keine Ahnung. Aber ich rahme es ein.',{image:3,coach:-1},['Der Stimmzettel hängt jetzt neben deiner Tür. Mit vierzehn Unterschriften.']],
 ['Ich mache, was der Coach sagt. Nur lustiger.',{coach:2,image:-1},co('„Lustiger“ hatten wir nicht besprochen.')]],F=>F.teamW>=80);
frage('ge25','geruecht',WA,F=>['Ihre Geduld auf der Bank ist bemerkenswert.','Oder schlafen Sie?'],[
 ['Mit offenen Augen. Das ist die Kunst.',{image:3,coach:-2},co('Dann wecke ich dich jetzt öfter.')],
 ['Ich lerne von denen, die spielen.',{coach:3,image:-1},co('Er sagt mir manchmal Dinge, die ich nicht gesehen habe.')],
 ['Von dort höre ich die besten Witze.',{team:3,image:-1},['Der dritte Ersatzcenter verbeugt sich. Sein Witz war über Walt.']]],F=>F.rolle==='Bank');
frage('ge29','geruecht',LE,F=>['LeBaron hat gesagt, du erinnerst ihn an ihn selbst. In jung.','Sag mal, was antwortest du?'],[
 ['Ich bin gerührt. Und ich fühle mich alt.',{team:2,image:-1},[['LeBaron','Alt? Ich kann dir da einen guten Physio empfehlen. Vier.']]],
 ['Dann werde ich ja richtig gut.',{image:3,coach:-1},[['LeBaron','Mit fünfundzwanzig war ich schon weiter. Aber nett.']]],
 ['Er soll mir sagen, was er frühstückt.',{coach:3,image:-1},['Am Abend bekommst du eine Liste. Sie hat vier Seiten.']]],F=>F.leb&&F.jahr>=2);
frage('ge30','geruecht',DX,F=>['Bei euch in der Halle spukt es! Der Hausmeister hört nachts einen Ball!','Warst du das?'],[
 ['Vielleicht. Vielleicht war es auch der Geist.',{image:3,coach:-1},['Am nächsten Abend stehen vierzig Leute mit Taschenlampen vor der Halle.']],
 ['Ja. Ich konnte nicht schlafen.',{coach:3,image:-1},co('Nächstes Mal bitte mit Licht.')],
 ['Das war unser Center. Er übt Freiwürfe.',{team:2,image:-1},st('Der Geist trifft besser.')]]);
frage('ge31','geruecht',WA,F=>['Sie waren '+(['','einmal','zweimal','dreimal'][F.titel]||F.titel+' Mal')+' Meister. Manche hören dann innerlich auf.','Und Sie?'],[
 ['Ich habe noch Platz im Regal.',{image:3,coach:-1},[[WA,'Regale kann man anbauen. Ich habe nichts gesagt.']]],
 ['Ich habe Angst davor. Darum trainiere ich.',{coach:3,image:-2},co('Das ist die ehrlichste Antwort seit Jahren.')],
 ['Drei hier haben noch keinen. Für die spiele ich.',{team:3,image:-1},['Einer von den dreien sagt nichts. Er holt nur zwei Bälle.']]],F=>F.titel>=1&&F.jahr>=3);

/* Aus jeder Frage wird eine Szene wie in story.js */
const fakten=K=>{ const F=X.um.fakten(K),c=F.college,v=F.vor; F.col=c&&c.sp?c.box.pkt/c.sp:0; F.colT=F.col.toFixed(1).replace('.',','); if(v){ F.vorR=v.po?X.nba.RUNDEN[v.po.runde-1]:''; F.altTeam=X.nba.team(v.team).name; F.vorT=(v.sum.sp?v.sum.box.pkt/v.sum.sp:0).toFixed(1).replace('.',','); } const T=X.lg.rangliste(K); F.rang=T.findIndex(q=>q.ich)+1; F.erster=T[0]?T[0].name:''; return F; };
for(const q of L) S0.SZENEN[q.id]={wer:'Interview',text:K=>q.q(fakten(K)).map(t=>[q.r,t]),wahl:q.a.map(a=>({t:K=>auf(a[0],fakten(K)),e:a[1],echo:K=>auf(a[2],fakten(K)),vers:a[3]?K=>auf(a[3],fakten(K)):null}))};
X.fragen=L; X.fakten=fakten;
if(node) module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
