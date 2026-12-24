# Rookie: Legacy – Entwicklungsnotizen
Basketball fürs Handy (Hochformat, Android). Vorbilder: New Star Soccer (Karriere), NBA 2K (Shot-Meter), Sprössling (Joystick). Kleines Projekt für Lukas und ein paar Freunde.
Online: https://gen1helles.github.io/rookie2/ (jeder Merge in `main` erscheint dort nach etwa einer Minute). Repo, Webadresse und Speicherschlüssel heißen weiter rookie2.

**Wie etwas gebaut ist, steht je Bereich in `TECHNIK.md`.** Nicht am Stück lesen: `grep -n "^##" TECHNIK.md`, dann nur den passenden Abschnitt. Neue Technik dort eintragen, hier nur Stand, Regeln und Offenes.

## Stand: Version 1.0.9.1 (24.12.2026), „Bewegungen“
- **Freies Spiel** auf dem Freiplatz (3 gegen 3) und in der Halle (5 gegen 5), Übungen, sechs Gegnerteams, vier Stufen.
- **Karriere:** College, Draft, NBA mit Playoffs, Pokal, Trades, Verträgen, Geld, Beziehungen, Auszeichnungen, Karriereende und nächster Generation. Drei Spielstände.
- **Neu in 1.0.3 (nur NBA):** Gegnerischer Star gefährlicher, mit eigener Form (glüht, kühlt ab, wenn Lukas ihn stoppt). Riskante Pässe zum Abfangen. Auszeit des Gegners nach einem Lauf, eigene Form -1. Eigene Punkte im Zeitraffer -15 %. Blitzszenen zeigen Fehlwürfe, Blocks und Ballverluste nach echter Quote. Bedrängte „gut“-Würfe fallen öfter, Trefferquote gleich. Testdaten bleiben über alle Versionen.
- **Neu in 1.0.4:** Meister-Karte zum Teilen, auch für frühere Titel (Chronik, Saisons). Teamstärke beim Vertrag mit Lukas und dem letzten Ergebnis, Vereinsziel „Titel verteidigen“. Pfeil an allem, was man antippen kann (rechts = neue Seite, unten = klappt auf). Im Sommerturnier spielen Geschlagene nicht mehr gegen dich.
- **Neu in 1.0.4.1:** Vorschau des neuen Modus („Platzhirsch“, wird 1.1): im Hauptmenü unter Einstellungen. Drei Spiele 3 gegen 3 bis 15 (das letzte bis 21) auf den Stufen 1, 3 und 5, dazwischen kommt ein Gegner ins Team. Neue KI, die sich Lukas’ Gewohnheiten merkt und darauf reagiert. Karriere und freies Spiel denken wie bisher. Testansicht: fünfmal auf „Einstellungen“ tippen.
- **Neu in 1.0.5 (nur NBA):** Verhandeln mit jedem Team, das ein Angebot macht, so oft die Geduld reicht (Gesicht des Managers). Jeder erfüllte Wunsch macht den nächsten riskanter, Gegenvorschläge, Angebote gegeneinander ausspielen oder bluffen. Zwölf Boni, alle mit Haken. Auch die Verlängerung ist verhandelbar. Angebot mit Anfangswert und Erklärtext stehen immer da, von Lukas so gewollt, auch über 20 Wörter.
- **Neu in 1.0.6 (nur NBA):** Vereinswechsel mit Abschied und Ankunft. Das neue Trikot tragen erst wenige Fans, mit guten Spielen mehr. In der alten Halle reagiert das Publikum auf jede Ballberührung, ein früherer Mitspieler verteidigt. Ein Titel zählt mit einem Superteam 8, nach der Heimkehr 15 (steht beim Angebot). Nach fünf Saisons bei einem Verein hängt das eigene Trikot in der Halle. An der Schwierigkeit ändert das nichts.
- **Neu in 1.0.6.1 (Platzhirsch, nach Lukas’ erstem Test):** Name steht fest. Spieltempo wie auf dem alten Freiplatz (Lukas: „das originale Spieltempo bevorzuge ich“), Angriffe beginnen ruhiger. Tauschauswahl mit Gesicht, Gesamtzahl und klarem Upgrade. Testdaten zählen den Modus mit. Neuer, dumpfer Ball-Aufschlag im ganzen Spiel.
- **Neu in 1.0.6.2:** Am Freiplatz ruhige echte Umgebung ohne Vögel, Grillen und Stimmen (Lukas: zu kurze Schleife, störend). **1.0.6.3:** Ball, Ring und Brett sind echte Aufnahmen, von Lukas auf einer Hörseite gewählt (Ball draußen Steinboden, in der Halle kurz und satt). Nicht mehr durch gerechnete Klänge ersetzen. **1.0.6.4:** Freiplatz und Platzhirsch klingen wie die Karriere (gleiches Publikum, keine „Ratsche“, kein Zischen beim Pass). **1.0.6.5:** Netz und Ballannahme sind ebenfalls echte Aufnahmen nach Lukas’ Wahl.
- **Neu in 1.0.7:** Vom 24. bis 26.12. (Datum des Handys) ist überall auf dem Freiplatz Weihnachten: Schnee, Lichterketten, Mützen, dazu eine Überraschung (`fest.js`, nicht verraten). Die Teilen-Karten haben einen Festrahmen. Danach ist alles von selbst weg, nichts davon steht im Spielstand.
- **Neu in 1.0.8 (nur NBA):** Bekannte Stars altern nicht, haben gute und schwächere Jahre und wechseln manchmal das Team. Höchstens drei neue Stars je Karriere, mit Einführung und Duellen. Nur Rollenspieler werden ersetzt. Teams steigen auf und fallen ab. Vor jeder Saison „Liga-News“, in der Chronik Meister und MVP jedes Jahres. Ewige Bestenliste (Ranglisten, Reiter „Legenden“): Überholen wird kurz gemeldet, die Top 10 bekommen einen eigenen Bildschirm. An der Schwierigkeit ändert das nichts.
- **Neu in 1.0.9 (alle Modi, nur Bild):** Acht Dunks und vier Korbleger je nach Anlauf und Gegner, Kontakt in der Luft, Fehlwürfe tanzen auf dem Ring oder gehen erst ans Brett. Gesichter und Gesten nach Treffer, Fehlwurf, Foul, Block und Spielende. In der Halle sitzen beide Bänke hinter der Grundlinie und reagieren. Zeiten, Wege und Quoten unverändert (`luft.js`, `bank.js`).
- **Neu in 1.0.9.1:** Platzhirsch spielt sich genau wie der Freiplatz: gleicher Code für Steuerung, Ball, Pässe, Würfe, Körper und Mitspieler. Eigen sind nur Entscheidungen und Stärke der Gegner und die Matchregeln. Der Shot-Meter springt beim perfekten Wurf rechts außen nicht mehr auf die andere Seite (alle Modi).
- `FORMAT` ist 4, Stände seit 0.8 laufen weiter.
- Reihenfolge der Versionen: 0.7 College, 0.8 NBA, 0.9 Beziehungen und Geld, 0.10 Karriere komplett, 0.11 Spielgefühl, 0.12 Aktionen und Spielzüge, 0.13 Look, 0.14 nichts geht verloren, 0.15 Einstieg, 0.16 Teilen-Karte, große Momente, Blitzszenen. Einzelheiten in den Pull Requests.

