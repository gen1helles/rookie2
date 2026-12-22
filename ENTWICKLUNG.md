# Rookie: Legacy – Entwicklungsnotizen
Bis 0.6 „Rookie 2“. Repo, Webadresse und Speicherschlüssel heißen weiter rookie2.
Basketball fürs Handy (Hochformat, Android). Vorbilder: New Star Soccer (Karriere), NBA 2K (Shot-Meter), Sprössling (Joystick).
Artifact „Rookie 2: Freiplatz“: https://claude.ai/artifact/C5nJLnTnkmKnosQZP1rNZN (öffentlich geteilt: keine privaten Notizen darin ablegen)

## Stand: Prototyp 0.7 (22.12.2026)
Neu in 0.7:
- **College-Karriere:** Spieler erstellen, 8 Spiele 5 gegen 5 in Ausschnitten, Note je Spiel, Coach-Vertrauen, wachsende Werte, Rivale, kurze Interviews mit Folgen, Draft Night. Kein Zurück.
- **App:** installierbar, läuft offline, aktualisiert sich selbst. `three` und Schrift liegen in `lib/`, nichts kommt mehr von fremden Servern.
- **Name „Rookie: Legacy“, Kurztitel „Rookie“, Icon Basketball mit Krone** (Lukas will die „2“ nicht mehr; der genaue Name ist unsere Annahme).
- Hauptmenü mit Karriere und „Freies Spiel“. Das freie Spiel ist unverändert (1200 Szenen mit gleichem Zufall liefen in 0.6 und 0.7 gleich ab).

### Freies Spiel
Ganze Partien: Offense und Defense im Wechsel, Spielzeit 3 bis 5 Minuten (Regler „Minuten“, Start 4). Dazu „Offense üben“ und „Defense üben“ mit je 10 Angriffen. Lukas steuert immer nur den eigenen Spieler. Sechs Gegnerteams, vier Stufen (Rookie 10, Profi 30, All-Star 60, Legende 90, **vorläufig**), Statistik über mehrere Spiele.
Steuerung: Joystick (mitlaufend, 6 px Totzone, voll ab 20 px). Offense: Wurf halten/loslassen, antippen = Pump Fake, Mitspieler antippen oder vom Wurf-Knopf wischen = Pass, Screen-Knopf (mit Ball: rufen, ohne Ball: selbst stellen). Defense: derselbe große Knopf ist je nach Lage Steal, Block oder Rebound.

Seit 0.6:
- **Eigene Screens:** Hat ein Mitspieler den Ball (oder ist der Pass unterwegs), stellt der Screen-Knopf einen Screen für ihn. Er wartet, ein blauer Ring zeigt den Platz neben seinem Verteidiger, dort steht man automatisch. Danach entscheidet der Mitspieler selbst.
- Freiwurf aus dem Stand, nur die Fersen heben sich.
- Wurfwerte Nah am Korb, Midrange (auch Freiwürfe) und Dreier statt Layup und Wurf. Alte Spielstände werden übernommen.
- Halle nur noch 5 gegen 5.
- Ruckler: gleichmäßige Bewegung bei jeder Bildrate, weniger Speichermüll, die Schärfe wird nur noch zwischen zwei Angriffen angepasst.

Seit 22.12.2026 online über GitHub Pages: https://gen1helles.github.io/rookie2/ (jeder Merge in `main` erscheint dort automatisch).

## Sprachregel (Lukas, 22.12.2026)
**Die Oberfläche ist deutsch. Englisch sind nur gängige, coole Basketballbegriffe, wo sie passen:** Offense, Defense, Steal, Block, Rebound, Assist, Dunk, Layup, Crossover, Ankle Breaker, Pump Fake, Screen, And-One, Tip-Off, Check Ball, Reach-In Foul, Shot Clock. Nicht: „You : Opp“, „Win/Loss“, „Practice“, „Stats“, „open“, „Early/Late“.

