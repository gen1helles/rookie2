# Rookie 2 – Entwicklungsnotizen
Basketball fürs Handy (Hochformat, Android). Vorbilder: New Star Soccer (Karriere), NBA 2K (Shot-Meter), Sprössling (Joystick).
Artifact „Rookie 2: Freiplatz“: https://claude.ai/artifact/C5nJLnTnkmKnosQZP1rNZN (öffentlich geteilt: keine privaten Notizen darin ablegen)

## Stand: Prototyp 0.2 (21.12.2026)
10 Angriffe im 3 gegen 3, nur Angriff. Steuerung: Joystick (mitlaufend, 6 px Totzone, voll ab 20 px), Wurf halten/loslassen, Wurf antippen = Täuschung, Mitspieler antippen oder vom Wurf-Knopf wischen = Pass, Block-Knopf. Regler für Wurf, Korbleger, Dribbling, Tempo, Gegner.

Neu in 0.2 (Laufgefühl und Grafikstil unverändert):
- Wurf-Knopf heißt bei freiem Ball „Rebound“ und wird gelb, sobald der Ball vom Ring abprallt.
- Vier Dunks: einhändig, beidhändig mit Hängen am Ring, Tomahawk, Windmühle.
- Eigener Korblegerwert `st.lay` (Regler „Korbleger“; alte Spielstände übernehmen dafür den Wurfwert).

## Feedback Lukas (21.12.2026)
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
- Richtwerte Bots, Punkte je Angriff (Gegner 30 / 60 / 90): durchziehen 0,9 / 0,7 / 0,7, durchziehen mit Rebound-Knopf 1,2 / 1,05 / 0,85, kluges Spiel 1,3 / 0,9 / 0,5. Bots mit „+“ nutzen den Rebound-Knopf. Gut getimt holt man direkt unter dem Korb etwa jeden zweiten eigenen Fehlwurf.

## Fahrplan (Vorschlag)
1. ~~0.2 Angriff rund machen~~ fertig (Rebound-Knopf, vier Dunks, Korblegerwert).
2. **0.3 Gegner greift an:** ganze Partien statt 10 Angriffe, Lukas verteidigt selbst. Vorschlag: gleicher Joystick (vor dem Gegner bleiben), Wurf-Knopf wird je nach Lage zu Steal oder Block, dazu Rebound aus 0.2. Der Gegner nutzt dieselben Mittel wie der Spieler (Crossover, Täuschung, Block, Pass), damit man lesen und reagieren muss. Angriffe kurz halten. Zuerst nur das Verteidigen bauen und testen lassen, dann die ganze Partie.
3. **0.4 Partie fertig:** Gegnerteams mit eigenem Stil, Schwierigkeitsstufen, Statistik.
4. **1.0 Karriere:** Werte, Training, Verträge, Geld, Vereine. Pro Spiel einige selbst gespielte Szenen je nach Minuten, Rest wird hochgerechnet (`sim.js` läuft ohne Grafik).

## Offen
- Läuft es auf dem Handy dauerhaft flüssig, auch nach 15 Minuten?
- Fragen an Lukas zu 0.2:
  1. Fühlt sich der Rebound fair an, oder holst du zu viele oder zu wenige?
  2. Kommen Dunks bei deinen Werten oft genug, und erkennst du die vier Arten (Korbleger-Regler auf 80 stellen)?
  3. Ist der Wechsel des Knopfs von „Wurf“ auf „Rebound“ schnell genug zu erkennen?