## Sprachregel (Lukas)
**Die Oberfläche ist deutsch. Englisch sind nur gängige, coole Basketballbegriffe, wo sie passen:** Offense, Defense, Steal, Block, Rebound, Assist, Dunk, Layup, Crossover, Ankle Breaker, Pump Fake, Screen, And-One, Tip-Off, Check Ball, Reach-In Foul, Shot Clock. Nicht: „You : Opp“, „Win/Loss“, „Practice“, „open“, „Early/Late“.

## Entscheidungen von Lukas
- **Laufgefühl, Steuerung und Grafikstil nicht verändern**, außer er sagt es. Keine zusätzlichen Knöpfe.
- Er steuert nur seinen eigenen Spieler und verteidigt selbst. Mitspieler verteidigen mal gut, mal schlecht und passen oft zurück: so lassen.
- **Platzhirsch ist das Gameplay des Freiplatzes, unverändert**, als Serie ganzer Partien gegen stärker werdende Gegner. Keine eigenen Werte, `node dev/gleich_test.js` muss grün bleiben.
- Crossover-Timing nicht anzeigen und nicht erklären. Rebound-Hinweis klein halten, auf keinen Fall zu leicht.
- Fehlversuche bei Steal und Block spürbar, aber nicht hart bestrafen. Steal spammen darf keine Strategie sein.
- Wenig Pop-ups, aber Hinweise zu Wichtigem, das man sonst nicht findet (Karriereziel, Freiplatz). Nicht überladen, manches soll man selbst entdecken. Dunks so häufig lassen. Kein Zurück in der Karriere. Team- und Starnamen leicht ironisch abgewandelt, statt Logos nur Farben.
- Er will Überraschungen, auch beim Mitentwickeln: nie ankündigen, auch nicht in Versionshinweisen.
- Passen nur als Wischen vom Wurf-Knopf erklären. Im Tutorial keine Zeitlupe. Horn nur bei Shot Clock und Spielende, nirgends sonst Tröten oder Sirenen, auch nicht im Publikum. Kein Quietschen auf Parkett. Vibration so dezent lassen.
- Kein Hinweis auf Titelverteidiger (Ausnahme: das eigene Vereinsziel), Favoriten oder das Team, das ihn hinausgeworfen hat. Teams steigen auf und fallen ab (seit 1.0.8), aber ohne Hinweis, wer gerade stark ist.
- Star nach 2 bis 3 guten Saisons, 2 bis 3 MVP-Titel in sehr guten Karrieren, Hall of Fame erreichbar.