## Feedback Lukas zu 0.5 (22.12.2026)
- **Entschieden: 5 gegen 5.** „Fühlt sich toll realistisch an“, nicht zu eng. „Ansonsten fühlt sich alles super an.“
- Ein paar kleine Ruckler in der Halle, nicht reproduzierbar: umgesetzt in 0.6, siehe unten „Bild und Takt“.
- Mitspielern selbst Screens stellen, sie sollen schlau reagieren: umgesetzt in 0.6.
- Freiwurf ohne Sprung, Shooting in drei Werte teilen: umgesetzt in 0.6.
- Name „Rookie 2: Legacy“: ab 0.7 ohne die „2“. Der Platz heißt weiter Freiplatz.
- **Als Nächstes die Karriere:** Das Spielen allein könnte auf Dauer öde werden. Es braucht Fortschritt, eine eigene Heldengeschichte und echte Folgen guter und schlechter Entscheidungen.
- Drive mit Pass nach außen testet er noch.
- „Wenn der Ball ins Aus geht, sollte es schneller weitergehen, gerade stehen alle eine ganze Zeit doof rum“: umgesetzt in 0.5.1. Vorher lief der Angriff nach einem Ball im Aus bis zu 4 Sekunden weiter, dazu 1,35 s Pause.

## Feedback Lukas zu 0.3 (22.12.2026)
- „Es muss nicht ALLES in englisch sein“: umgesetzt, siehe Sprachregel.
- Defense fühlt sich bis jetzt ganz gut an. Die drei Fragen zu 0.3 will er nach mehr Testen beantworten.

## Feedback Lukas zu 0.2 (21.12.2026, abends)
- Rebounds: etwas zu wenige, Landepunkt schwer abzuschätzen. Kleiner Hinweis erwünscht, aber **auf keinen Fall zu leicht**.
- Dunks kommen bei freiem Zug und hohem Wert sehr oft, die Anzeige läuft schnell: so lassen.
- **Entschieden:** gängige englische Basketballbegriffe (zu 0.3 eingegrenzt, siehe Sprachregel), eher weniger Pop-ups.
- Beim Drive kam immer ein zweiter Verteidiger, dadurch war immer ein Mitspieler frei: mehr Varianz (umgesetzt).
- **Entschieden: Er steuert nur seinen eigenen Spieler.** Mitspieler verteidigen mal gut, mal schlecht, das gehört dazu.
- **Entschieden: Fehlversuche bei Steal und Block spürbar, aber nicht hart bestrafen. Steal spammen darf keine Strategie sein**, deshalb Reach-In-Fouls.
- Partie 3 bis 5 Minuten, einstellbar.

## Feedback Lukas zu 0.1 (21.12.2026)
- Begeistert: Grafik, Gefühl, flüssig. 30 Angriffe am Stück gespielt, will mehr. **Laufgefühl und Grafik nicht verändern.**
- Reicht ihm als eigenes 3-gegen-3-Spiel, sobald der Gegner auch punkten kann. Reihenfolge: erst das fertig, dann Karriere obendrauf.
- Crossover: Taumeln ist erkennbar. **Entschieden: Timing nicht anzeigen und nicht erklären, das soll man selbst lernen.**
- Rebounds: unklar geregelt, wünscht einen Rebound-Knopf, ohne die Steuerung zu überladen.
- Dunks: eigene Animationen bei freiem Zug zum Korb und hohem Korblegerwert.
- Mitspieler passen oft zurück: so lassen.
- **Entschieden: Er verteidigt selbst.** Gegnerische Angriffe sollen nicht teilnahmslos erlebt werden, also keine reine Simulation und kein bloßes Zuschauen.

