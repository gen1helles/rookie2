# Rookie 2 – Entwicklungsnotizen
Basketball fürs Handy (Hochformat, Android). Vorbilder: New Star Soccer (Karriere), NBA 2K (Shot-Meter), Sprössling (Joystick).
Artifact „Rookie 2: Freiplatz“: https://claude.ai/artifact/C5nJLnTnkmKnosQZP1rNZN (öffentlich geteilt: keine privaten Notizen darin ablegen)

## Stand: Prototyp 0.1 (21.12.2026)
10 Angriffe im 3 gegen 3, nur Angriff. Steuerung: Joystick (mitlaufend, 6 px Totzone, voll ab 20 px), Wurf halten/loslassen, Wurf antippen = Täuschung, Mitspieler antippen oder vom Wurf-Knopf wischen = Pass, Block-Knopf. Regler für Wurf, Dribbling, Tempo, Gegner.

## Feedback Lukas (21.12.2026)
- Begeistert: Grafik, Gefühl, flüssig. 30 Angriffe am Stück gespielt, will mehr. **Laufgefühl und Grafik nicht verändern.**
- Reicht ihm als eigenes 3-gegen-3-Spiel, sobald der Gegner auch punkten kann. Reihenfolge: erst das fertig, dann Karriere obendrauf.
- Crossover: Taumeln ist erkennbar. **Entschieden: Timing nicht anzeigen und nicht erklären, das soll man selbst lernen.**
- Rebounds: unklar geregelt, wünscht einen Rebound-Knopf, ohne die Steuerung zu überladen.
- Dunks: eigene Animationen bei freiem Zug zum Korb und hohem Korblegerwert.
- Mitspieler passen oft zurück: so lassen.
- **Entschieden: Er verteidigt selbst.** Gegnerische Angriffe sollen nicht teilnahmslos erlebt werden, also keine reine Simulation und kein bloßes Zuschauen.

## Wie es heute funktioniert (für die nächsten Pakete)
- Rebound: Ball prallt frei ab (`predict` schätzt den Landepunkt). Wer unter 0,62 m dran ist, sobald der Ball unter 2,45 m fällt, hat ihn. Der Spieler kann nicht aktiv springen.
- Dunk: nur bei perfektem Korbleger, Contest < 0,45, Tempo > 30. Sieht fast wie ein Korbleger aus.
- Crossover: wirkt nur, wenn der Verteidiger gerade in die alte Laufrichtung unterwegs ist (`cross`, Wert `com`). Das wird bewusst nicht angezeigt.
- Es gibt nur einen Wurfwert (`st.shot`), noch keinen eigenen Korblegerwert.
- Richtwerte Bots bei Gegner 30: blind werfen 0,7 / einfach durchziehen 0,9 / Crossover 1,2 / kluges Spiel 1,2 Punkte je Angriff.

## Fahrplan (Vorschlag)
1. **0.2 Angriff rund machen:** Wurf-Knopf wird bei freiem Ball zum Rebound-Knopf (Sprung mit Timing), 3–4 Dunk-Animationen, eigener Korblegerwert.
2. **0.3 Gegner greift an:** ganze Partien statt 10 Angriffe, Lukas verteidigt selbst. Vorschlag: gleicher Joystick (vor dem Gegner bleiben), Wurf-Knopf wird je nach Lage zu Steal oder Block, dazu Rebound aus 0.2. Der Gegner nutzt dieselben Mittel wie der Spieler (Crossover, Täuschung, Block, Pass), damit man lesen und reagieren muss. Angriffe kurz halten. Zuerst nur das Verteidigen bauen und testen lassen, dann die ganze Partie.
3. **0.4 Partie fertig:** Gegnerteams mit eigenem Stil, Schwierigkeitsstufen, Statistik.
4. **1.0 Karriere:** Werte, Training, Verträge, Geld, Vereine. Pro Spiel einige selbst gespielte Szenen je nach Minuten, Rest wird hochgerechnet (`sim.js` läuft ohne Grafik).

## Offen
- Läuft es auf dem Handy dauerhaft flüssig, auch nach 15 Minuten?