## Texte und Bildschirme (Auftrag Lukas, gilt vor allen anderen Aufträgen)
- **Grenzen je Bildschirm:** 1 Hauptaussage, höchstens 3 Infos, 1 Hauptknopf, höchstens 20 Wörter (ohne Dialoge, Tabellen, Listen, Einheiten). Zahl, Balken oder Symbol statt Satz. Keine Erklärtexte. Neue Info nur, wenn eine andere wegfällt.
- **Vor jeder Version:** alle Bildschirme als Bild ansehen, in 3 Sekunden verständlich? Die Browser-Tests melden „ZU VIEL TEXT“ (`worte` in dev/seite.py); aufgeklappte Details (`_mehr`) dürfen länger sein.
- **Details:** `tip(sichtbar, mehr)` in karriere_ui.js macht etwas antippbar (kleiner Pfeil rechts).
- **Vor dem Spiel:** Gegner, Energie, eine Entscheidung, Tip-Off. Die Entscheidungen (Training, Erholung, Team-Abend) stehen seit 0.12 nebeneinander in einer Zeile (Lukas, `.drei-r`). Darunter in der NBA drei Knöpfe mit Wert und Pfeil seit dem letzten Spiel (`drei` in nba_ui.js): Tabelle, Meine Stats, Ranglisten. Diese Seiten dürfen mehr zeigen, aber keine Sätze. Darunter seit 0.11.1 sechs Kacheln „Mein Leben“ (`leben`): Beziehungen, Zuhause, Freiplatz, Vertrag (mit Reiter Sponsoren), Vermächtnis, Chronik, je Symbol und Wert. Der rote Punkt zeigt Neues seit dem letzten Öffnen (`K.blick`, Vergleichswerte in `STAND`). Lukas will hier ausdrücklich mehr sehen, das geht für diesen Bildschirm vor die Grenze von 3 Infos. „Meine Stats“ zeigt nur noch Statistik. Das College hat weiter den Bereich „Spieler“.
- **Oben rechts** (`#ecke`): Hauptmenü und Einstellungen als Symbol. **Oben links** zwischen den Spielen: Karte teilen (`KARTE.ecke`).
- **Bilder** (`bilder.js`): Jedes Ereignis hat ein gezeichnetes Bild (Motive `MOTIV`, Zuordnung `WO`). `#haus` deckt immer den ganzen Platz zu, `--hb` (Höhe des Blatts) hebt die Zeichnung an. Nie die Lage des Blatts messen: Während der Übergänge ist sie falsch, so fehlte bis 0.16 die untere Hälfte. Test: `python3 dev/test_bilder.py Ordner 0/3` (Teil 0 von 3). Neue Szene = Eintrag in `WO`, sonst Ersatzbild nach Ort.
- **Im Spiel:** nur Spielstand und Restzeit. Die Shot Clock erscheint erst ab 4 Sekunden. Kein Ruf „Defense“. Zwischen den Abschnitten Stand und Zeit, der Coach-Auftrag kommt einmal als Sprechblase, danach hinter dem Spielstand. Karten ohne neue Info werden übersprungen.
- **Nach dem Spiel** (`ergebnis`): Ergebnis, Bewertung, Kurve des Spielverlaufs (`kurve`: volle Punkte = gute eigene Szenen, Ringe = schlechte), Punkte/Assists/Rebounds, höchstens eine Bestmarke, die 2 stärksten Zuwächse. Coach, Team, Image als Pfeil erst ab 4 Punkten Änderung (`DEUTLICH`).
- **Nach einem Block:** erst Tabelle (eigener Platz, je 2 Teams darüber und darunter), dann „3 freie Tage“ mit den Entscheidungen.
- Anzahl der Angriffe nie ankündigen. Coach-Sprüche höchstens alle 3 Spiele (`sagt`). College 2 × 20 Minuten, NBA 4 × 12.
- Dialoge: eine Sprechblase nach der anderen, je höchstens 2 kurze Sätze, gesprochene Sprache, jede Figur klingt anders, keine Sprüche, die man erklären muss.