## Karriere (seit 0.7)
**Achtung, Spoiler: Die Geschichte steht in `story.js`. Lukas will überrascht werden. Wendungen nie in Antworten, PR-Texten oder hier verraten.**
- Entscheidungen von Lukas: kein Zurück, Rivalen-Story wie in NBA 2K, Inhalt überlässt er uns. Fortschritt, Heldengeschichte, echte Folgen.
- Dateien: `karriere.js` (Regeln, auch in Node), `karriere_ui.js` (Bildschirme), `story.js` (Szenen), `namen.js` (alle Namen). `spiel.js` ruft bei `art==='karriere'` das Objekt `KAR` auf, umgekehrt steuert die Oberfläche das Feld über `SPIEL`.
- Spielstand: `localStorage` `rookie2_karriere`, reines JSON mit Formatnummer `v`. Ändert sich das Format, `FORMAT` erhöhen und in `lade()` umwandeln. Ein neuerer Stand wird von einer alten Version nie überschrieben. Beendete Karrieren liegen in `rookie2_karriere_alt` (letzte 5). `K.nba` (Team, Pick, Rolle) ist der Startpunkt für 0.8.
- Kein Zurück: `S.offen` steht im Spielstand, sobald ein Angriff läuft. App zu, neu geladen oder ins Menü = Angriff verloren (Offense: Ballverlust, Defense: 2 Punkte, bei einem Dreier in der Luft 3, Freiwürfe entsprechend). Solange noch keiner sich bewegt hat, kostet Schließen nichts. Pause ist jederzeit erlaubt.
- Ablauf eines Spiels: 3 Abschnitte (ab Vertrauen 58: 4) mit je 4 Angriffen (unter 30 oder nach einem schlechten Abschnitt: 3). Dazwischen rechnet `vor()` beide Teams und die eigene Statistik hoch, abhängig von Teamstärke (`PLAN`), eigener Form im Spiel und Werten. Höchstens 6 Punkte Abstand kurz vor Schluss: Crunch Time mit 4 Angriffen. Wer zurückliegt, hat den letzten Ball. Bei Gleichstand Overtime. Fünf eigene Fouls = raus.
- Note 1 bis 6 in halben Schritten aus den selbst gespielten Angriffen (`W`). Entscheidungen zählen: bedrängter Fehlwurf kostet mehr als ein freier, ein guter Pass zählt auch ohne Treffer.
- Vertrauen bestimmt 14 bis 36 Minuten. Werte wachsen durch das, was man tut (`nutz`), dazu 0,5 je Spiel für den Trainingsschwerpunkt, höchstens 9 je Wert und Saison, gebremst.
- Acht Werte: Nah am Korb, Midrange, Dreier, Ballhandling, Passing (Tempo und Risiko der Pässe), Defense (Steal, Block, Bedrängen), Rebound (Griffweite), Athletik (Lauftempo). Passing, Defense und Rebound sind neu in der Sim, .5 ist neutral. Stimmung im Team verändert die Quote und Defense der Mitspieler leicht (`wir`).
- Alle Stellwerte in `KW`. Bot-Test (`node dev/karriere_test.js 10`): gut 6 Siege, Note 2,9, Pick 4 bis 23; mittel 4 bis 5 Siege, Note 3,5, Pick 19 bis 51; schwach 3 Siege, Note 4,3, Pick 40 bis ungedraftet. Gesamtwert steigt von 45 auf 48 bis 50. Rund 16 bis 18 gespielte Angriffe je Spiel, davon 3 bis 4 Spiele mit Crunch Time.

## App und Veröffentlichen (seit 0.7)
- `version.js` ist die einzige Stelle für die Versionsnummer. `sw.js` liest sie mit: neue Nummer = alle Dateien werden neu geladen und auf einen Schlag getauscht. **Ohne neue Nummer sehen installierte Apps die Änderung nicht.**
- Neue Dateien in `DATEIEN` (sw.js) eintragen. `node dev/pruefe.js` prüft das, `python3 dev/test_app.py` prüft Offline-Start, Update und Spielstand.
- Update: direkt nach dem Öffnen von selbst, sonst über „Neue Version laden“ im Hauptmenü, nie mitten im Spiel (`app.js`).

## Wie es heute funktioniert (für die nächsten Pakete)
- Rebound: Ball prallt frei ab (`predict` schätzt den Landepunkt). Ohne Sprung hat ihn, wer unter 0,62 m dran ist, sobald er unter 2,45 m fällt. Mit Sprung (`rebound`) steigt die Griffhöhe mit, dazu 0,7 m Griffweite und leichter Zug zum Ball. Im Fallen und kurz nach der Landung greift man nicht, zu früh springen kostet also. Rückmeldung nur „Zu früh“ oder „Zu weit weg“. Alle Stellwerte stehen in `REB` (sim.js), auch die der Gegner und Mitspieler.
- Aus (seit 0.5.1): Überquert ein freier Ball die Linie (`aus` in `ORTE`), endet der Angriff sofort mit dem Hinweis „Aus“, 0,7 s später geht es weiter. Wie bisher ist damit der Angriff vorbei, egal wer zuletzt dran war. Sobald der Ball aufgekommen ist, laufen alle ihm selbst nach statt zum Landepunkt.
- Wurf-Knopf in der Luft mit Ball gedrückt halten: Wurf startet direkt bei der Landung.
- Dunk: wird beim Drücken entschieden (`dunkArt`): im Lauf zum Korb, Weg frei (`lane` ≥ 0,6), Contest höchstens 0,35 + 0,5 × Korblegerwert. Arten ab Wert 45 / 55 / 65 / 78 (`DUNKS`), bessere kommen öfter dran. Trefferchance wie beim Korbleger, der Dunk ist nur Optik. Losgelassen wird vorher gewertet, ausgeführt erst am Ring (`s.pend`); ein Fehlversuch prallt am Ring ab.
- Crossover: wirkt nur, wenn der Verteidiger gerade in die alte Laufrichtung unterwegs ist (`cross`, Wert `com`). Das wird bewusst nicht angezeigt.
- Begriffe in `Sim`: O greift an, D verteidigt, H = O[0] führt den Ball, A ist immer das eigene Team, `hero` immer A[0]. `new Sim({def:true})` = Gegner greift an, `new Sim({ft:2})` = Free Throws. Ein Sim ist ein Angriff, `weiter()` in `spiel.js` entscheidet, was danach kommt.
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
   Danach: **0.8 NBA** (Teams, Stars, 20 Spiele, Tabelle, Playoffs, Energie, Szenen ohne Ball), 0.9 neben dem Feld (Beziehungen, Image, Verträge, Geld), 0.10 Vermächtnis (Alter, Trades, Auszeichnungen, Hall of Fame).
