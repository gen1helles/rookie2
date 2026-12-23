# Rookie: Legacy – Entwicklungsnotizen
Bis 0.6 „Rookie 2“. Repo, Webadresse und Speicherschlüssel heißen weiter rookie2.
Basketball fürs Handy (Hochformat, Android). Vorbilder: New Star Soccer (Karriere), NBA 2K (Shot-Meter), Sprössling (Joystick).
Artifact „Rookie 2: Freiplatz“: https://claude.ai/artifact/C5nJLnTnkmKnosQZP1rNZN (öffentlich geteilt: keine privaten Notizen darin ablegen)

## Stand: Prototyp 0.16.2 (23.12.2026), TEST 1 läuft nebenher
Neu in 0.16.2: **Zeitraffer mit Blitzszenen** (Auftrag Lukas, 23.12.). Statt der dribbelnden Figur laufen bis zu drei kurze Szenen. Abschnitt „Form, Zeitraffer, Bewertung“. Nur Darstellung: 720 Spiele mit gleichem Zufall wie 0.16.1 enden gleich. `FORMAT` bleibt 4 (279 alte Stände geprüft).
0.16.1: **Erster Start umgebaut** (Lukas' Rückmeldung zu 0.15): Titelbildschirm, Match bis 11 mit Tutorial, danach die Wahl, viel weniger Text bis zum ersten College-Spiel. Abschnitt „Einstieg und Übungen“. Dazu ein Fehler behoben: Story-Bilder waren unten abgeschnitten, dahinter sah man das Spielfeld. `FORMAT` bleibt 4.
0.16.0: **Teilen-Karte und große Momente** (Punkte 7 und 11 aus dem Auftrag „Freunde-Version“). Abschnitt „Teilen-Karte und große Momente“. `FORMAT` bleibt 4, Spiellogik unverändert.
0.15.0: **Einstieg für neue Spieler** (Punkte 1, 8, 9, 10 aus dem Auftrag „Freunde-Version“). Erstes Spiel ohne Menü, Vorschau beim Teilen, Startbild, Ton-Knopf, Kacheln nach und nach, Übungsszenen und Seite „Moves“. Abschnitt „Einstieg und Übungen“. `FORMAT` bleibt 4 (257 alte Stände geprüft), die Spiellogik ist bei gleichem Zufall Schritt für Schritt dieselbe wie in 0.14.
0.14.0: **Nichts geht verloren, Fehlersuche** (Punkte 3 und 4 aus dem Auftrag „Freunde-Version“). Pause bei Anruf und App-Wechsel, Zurück-Geste, Neustart mitten in der Szene, Affentest. Abschnitt „Nichts geht verloren“. `FORMAT` bleibt 4, Stände seit 0.7 laufen weiter (412 Stände aus 23 Versionen geprüft).
0.13.1: **Geld zwischen den Spielen** (Lukas: „jetzt“). Vor jedem Spiel einkaufen und Betreuer ändern (Kachel „Zuhause“), jederzeit in den Freiplatz einzahlen, ein Sparziel, keine Grenze für große Käufe. Abschnitte „Verträge, Geld, Zuhause“ und „Freiplatz und Sommer“. `FORMAT` bleibt 4, alte Stände laufen weiter.
0.13.0: **Look und Atmosphäre.** Jede Halle sieht anders aus, das Publikum wächst mit der Bekanntheit, Playoffs und Finale wirken größer, Freiplatz und Zuhause folgen Tages- und Jahreszeit, Bildschirme gleiten ineinander. Abschnitt „Look und Atmosphäre“. Regeln, Schwierigkeit und `FORMAT` 4 unverändert, laufende Spiele gehen weiter.
0.12.0: **Fünf neue Aktionen, Mitspieler und Gegner mit echten Spielzügen, besondere Lagen, Stars mit eigenem Stil.** Abschnitte „Aktionen und Stile“, „Zusammenspiel“, „Lagen im Spiel“. Keine neuen Knöpfe. `FORMAT` bleibt 4, laufende Spiele gehen weiter.
0.11.1: **Startbildschirm mit Kacheln „Mein Leben“ und ein unübersehbarer Pokal** (Lukas: zu viel war unter „Meine Stats“ versteckt, der Pokal ging an ihm vorbei). Abschnitte „Texte und Bildschirme“ und „Blöcke und Pokal“. `FORMAT` bleibt 4, laufende Saisons gehen weiter, auch zwischen Halbfinale und Finale.
0.11.0: **Spielgefühl.** Vibration, Korb mit beweglichem Netz, Ring und Brett, Zeitlupe und Wiederholung beim Siegwurf, Jubelgesten. Abschnitt „Spielgefühl“. Dazu Lukas' erste Rückmeldung zu 0.10.7 (Szenen in jedem Viertel, Viertelbalken, Horn, Shot Clock, Bewertung bei großer Statistik) und eine Anleitung zum Installieren für neue Spieler. `FORMAT` bleibt 4, laufende Spiele gehen mit der alten Aufteilung zu Ende.
0.10.7: **Ereignisse, eine Geschichte pro Saison und Spiele mit besonderer Lage**, Abschnitt „Lebendige Saison“. Der Fastbreak beginnt in fünf Lagen, und die Verteidiger verhalten sich verschieden. Neu in den Einstellungen: **„Testdaten kopieren“** (`daten.js`), Lukas fügt den Text im Chat ein. Alte Stände laufen weiter, `FORMAT` bleibt 4.
0.10.6: **Die eigene Leistung zählt sichtbar.** Abschnitt „Form, Zeitraffer, Bewertung“. Dazu deutlichere Haltungen der Gegner-Defense, Überschriften, die allein verraten, worum es geht (All-Star-Wahl mit beiden Conferences), und ein MVP-Rennen, das zu Ranglisten und All-Stars passt. `FORMAT` ist jetzt 4: Bisherige Bewertungen werden einmal umgerechnet (`NOTEN.um`), laufende Spiele gehen weiter.
0.10.5.1: „Weiter“ vor den Playoffs reagiert wieder. Seitdem gibt es `dev/test_klick.py`.
Neu in 0.10.5: **Geld und Einkaufen nach jedem Block, Pokal, Blockziel, Schonen.** Abschnitt „Blöcke und Pokal“. Das Bild hinter der Karte vor einem Abschnitt ist genau die Szene, mit der es losgeht. Das Quietschen der Schuhe ist weg (Lukas: „schrecklich“, übriger Klang „alles super“). Alte Stände laufen weiter, `FORMAT` bleibt 3.
0.10.4 Klang. 0.10.3.1: Zwei offene Fenster laden sich nicht im Kreis, das ältere geht ins Hauptmenü („Hier weiterspielen“); ein Update lädt höchstens alle 10 Minuten von selbst neu (`selten` in app.js). Test: `python3 dev/test_fenster.py`. 0.10.3 Markenzeichen, Defense, Fastbreak, eigener Schuh. 0.10.2 Freiplatz und Sommer. 0.10.1 Trades. 0.10.0 Sicherung, Karriereende, Auszeichnungen.
0.9.5/0.9.6 Weiterspielen auf dem Freiplatz. 0.9.4 leichterer Einstieg (`neustart` in nba.js). 0.9.3 aufgeräumte Oberfläche. 0.9.2 drei Spielstände. 0.9.1 Verträge und Geld. 0.9.0 Beziehungen. 0.8.x NBA, Szenen ohne Ball, Werfen. 0.7 College und App, Name „Rookie: Legacy“ (kurz „Rookie“, Lukas will die „2“ nicht mehr).

### Freies Spiel
Ganze Partien: Offense und Defense im Wechsel, Spielzeit 3 bis 5 Minuten (Regler „Minuten“, Start 4). Dazu „Offense üben“ und „Defense üben“ mit je 10 Angriffen. Lukas steuert immer nur den eigenen Spieler. Sechs Gegnerteams, vier Stufen (Rookie 10, Profi 30, All-Star 60, Legende 90, **vorläufig**), Statistik über mehrere Spiele.
Steuerung: Joystick (mitlaufend, 6 px Totzone, voll ab 20 px). Offense: Wurf halten/loslassen, antippen = Pump Fake, Mitspieler antippen oder vom Wurf-Knopf wischen = Pass, Screen-Knopf (mit Ball: rufen, ohne Ball: selbst stellen). Defense: derselbe große Knopf ist je nach Lage Steal, Block oder Rebound.

Seit 0.6:
- **Eigene Screens:** Hat ein Mitspieler den Ball (oder ist der Pass unterwegs), stellt der Screen-Knopf einen Screen für ihn. Er wartet, ein blauer Ring zeigt den Platz neben seinem Verteidiger, dort steht man automatisch. Danach entscheidet der Mitspieler selbst.
- Freiwurf aus dem Stand, nur die Fersen heben sich.
- Wurfwerte Korbleger & Dunk, Midrange (auch Freiwürfe) und Dreier statt Layup und Wurf. Alte Spielstände werden übernommen.
- Halle nur noch 5 gegen 5.
- Ruckler: gleichmäßige Bewegung bei jeder Bildrate, weniger Speichermüll, die Schärfe wird nur noch zwischen zwei Angriffen angepasst.

Seit 22.12.2026 online über GitHub Pages: https://gen1helles.github.io/rookie2/ (jeder Merge in `main` erscheint dort automatisch).

## Sprachregel (Lukas, 22.12.2026)
**Die Oberfläche ist deutsch. Englisch sind nur gängige, coole Basketballbegriffe, wo sie passen:** Offense, Defense, Steal, Block, Rebound, Assist, Dunk, Layup, Crossover, Ankle Breaker, Pump Fake, Screen, And-One, Tip-Off, Check Ball, Reach-In Foul, Shot Clock. Nicht: „You : Opp“, „Win/Loss“, „Practice“, „Stats“, „open“, „Early/Late“.

## Entscheidungen aus Lukas' Feedback (0.1 bis 0.5)
- **Laufgefühl und Grafik nicht verändern.** Halle ist 5 gegen 5, Freiplatz 3 gegen 3.
- Er steuert nur seinen eigenen Spieler und verteidigt selbst. Mitspieler verteidigen mal gut, mal schlecht und passen oft zurück: so lassen.
- Crossover-Timing nicht anzeigen und nicht erklären. Rebound-Hinweis klein halten, auf keinen Fall zu leicht.
- Fehlversuche bei Steal und Block spürbar, aber nicht hart bestrafen. Steal spammen darf keine Strategie sein.
- Wenig Pop-ups. Partie 3 bis 5 Minuten. Dunks so häufig lassen.
- Karriere: Fortschritt, eigene Heldengeschichte, echte Folgen. Drive mit Pass nach außen testet er noch.
- Nach der College-Saison (0.7): Spielgefühl und Optik „absolut klasse“, Spiellänge gut (3 bis 4 Minuten), hochgerechnete Statistik realistisch. Er traf zu leicht. Ab Spiel 7 wurde es eintönig, dagegen helfen Szenen ohne Ball und Spielzüge.
- Er will Überraschungen, auch beim Mitentwickeln: nie ankündigen, auch nicht in Versionshinweisen.

## Werfen (seit 0.8.2)
- Grün trifft immer, die Schwierigkeit steckt in der Breite des Feldes (`FELD` in sim.js). Ziele von Lukas bei Wert 50, frei / bedrängt: Dreier 45 / 20 %, Midrange 55 / 30 %, am Korb 75 / 45 %. Gemessen mit `node dev/wurf_test.js`: 46 / 22, 56 / 31, 77 / 49 %.
- **Timing:** Das gilt für einen Daumen mit 15 ms Streuung. Das Spiel misst die ersten 30 eigenen Würfe, danach steht der Wert fest und das Feld wird im gleichen Verhältnis breiter oder schmaler (`TIMING`, `messen` in spiel.js, `takt` in der Sim). Bis dahin gilt ein Startwert von 30 ms. Neu messen nur in den Einstellungen.
- Alle Abzüge zusammen (Gegner, Lauf, Dribbling, Entfernung, Müdigkeit, Verletzung) nehmen höchstens 40 % (`FELD.hoechst`). Knapp neben Grün geht der Ball manchmal rein (`FELD.gelb`), am Korb öfter als draußen.
- Nach einem Pass ist das Feld größer, direkt nach einem Crossover kleiner. Freier Dunk trifft immer. Das Meter braucht beim Layup 0,61 s bis zur Mitte, der Wert ändert nur die Feldgröße.
- Das Feld ist schmaler als ein Schritt der Logik: `press(vor)` und `release(vor)` bekommen deshalb die genaue Zeit der Berührung (`genau` in spiel.js).
- Blocks (`BLOCK`): von bedrängten Würfen nah 12 %, Midrange 5 %, Dreier 2 %. Nur der nächste Verteidiger kann blocken.
- Ankle Breaker (`ANKLE`): Jeder weitere im selben Spiel klappt seltener (`anks`). Ein Crossover mit gutem Timing bringt immer mindestens einen Schritt Vorsprung. Milo und Stars sind einzeln stärker als ihr Team (`plus`).
- **Vorteil** (`VOR` in karriere.js, `VORTEIL` in sim.js): Jeder dritte eigene Angriff beginnt mit einem Vorteil: Gegenspieler kommt zu spät, steht weit weg oder ist zu groß und langsam. Mindestens 4 eigene Angriffe pro Spiel.
- **Selbst ausgespielt** (`STURZ` in sim.js, `p.sturz`): stolpern, rücklings hinfallen, sitzen, aufstehen, 1,3 s, dazu Raunen der Halle.

## Weiterspielen (seit 0.9.5, nur Partie auf dem Freiplatz)
`fluss.js`, Stellwerte `FL`, `new Sim({fluss:true})`, nur 3 gegen 3. Für das Turnier in 0.10 dieselbe Option setzen.
- Ballgewinn (Defensiv-Rebound, Steal, abgefangener Pass) ruft `verloren()` statt `end()`: Am Ende des Schritts tauscht `wechsel()` O und D im selben Sim, alle laufen von ihrer Stelle weiter. A, B und `hero` bleiben gleich, `sim.def` kippt. Ereignis `wechsel` (`war` = Seite davor), `drehung()` in spiel.js zieht Seite, Knöpfe und Anzeige nach.
- `raus` = Ball muss noch hinter die Dreierlinie, bis dahin kein Wurf und kein Screen. Die Linie leuchtet nur, wenn Lukas' Team heraus muss. Mitspieler (beider Teams) passen zu Lukas oder zu einem anderen, der draußen frei steht oder gerade dort ankommt (`rausPass`, Werte `FL.pass`, Lukas hat Vorrang). Kommt gleich einer an, warten sie bis 1 s, sonst dribbeln sie selbst heraus. Wer draußen den Ball hat, wartet kurz auf den Ballführer (`auf`). Holt ein Mitspieler den Ball, bieten sich alle draußen an. Testspieler: Mitspieler dribbeln noch in rund 15 % heraus (0.9.5: 38 %). Beim Gegner bringt ein Guard den Ball selbst, der Große passt.
- Neue Plätze (`stell`): Aufstellung mit den kürzesten Wegen, nicht im Weg des Ballführers. Gegenspieler (`gegen`): kürzeste Wege.
- Offensiv-Rebound: wie im Streetball sofort weiter, ohne heraus zu müssen, Shot Clock mindestens 7 s, die anderen stellen sich neu auf.
- Check Ball mit Schnitt gibt es weiter nach Korb, Foul, Aus und Shot Clock, dazu am Ende der Uhr (`schluss`).
- Test: `node dev/bots_fluss.js 40 0.3` (Partien, Gegner; dahinter `pick` für eigene Screens), prüft auch Zuordnung, Hänger und Würfe vor der Linie. Rund 45 Angriffe je 4 Minuten, nur noch 19 bis 21 Schnitte (vorher jeder Angriff). Heraus dauert es meist 1,3 s, höchstens 3,7 s.

## Spielzüge (seit 0.8.2)
`zuege.js`, Stellwerte `SPZ`, Züge in `ZUEGE`: `geben` (Pass und Schnitt), `werfer` (am Block vorbei nach außen), `hand` (Übergabe), `hinter` (Schnitt hinter dem Verteidiger), seit 0.12 `hoerner` (zwei Screens oben), `treppe` (zwei Blocks hintereinander für den Werfer), `kreuz` (Block unter dem Korb), `spanisch` (Screen für den, der den Screen gestellt hat). Nur Halle.
- Der Star bekommt in der Hälfte der Züge die Hauptrolle (`stern`), sein Stil bestimmt mit, welcher Zug läuft. Gute Teams spielen nach einem gestoppten Zug einen zweiten (`noch`).
- Der Gegner beginnt in 40 % bei Lukas' Mann, in 35 bis 45 % bekommt der den Ball nie. Im Schnitt 2,5 bis 3 Pässe, fast alle Angriffe enden in 11 s. Passweg zustellen bringt rund 0,3 Steals je Angriff, den eigenen Mann stehen lassen kostet 0,3 Punkte je Angriff.
- `H` ist beim Gegner der Ballführer und wechselt mit jedem Pass (`neuerH`), nicht mehr fest O[0].
- Das eigene Team spielt die Züge, wenn es Lukas übersieht. In 45 % der Szenen ohne Ball kommt der Ball erst mit einem Pass zum Ballführer.
- Jeder der sechs Spielstile hat Vorlieben (`tm.spiel`, Gewichte der Züge).

## Zusammenspiel (seit 0.12.0, nur Halle)
`zusammen.js`, Stellwerte `ZS`. Wie gut ein Team zusammenspielt, sagt `guete` (0..1): beim Gegner `tq` (Teamstärke), beim eigenen Team `wir.q` (Teamstärke, Beziehung zum Team, eigener Star; `LW.guete` in nba.js).
- Solange Lukas den Ball hat, passiert von selbst etwas: Der Center stellt einen Screen (`kommt`), jemand schneidet, täuscht einen Block an oder stellt einen Block ohne Ball. Drückt Lukas „Screen“, während der Center schon kommt, übernimmt er diesen. Zieht Lukas zum Korb, räumt der Center den Weg und schneidet.
- Mitspieler verschieben sich zur besseren Passbahn (`zsFrei`), spielen Lukas nach seinem Pass wieder an, wenn er schneidet, ziehen an einem herausstürzenden Verteidiger vorbei oder spielen den Extrapass (`zsBall`).
- Messen: `node dev/bots_team.js 250 .4 .5 teamspieler,moves` (Angriffe, Gegner, eigene Werte). Bessere Teams bringen passenden Bots rund 0,1 bis 0,2 Punkte je Angriff mehr, der Zug zum Korb bleibt gleich gut.

## Aktionen und Stile (seit 0.12.0)
`moves.js`, Stellwerte `MV`, Texte `AKTION` in schuh.js. Keine Knöpfe, jede Aktion entsteht aus dem, was man sowieso macht, ab einem Wert (`MV.ab`): Eurostep (Korbleger & Dunk 58), Stepback (Ballhandling 62), Floater (Mitteldistanz 66), Alley-oop (Pass 68), Spin Move (Ballhandling 74). Unter dem Wert passiert dasselbe wie vorher. Dunks gehen immer vor und sind unverändert.
- Jede Wiederholung im selben Angriff klappt seltener (`nochmal`). Neue Aktionen zeigt einmal die Phase `mz`, mehrere zusammen auf einem Bildschirm (`K.mz`).
- Auf dem Freiplatz und im freien Spiel gelten dieselben Schwellen, für den Alley-oop dort das Ballhandling. In der Partie auf dem Freiplatz gibt es keinen Alley-oop.
- **Stile der Stars** (`STIL`, je Verein `STERN` in namen.js): scharf, wucht, ball, regie, mitte, turm, post. Der Stil ändert, was ein Star versucht, kaum wie gut er ist. Auch der eigene Star spielt so (`stilA`).

## Lagen im Spiel (seit 0.12.0, nur NBA, Stellwerte `EIN` und `SCHLUSS` in karriere.js)
- **Einwurf:** Starter und Stars bekommen in etwa jedem dritten Spiel am Viertelende einen Angriff mit 2,2 s, in der Schlussphase immer, wenn bei Gleichstand oder bis 3 Punkten Rückstand höchstens 4,5 s bleiben (`S.ein`, `new Sim({ein,zeit})`, Aufstellung `SZ.einwurf`). Die Uhr läuft erst, wenn Lukas den Ball hat. Ein Fehlwurf zählt nur zu 40 %.
- **Shot Clock läuft ab:** 9 % der Angriffe außerhalb der Schlussphase beginnen mit rund 4 s (`vorteil:'knapp'`).
- **Aufholjagd, Führung verteidigen:** Ab 6 Punkten Abstand heißt die Schlussphase so, bis 12 Punkte beginnt sie in gut der Hälfte der Spiele überhaupt erst (vorher war das Spiel dann entschieden). Kürzere Pausen, und Schwung für die Mannschaft, die hinten liegt (`S.jagd`, `S.sg`). Bots: −7 gewinnt etwa jedes dritte Spiel, −10 jedes achte, Führungen halten zu 97 bis 100 %.

## Texte und Bildschirme (Auftrag Lukas, 22.12.2026, gilt vor allen anderen Aufträgen)
- **Grenzen je Bildschirm:** 1 Hauptaussage, höchstens 3 Infos, 1 Hauptknopf, höchstens 20 Wörter (ohne Dialoge, Tabellen, Listen, Einheiten). Zahl, Balken oder Symbol statt Satz. Keine Erklärtexte. Neue Info nur, wenn eine andere wegfällt.
- **Vor jeder Version:** alle Bildschirme als Bild ansehen, in 3 Sekunden verständlich? Die Browser-Tests melden „ZU VIEL TEXT“ (`worte` in dev/seite.py); aufgeklappte Details (`_mehr`) dürfen länger sein.
- **Details:** `tip(sichtbar, mehr)` in karriere_ui.js macht etwas antippbar (kleiner Pfeil rechts).
- **Vor dem Spiel:** Gegner, Energie, eine Entscheidung, Tip-Off. Die Entscheidungen (Training, Erholung, Team-Abend) stehen seit 0.12 nebeneinander in einer Zeile (Lukas, `.drei-r`). Darunter in der NBA drei Knöpfe mit Wert und Pfeil seit dem letzten Spiel (`drei` in nba_ui.js): Tabelle, Meine Stats, Ranglisten. Diese Seiten dürfen mehr zeigen, aber keine Sätze. Darunter seit 0.11.1 sechs Kacheln „Mein Leben“ (`leben`): Beziehungen, Zuhause, Freiplatz, Vertrag (mit Reiter Sponsoren), Vermächtnis, Chronik, je Symbol und Wert. Der rote Punkt zeigt Neues seit dem letzten Öffnen (`K.blick`, Vergleichswerte in `STAND`). Lukas will hier ausdrücklich mehr sehen, das geht für diesen Bildschirm vor die Grenze von 3 Infos. „Meine Stats“ zeigt nur noch Statistik. Das College hat weiter den Bereich „Spieler“.
- **Oben rechts** (`#ecke`): Hauptmenü und Einstellungen als Symbol.
- **Bilder** (`bilder.js`): Jedes Ereignis hat ein gezeichnetes Bild (Motive `MOTIV`, Zuordnung `WO`). `#haus` deckt immer den ganzen Platz zu, `--hb` (Höhe des Blatts) hebt die Zeichnung an. Nie die Lage des Blatts messen: Während der Übergänge ist sie falsch, so fehlte bis 0.16 die untere Hälfte. Test: `python3 dev/test_bilder.py Ordner 0/3` (Teil 0 von 3). Neue Szene = Eintrag in `WO`, sonst Ersatzbild nach Ort.
- **Im Spiel:** nur Spielstand und Restzeit. Die Shot Clock erscheint erst ab 4 Sekunden. Kein Ruf „Defense“. Zwischen den Abschnitten Stand und Zeit, der Coach-Auftrag kommt einmal als Sprechblase, danach hinter dem Spielstand. Karten ohne neue Info werden übersprungen.
- **Nach dem Spiel** (`ergebnis`): Ergebnis, Bewertung, Kurve des Spielverlaufs (`kurve`: volle Punkte = gute eigene Szenen, Ringe = schlechte), Punkte/Assists/Rebounds, höchstens eine Bestmarke, die 2 stärksten Zuwächse. Coach, Team, Image als Pfeil erst ab 4 Punkten Änderung (`DEUTLICH`).
- **Nach einem Block:** erst Tabelle (eigener Platz, je 2 Teams darüber und darunter), dann „3 freie Tage“ mit den Entscheidungen.
- Anzahl der Angriffe nie ankündigen. Coach-Sprüche höchstens alle 3 Spiele (`sagt`). College 2 × 20 Minuten, NBA 4 × 12.
- Dialoge: eine Sprechblase nach der anderen, je höchstens 2 kurze Sätze, gesprochene Sprache, jede Figur klingt anders, keine Sprüche, die man erklären muss.

## Karriere (seit 0.7)
**Achtung, Spoiler: Die Geschichte steht in `story.js`. Lukas will überrascht werden. Wendungen nie in Antworten, PR-Texten oder hier verraten.**
- Entscheidungen von Lukas: kein Zurück, Rivalen-Story wie in NBA 2K, Inhalt überlässt er uns. Fortschritt, Heldengeschichte, echte Folgen.
- Dateien: `karriere.js` (Regeln, auch in Node), `karriere_ui.js` (Bildschirme), `story.js` (Szenen), `namen.js` (alle Namen). `spiel.js` ruft bei `art==='karriere'` das Objekt `KAR` auf, umgekehrt steuert die Oberfläche das Feld über `SPIEL`.
- Drei Spielstände (seit 0.9.2): getrennte Karrieren ohne Kopieren, damit „kein Zurück“ gilt. Schlüssel `rookie2_karriere` (Platz 1, wie früher), `_2`, `_3`, gewählter Platz in `rookie2_karriere_platz`. `waehle(i)` in karriere_ui.js wechselt. Was sich ein Bildschirm nur merkt, muss `NBAUI.leer()` beim Wechsel löschen. Der Knopf „Neue Karriere beginnen“ ist weg, dafür freier Platz oder Papierkorb mit Rückfrage. Vor der ersten Karriere sieht man keine Plätze. Test: `python3 dev/test_plaetze.py`.
- Spielstand: reines JSON mit Formatnummer `v`. Ändert sich das Format, `FORMAT` erhöhen und in `lade()` umwandeln. Ein neuerer Stand wird von einer alten Version nie überschrieben. Gelöschte Karrieren liegen in `rookie2_karriere_alt` (letzte 5). `K.nba` (Team, Pick, Rolle) ist der Startpunkt für die NBA.
- **Sichern** (seit 0.10.0, `sicherung.js`, Einstellungen im Hauptmenü): alle Karrieren als Textdatei speichern, teilen, laden. Gleiche `K.id` ersetzt ihren Platz (alter Stand ins Archiv), sonst freier Platz, vorher Übersicht. Zusätzlich legt `sichern()` vor jeder Saison eine Zweitkopie an (`rookie2_karriere_sicher_1` bis `_3`), die bei einem beschädigten Stand einspringt. Test: `python3 dev/test_sicherung.py`.
- Kein Zurück: Eine laufende Szene lässt sich nicht wiederholen, sie geht nach jeder Unterbrechung genau dort weiter (Abschnitt „Nichts geht verloren“).
- Ablauf eines Spiels: 3 Abschnitte (ab Vertrauen 58: 4) mit je 4 Angriffen (unter 30 oder nach einem schlechten Abschnitt: 3). Dazwischen rechnet `vor()` beide Teams und die eigene Statistik hoch, abhängig von Teamstärke (`PLAN`), eigener Form im Spiel und Werten. Zwei Minuten vor Schluss höchstens 8 Punkte Abstand: Schlussphase. Bei Gleichstand Overtime. Fünf eigene Fouls = raus.
- Bewertung und Form: Abschnitt „Form, Zeitraffer, Bewertung“. Entscheidungen zählen (`W`): bedrängter Fehlwurf kostet mehr als ein freier, ein guter Pass zählt auch ohne Treffer.
- Vertrauen bestimmt 14 bis 36 Minuten. Werte wachsen durch das, was man tut (`nutz`), dazu 0,5 je Spiel für den Fokus, höchstens 9 je Wert und Saison, gebremst.
- Acht Werte: Korbleger & Dunk (intern `nah`), Midrange, Dreier, Ballhandling, Passing (Tempo und Risiko der Pässe), Defense (Steal, Block, Bedrängen), Rebound (Griffweite), Athletik (Lauftempo). Passing, Defense und Rebound sind neu in der Sim, .5 ist neutral.
- Alle Stellwerte in `KW`. Bot-Test (`node dev/karriere_test.js 10`): gut 5 Siege, Bewertung 7,1, Pick 12 bis 36; mittel 6 Siege, 7,1, Pick 5 bis 31 (0.10.7 und 0.11); schwach 2 Siege, 4,6, Pick 41 bis ungedraftet. Gesamtwert steigt von 45 auf 48 bis 50. Rund 16 bis 18 gespielte Angriffe je Spiel, davon 3 bis 4 Spiele mit Schlussphase.

## NBA (seit 0.8)
Lukas' Bauaufträge vom 22.12.2026 sind umgesetzt, alle Zahlen stehen in `LW` (nba.js) und sind Startwerte. **Die Geschichte in `story_nba.js` ist genauso geheim wie `story.js`.**
- Dateien: `nba.js` (Regeln), `nba_ui.js` (Bildschirme, je Phase eine Funktion), `story_nba.js` (Szenen und wann sie kommen), Teams und Stars in `namen.js`. Der Ablauf eines Spiels bleibt in `karriere.js`; sobald es `K.liga` gibt, fragt es `X.nba`.
- **Saison:** 4 Blöcke mit 5 Spielen, je 2 Topspiele (Abschnitt „Blöcke und Pokal“) mit 3 Abschnitten zu 3 bis 4 Angriffen. Alltagsspiele: 2 Abschnitte, mindestens 5 eigene Angriffe, Topspiele 6 bis 8 (`VOR`). Schlussphase bis 8 Punkte Abstand, Bankspieler erst ab Vertrauen 55. Eine Entscheidung zwischen zwei Spielen, drei nach jedem Block, dort auch Rollencheck.
- **Ausgang:** Gespielte Angriffe zählen echt, der Rest wird simuliert. Deine Form ersetzt 10 / 25 / 40 % der Teamstärke (Bank, Starter, Star).
- **Spielplan** `paare()`: 20 Runden, in denen alle 30 Teams spielen (14 eigene Conference, 6 andere), gespeichert wird nur die Reihenfolge. Tabelle: Siege, direkter Vergleich, Punktedifferenz.
- **Energie:** Zonen ab 60 / ab 30 / darunter. `gr` in der Sim macht das grüne Feld kleiner, zusammen mit einer leichten Verletzung höchstens 25 %. Verpasste Spiele bringen je +10 (Annahme).
- **Aufstieg:** Nach dem Draft steigen alle Werte einmal: Pick 1 bis 5 +6, restliche 1. Runde +4, 2. Runde +2 (`schub`). **Zuwachs** (`wachse`) schwach / normal / überragend: Saison 1 bis 3 +5 / +7 / +8, Saison 4 bis 6 +2 / +3 / +4, danach bis 30 Jahre 0 / 0 / +1. Wie viel, bestimmt die Bewertung gegenüber der Erwartung für Rolle und Gesamtwert, wo, bestimmt die Spielweise. Läuft vor Gesamt 89 aus, höchstens 3 Werte über 90. Training ist ein Teil davon. Direkte Gegenspieler sind in Saison 1 in Alltagsspielen schwächer (`leicht`), Stars nicht.
- **Statistik:** Was im Zeitraffer dazukommt, hängt an Werten und Form (`FORM`), nicht mehr an der gespielten Quote.
- **Liga** (`liga.js`): 5 bis 6 Spieler je Team mit eigenen Schnitten für die Ranglisten (`K.liga.sc`), der Rivale ist dabei. `X.lg.merken` hält den Stand vor dem Spiel für die Pfeile fest.
- **Playoffs:** Best of 3, Finale Best of 5. Nach jedem Spiel stellt sich der Gegner auf die häufigste Aktion ein (Zug zum Korb, Midrange, Dreier, Pässe; `anp` und `ANP` in sim.js, drei Stufen): Dort steht der Verteidiger enger und reagiert schneller, anderswo lässt er mehr Platz. Testspieler: Zug zum Korb 1,15 → 0,85 Punkte je Angriff, Midrange 1,1 → 0,9, Dreier 0,8 → 0,7. Wer wechselt, punktet wie vorher oder besser.
- **Chronik** `K.chronik`: `saisons` (alles für nachträgliche Auszeichnungen, auch Topscorer und Finalwerte), `momente`, `rekorde`, `summe`. Bleibt für immer. Neue Felder immer mit Vorgabe in `lade()` nachziehen.
- Trikots: Das eigene Team trägt seine Farben, bei zu ähnlichen Farben spielt der Gegner in Weiß oder Dunkel. Stars haben eigenes Aussehen.
- Tests: `node dev/nba_test.js 4 mittel 2 echt` (Bots, prüft auch Spielplan und Tabelle; `schnell` als 5. Wort würfelt die Angriffe, für viele Jahre), `python3 dev/test_nba.py [Bilderordner]` (alle Bildschirme).
- Richtwerte der Bots in 0.9.4: Gesamt nach Jahr 1 / 2 / 3 etwa 60 / 67 / 76, Star in Saison 2 bis 3, 9 bis 13 Punkte im ersten Jahr, 9 bis 15 Siege, Bewertung 5,2 bis 7.

## Auszeichnungen und Karriereende (seit 0.10.0)
Regeln und Stellwerte (`RW`) in `ruhm.js`, Bildschirme in `ruhm_ui.js`. **`abschied.js` ist ein Spoiler wie die Story.**
- **MVP-Rennen** (`L.mvp`): nach jedem Block, 60 % Statistik, 40 % Siege, Top 10 als erster Reiter der Ranglisten. Die eigene Statistik zählt für MVP, All-Star und Verteidiger zur Hälfte aus den Spielen und zur Hälfte aus den Werten. Jeder frühere MVP-Titel kostet 6 Wertpunkte.
- **All-Star** nach Spiel 10: halb Statistik, halb Image, 12 je Conference. Danach **Dreierwettbewerb** (`dreier.js`, `new Sim({wett:{art:'dreier'}})`): 25 Bälle, der letzte je Station doppelt, 60 s ab dem ersten Druck, 7 Gegner. Der Stand wird nach jedem Ball gespeichert, Schließen beendet die Runde. Bestwert `C.wurf3`. Test: `node dev/dreier_test.js`.
- **Übrige:** Topscorer, bester Verteidiger, Rookie des Jahres nach Spiel 20, Finals-MVP nach dem Titel. `L.ehren` und `saisons[].ehren`, noch nicht gezeigte in `L.ehrNeu`. Saisons vor 0.10 werden aus der Chronik geschätzt (`nachtrag`).
- **Vermächtnis** (`vermaechtnis`): Punkte nach Lukas' Liste, Vitrine nach dem Rückblick. Meilensteine: Punkte 3000/6000/9000/12000, Assists 1000 bis 4000, Steals 300 bis 1200. Zuhause stehen die Trophäen auf eigenen Brettern (`EHRE` in zuhause.js).
- **Alter:** ab 31 kein Zuwachs mehr, Abzüge im Sommer (`altern`), der Schwerpunkt bringt bei Würfen, Ballhandling und Passing bis +1 je Saison (`lerne`). `K.altAth` hält das Lauftempo gleich.
- **Ende:** ab 33 nach der Vitrine oder mit angekündigter Abschiedstour (`L.tour`), mit 40 immer. `K.ende` hält Art, Punkte, Team und Redner fest. Arten der Reihe nach in `artVon`: ab 200, ab 75 (`RW.unsterblich`, `RW.hof`), 8 Jahre im Verein, hohes Image mit höchstens 1 Titel, 5 Jahre im Verein, Image, sonst „Echter Profi“. Die Freiplatz-Legende kommt gleich nach der Hall of Fame. Danach Phase `legende`, der Stand bleibt zum Ansehen.
- **Anschlüsse:** Redner in `REDNER` (abschied.js), neue Enden in `artVon`, Bild je Ende in `ORTE` und `DENKMAL` (bilder.js). Der Hauptknopf auf `legende` beginnt die nächste Karriere (`erben` in karriere_ui.js).
- **Gegner in den Playoffs** werden je eigenem Titel etwas stärker (`LW.gejagt`), jeder Ligaspieler hat jede Saison eine andere Form. Bester Gegner: 30 bis 33 Punkte.
- **Bots, 13 gespielte Saisons:** 36 bis 153 Punkte, guter Spieler 1 bis 2 MVP bis 34, schwacher 36 bis 46 Punkte. Mit `schnell` gewürfelte Karrieren kommen zu hoch heraus. Ganze Karriere: `node dev/nba_test.js 4 mittel 25 spaet schnell` (`ALTER=99` davor = ohne Abschiedstour). Stände einer älteren Version weiterspielen: `START=Datei` davor.

## Trades und Startbild (seit 0.10.1)
Regeln und Stellwerte (`TW`) in `trade.js`, Bildschirme in `trade_ui.js`, Szenen in `story_nba.js`. Höchstens ein Trade je Saison, ab Saison 2.
- **Gerücht** nach Spiel 10: Der Coach zweifelt (Vertrauen unter 55) oder der Verein baut um (eher bei schlechter Tabelle oder im letzten Vertragsjahr). Bis Spiel 15 muss das Vertrauen eine Marke erreichen oder es braucht 3 Siege. Knapp verfehlt: Frist bis zum Sommer. Verpasste Spiele senken die Marke.
- **Selbst fordern** (Meine Stats, Vertrag): zwei Wunschteams, Coach −12, Image −6, Chance 20 bis 90 %, im Schnitt 57 %. Antwort nach Spiel 15, vor der Saison sofort.
- **Danach:** Coach 50, Team 45, der Vertrag läuft weiter, neuer Restspielplan (`planNeu`). `L.von` merkt sich Bilanz und altes Team für die Chronik. **Veto** nach 5 vollen Saisons im Verein.
- **Ex-Verein** (`K.ex`, zwei weitere Saisons): immer Topspiel, gespielt in dessen Halle, das Publikum pfeift (`stimmung`). Farben der Halle: `Halle.richte`.
- **Startbild** (`KAR.titel()` in karriere_ui.js): Freiplatz ohne Karriere, sonst College, eigene Halle und Trikots gegen den nächsten Gegner, im Sommer der eigene Freiplatz, als Meister Jubel, nach dem Karriereende allein bei Nacht. `foc.frei` in `Buehne.frame` schiebt das Bild über die Menükarte.
- **Bots:** in 8 Karrieren 7 bis 16 Gerüchte, 1 bis 3 davon enden mit einem Trade. Seltene Zustände für die Browser-Tests: `ZEIT=40` vor `STAND`, `ZUSTAND=Datei` vor test_nba.py hebt sie auf.

## Freiplatz und Sommer (seit 0.10.2)
Regeln und Stellwerte (`PW`) in `platz.js`, Bildschirme in `platz_ui.js`, Aussehen in `hof.js`. **`story_platz.js` ist ein Spoiler.** Ab dem zweiten NBA-Jahr, nach dem Geldverteilen: neue Stufe (Phase `ausbau`), Szene mit dem Kind, Turnier (Phase `turnier`). `L.so` hält fest, wie weit der Sommer ist.
- **Ausbau:** Preise nach Lukas' Liste, zusammen 77 Mio. Eingezahlt wird jederzeit und in Teilen (`platz.zahle`, Kachel „Freiplatz“) oder beim Geldverteilen im Sommer (`q.platz`), das Geld bleibt im Topf (`P.topf`). Ist er voll, eröffnet die Stufe im nächsten Sommer (`eroeffne`), höchstens eine je Sommer (`P.auf`), weiter einzahlen geht erst danach. Den Stand zeigt eine Baustelle in vier Größen (`bild(K).bau`, `Hof.baustelle`). Den Boden gestaltet man aus 5 Farben und 4 Motiven. `platz.bild(K)` sagt `hof.js`, was zu sehen ist. Freies Spiel und Hauptmenü ohne Karriere behalten den alten Platz.
- **Turnier:** Korb 1 Punkt, von draußen 2, Freiwurf 1, bis 7. Wer verliert, ist raus. Weiterspielen über `fluss:true`. Der Stand (`L.tu`) wird nach jedem Korb gespeichert, Schließen im Angriff bringt dem Gegner 1 Punkt. Teilnahme: Saisonstart mit 90 Energie.
- **Mitspieler** mit Stärken: `mit` in sim.js (Wurf, Tempo, Rebound, Hände, Block). Zwei Kumpel, dazu geschlagene Gegner (`STRASSE` in namen.js, 8 Typen).
- **Sonderregeln** in `REGELN`: Regen, Dunks doppelt, wer trifft, behält den Ball. Neue dort eintragen, drei weitere sind vorgesehen.
- **Kind** (`K.kind`): 12 Jahre jünger, ab 16 im Turnier wählbar, mit 20 in der NBA, zu 45 % im eigenen Team.
- **Nächste Karriere** (`erbe`): übernimmt Stufe, Boden und Namen, keine Werte, keine Mitspieler. `K.erbe` merkt sich den Vorgänger: Statue ab Hall of Fame oder als Freiplatz-Legende, sonst Wandbild. Ohne freien Spielstand wird gefragt, bevor die alte Karriere ersetzt wird (letzte 5 im Archiv).
- **Freiplatz-Legende:** 5 Turniersiege und Tribüne, wird einmal gefeiert und kann das Karriereende bestimmen.
- **Bots:** Turniersieg rund 50 % bei 20 ms Streuung, 20 bis 30 % bei 45 ms, Star mit Wert 90 rund 60 %. `node dev/turnier_test.js 40 3 70` (Partien je Runde, Stufe, Wert; `REGEL=regen` davor). Browser: `python3 dev/test_platz.py Ordner bau` (dazu `turnier`, `szene`, `ende`, gleichzeitig mit je eigenem `PORT`).
- **Geld in Testkarrieren:** Star immer bis Stufe 6, Starter 2 bis 6. Reine Bankkarrieren kamen nicht vor (gerechnet etwa 70 Mio. in 14 Jahren, Flutlicht kostet bis dahin 17 Mio.).

## Markenzeichen, Defense, Fastbreak (seit 0.10.3, nur Halle)
- **Markenzeichen** (`MZ` in sim.js, Texte in `schuh.js`): Ein Wert ab 90 schaltet eine Aktion frei. Dreier: Logo-Dreier, 1,2 m hinter der Linie ohne Abzug für die Entfernung, nach dem ersten Treffer rückt der Gegenspieler auf. Ballhandling: zweiter Crossover direkt nach dem ersten, hinter dem Rücken. Korbleger & Dunk: Dunk auch über einen Verteidiger im Weg. Einmaliger Bildschirm (Phase `mz`), danach mit ★ unter den Werten.
- Der Schwerpunkt zieht seitdem auch im Spiel Zuwachs zu sich (`LW.fokus`), die Summe bleibt gleich. Bots, die immer dasselbe trainieren, erreichen 90 etwa in Saison 5 bis 7.
- **Defense** (`varianten.js`, Stellwerte `VAR`, `new Sim({vari})`): eng, absinken, doppeln, Doppeln antäuschen. Nur an der Haltung erkennbar (`d.hal`), seit 0.10.6 übertrieben gezeichnet: eng sehr tief, absinken Arme waagerecht, doppeln Sprinter-Start, antäuschen ein Arm weit vor. 45 % Lieblingsvariante des Teams (`TEAMS[].lieb`), echtes Doppeln höchstens in jedem 5. Angriff, freier Mann wechselt (`zuletzt`), gegen Stars etwas öfter.
- **Fastbreak** (`fastbreak.js`, Stellwerte `FB`, `new Sim({brk:{art,typ}})`): nur nach eigenem Steal oder eigenem Block, zusätzlicher Angriff (`S.fb`). Seit 0.10.7 fünf Lagen (`art`): allein, Verfolger im Nacken, einer davor, 2 gegen 1, 3 gegen 2, dazu verschiedene Startplätze. `typ` ist das Verhalten des wichtigsten Verteidigers, nur an Haltung und Weg erkennbar: Mal ist der Pass am besten, mal der Pump Fake, mal der Sprint. Danach spielt man normal weiter, wenn nichts daraus wird. Prüfen: `node dev/bots_brk.js` (Lage und Verhalten gegen jede Antwort).
- **Bots, Punkte je Angriff:** eng 1,2, absinken 1,0 bis 1,2, doppeln 1,2, Finte 1,15, im Mittel wie vorher.
- Tests: `python3 dev/test_lagen.py Ordner [fb|vari|mz] [Art]` (Bildfolgen), `VAR=eng N=5 node dev/bots.js 300`, `BRK=jagd`, Werte mit `ST`. Bildschirme: Teil `x` in dev/test_nba.py, `BREITE=390` davor prüft eine andere Handybreite.

## Form, Zeitraffer, Bewertung (seit 0.10.6)
Regeln in `karriere.js` (`FORM`, `NOTEN`, `SCHLUSS`), Anzeige in `karriere_ui.js` (`zeitraffer`, `kurve`), `spiel.js` (`zeigeForm`, `bewertung`) und `figuren.js` (`schein`).
- **Szene:** `wertung()` nach jedem Angriff: gut +1, schlecht -1, sonst neutral. Defense zählt nur, wenn der eigene Mann beteiligt war oder Lukas den Ball holt.
- **Form** `S.form` -2 bis 2, Start 0: nur als Schein um Figur und Ball, kein Text, kein Einfluss auf das grüne Feld.
- **Bewertung** `S.note` startet bei 6,0, nur eigene Szenen. Ziele: nur schlechte 3,0, halb und halb 6,0, nur gute 9,5. Zuwachs, Coach, Image und Draft rechnen über `leistung()` (`NOTEN.coach`) auf der alten Skala, damit sich dort nichts verschiebt.
- **Zeitraffer:** `vor()` schreibt jeden Korb in `S.raffer`, die Oberfläche spielt ihn in 3,6 s ab, Antippen überspringt. Die Form bestimmt eigene Statistik und Teamspiel, `FORM.einfluss` je Rolle (Lukas: Einfluss auf das Ergebnis bleibt wie vor 0.10.6).
- **Blitzszenen (seit 0.16.2, nur Halle):** `blitz.js` wählt aus `S.raffer` bis zu 3 Szenen (`film`, Gewichte `BL`: eigene Aktionen vor Team und Gegner, kalt/heiß/Bank eigene Gewichte) aus dem Drehbuch `SZ` (65 Szenen). Keine zweimal im selben Spiel (`S.bl`). Gezeigt wird nur, was gezählt wurde; Fehlwurf, Steal, Block und Ballverlust stehen dafür in `S.raffer.mehr`. `takt` gibt Uhr und Einträge vor: Der Korb zählt genau im Moment des Treffers. 1,2 s je Szene, höchstens 3,95 s.
  - `film.js` bewegt die vorhandenen Figuren nach Drehbuch, `sim` steht dabei still. Eine Uhr für alles: `lauf()` in karriere_ui.js. Sie steht, solange man den Zeitraffer nicht sieht. Die Auswahl liegt im Spielstand (`S.raffer.film`), ein Neustart zeigt dieselben Szenen.
  - Ruckelt es (`RUCK` in spiel.js), laufen erst nur die Beteiligten, dann höchstens 2 Szenen (`SV.film`). Gemessen 226 statt 575 Zeichenaufrufe, also leichter als das Spiel. Bei „weniger Bewegung“ bleibt die alte Anzeige. Kein Horn.
  - Neue Szene: Zeile in `SZ`, dann `python3 dev/test_blitz.py Ordner name` ansehen. Regeln: `node dev/blitz_test.js 100`, Unterbrechungen: `python3 dev/test_blitz_halt.py`.
- **Schlussphase:** die letzten 2 Minuten am Stück, Uhr läuft (`S.uhr`, `sim.zeit`). Sie ersetzt den letzten Abschnitt, wenn es eng ist.
- **MVP-Rennen:** Es führt nur, wer bei Punkten unter den ersten 10 oder bei Assists, Rebounds, Steals unter den ersten 5 ist (`RW.mvp.oben`). Die ersten drei sind sicher All-Stars.
- **Prüfen:** `node dev/leistung_test.js 100 0` (Spiele, Topspiel), davor `GEGNER=top` oder `gleich`. Starter, nur schlechte / gemischt / nur gute Szenen: Punkte 3 / 12 / 24, Siege 1 / 55 / 100 %, nur gute gegen ein Topteam 99 %. Lukas' Ziel sind dort 75 %, gegen gleich starke höchstens 90 %: erst nach seinem Test anpassen.
- Lange Karrieren (`nba_test.js 20 … 25 echt schnell`): gut 3,5 MVP-Titel, mittel 2,1; Hall of Fame mittel immer, schwach 6 von 20.

- **Einsätze (seit 0.11):** Starter und Stars spielen in jedem Viertel. `EINSATZ` in nba.js verteilt die Angriffe (`S.plan`), Bank und College wie bisher. Zwischen den Vierteln kommt die Karte nur, wenn sie etwas Neues sagt.
- **Viertelbalken** (`balken`): zeigt die gespielte Zeit des laufenden Viertels, voll nur am Viertelende. Einstieg bei 2:00 = 83 %.
- **Außergewöhnliche Statistik** (`hebe`, `NOTEN.stat`) hebt die Bewertung am Spielende an, senkt sie nie (57 Punkte: 9,3 statt 7,8). Zuwachs, Coach und Draft (`roh`) rechnen ohne den Zuschlag. 50 Punkte oder mehr schafft ein Star in 2 bis 3 % der Spiele.

## Spielgefühl (seit 0.11.0)
**Der Code enthält Überraschungen, Lukas nichts davon verraten.**
- **Korb** (`korb.js`, Stellwerte `KO`): Brett und Ring sind Federn, das Netz hat 7 Reihen und reagiert auf Ball, Abpraller und Dunk. Nur Optik, die Trefferlogik bleibt in `sim.js`.
- **Vibration** (`VIB` in spiel.js): perfekter Wurf, Dunk, Block, Siegwurf. Knopf in den Einstellungen (`SV.vib`), unsichtbar, wenn das Gerät es nicht kann (iPhone).
- **Siegwurf:** Zeitlupe im letzten Teil des Flugs (`flug`), nur wenn der Wurf das Spiel entscheidet. Danach laufen die Mitspieler zum Schützen und eine Wiederholung zeigt den Wurf von hinten (`wiederholung.js`, Stellwerte `WH`, rund 4 s, Antippen überspringt).
- **Jubel** (`jubel.js`): Geste passend zur Aktion, nach dem eigenen Korb auch mit dem Joystick wählbar (hoch, runter, links, rechts).
- **Uhren:** Bei 0 ist der Angriff vorbei, auch mitten in der Wurfbewegung (`ablauf` in sim.js). Nur ein Ball in der Luft zählt noch. Das gilt für Shot Clock, Schlussphase und Spieluhr.
- **Horn** nur bei abgelaufener Shot Clock und am Spielende, höchstens einmal je Angriff (`horn`). Sonst nirgends, auch nichts Ähnliches (Lukas zweimal: „zu oft, nervig“).
- Test: `python3 dev/test_gefuehl.py Ordner [netz|jubel|sieg|brett] [frei|h5]`.

## Look und Atmosphäre (seit 0.13.0)
`atmo.js` entscheidet ohne Grafik, was zu sehen ist (Stellwerte `AT`), gezeichnet wird in halle.js, buehne.js und zuhause.js. Ändert nie etwas an Regeln oder Schwierigkeit. Enthält Überraschungen, nicht verraten.
- **Hallen:** dreistellige Kennung je Team in `HALLEN` (Holz, Muster, Licht), Colleges in `COL`. `atmo.halle(K)` liefert die Beschreibung, `Halle.richte(H)` baut sie (ersetzt `verein`). Zone nie gelb und nie zu hell, sonst sieht man Ringe und Spieler schlecht (`zone`).
- **Heim und auswärts** (`atmo.heim`): im Wechsel, nur Optik und Ton. Auswärts sieht man die Halle des Gegners. Dessen Publikum jubelt für ihn, für Lukas je nach Bekanntheit (`fern`, kulisse.js).
- **Publikum:** `atmo.ruhm` (Image, Rolle, Titel, MVP) bestimmt besetzte Plätze, Trikots mit Lukas' Nummer und Schilder. Alle Körperteile teilen sich eine `instanceMatrix`, Jubeln kostet dadurch so viel wie in 0.12.
- **Größe des Spiels** `stufe`: 0 normal, 1 Topspiel, 2 Playoffs und Pokalhalbfinale, 3 Finale. Nach dem Titel folgt die Feier in der Halle (`serie` in nba_ui.js).
- **Zeit** (`atmo.zeit`): Uhrzeit vom Handy, Jahreszeit in der Karriere nach dem Spielplan, sonst nach dem Kalender. Licht des Freiplatzes: `TAG` und `JAHR` (buehne.js).
- **Übergänge:** CSS in index.html (`@starting-style`), `zeige` in karriere_ui.js, `blende` in spiel.js beim Wechsel des Spielorts. Browser-Tests laufen ohne sie (Klasse `hart`), mit `window.__weich=1` sind sie an. `window.__datum` stellt Datum und Uhrzeit.
- Gemessen am Rechner: 404 bis 565 Zeichenaufrufe und 198.000 bis 254.000 Dreiecke je Bild (0.12: 542 und 232.000), Halle umbauen 8 bis 21 ms. Auf dem Handy noch nicht gemessen.

## Blöcke und Pokal (seit 0.10.5, nur NBA)
Lukas' Auftrag „Lebendigere Saison“, Teil 1. `block.js` (Topspiele, Pokal, Rhythmus, Blockziel, Schonen, Stellwerte `BW`), `angebote.js` (Angebote, Schuhkarton, Stellwerte `AW`; **enthält Überraschungen**), Bildschirme in `block_ui.js`.
- **Topspiele** `topspiele(L,b)` liegen auf festen Plätzen (`slot`), dadurch folgen nie mehr als zwei gewöhnliche Spiele. Getauscht werden ganze Runden im Block, sobald der Block davor gespielt ist. Block 1 Auftakt, Block 2 Pokal-Halbfinale und Weihnachtsspiel, Block 3 Pokalfinale nach einem Sieg im Halbfinale, Block 4 der Kampf um die Playoffs.
- **Pokal** `L.pokal`: Beide Spiele zählen auch für die Tabelle, der Gegner spielt dort stärker (`ernst`). 500.000 $ und 3 Mio. $, Titel `pokal` in `ruhm.js`. Halbfinale in Spiel 7, Finale in Spiel 14.
- **Pokal sichtbar** (seit 0.11.1): goldene Zeile vor der Saison und bis zum nächsten Pokalspiel (`pokalPlan`), einmal der goldene Bildschirm davor (Phase `pokal`, `L.pokAn`, gilt als Unterbrechung), Pokalsymbol neben dem Spielstand, Ergebnis im Bericht (`pokalErg`). Der Finalsieg kommt sofort nach dem Bericht vor allem anderen: Übergabe in der Halle (`pokalsieg` in ruhm_ui.js, `titel.pokal` in spiel.js).
- **Rhythmus:** höchstens eine Unterbrechung zwischen zwei Spielen (`frei`, `stoere`). Neue Unterbrechungen vor dem nächsten Spiel fragen `X.bl.frei(K)` und rufen `X.bl.stoere(K)`. Direkt vor einer Blockpause kommen nur Szenen mit `immer:1`.
- **Blockziel** (`L.bz`, Phase `ziel`): vor jedem Block eins von dreien, leicht bis schwer, Belohnung verschieden. Neue Art: ein Eintrag in `ART` und in `ziel()`. Coach-Aufträge gibt es nur noch in Topspielen und Playoffs.
- **Schonen:** Alltagsspiele unter Energie 80, höchstens 3 je Saison, Coach −3 / −5 / −7.
- **Einkaufen** nach Block 1 bis 3 mit Angeboten, seit 0.13.1 auch zwischen allen Spielen (Abschnitt „Verträge, Geld, Zuhause“). Gehalt, Unterhalt und Betreuer laufen in vier Teilen (`oeffne` im Sommer, `zahltag` nach dem Block). Zwei Angebote je Pause (`L.ang`), ein Schuhkarton je Block (`N.KARTON`, nur Optik).
- Bots (25 Jahre, gut / mittel / schwach): Ziele leicht 80 bis 90 %, mittel 50 bis 70 %, schwer 30 bis 45 %; Pokalsieg in 50 / 45 / 25 % der Saisons; MVP 3 / 2 / 0. Test der Bildschirme: `python3 dev/test_nba.py Ordner k`.

## Lebendige Saison (seit 0.10.7, nur NBA)
Lukas' Auftrag „Lebendigere Saison“, Teil 2. Regeln in `ereignisse.js` (Stellwerte `ZW`), Texte in `story_ereignisse.js` (**Spoiler**), Bildschirm in `ereignis_ui.js`.
- **Ereignis** (Phase `ereignis`, `K.er`): ein Bild, höchstens 20 Wörter, zwei Möglichkeiten mit je Vor- und Nachteil. 62 Ereignisse, keins doppelt innerhalb von 3 Saisons, passende kommen eher. Im Schnitt 6 je Saison, dazu die Geschichte in 3 Teilen: Mehr lässt „höchstens eine Unterbrechung zwischen zwei Spielen“ nicht zu.
- **Wirkung** (`L.mods`): Wurf, Mitspieler, Gegner oder Minuten für 1 bis 3 Spiele, steht als Plättchen unter der Energie. Energie, Coach, Team, Image und Geld ändern sich sofort.
- **Besondere Lage** (`plan[].lage`, `LAGEN`): etwa jedes zweite gewöhnliche Spiel, ein gelbes Plättchen statt der Spielnummer, Erklärung beim Antippen.
- Neues Ereignis: Eintrag in `LISTE`, dann `node dev/nba_test.js 12 mittel 6 echt schnell` (prüft Länge, Vor- und Nachteil, Wiederholung, Rhythmus) und `python3 dev/test_ereignis.py Ordner [karten|lagen]` (alle Karten als Bild).
- Bots, Siege je Saison (gut / mittel / schwach): 16,5 / 15 / 12,5, wie vorher.

## Einstieg und Übungen (seit 0.15)
- **Ablauf** (`einstieg.js`, Speicher `rookie2_einstieg`, Szene `rookie2_szene_ein`, seit 0.16.1 nach Lukas' Vorgabe): Titelbildschirm (`#auf`: „Freiplatz“, „Jetzt spielen“) → 3 gegen 3 bis 11 mit Tutorial → Wahl „Karriere starten“ / „Nochmal?“ (ohne Tutorial) → Frau am Zaun (`STORY.EIN`) → Spieler erstellen → zwei kurze Szenen → erstes College-Spiel. `E.teil`: spiel, wahl, fertig. Bis zur Karriere führt „Hauptmenü“ zum Titel oder zur Wahl. „Überspringen“ gibt es nur, solange das Tutorial läuft, es führt zur Wahl. Bestehende Stände merken nichts davon.
- **Tutorial** (`PLAN`): laufen, def, werfen, frei, pass, frei, cross. Offense und Defense wechseln wie im echten Spiel, danach läuft es ohne Schnitt weiter (`fluss`). Was jemand von selbst macht (`E.kann`), wird nicht mehr gezeigt. Trifft er, ohne das Neue zu machen, kommt die Szene später einmal wieder. **Keine Zeitlupe in Lernszenen, Passen wird nur als Wischen vom Wurf-Knopf erklärt** (Lukas); Antippen geht weiter.
- **Lernszenen** (`lehre.js`, `new Sim({lehre:{art,vers,zeig}})`): höchstens drei Versuche, ab dem dritten wird geholfen. Keine Fouls, Ballverluste oder Shot Clock. Die anderen Paare pendeln um ihren Platz (`leb`). `LEHRER` in einstieg.js zeigt die Hand und wenige Wörter. Das Timing des Crossovers wird nicht erklärt.
- **Erstes Spiel**: Gegner auf der leichtesten Stufe (`lvl` 0), eigene Werte `ST`. Testspieler: 3 bis 5 Minuten, ordentliche gewinnen fast immer, sehr schwache 7 von 10.
- **Großzügiges Feld** (`SV.neu`, `NEU` in spiel.js): 50 ms zu Beginn, bis zum 30. Wurf gleitend zum Messwert, in Lernszenen 60 ms. Würfe in Lernszenen zählen nicht für die Messung.
- **Installieren** (`INST` in app.js): iPhone und eingebaute Browser haben für die App einen eigenen Speicher, dort kommt die Anleitung bei „Karriere starten“, solange nichts verloren gehen kann (`frage`). Android teilt sich den Speicher, dort kommt sie einmal im Hauptmenü, wenn die Karriere läuft (`spaeter`). Die App auf dem iPhone und der kopierte Link (`#weiter`) beginnen mit der Wahl.
- **Kurzer Beginn** (`merk.kurz`, alle neuen Karrieren außer Kindern vom Freiplatz): `PROLOG` sind zwei kurze Szenen, danach geht es ohne Bildschirm davor ins erste Spiel (`merk.sofort`). Der Rest der Vorgeschichte kommt zwischen den ersten Spielen (`NACH_KURZ`). Vom Namen bis zum Spiel fünf Berührungen. Neue Szenen für diesen Weg: Kennung in `NACH_KURZ`, Fassung nach dem ersten Spiel: Kennung_n.
- **Übungen** (`moves_ui.js`): Die Phase `mz` bietet „Ausprobieren“ oder „Später“. Der Computer macht es vor (`lehreBot`), dann so viele Versuche wie nötig. Seite „Moves“ unter „Meine Stats“, Antippen übt. Alte Stände (`K.ueb` fehlt) gelten bei allem Freigeschalteten als geübt.
- **Kacheln** (`WANN` in nba_ui.js, `K.kach`): Beziehungen ab Spiel 2, Zuhause ab 5, Vertrag ab 10 oder mit dem ersten Sponsor, Chronik ab 15, Vermächtnis mit den ersten Punkten, Freiplatz ab Jahr 2. Fehlt `K.kach` (Stände bis 0.14), sind alle da.
- **Erster Eindruck**: og-Angaben in index.html, Bild `icon/vorschau.jpg` (`dev/vorschau.py`). Der Ton blendet nach dem ersten Tippen in 2,5 s ein (`SANFT` in ton.js), `#stumm` ist immer da, im Spiel unter dem Pause-Knopf.
- Tests: `node dev/lehre_test.js`, `python3 dev/test_einstieg.py Ordner [ablauf|geraet|moves]`, `python3 dev/test_install.py`. In Browser-Tests kommt der Einstieg nur mit `window.__neu`.

## Teilen-Karte und große Momente (seit 0.16)
- **Karte** (`karte.js` Daten, `karte_ui.js` Bild): 1080 × 1440, JPEG. Figur im Trikot, Name, Team, Jahr, Schnitt, bestes Spiel, 3 größte Erfolge (Reihenfolge in `erfolge`), davor die beste Platzierung, im College die Draft-Prognose. Vom Karriereende steht nur „Hall of Fame“ darauf, sonst nichts aus der Story.
- **Wo:** „Karte teilen“ in Meine Stats, am College unter „Spieler“, dazu das Symbol oben rechts nach Draft, Titel, Saison und am Karriereende. Kein eigenes Pop-up.
- **Teilen** nur auf Antippen über das Menü des Handys, Link aus `og:url`. Kann der Browser keine Bilder teilen, bleibt „Als Bild speichern“. Es wird nichts hochgeladen.
- **Figur als Bild** (`portraet`): zeichnet mit dem Renderer des Spiels in ein Zwischenbild. `internalFormat='RGBA8'` muss bleiben, sonst ist das Bild leer.
- **Große Momente** (`auftritt.js`, `K.gross`): Draft, erster Siegwurf (eigener Korb, höchstens 3 Punkte Vorsprung, liegt über der Wiederholung), erste Meisterschaft (über der Pokalszene), Hall of Fame. Rund 5 s, Antippen oder Zurück überspringt. Verpasstes kommt nicht nach, der nächste passende Moment zählt als erster; „Dein erster“ steht nur da, wenn es stimmt.
- **Klang:** `MELODIE` in ton.js, selbst erzeugt, kein Horn.
- Test: `python3 dev/test_momente.py Ordner [karte|draft|sieg|titel|hof|ton]`. Andere Browser-Tests zeigen die Momente nur mit `window.__auftritt`.

## Nichts geht verloren (seit 0.14)
- **Pause von selbst** (`weggeschaut` in spiel.js): App verdeckt, Anruf, anderes Fenster. Nach „Weiter“ steht die Szene noch 1,5 s (`HALT`), dabei zählt es herunter. Liegt der Finger dabei auf dem Wurf-Knopf (`pointercancel`), geht der Wurf nicht los (`absetzen` in sim.js). Zeitraffer und Draft warten im Hintergrund.
- **Schnappschuss** (`schnapp.js`): Beim Weglegen und bei jedem Speichern im Spiel landet die ganze Szene in `rookie2_szene_1` bis `_3` (freie Partie: `rookie2_szene_frei`), höchstens 18 KB. Er gilt nur, wenn Version und Spielstand dazu passen, sonst beginnt die Szene ohne Strafe neu (`ansetzen` in karriere.js; nach einem gefallenen Korb zählt sie als beendet). Deshalb: **Im Sim-Objekt keine Funktionen ablegen und Dinge nach Werten vergleichen, nicht nach Identität.** Prüfen: `node dev/schnapp_test.js 2600`.
- **Zurück-Geste** (`zurueck.js`): im Spiel Pause, noch einmal = weiter; auf Unterseiten eine Seite zurück, sonst Hauptmenü, erst dort aus der App. Knöpfe, die ohne „Zurück“ im Namen zurückführen, bekommen `data-zu`.
- **Doppeltipp:** Ein neuer Bildschirm nimmt 260 ms lang nichts an (`RUHE` in karriere_ui.js).
- Freies Spiel: „Weiter 5:3“ oder „Neues Spiel“. Dreierwettbewerb und Turnier gehen beim selben Ball weiter.
- **Gespielte Punkte:** Im Spiel war immer alles richtig. Nur `daten.js` ließ Spiele aus, die nicht auf dem Feld endeten oder von einem Neustart unterbrochen waren.
- Gefundene Ladefehler: Das Spiel startete, bevor alle Dateien da waren (Schrift schon im Speicher); ein zweites Fenster speicherte, während dieses noch lud.
- **Tests:** `dev/test_unterbrechen.py` (jede Unterbrechung in jeder Spielart), `dev/test_affe.py` (wahllos, schnell, doppelt; `dev/alte_staende.sh` erzeugt dafür Stände aus älteren Versionen), `dev/test_pokal.py` (Ankündigung bis Sieg oder Niederlage).

## Testdaten (seit 0.10.7)
`daten.js` zählt still in `rookie2_testdaten`, nur auf dem Gerät, nur Summen, je Versionsreihe neu. Text mit höchstens 2.000 Zeichen: Saisons, Gegner, Ziele, Würfe, Defense-Varianten, Fastbreak, Zeitraffer, Bilder je Sekunde, Fehler, Tippen ohne Wirkung, Verweildauer. Nie Story hineinschreiben. Prüfen: `python3 dev/test_daten.py Ordner 2`.

## Klang (seit 0.10.4)
`ton.js` spielt ab, `kulisse.js` entscheidet, was Publikum, Umgebung und Musik tun (Stellwerte `KL`; **der Code enthält Überraschungen, Lukas nichts davon verraten**). 17 Dateien in `klang/` (1,7 MB), nur CC0, gemeinfrei oder selbst erzeugt, Herkunft in `klang/LIZENZEN.txt`.
- **Publikum:** Pegel aus Spannung (knapp und spät), Lauf (ab 5 Punkten am Stück) und Welle (letztes Ereignis). Vor dem letzten Wurf, der das Spiel noch dreht, wird es still. Neue Ereignisse über `Kulisse.regung(±v)` melden statt `Ton.jubel`, dann stimmt es auch auswärts beim Ex-Verein. Am Freiplatz nur ein paar Leute, dazu Vögel, Grillen oder Regen. `hoerbar()` in spiel.js liefert die Lage in jedem Bild.
- **Kein Quietschen auf Parkett** (Wunsch von Lukas): `schuh1` bis `schuh5` liegen noch in `fx.mp3`, werden aber nie gespielt.
- **Ball und Schuhe:** Parkett und Asphalt klingen verschieden, Brett nur, wenn der Ball hinten am Ring landet. Einzelgeräusche liegen alle in `fx.mp3` (Raster 1,2 s, Reihenfolge `FX` in ton.js und klaenge.py gleich halten).
- **Musik** nur in den Menüs, eigener Knopf in den Einstellungen (`SV.musik`). Laden die Dateien noch, springen die alten erzeugten Klänge ein.
- Tests: `python3 dev/test_ton.py [Ordner]` schneidet 45 s mit und misst Pegel und Übersteuern. Neu bauen: `python3 dev/klaenge.py Quellen [Name]`. **Nur gemessen, nie gehört:** Ob es gut klingt, kann nur Lukas sagen.

## Neben dem Feld (seit 0.9, nur NBA)
Lukas' Auftrag vom 22.12.2026. Regeln und Stellwerte (`UM`) in `umfeld.js`, 76 Fragen in `interviews.js`, Marken `SPONSOREN` in `namen.js`. **`interviews.js` ist ein Spoiler wie die Story.**
- **Drei Werte, 0 bis 100:** `K.coach` (Rolle, Minuten, Schlussphase: Bank ab 55, Starter ab 25, Star immer), `K.team` (Pässe zu Lukas, Güte der Blöcke, wie oft man übersehen wird: `wir.spiel`, `wir.block` in sim.js, `uebersehen`), `K.image` (Sponsoren, später Verträge und All-Star). `K.team` wirkt nicht mehr auf Quote und Defense der Mitspieler, auch am College nicht.
- **Jede Änderung nach einem Spiel hat einen Grund** (`aender`, steht in `K.bericht.warum`), nur ganze Zahlen, keine versteckten Abzüge. Weit oben bringt ein gutes Spiel weniger. Im Sommer rücken die Werte etwas zur Mitte.
- **Coach-Auftrag** (`AUF`, `S.auf`): +3 / −2. Er steht auf der ersten Karte des Spiels, der Stand auf den nächsten. Es zählen nur selbst gespielte Aktionen: nur in Topspielen und Playoffs: 2 Assists, 1 Rebound, 1 Steal, 1 bzw. 2 Dreier. Die letzten drei Arten kommen nicht wieder dran.
- **Interviews:** nur mit Anlass (`anlass`), höchstens 5 je Saison und 2 in den Playoffs, 2 Spiele Abstand, jede Frage 2 Saisons gesperrt. Eine Szene der Story geht vor. Alle Zahlen und Namen kommen aus `fakten()`. Jede Antwort bringt etwas und kostet woanders, höchstens 3 Punkte. `dev/nba_test.js` prüft diese Regeln und ob die Frage zum Ergebnis passt.
- **Versprechen** (`K.vers`): Sieg oder Punktezahl im nächsten Spiel, ±8 Image.
- **Sponsoren** (`K.spons`, höchstens 2): Angebote (`K.angebot`, Phase `angebot`) nach Spiel 5 und 10 und vor der Saison, ab Image 35, drei Klassen (ab 0 / 55 / 70). Die Bedingung gilt für den Saisonschnitt, wie ihn die Statistik zeigt. Geschafft = läuft weiter, zahlt 20 % mehr und verlangt mehr. Verfehlt = Ende nach der Saison. Gezahlt wird je Block ein Viertel auf `K.geld` (Tausend Dollar). Zwei Verträge zusammen bringen 1 bis 10 Mio. je Saison.
- **Eigener Schuh** (`schuh.js`, Stellwerte `SH`, `K.schuh`, Phase `schuh`): ab Image 80 und einer All-Star-Wahl, einmal je Karriere. Farbe und Sohle wählt Lukas, man sieht beides an der Figur (`sohle`). Bezahlt wird je Block nach Verkauf (Image und Form), 3 bis 6 Mio. je Saison. Das Ziel steht unter „Sponsoren“. Gute Bots schaffen ihn in Saison 3 bis 5, schwache nie.
- **Rivale:** `K.milo` von −50 (Feindschaft, er spielt stärker, Duelle bringen mehr Image) bis 50 (Respekt). Knappes Duell +2, klares −2.
- Für später gespeichert: `saisons[].bez` und `saisons[].spons`. Noch offen: der Rivale als Mitspieler.
- Bot-Richtwerte nach dem ersten Jahr, Coach / Team / Image: gut 67 / 74 / 58, mittel 60 / 66 / 51, schwach 29 / 53 / 30. Aufträge erfüllen die Bots zu gut der Hälfte, ohne sie zu kennen.

## Verträge, Geld, Zuhause (seit 0.9.1, nur NBA)
Lukas' Aufträge vom 22.12.2026. Regeln und Stellwerte (`GW`) in `geld.js`, Bildschirme in `geld_ui.js`, Zeichnungen in `zuhause.js`. Beträge in Tausend Dollar.
- **Ablauf im Sommer:** Rückblick, `K.sommer` (Phase `vertrag` oder `verlaengern`), `neueSaison`, `K.kasse` (Phase `geld`), Szenen, Vorsaison. Im ersten Jahr kommt das Geld nach den Ankunftsszenen.
- **Vertrag** `K.vertrag`: Rookie 3 Jahre, 2 bis 8 Mio. nach Pick. Danach Angebote: eigenes Team (`treue`, ab Coach 25), Geld beim schwachen Team, kleinere Rolle beim Titelkandidaten (`huerde`: Aufstieg verlangt 5 Punkte mehr Gesamtwert), mit Berater ein viertes. Milos Team fragt nie an. Beim neuen Verein stehen Coach und Team auf 50 und 45. Ein Jahr vor Ende gibt es eine Verlängerung mit 10 % weniger Gehalt (`folge`, gilt nach dem laufenden Vertrag).
- **Verhandeln:** 2 Wünsche je Sommer (nicht je Team), 1 Bluff. `risiko()` liefert Wahrscheinlichkeit, Stufe (ab 22 / 45 %) und den stärksten Grund, der zur Stufe passt. Nein = 10 % weniger Gehalt und letztes Wort, bei hohem Risiko in 40 % ist das Angebot weg. Aufgeflogener Bluff: halb weg, halb 15 % weniger. Sind alle weg: 1 Jahr Mindestgehalt beim schwächsten Team. Ab 33 fallen Angebote weg (`GW.absage`), ohne Angebot ist die Karriere vorbei.
- **Geld:** Gehalt kommt in vier Raten, je Block eine, dann der Unterhalt (reicht es nicht, wird verkauft: Jet, Yacht, Haus am Meer, Anwesen). `K.kasse` ist ein Entwurf, erst „Fertig“ bucht. Betreuer kosten je Block ein Viertel und laufen weiter (`K.stab`), der Berater wirkt beim Vertrag am Ende dieser Saison.
- **Zwischen den Spielen** (seit 0.13.1): `X.gd.laden` öffnet `K.kasse` mit `saison:1` in Vorsaison, vor jedem Spiel, nach dem Block und in den Playoffs, `q.zu` ist der Rückweg, auch nach einem Neustart. `q.kauf` ist eine Liste, beliebig viele große Käufe.
- **Betreuer mitten im Block:** Preis anteilig für die restlichen Spiele (`stabPreis`), der Berater immer voll. Entlassen bringt nichts zurück, dafür ist dieselbe Stufe bis zum Blockende schon bezahlt (`L.stabZ`). Nur bevor ein Block begonnen hat (`q.frisch`) lässt er sich frei umstellen.
- **Sparziel** (`K.sparziel`, Stern neben jeder großen Sache): nur eine Anzeige, `sparStand` liefert den Balken. Rot ist, was der gewählte Kauf davon wegnimmt.
- **Analyst:** Die Schwäche des direkten Gegenspielers in Topspielen (`schwaeche`: Dreier, Pump Fake, Crossover) gilt immer, er verrät sie nur. Mit Testspielern gemessen, alle drei wirken. Nur Topspiele der Saison, in den Playoffs hilft Stufe 2 gegen die Anpassung (25 % schwächer).
- **Geförderter Rookie** (`K.talente`): nach 2 bis 3 bezahlten Jahren Teamstärke +4 und eigene Figur auf dem Feld. Wer den Verein wechselt, trifft ihn dort später als Gegner. Ab dem zweiten Jahr.
- **Besitz** `K.besitz`: Image und Coach ändern sich nur beim ersten Kauf. Verkauf jederzeit zum halben Preis. Neue Sachen: ein Eintrag in `WOHNEN`, `AUTO` oder `KLEIN` (namen.js), dazu eine Zeichnung in `HAUS` oder `AUTOS`.
- **Zuhause** liegt vor jedem Saisonspiel, in der Vorsaison und im Sommer über dem Blatt (dritter Wert von `zeige`), Antippen öffnet die Übersicht. Playoffs und Berichte zeigen weiter den Platz.
- Bots nach 10 Jahren: Gehalt meist 30 bis 55 Mio., viele sparen über 80 Mio. an.
- **Extras** (`EXTRA` in geld.js, `K.besitz.extra`, ab dem zweiten Jahr): Hund, Spielzimmer und Uhren stehen nicht in der Chronik. Haus am Meer +5 Energie je Block; Yacht Team +5 je Sommer, Image −5 nach verfehltem Vereinsziel; Jet: Topspiele kosten 5 Energie weniger, Team −5 je Sommer. Unterhalt 10 %. Eigenes Bild am Meer (`ZUHAUSE.meer`).

## Szenen ohne Ball (seit 0.8.1)
Lukas' Auftrag vom 22.12.2026. Alles in `ohneball.js`, Stellwerte `OB`, Aufstellungen `SZ`. `new Sim({ohne:{art,blind}})`, nur Halle. `sim.ohne` = Lukas hatte den Ball noch nicht, `sim.blind` = er wird übersehen, `sim.kontaktH` = er hatte ihn.
- Ablauf: Ein Mitspieler führt den Ball, der Wurf-Knopf heißt „Ball fordern“. Vier Szenen: `raus` (von unten nach außen), `linie` (an der Grundlinie entlang), `oben` (vom Flügel zur Mitte), `fluegel` (ohne Block). Ohne Ruf kommt der Ball nach 3,6 bis 4,5 s, dann ist es ein normales Eins gegen Eins. Die Zeit läuft erst, wenn man sich bewegt.
- **Lücken zeigt nur die Haltung** (`d.hal`, gezeichnet in figuren.js): `eng` klebt tief an ihm und läuft am Block hinterher (zum Korb ziehen), `ball` steht aufrecht und schaut zum Ball (in seinem Rücken schneiden), `haengt` rudert am Block (rauslaufen, werfen), leer = passt auf, schaut aber manchmal kurz weg. Keine Pfeile, keine Hinweise: Die Ringe sind bis zum Fangen weiß, der blasse Ring zeigt nur, wer der eigene Verteidiger ist.
- Hängen bleibt er eher, je enger man am Block vorbeiläuft, und nur, wenn der Block zwischen beiden steht.
- Knopf beim Fangen gehalten = Wurf startet sofort (`fang`). Der Pass ist nur durch den eigenen Verteidiger gefährdet (`b.nur`, `obDeckung`), über andere geht er im Bogen.
- Karriere (`OHNE`, `ohneBall` in karriere.js): Anteil Playmaker 20 %, Shooter 50 %, Slasher 40 %. Der Typ folgt fließend aus den Werten (Zuwachs seit dem Start), am Anfang sind es 37 %. Übersehen: Bank 25 %, Starter 10 %, Star 2 %, nie in der Schlussphase. Nach einem Angriff ohne Ballkontakt beginnt der nächste mit Ball (`S.nie`). Übersehene Angriffe zählen nicht für die Note, ein abgefangener Ruf schon (`gefordert`).
- Kamera: Mitte zwischen Lukas und Ballführer, Zoom 1,24.
- Test: `node dev/bots_ohne.js 400 .3 liest,raus,cut,sofort,wartet [Szene]`. Punkte je Angriff seit 0.8.2 bei Stärke 30: liest die Haltung 1,0, läuft immer raus 0,8, immer zum Korb 1,05, fordert im Stand 0,75, wartet 0,8.
- Nicht enthalten, von Lukas gestrichen oder später: selbst Blöcke stellen in diesen Szenen, Helfen in der Defense (frühestens 0.10). Seit 0.9 bestimmt der Teamwert mit, ob man übersehen wird.

## App und Veröffentlichen (seit 0.7)
- **Anleitung zum Installieren** (`anleitung` in app.js, seit 0.11): erscheint einmal auf dem Handy im Browser, seit 0.15 zwischen dem ersten Spiel und dem Erstellen, nie in der App oder mit vorhandenem Stand, später über die Einstellungen. Android mit Dialog des Browsers, sonst Schritte. Eingebaute Browser (WhatsApp, Instagram) verweisen auf Chrome oder Safari. Grund für den frühen Zeitpunkt: Auf dem iPhone hat die App einen eigenen Speicher. Test: `python3 dev/test_install.py Ordner`.
- `version.js` ist die einzige Stelle für die Versionsnummer. `sw.js` liest sie mit: neue Nummer = alle Dateien werden neu geladen und auf einen Schlag getauscht. **Ohne neue Nummer sehen installierte Apps die Änderung nicht.**
- Neue Dateien in `DATEIEN` (sw.js) eintragen. `node dev/pruefe.js` prüft das, `python3 dev/test_app.py` prüft Offline-Start, Update und Spielstand.
- Update: direkt nach dem Öffnen von selbst, sonst über „Neue Version laden“ im Hauptmenü, nie mitten im Spiel (`app.js`).

## Wie es heute funktioniert (für die nächsten Pakete)
- Rebound: Ball prallt frei ab (`predict` schätzt den Landepunkt). Ohne Sprung hat ihn, wer unter 0,62 m dran ist, sobald er unter 2,45 m fällt. Mit Sprung (`rebound`) steigt die Griffhöhe mit, dazu 0,7 m Griffweite und leichter Zug zum Ball. Im Fallen und kurz nach der Landung greift man nicht, zu früh springen kostet also. Rückmeldung nur „Zu früh“ oder „Zu weit weg“. Alle Stellwerte stehen in `REB` (sim.js), auch die der Gegner und Mitspieler.
- Aus (seit 0.5.1): Überquert ein freier Ball die Linie (`aus` in `ORTE`), endet der Angriff sofort mit dem Hinweis „Aus“, 0,7 s später geht es weiter. Wie bisher ist damit der Angriff vorbei, egal wer zuletzt dran war. Sobald der Ball aufgekommen ist, laufen alle ihm selbst nach statt zum Landepunkt.
- Wurf-Knopf in der Luft mit Ball gedrückt halten: Wurf startet direkt bei der Landung.
- Dunk: wird beim Drücken entschieden (`dunkArt`): im Lauf zum Korb, Weg frei (`lane` ≥ 0,6), Contest höchstens 0,35 + 0,5 × Korblegerwert. Arten ab Wert 45 / 55 / 65 / 78 (`DUNKS`), bessere kommen öfter dran. Frei trifft er immer, sonst wie ein Korbleger. Losgelassen wird vorher gewertet, ausgeführt erst am Ring (`s.pend`); ein Fehlversuch prallt am Ring ab.
- Crossover: wirkt nur, wenn der Verteidiger gerade in die alte Laufrichtung unterwegs ist (`cross`, Wert `com`). Das wird bewusst nicht angezeigt.
- Begriffe in `Sim`: O greift an, D verteidigt, H führt den Ball (auf dem Freiplatz immer O[0]), A ist immer das eigene Team, `hero` immer A[0]. `new Sim({def:true})` = Gegner greift an, `new Sim({ft:2})` = Free Throws. Ein Sim ist ein Angriff, `weiter()` in `spiel.js` entscheidet, was danach kommt.
- Help-Defense (`HELP`): je Drive volle Hilfe (42 %), nur antäuschen (25 %) oder beim Mann bleiben (dann evtl. späte Hilfe am Ring). Der dritte Verteidiger rotiert manchmal mit.
- Steal: gute Chance nur im kurzen Moment, in dem der Ballführer die Hand wechselt (`stealFenster`). Daneben = 0,5 s aus der Position, der Gegner zieht vorbei, dazu Foulgefahr (20 %, je weiterem Griff im selben Angriff +30 %).
- Block: muss nah am Werfer und noch im Hochsteigen sein, wenn der Ball die Hand verlässt. Beim echten Wurf verlassen die Füße den Boden, beim Pump Fake nicht. Wer in den Werfer springt, riskiert ein Shooting Foul. Kein Text erklärt zu frühes Springen.
- Fouls: Reach-In = Check Ball (Gegner behält den Ball), ab dem 4. Teamfoul (`BONUS`) 2 Free Throws. Shooting Foul = so viele Free Throws wie der Wurf wert war, bei Treffer And-One. Nach Free Throws wechselt der Ball. Auch die Gegner foulen Lukas (`FOUL`).
- Mitspieler in der Defense: Stärke wird je Angriff ausgelost (`mlvl` 0,1 bis 0,8). Läuft Lukas klar zu einem anderen Gegner, übernimmt der Mitspieler dessen Mann.
- Laufhilfe in der Defense: Wer mitläuft, wird sanft auf die Linie Mann–Korb gezogen (`heroDef`). Ohne Eingabe passiert nichts.
- Ringe in der Defense: Weiß = Lukas, farbig = sein Mann (Grün zu, Rot frei).
- Partie: Läuft die Uhr ab, wird der Angriff zu Ende gespielt. Unentschieden = Overtime, wer nach einem Angriff vorn liegt, gewinnt.
- Alle Stellwerte des Gegners im Angriff stehen in `GEG` (gegner.js), Gewichte der Spielzüge in `GEG.zug`.
- Teams: `TEAMS` in gegner.js. `tm` enthält nur Abweichungen vom neutralen Stil `TM0` (sim.js, dort sind alle Werte erklärt). `this.tm` gilt für den Gegner, `this.dtm` für das Team, das gerade verteidigt (das eigene ist immer neutral). Neues Team = ein Eintrag in `TEAMS`.
- Teamstile gemessen auf Stärke 30: Rainmakers werfen gut 55 % ihrer Würfe als Dreier (Red Hooks etwa 32 %), Bulldozers nur rund 22 %. Pickpockets greifen schon nach 0,5 s Stehen zu (sonst 0,75 s), Brick Wall erst nach 1,25 s. Gegen Fast Lane holt man am leichtesten eigene Rebounds, gegen Brick Wall punktet man am schwersten.
- **Die Bot-Zahlen ab hier stammen aus der Zeit vor 0.8.2.** Seitdem trifft Lukas seltener, eigene Punkte je Angriff liegen rund ein Viertel tiefer.
- Stufen im Bot-Test (Red Hooks), Punkte je Angriff eigene / Gegner: Rookie 1,3 / 0,7, Profi 1,2 / 0,7, All-Star 1,0 / 0,85, Legende 0,85 / 1,05. Rookie und Profi liegen eng beieinander.
- Statistik: `bilanz()` in spiel.js schreibt nach jeder Partie `SV.ges` (Summen, Bestwerte), `SV.gegen` (Siege/Niederlagen je Team) und `SV.spiele` (letzte 10).
- Richtwerte Defense, zugelassene Punkte je Angriff (Gegner 30 / 60 / 90): nur stehen 1,1 / 1,25 / 1,3, sauber mitlaufen 0,7 / 1,0 / 1,3, gezielte Steals 0,8 / 0,9 / 1,0, Steal spammen 1,0 / 0,9 / 1,1, Blocks gut getimt 0,5 / 0,6 / 0,85.
- Richtwerte Offense, Punkte je Angriff (Gegner 30 / 60 / 90): durchziehen 0,9 / 0,75 / 0,7, durchziehen mit Rebound-Knopf 1,3 / 1,1 / 0,85, kluges Spiel 1,3 / 0,9 / 0,6. Bots mit „+“ nutzen den Rebound-Knopf. Gut getimt holt man direkt unter dem Korb etwa jeden zweiten eigenen Fehlwurf.

### Eigene Screens (seit 0.6)
- Ablauf in sim.js: `screen()` ruft ohne Ball `pick()` auf, `this.pk` ist der laufende Screen (Platz, Zeit), `pickStep` stellt Lukas hin (`hero.act='screen'`). Der Mitspieler zieht dann mit `mateZug` los, `m.dr` ist sein Zug, `this.zug` der Mitspieler, der gerade zieht. Stellwerte in `PICK`.
- Er schätzt alle 0,09 s die erwarteten Punkte von Zug, Wurf, Pass zu Lukas und Pass zu einem anderen und nimmt das Beste. „Ball!“ geht jederzeit. Kommt er nicht durch, spielt er zurück.
- Sein Verteidiger läuft entweder unten durch (40 %, dann ist der Wurf frei) oder hinterher (dann ist der Weg frei). Lukas' eigener Verteidiger tritt dem Ballführer entgegen (`stoppt`, dann ist Lukas frei) oder bleibt bei Lukas. Manchmal tauschen beide.
- Timing zählt, wird aber nicht erklärt: Früh abrollen bringt eher Pässe, lange stehen eher freie Dreier des Mitspielers.
- Trifft der Mitspieler danach selbst, steht „Screen-Assist“ da, gezählt wird es als Assist.
- Bot-Test Halle, Punkte je Angriff Profi / All-Star: Screen und Abrollen 1,2 / 1,1, Screen und nach außen 1,2 / 1,1, lange stehen 1,1 / 1,0. Kluges Spiel ohne eigene Screens 1,1 / 0,9. Auf dem Freiplatz ist „nach außen“ mit 1,4 / 1,3 am stärksten.
- Ohne eigenen Screen ist die Logik unverändert: je 400 Szenen Offense und Defense, Freiplatz und Halle, liefen mit gleichem Zufall in 0.5.1 und 0.6 gleich ab.

### Bild und Takt (seit 0.6)
- Die Logik rechnet 120 Schritte je Sekunde. Vorher fielen auf ein Bild mal ein, mal zwei, mal drei Schritte. Gemessen bei gleichmäßigem Lauf mit 5,2 m/s: im Bild 2,6 bis 7,8 m/s bei 60 Hz und 3,9 bis 7,8 bei 90 Hz, jetzt 5,15 bis 5,20. `zwischen()` und `zurueck()` in spiel.js zeichnen die Lage zwischen zwei Schritten, die Logik merkt davon nichts.
- `tv()` in figuren.js liefert kurzlebige Vektoren aus einem Vorrat. Nur innerhalb von `Figur.update` benutzen und nichts davon aufheben.

### Halle und Spielerzahl (seit 0.5)
- Nur 5 gegen 5, die Aufstellungen für 4 gegen 4 sind entfernt. `new Sim({ort:'halle',n:5})`, ohne Angabe Freiplatz mit 3. Maße, freie Plätze und Aufstellungen je Ort stehen in `ORTE` (sim.js), `this.C` ist der aktuelle Ort, `this.n` die Spieler je Team. O[1], O[3], O[4] stehen außen, O[2] ist immer der Center und stellt den Screen. Auswahl im Menü: `FELDER` (spiel.js). Licht und Kamera je Ort: `ANSICHT` (buehne.js).
- Alles, was nur ab 4 gegen 4 gilt, hängt an `n>3` (`viele`). Der Freiplatz bleibt davon unberührt.
- Verteidiger ohne Ball stehen auf der Ballseite eng und sinken auf der Gegenseite ab (`ABST`). Beim Drive helfen sie öfter als im 3 gegen 3 (`MEHR`), dadurch wird außen jemand frei: Zug zum Korb und Pass nach außen ist der wichtigste Spielzug.
- Ringfarbe ab 4 gegen 4 rechnet die Flugzeit des Passes mit (`openness`, `NAH`). Grün ist selten, stimmt dafür: Rund drei Viertel dieser Pässe führen sofort zu einem freien Wurf.
- Mitspieler werfen zugestellt nicht mehr, sondern passen zurück oder weiter. Zum Rebound gehen nur die nächsten (`holt`), sonst gibt es ein Knäuel.
- Bot-Test Profi / All-Star, Punkte je Angriff: kluges Spiel 1,15 / 1,0 bis 1,2, nur durchziehen und passen 1,0 / 1,0. Zugelassen bei sauberem Mitlaufen 0,6 bis 0,8 / 0,8, Legende 0,9 bis 1,0. Liegt nah am Freiplatz. Die Bots erreichen in der Halle kaum Dunks, weil der Weg selten frei ist.
- Aufwand je Bild: 5 gegen 5 braucht rund 530 Zeichenaufrufe, der Freiplatz rund 450. Die Zuschauer der Halle sind je Körperteil ein gemeinsames Mesh. Auf dem Handy noch nicht gemessen.

## Fahrplan
1. ~~0.2 Angriff rund machen~~ fertig (Rebound-Knopf, vier Dunks, Korblegerwert).
2. ~~0.3 Gegner greift an, ganze Partie~~ fertig (Defense, Fouls, Free Throws, Spieluhr).
3. ~~0.4 Partie fertig~~ fertig (Gegnerteams, Stufen, Statistik).
4. ~~0.5 Hallentest~~ fertig, entschieden: 5 gegen 5.
5. ~~0.6 Eigene Screens, Wurfwerte, Freiwurf, Ruckler, Icon~~ fertig, Lukas testet.
6. ~~0.7 College-Karriere und App~~ fertig, Lukas testet.
   ~~0.8 NBA~~ fertig, Lukas testet.
   ~~0.8.1 Szenen ohne Ball~~, ~~0.8.2 College-Feedback~~ fertig, Lukas testet.
   ~~0.9 Beziehungen, Interviews, Sponsoren~~ fertig, Lukas testet.
   ~~0.9.1 Verträge, Geld, Stab, Zuhause~~, ~~0.9.2 drei Spielstände~~, ~~0.9.3 aufgeräumte Oberfläche~~, ~~0.9.4 leichterer Einstieg~~, ~~0.9.5 Weiterspielen auf dem Freiplatz~~, ~~0.9.6 mehr Pässe nach draußen~~ fertig, Lukas testet.
   ~~0.10.0 Sicherung, Karriereende, Hall of Fame, Auszeichnungen, MVP-Rennen, Dreierwettbewerb~~ fertig.
   ~~0.10.1 Trades, Startbild nach Karrierestand~~, ~~0.10.2 Freiplatz, Turnier, Kind, nächste Karriere~~, ~~0.10.3 Markenzeichen, Defense, Fastbreak, Extras, eigener Schuh~~ fertig.
   ~~0.10.4 Klang~~ fertig. Danach laut Dauerauftrag ohne Freigabe: ~~0.10.5 Blöcke, Pokal, Geld~~ fertig, ~~0.10.6 Meine Leistung zählt sichtbar~~ fertig, ~~0.10.7 Ereignisse, besondere Lagen, Testdaten~~ fertig, ~~0.11 Spielgefühl~~ fertig, ~~0.11.1 Startbildschirm und Pokal~~ fertig, ~~0.12 Abwechslung, Spielzüge, Zusammenspiel~~ fertig, **TEST 1 und 2 laufen nebenher**, Siegquote erst mit mehr Testdaten anpassen, ~~0.13 Look und Atmosphäre~~, ~~0.13.1 Geld zwischen den Spielen~~ fertig. Danach Lukas' Auftrag „1.0 Freunde-Version“, ohne Nachfragen: ~~0.14 nichts geht verloren und Fehlersuche~~ fertig, ~~0.15 Einstieg~~ fertig, ~~0.16 Teilen-Karte und große Momente~~, ~~0.16.1 erster Start~~, ~~0.16.2 Blitzszenen~~ fertig, 1.0 Geräte, Texte, Balance.
7. ~~Fastbreak in der Halle~~ fertig (0.10.3).
8. **1.0 Karriere** (Entscheidungen von Lukas, 22.12.2026):
   - Einzelspieler-Karriere bis in die NBA, dort bis Titel und Hall of Fame. Reiner 3-gegen-3-Streetball werde schnell langweilig.
   - Rund 20 Spiele pro Saison. Gespielt werden Ausschnitte mit mehreren Angriffen, Offense und Defense, immer nur auf einen Korb. Eigene Leistung, Entscheidungen und Timing bestimmen die Statistik und teilweise den Ausgang. Es darf schiefgehen.
   - Hochspielen, besser werden, mehr Respekt.
   - Team- und Starnamen leicht ironisch abgewandelt wie in PES 5/6. Statt Logos nur Farben, die ans Team erinnern. Kleines Projekt für ihn und ein, zwei Freunde.
   - Er soll nicht immer Ballführer sein, eigene Position vermutlich Guard (noch nicht zu Ende besprochen).

Langfristige Ideen von Lukas: eigener Rebound-Wert als Stat; Mitspieler mit eigenen Werten (auch Defense) traden und verpflichten, eigenes Team aufstellen.

## Offen
- Fragen zu 0.16: Gefällt dir die Karte so, wie sie ankommt? Sind die großen Momente lang genug oder zu lang? Fehlt eine Stelle zum Teilen?
- Annahmen in 0.16, die Lukas ändern kann: Der Pokalsieg zählt nicht als erster Titel (nur die Meisterschaft); wer schon Meister war, bekommt den Auftritt beim nächsten Titel; beendete Karrieren bekommen ihn nicht nachträglich.
- Ungeprüft auf echten Geräten: Teilen mit Bild in WhatsApp, vor allem ob der Text mit dem Link dabei bleibt. Die Klänge sind nur gemessen, nicht gehört.
- Fragen zu 0.16.2: Erkennst du in den drei Szenen, was passiert, oder sind zwei besser? Ist das Tempo der Schnitte richtig?
- Annahmen in 0.16.2, die Lukas ändern kann: Sitzt er fast die ganze Zeit, zeigt der Zeitraffer vor allem die Bank; Rebounds zählen als Szene, wenn sonst nichts Größeres da war.
- Fragen zu 0.16.1: Ist das erste Spiel bis 11 zu lang oder genau richtig? Versteht man das Wischen beim Passen sofort? Fehlt dir etwas, weil jetzt so wenig erzählt wird?
- Annahmen in 0.16.1, die Lukas ändern kann: „Karriere starten“ ist der große Knopf, „Nochmal?“ der kleine; „Nochmal?“ ist gleich schwer; auch nach einer zweiten Karriere ist der Anfang kurz; vor dem allerersten College-Spiel gibt es keine Auswahl des Fokus.
- Fragen zu 0.15: Sind die Übungsszenen kurz genug? Erscheinen die Kacheln zum richtigen Zeitpunkt?
- Ungeprüft auf echten Geräten: Vorschau in WhatsApp, Edge auf dem Handy (nur in Chromium mit wechselnder Höhe geprüft), App auf dem iPhone.
- Annahmen in 0.14, die Lukas ändern kann: „Hauptmenü“ und Neustart kosten keinen Angriff mehr; nach jeder Pause durch Anruf oder Neustart zählt es kurz herunter.
- Ungeprüft auf echten Geräten: Pause bei einem Anruf, Zurück-Geste in der installierten App.
- Annahmen in 0.13.1, die Lukas ändern kann: Einstellen mitten im Block kostet nur den Rest des Blocks (der Berater den ganzen); in den Freiplatz einzahlen geht schon im ersten Jahr; ein Schuhkarton je Block.
- Fragen zu 0.13: Erkennst du auf jedem Boden Spieler und Ringe gut? Läuft es in vollen Hallen weiter flüssig? Stört es, dass das Publikum auswärts zum Gegner hält?
- Annahmen in 0.13, die Lukas ändern kann: Auswärtsspiele finden sichtbar beim Gegner statt; die Tageszeit kommt von der Uhr des Handys; große Tage (Auftakt, Weihnachten, Pokalhalbfinale) sind daheim.
- Fragen zu 0.12: Klappen die neuen Aktionen aus dem Laufen heraus, ohne dass du sie suchst? Lohnt sich Passen jetzt mehr? Stellen die Mitspieler zu oft oder zu selten Screens?
- Annahmen in 0.12, die Lukas ändern kann: die Schwellen der Aktionen (58 bis 74); Führungen gehen selten verloren; ein verpasster Wurf nach dem Einwurf schadet der Bewertung wenig.
- Fragen zu 0.11.1: Findest du auf dem Startbildschirm alles, oder ist es jetzt zu voll? Ist der Pokal klar genug? Zeigt der rote Punkt das Richtige?
- Annahmen in 0.11.1, die Lukas ändern kann: Der Freiplatz hat eine eigene Kachel, Sponsoren teilen sich eine mit dem Vertrag; keine Überschriften über den Reihen. Auf kleinen Handys (360 × 660) muss man für die letzte Reihe scrollen.
- Entschieden, kommt in 1.0: eng verteidigte Dunks treffen zu etwa 75 %, freie immer; „Unsterblich“ wird selten.
- Fragen zu 0.11: Fühlen sich Vibration und Netz richtig an oder ist etwas zu viel? Ist die Wiederholung kurz genug? Sind die Szenen im 2. und 3. Viertel gut verteilt?
- Annahmen in 0.11, die Lukas ändern kann: Zeitlupe nur bei eigenen Würfen, die das Spiel entscheiden; Bankspieler spielen weiter nur in zwei Vierteln; die Schlusssekunden ticken leise statt zu piepen.
- Ungeprüft auf echten Geräten: Vibration, Installieren auf iPhone und aus WhatsApp heraus.
- Fragen zu 0.10.7: Kommen die Ereignisse oft genug, ohne zu stören? Spürst du ihre Wirkung im nächsten Spiel? Entscheidest du im Fastbreak jetzt wirklich, oder reicht immer derselbe Weg?
- Annahmen in 0.10.7, die Lukas ändern kann: 6 statt 8 Ereignisse je Saison plus 3 Teile der Geschichte; kein Ereignis in den Playoffs; die Lage ersetzt die Spielnummer in der Kopfzeile.
- Fragen zu 0.10.6: Merkst du ohne Text, ob du heiß oder kalt bist? Erkennst du jetzt, wie die Defense steht? Gewinnst du mit guten Szenen zu sicher?
- Annahmen in 0.10.6, die Lukas ändern kann: 6 bis 8 eigene Angriffe in Topspielen gelten für das ganze Spiel; Hall of Fame ab 75 statt 50 Punkten, Unsterblich ab 200 statt 100.
- Offen aus 0.10.6: Als Bankspieler kommen etwa 65 % der Punkte aus gespielten Szenen, als Starter etwa 40 %, als Star etwa 30 % (Lukas will rund die Hälfte). Mehr geht nur mit mehr eigenen Angriffen oder weniger Punkten im Zeitraffer.
- Annahmen in 0.10.5, die Lukas ändern kann: Das Halbfinale steht jede Saison fest; Pokalspiele zählen für die Tabelle; auch vor Block 1 gibt es ein Ziel; ein verfehltes Ziel kostet nichts; ein Schuhkarton je Pause; die erste Rate kommt im Sommer.
- Annahmen in 0.10.3, die Lukas ändern kann: Hund, Spielzimmer und Uhren zählen nicht als großer Kauf; der Hund lässt sich nicht verkaufen; Yacht und Jet wirken jeden Sommer; der Schwerpunkt zählt auch im Spiel.
- Annahmen in 0.10.2, die Lukas ändern kann: Punkte 1 und 2 wie beim Streetball; nach einer Niederlage ist das Turnier vorbei; das Kind spielt ab 16 mit; wer weder Hall of Fame, Freiplatz noch Verein geprägt hat, endet als „Echter Profi“.
- Annahmen in 0.10.1, die Lukas ändern kann: keine Trades im ersten Jahr und nicht zum Team des Rivalen; Verletzte werden nicht getauscht; im Sommer tauscht der Verein nur nach Aufschub, das zählt schon zur neuen Saison; ein Veto kostet nichts.
- Annahmen in 0.10.0, die Lukas ändern kann: Vereinslegende schon vor dem Publikumsliebling, wenn man 8 Jahre blieb; ab 33 darf man nach jeder Saison sofort aufhören, dann ohne Abschiedstour; der Dreierwettbewerb lässt sich auslassen; das Handy-Timing gilt auch dort.
- Auf Lukas' Handy noch nicht geprüft: schwarzer Streifen oben (seit 0.10.3 wechselt die installierte App beim ersten Tippen in den Vollbildmodus, `app.js`, ungetestet), Halle ruckelfrei nach 15 Minuten, Offline-Start, Teilen der Sicherung.
- Die Bots reagieren gleichmäßiger als ein Mensch.