## Vor jeder Version
1. `node dev/pruefe.js`, Tests nach CLAUDE.md, die zur Änderung passen, dazu Klicktest, Affentest und alte Stände.
2. Alle Bildschirme als Bild ansehen: `dev/test_nba.py` in sieben Teilen, `dev/test_karriere.py`, `dev/test_einstieg.py`, `BREITE=360` und `430`.
3. `version.js` erhöhen, sonst bekommen installierte Apps die Änderung nicht.

## Offen
**Auf echten Handys ungeprüft:** Bildrate auf schwachen Geräten, iPhone (nur im Safari-Kern von Linux geprüft), Edge auf dem Handy, Pause bei einem Anruf, Zurück-Geste und Vollbild in der installierten App, Teilen in WhatsApp (bleibt der Link beim Bild?), Vorschaubild in WhatsApp. Klänge sind nur gemessen, nicht gehört.

**Neuer Modus 1.1:** Schritt 1 (KI-Labor) und 2 (Vorschau) sind fertig, es folgen Schritt 3 bis 5 aus dem Auftrag (Serie mit Auswahl der Crews, Belohnungen, Eigenschaften, dann Stimmung und Hauptmenü). Name: Platzhirsch. Lukas hat die Reaktionen bemerkt, vor allem Zuruf und Doppeln (Halt 1 erledigt). Fragen an Lukas: Stimmt das Tempo jetzt? Klingt der Ball echt? Partien dauern mit Testspielern rund 2,5 Minuten, Ziel 4 bis 6: in seinen Testdaten nachsehen.

**Fragen, sobald Lukas getestet hat:** Erkennt er auf dem Handy die verschiedenen Dunks und die Gesichter? Stört die Bank unter dem Korb? Überholt er in der Bestenliste oft genug jemanden? Fühlt sich die Liga lebendig an, oder wechseln Stars zu oft? Freut er sich auf die Duelle mit den neuen Stars? Fühlt sich ein Wechsel nach etwas an? Ist das Publikum in der alten Halle zu laut? Sieht er, dass mehr Fans sein Trikot tragen? Ist Verhandeln spannend, ohne zu nerven? Welche Boni nimmt er nie? Sind die Spiele jetzt spannend oder zu schwer (Ziel als Star 12 bis 14 Siege von 20)? Sieht er riskante Pässe rechtzeitig? Fühlt sich der glühende Star gefährlich an? Ist das erste Spiel bis 11 zu lang? Erkennt er in den drei Blitzszenen, was passiert? Sind die großen Momente lang genug? Lohnt sich Passen?

