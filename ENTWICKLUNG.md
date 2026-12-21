# Rookie 2 – Entwicklungsnotizen
Basketball fürs Handy (Hochformat, Android). Vorbilder: New Star Soccer (Karriere), NBA 2K (Shot-Meter), Sprössling (Joystick).
Artifact „Rookie 2: Freiplatz“: https://claude.ai/artifact/C5nJLnTnkmKnosQZP1rNZN (öffentlich geteilt: keine privaten Notizen darin ablegen)

## Stand: Prototyp 0.3 (22.12.2026)
Ganze Partien im 3 gegen 3: Offense und Defense im Wechsel, Spielzeit 3 bis 5 Minuten (Regler „Minuten“, Start 4). Dazu „Practice Offense“ und „Practice Defense“ mit je 10 Angriffen. Lukas steuert immer nur den eigenen Spieler.
Steuerung: Joystick (mitlaufend, 6 px Totzone, voll ab 20 px). Offense: Shoot halten/loslassen, antippen = Pump Fake, Mitspieler antippen oder vom Shoot-Knopf wischen = Pass, Screen-Knopf. Defense: derselbe große Knopf ist je nach Lage Steal, Block oder Rebound.

Neu in 0.3 (Laufgefühl und Grafikstil unverändert):
- Gegner greift an (`gegner.js`), Lukas verteidigt selbst.
- Fouls, And-One und Free Throws mit Shot-Meter.
- Partie mit Spieluhr, Seitenwechsel, Overtime, Statistik am Ende.
- Kleiner Schatten am Landepunkt eines Abprallers, erscheint erst spät.
- Help-Defense der Gegner mit Varianz, damit nicht immer derselbe Mitspieler frei ist.
- Englische Basketballbegriffe, weniger Pop-ups (kein Text mehr für Screen, Hesitation, geschlagenen Gegner, Rebound Gegner).

## Feedback Lukas zu 0.2 (21.12.2026, abends)
- Rebounds: etwas zu wenige, Landepunkt schwer abzuschätzen. Kleiner Hinweis erwünscht, aber **auf keinen Fall zu leicht**.
- Dunks kommen bei freiem Zug und hohem Wert sehr oft, die Anzeige läuft schnell: so lassen.
- **Entschieden:** gängige englische Basketballbegriffe, eher weniger Pop-ups.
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

## Wie es heute funktioniert (für die nächsten Pakete)
- Rebound: Ball prallt frei ab (`predict` schätzt den Landepunkt). Ohne Sprung hat ihn, wer unter 0,62 m dran ist, sobald er unter 2,45 m fällt. Mit Sprung (`rebound`) steigt die Griffhöhe mit, dazu 0,7 m Griffweite und leichter Zug zum Ball. Im Fallen und kurz nach der Landung greift man nicht, zu früh springen kostet also. Rückmeldung nur „Zu früh“ oder „Zu weit weg“. Alle Stellwerte stehen in `REB` (sim.js), auch die der Gegner und Mitspieler.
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
- Richtwerte Defense, zugelassene Punkte je Angriff (Gegner 30 / 60 / 90): nur stehen 1,1 / 1,25 / 1,3, sauber mitlaufen 0,7 / 1,0 / 1,3, gezielte Steals 0,8 / 0,9 / 1,0, Steal spammen 1,0 / 0,9 / 1,1, Blocks gut getimt 0,5 / 0,6 / 0,85.
- Richtwerte Offense, Punkte je Angriff (Gegner 30 / 60 / 90): durchziehen 0,9 / 0,75 / 0,7, durchziehen mit Rebound-Knopf 1,3 / 1,1 / 0,85, kluges Spiel 1,3 / 0,9 / 0,6. Bots mit „+“ nutzen den Rebound-Knopf. Gut getimt holt man direkt unter dem Korb etwa jeden zweiten eigenen Fehlwurf.

## Fahrplan (Vorschlag)
1. ~~0.2 Angriff rund machen~~ fertig (Rebound-Knopf, vier Dunks, Korblegerwert).
2. ~~0.3 Gegner greift an, ganze Partie~~ fertig (Defense, Fouls, Free Throws, Spieluhr).
3. **0.4 Partie fertig:** Gegnerteams mit eigenem Stil (über `GEG.zug` und Quoten je Team), Schwierigkeitsstufen, Statistik über mehrere Spiele.
4. **1.0 Karriere:** Werte, Training, Verträge, Geld, Vereine. Pro Spiel einige selbst gespielte Szenen je nach Minuten, Rest wird hochgerechnet (`sim.js` läuft ohne Grafik).

Langfristige Ideen von Lukas: eigener Rebound-Wert als Stat; Mitspieler mit eigenen Werten (auch Defense) traden und verpflichten, eigenes Team aufstellen.

## Offen
- Läuft es auf dem Handy dauerhaft flüssig, auch nach 15 Minuten?
- Die Bots reagieren gleichmäßiger als ein Mensch. Ob sich der Gegner auf 30 zu leicht oder zu schwer anfühlt, kann nur Lukas sagen.
- Fragen an Lukas zu 0.3:
  1. Kommst du in der Defense hinterher, und welcher Gegner-Wert ergibt ein enges Spiel?
  2. Sind Steal, Block und Fouls so streng, wie du es wolltest?
  3. Welche Spielzeit fühlt sich besser an, 3 oder 5 Minuten?