7. Vorgemerkt: Nach Defensiv-Rebound oder Steal manchmal direkt weiterspielen (Idee Lukas). Freiplatz: Ball erst hinter die Dreierlinie, dann neuer Angriff. Halle: ab und zu ein Fastbreak in Überzahl.
8. **1.0 Karriere** (Entscheidungen von Lukas, 22.12.2026):
   - Einzelspieler-Karriere bis in die NBA, dort bis Titel und Hall of Fame. Reiner 3-gegen-3-Streetball werde schnell langweilig.
   - Rund 20 Spiele pro Saison. Gespielt werden Ausschnitte mit mehreren Angriffen, Offense und Defense, immer nur auf einen Korb. Eigene Leistung, Entscheidungen und Timing bestimmen die Statistik und teilweise den Ausgang. Es darf schiefgehen.
   - Hochspielen, besser werden, mehr Respekt.
   - Team- und Starnamen leicht ironisch abgewandelt wie in PES 5/6. Statt Logos nur Farben, die ans Team erinnern. Kleines Projekt für ihn und ein, zwei Freunde.
   - Er soll nicht immer Ballführer sein, eigene Position vermutlich Guard (noch nicht zu Ende besprochen).

Langfristige Ideen von Lukas: eigener Rebound-Wert als Stat; Mitspieler mit eigenen Werten (auch Defense) traden und verpflichten, eigenes Team aufstellen.

## Offen
- Fragen an Lukas zu 0.7:
  1. Fühlt sich deine Note nach dem Spiel gerecht an?
  2. Ist die Saison zu leicht, zu schwer oder genau richtig eng? Wie viele Siege hast du geholt?
  3. Sind drei bis vier Abschnitte pro Spiel die richtige Länge?
- Auf dem Handy noch nicht geprüft: Installation, Offline-Start und Vollbild. Schließt Android die App im Hintergrund, während ein Angriff pausiert ist, gilt er als verloren.
- Auf Lukas' Handy noch nicht geprüft: Sind die Ruckler weg, und bleibt es auch nach 15 Minuten flüssig?
- Fragen an Lukas zu 0.6:
  1. Findest du nach dem Pass rechtzeitig zum blauen Ring, oder geht es dir zu schnell?
  2. Entscheidet dein Mitspieler nach dem Screen so, wie du es erwartest? Kommt der Ball oft genug zu dir zurück?
  3. Läuft die Halle jetzt ruhiger?
- Die Bots reagieren gleichmäßiger als ein Mensch. Ob sich der Gegner auf 30 zu leicht oder zu schwer anfühlt, kann nur Lukas sagen.
- Fragen an Lukas zu 0.4:
  1. Welche Stufe ergibt für dich ein enges Spiel, und ist der Abstand zwischen den Stufen richtig?
  2. Merkst du beim Spielen, gegen welches Team du spielst? Welches nervt, welches macht am meisten Spaß?
  3. Fehlt dir in der Statistik etwas, oder ist es zu viel?
- Fragen an Lukas zu 0.3 (noch offen):
  1. Kommst du in der Defense hinterher, und welcher Gegner-Wert ergibt ein enges Spiel?
  2. Sind Steal, Block und Fouls so streng, wie du es wolltest?
  3. Welche Spielzeit fühlt sich besser an, 3 oder 5 Minuten?