**Annahmen, die Lukas ändern kann:**
- 1.0.9: Mitspieler und Gegner zeigen dieselben Dunks und Korbleger, nur nie den 360. Neue Rufe „360!“ und „Reverse!“ statt „Dunk!“. Solange der Ball läuft, sieht man nur das Gesicht, Gesten erst danach. Ohne Gefühl sehen alle aus wie vorher (kein Mund). Die Bänke stehen nur in der Halle, auf dem Freiplatz nicht.
- 1.0.8: Die Bestenliste zählt nur die reguläre Saison in der NBA (ohne ABA), wie bei den echten Karrierewerten. Russell Westbrook fehlt, weil sein Rücktritt nicht sicher belegt ist. Bestehende Stände steigen auf ihrem heutigen Platz ein, ohne Feier für schon Überholte; der MVP früherer Jahre ist dort aus den besten Scorern geschätzt. Ist er selbst in der Saison eines neuen Stars im selben Team, spielt der neue woanders. Szenen und Namen der neuen Stars: `story_sterne.js`, nicht verraten.
- 1.0.7: Weihnachten gilt auf jedem Freiplatz, auch im Sommerturnier, bei Platzhirsch und im ersten Spiel. In Spielen in der Halle gibt es keine Mützen, nur im Hauptmenü. Kommt jedes Jahr wieder.
- 1.0.6: Applaus gibt es auch, wenn der Verein ihn abgibt, er dort Meister war oder der Verein sein Wort gebrochen hat; Pfiffe nur nach einer Forderung. Beides zwei Saisons lang bei jedem Besuch, nicht in Heimspielen der Playoffs, Applaus nur in der regulären Saison. Beim Superteam zählen Titel nur 8, bis dort das Trikot hängt. Gibt der Verein ihn ab, ist es nie ein Superteam. Fünf Saisons zählen auch mit Unterbrechung. Szenen: `story_wechsel.js`, nicht verraten.
- 1.0.5: „Jedes Team“ heißt jedes mit Angebot (drei, mit Berater vier). Das erste Angebot liegt 13 % unter dem Wert, Obergrenze 60 statt 55 Mio. Berater Stufe 2 bringt mehr Geduld. Das Auto behält man, die Wohnung gehört dem Verein. Manager werden je Karriere neu verteilt. Wer Manager wie tickt, nicht verraten (`manager.js`).
- 1.0.4: Bei der Teamstärke zählt Lukas zur Hälfte, sonst wäre für einen Star jedes Team Titelkandidat. Die Meister-Karte ersetzt im Rückblick der Meistersaison die normale; bei Titeln von vor 1.0.4 fehlen Finalergebnis und bestes Spiel.
- 1.0.3: Spannung nur in der NBA, College und Freiplatz unverändert; Lukas deckt den Star selbst, wenn der auf dem Flügel spielt (nicht in Alltagsspielen der ersten Saison); höchstens zwei Auszeiten je Spiel und nur, wenn er heiß ist.
- 1.0.1: Pokal, Trades, Sponsoren, Moves-Freischaltung und Abschied bekommen keinen Hinweis, weil ihr Bildschirm genügt oder man sie selbst entdecken soll; bestehende Stände sehen nur Hinweise zu Dingen, die sie noch nicht genutzt haben.
- 1.0: „Unsterblich“ ab 400 Punkten; Dunks von Mitspielern und Gegnern unverändert; Grafik wird nur bei Rucklern einfacher.
- 0.16: Pokalsieg zählt nicht als erster Titel; verpasste große Momente kommen nicht nach; „Karriere starten“ ist der große Knopf, „Nochmal?“ gleich schwer.
- 0.14: Hauptmenü und Neustart kosten keinen Angriff; nach jeder Pause durch Anruf oder Neustart zählt es kurz herunter.
- 0.13: Einstellen mitten im Block kostet nur den Rest des Blocks (Berater voll); Auswärtsspiele sichtbar beim Gegner; Tageszeit von der Uhr des Handys; große Tage daheim.
- 0.12: Schwellen der Aktionen 58 bis 74; Führungen gehen selten verloren.
- 0.11: Zeitlupe nur bei eigenen Würfen, die das Spiel entscheiden; Bankspieler spielen in zwei Vierteln.
- 0.10: Pokalspiele zählen für die Tabelle, Halbfinale steht fest; verfehltes Blockziel kostet nichts; ein Schuhkarton je Pause; keine Trades im ersten Jahr und nicht zum Team des Rivalen; ab 33 darf man jederzeit aufhören; Turnier endet mit der ersten Niederlage; das Kind spielt ab 16; 6 Ereignisse je Saison, keins in den Playoffs.
- Anteil selbst gespielter Punkte: Bank 65 %, Starter 40 %, Star 30 % (Lukas will rund die Hälfte, geht nur mit mehr eigenen Angriffen).

**Ideen für später (Lukas):** Mitspieler mit eigenen Werten verpflichten und tauschen, eigenes Team aufstellen, der Rivale als Mitspieler, in der Defense helfen.
