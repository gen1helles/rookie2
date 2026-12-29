# Rookie: Legacy – Anweisungen für Claude
Lies zuerst ENTWICKLUNG.md. Mehr ist zum Einstieg nicht nötig. Wie ein Bereich gebaut ist, steht in TECHNIK.md: `grep -n "^##" TECHNIK.md`, dann nur den Abschnitt lesen.

## Regeln
- Deutsch, knapp, direkt. Bei unsicheren Aussagen Sicherheit in % angeben.
- Kein Pay-to-Win, kein Grind, keine neuen Features ungefragt. Erst Kern, dann Karriere.
- Oberfläche deutsch, englisch nur gängige Basketballbegriffe (Sprachregel in ENTWICKLUNG.md).
- Versionsnummer (`version.js`) immer sichtbar und bei jeder Version erhöhen, sonst bekommen installierte Apps die Änderung nicht. Vor dem Hochladen `node dev/pruefe.js`.
- `story.js`, `story_nba.js`, `interviews.js`, `story_platz.js`, `story_ereignisse.js`, `manager.js`, `story_wechsel.js`, `crews.js`, `story_sterne.js`, `abschied.js`, `momente.js`, `buero.js`, `story_olympia.js` und `story_starts.js` enthalten Spoiler: Lukas will überrascht werden, Wendungen nirgends verraten.
- Was man sieht, muss zum Ergebnis passen (Meter, Block, Treffer).
- Nach jeder Änderung ENTWICKLUNG.md aktualisieren (Stand, Entscheidungen, Offen) und kurz halten. Technik gehört in TECHNIK.md.

## Sparsam arbeiten (Nutzungslimit)
- Ein Chat = ein Arbeitspaket. Ist es fertig, Notizen aktualisieren und Lukas an einen neuen Chat erinnern.
- Feedback gesammelt abarbeiten: am Ende eines Pakets 2–3 gezielte Fragen stellen, dann alle Punkte in einer Runde umsetzen.
- Modell und Stufe zu Beginn kurz ansagen, wenn die gewählte nicht passt (Empfehlung, Lukas entscheidet):
  - Opus, hoch: neue Mechanik, Gegner-KI, Verteidigung, Animationen, Karriere-Grundgerüst.
  - Sonnet, mittel: Menüs, Texte, Statistik, Farben, kleine Fehler, Werte nach klarer Vorgabe ändern.
  - Hängt Sonnet nach zwei Versuchen am selben Fehler: Wechsel zu Opus empfehlen.
- Nur die betroffene Datei lesen: erst `grep -n`, dann gezielter Bereich. Nach einem Edit nicht zur Kontrolle neu lesen.
- Balancing ohne Bild prüfen: `node dev/bots.js 300 | cut -c1-140` (ca. 15–30 s), einzeln: `node dev/bots.js Anzahl Gegner Korbleger` (0..1), Defense: `node dev/bots_def.js 300 0.6`, ohne Ball: `node dev/bots_ohne.js 300 0.3`. Gegnerteam mit `TEAM=rain` davor (ids in `TEAMS`), Halle mit `N=5` davor (eigene Screens: Bots `pick,pop,spaet`). Ganze Partien auf dem Freiplatz mit Weiterspielen: `node dev/bots_fluss.js 40 0.3`. Stufen parallel starten. Screenshots nur bei Optik-Änderungen.
- Zusammenspiel und Aktionen: `node dev/bots_team.js 250 .4 .5 teamspieler,moves` (Angriffe, Gegner, eigene Werte).
- Zone: `node dev/bots_zone.js` (Kopf der Datei), ganze Spiele nur gegen Zone `ZONE=rein` vor `dev/spannung_test.js`. Stepback: `node dev/step_test.js 3000 .5`.
- Seltene Szenen: `node dev/bots_szenen.js 400 .5 jagd,zwei,hilfe,nach,oop,frei,ihrer gut,mittel,nichts` (Punkte je Angriff), wann sie kommen: `node dev/regie_test.js`. Angriffsszenen: `node dev/bots_szenen.js 500 .5 zange,post,geben,letzter gut,mittel,lahm`, letzter Angriff in der Karriere: `python3 dev/test_letzter.py Ordner`.
- Trefferquoten je Wert: `node dev/wurf_test.js` (dahinter die Streuung des Daumens in ms, sonst 15).
- Karriere: `node dev/karriere_test.js 10 mittel` (gut, mittel, schwach; mit `abbruch` dahinter wird mitten im Angriff geschlossen).
- Zählt die eigene Leistung: `node dev/leistung_test.js 100 0` (Spiele je Rolle, Topspiel 0/1; `GEGNER=top` davor).
- Spannung in der NBA (Siege, Schlussphasen, Gegner je Angriff): `node dev/spannung_test.js 150 gut Star` (`GEGNER=gleich`, `WERT=88`, `TEAM=41`, `CO=10`, `ORDNER=Pfad` davor).
- Starke Spieler nach echten Testdaten: `node dev/spannung_test.js 100 freund|lukas Star` (`WERT=88`, `PO=1..4` mitten in einer Serie, `LEGENDE=1` davor), einzelne Angriffe `KLUG=.8 node dev/bots_stark.js 400 .7 freund,lukas`.
- NBA: `node dev/nba_test.js 4 mittel 2 echt` (Anzahl, Spielstärke, Jahre, Start; `schnell` dahinter = nur Regeln, ohne gespielte Angriffe), Bildschirme `python3 dev/test_nba.py Ordner`, schneller in acht Teilen gleichzeitig (`ablauf`, `a`, `b`, `r`, `t`, `x`, `k`, `m` dahinter, je eigener `PORT` und Ordner).
- Übergänge der NBA: `python3 dev/test_klick.py mittel 3` tippt sich durch ganze Saisons (Angriffe gewürfelt). Vor jeder Version mit `gut` und `schwach` laufen lassen.
- Nichts geht verloren: `python3 dev/test_unterbrechen.py` (Anruf, Zurück, Neustart in jeder Spielart), `node dev/schnapp_test.js 2600`. Affentest: `python3 dev/test_affe.py 200 1` (Sekunden, Zufallszahl), vor jeder Version viermal gleichzeitig. Alte Stände: `bash dev/alte_staende.sh Ordner`, dann `WECHSEL=.05 python3 dev/test_affe.py 240 0 Ordner/alle.json`. Pokal: `python3 dev/test_pokal.py Ordner`.
- Lagen im Spiel als Bildfolge: `python3 dev/test_lagen.py Ordner [fb|fbpass|vari|mz|moves|zone|szenen|chancen]` (Fastbreak, Varianten der Defense, Markenzeichen, Aktionen und Einwurf). Fastbreak ohne Bild: `node dev/bots_brk.js`, Mitspieler mit Ball und Ziel des Passes: `node dev/brk_pass_test.js 200 [ziel]`. Ereigniskarten: `python3 dev/test_ereignis.py Ordner`. Testdaten: `python3 dev/test_daten.py Ordner 2`. Geld, Betreuer, Freiplatz einzahlen: `python3 dev/test_geld.py Ordner [trainer|rest]`, Meldungen zum Geld, Verkaufen, Haus am Meer: `python3 dev/test_meldung.py Ordner`.
- Kürzere Saison und früherer Abschied (Spoiler): `python3 dev/test_abschied.py Ordner` (`ZUSTAND=Datei`, `NUR=legende,szene:aweg`), ohne Bild `KURZ=1` oder `ENDE=.3` vor `dev/nba_test.js`, Bilder in 3D `python3 dev/test_moment3d.py Ordner g_`.
- Andere Starts und Familie (Spoiler): `python3 dev/test_starts.py Ordner [strasse|comeback|szenen|familie]` (gleichzeitig mit eigenem `PORT`, `ZUSTAND=Datei`, `BREITE`, `HOEHE`), ohne Bild `node dev/nba_test.js 24 mittel 25 strasse schnell` (`comeback`, `ERBE=1` davor).
- Verhandeln: `node dev/handel_test.js 1000` (wie oft Wünsche klappen, Gehalt), Bilder aller Zustände `python3 dev/test_handel.py Ordner`, Boni auf dem Feld `BONI=wurf,kumpel,mit` vor `dev/spannung_test.js`.
- Vereinswechsel: `python3 dev/test_wechsel.py Ordner [szenen|spiel|halle|vertrag]` (vier Teile gleichzeitig, `ZUSTAND=Datei` merkt sich die Stände).
- Stars der Liga und Bestenliste: `python3 dev/test_liga.py Ordner [news|legenden|stern|spiel]` (`ZUSTAND=Datei` merkt sich die Stände).
- Turnier: `node dev/turnier_test.js 40 3 70` (Partien je Runde, Ausbaustufe, Gesamtwert), Bildschirme `python3 dev/test_platz.py Ordner` (Teile `bau`, `turnier`, `szene`, `ende`).
- Dunks, Korbleger, Kontakt, Gesichter, Gesten, Bank: `python3 dev/test_bewegung.py Ordner [dunk|lay|kontakt|gesicht|geste|bank|fehl] [frei|h5]` (`SPIEL=1`: Kamera wie im Spiel).
- Freiwürfe, riskanter Pass, Wiederholung des Assists: `python3 dev/test_werfer.py Ordner [frei|pass|sieg|luft]` (`luft`: Siegwurf per Tip-in und Alley-oop).
- Spielgefühl: `python3 dev/test_gefuehl.py Ordner [netz|jubel|sieg|brett] [frei|h5]` (Bildfolgen). Anleitung zum Installieren: `python3 dev/test_install.py Ordner`.
- Einstieg für neue Spieler: `python3 dev/test_einstieg.py Ordner [ablauf|geraet|moves]`, Lernszenen ohne Bild `node dev/lehre_test.js`. Bilder über dem Blatt in vielen Größen, mit Übergängen: `python3 dev/test_bilder.py Ordner 0/3` (drei Teile gleichzeitig).
- Hinweise: `python3 dev/test_hinweise.py Ordner` (`BREITE`, `HOEHE`; in anderen Browser-Tests nur mit `window.__info=1`).
- Teilen-Karte und große Momente: `python3 dev/test_momente.py Ordner [karte|meister|draft|sieg|titel|hof|ton]` (in anderen Browser-Tests kommen die Momente nur mit `window.__auftritt=1`).
- Blitzszenen: `node dev/blitz_test.js 100` (Regeln; `ALT=Ordner` davor vergleicht mit gleichem Zufall), Bilder `python3 dev/test_blitz.py Ordner z_,b_` (Anfang der Namen; `FORM=2` heiß, `EINFACH=1` schwaches Handy), Unterbrechungen `python3 dev/test_blitz_halt.py Ordner`, keine überzähligen Figuren `python3 dev/test_geist.py`. Der Zeitraffer läuft in Browser-Tests nur mit `window.__raffer=1` (Affentest: `RAFFER=1`).
- Anzeige im Zeitraffer (Punkte, Assists, Rebounds sichtbar?): `python3 dev/test_raffer.py Ordner [462x1029 ...]`, vor jeder Version mit Änderungen am Aussehen, die anderen Browser-Tests überspringen ihn.
- Computer (Tastatur, Maus, Info-Fenster): `python3 dev/test_pc.py Ordner`, wild: `python3 dev/test_pc.py affe 40 1`.
- Zuhause in 3D: `python3 dev/test_heim.py Ordner [orte|autos|gross|ablauf|langsam] [12:30,23:30]` (Bilder, Ablauf, Rückfall; andere Browser-Tests zeigen die Zeichnung, außer mit `window.__heim=1`).
- Showroom: `python3 dev/test_showroom.py Ordner [autos0..3|dinge0..3|klamotten|groesse|kauf|kauf2|bewegt1|bewegt2|schwach|probe|wild1..9]` (gleichzeitig mit eigenem `PORT`, `ZUSTAND=Datei`, `BREITE`, `HOEHE`; `wild` tippt durcheinander).
- Eigene Sachen: `python3 dev/test_sachen.py Ordner [orte|autos|kleid|ankunft]` (Sammlungen in allen Wohnungen, Autos, Outfits, Ablauf der Ankunft, `ZUSTAND=Datei`), einzeln auf der Drehscheibe `python3 dev/bild_auto.py Ordner Kennungen`. Wer besitzt am Ende alles: Zeile „Besitz“ in `dev/nba_test.js`.
- Große Momente in 3D (Spoiler): `python3 dev/test_moment3d.py Ordner [Anfang der Namen|wechsel|langsam]` (alle Motive mit Bauzeit und Zeichenaufrufen, `ZUSTAND=Datei`, `BLATT=520`). `HEIM=1` vor jedem anderen Browser-Test zeigt 3D statt der Zeichnung.
- Gezeichnete Ereignisbilder (Spoiler): `python3 dev/test_szenen.py Ordner [Anfang der Namen|tempo]` (alle auf `blatt.jpg`, `ZUSTAND=Datei`, `BREITE`, `HOEHE`, `BLATT`, `SPAET=1` späte Karriere mit anderer Figur, `BEWEGT=1 T=1.5` mit laufender Bewegung).
- Olümpia: Siegquoten `node dev/olympia_test.js 100 gut 0` (Klasse 0 Favorit, 1 stark, 2 Außenseiter), Regeln `node dev/olympia_test.js ablauf`, Bilder `python3 dev/test_olympia.py Ordner [schirme|trikots|halle|ehrung|heim|ablauf|test|alt]` (gleichzeitig mit eigenem `PORT`, zeigt Szenen).
- Weihnachten: `python3 dev/test_fest.py Ordner [ort|besuch|platz|karte|aus]`; andere Browser-Tests mit `DATUM=2026-12-24T18:30` davor.
- Geräte: `node dev/grafik_test.js`, `python3 dev/test_schaerfe.py` (bleibt das Feld scharf, wenn etwas davor ruckelt), `python3 dev/test_geraete.py 4` (Startzeit gedrosselt, ohne Netz), `python3 dev/test_webkit.py Ordner` (iPhone-Größen im Kern von Safari).
- Ton: `python3 dev/test_ton.py Ordner` (schneidet mit und misst Pegel, 45 s).
- Spielt sich Platzhirsch wie der Freiplatz: `node dev/gleich_test.js` (15 s, muss „alles gleich“ melden, vor jeder Version nach Änderungen am Spiel).
- Platzhirsch: KI `node dev/labor.js k1 100 5 4` und weitere (TECHNIK.md), ganze Serien `node dev/serie_test.js s1 100` (auch `s2`, `s3`, `s4`; `LV=3` Street Level, `WEITER=13` Weiterspielen davor), im Browser `python3 dev/test_gotnext.py Ordner [bilder|lang|ende|spiel|serie|halt] [0..6]`, Atmosphäre `atmo` mit `a`, `b` oder `c` (`ART=rechts`, `TAKT=2`, `TEST=1`).
- Browser-Tests: In der Cloud zuerst `pip install playwright pillow`; `PORT` ändern, um Tests parallel zu starten.

## Dateien (kein Build-Schritt, Ladereihenfolge wie in index.html)
| Datei | Inhalt |
|---|---|
| `sim.js` | Spiellogik ohne Grafik, 120 Schritte/s: Bewegung, Crossover, Verteidiger, Mitspieler, Pass, Wurf, Rebound. Läuft auch in Node |
| `schnapp.js`, `zurueck.js` | die laufende Szene als Text sichern und wiederherstellen; Zurück-Geste von Android |
| `gegner.js` | erweitert `sim.js`: Gegner im Angriff, eigene Defense, Steal/Block/Fouls, Stellwerte `GEG`, Teams `TEAMS`, Stufen `STUFEN` |
| `spannung.js` | erweitert `sim.js`: Star des Gegners mit Form, riskante Pässe (nur NBA), Stellwerte `SP` |
| `moves.js` | erweitert `sim.js`: Aktionen (Stepback, Spin Move, Eurostep, Floater, Alley-oop) und Stil der Stars, Stellwerte `MV`, `STIL` |
| `lehre.js` | erweitert `sim.js`: Lernszenen und Übungen mit Vormachen, `LEHRE` |
| `zusammen.js` | erweitert `sim.js`: Mitspieler laufen sich frei, stellen von selbst Screens, Stellwerte `ZS` |
| `ohneball.js` | erweitert `sim.js`: Szenen ohne Ball, Haltung des Verteidigers, Stellwerte `OB`, Aufstellungen `SZ` |
| `zuege.js` | erweitert `sim.js`: Spielzüge für beide Teams (nur Halle), Stellwerte `SPZ`, Züge `ZUEGE` |
| `fluss.js` | erweitert `sim.js`: Freiplatz läuft nach Ballgewinn weiter, Ball hinter die Dreierlinie, Stellwerte `FL` |
| `varianten.js` | erweitert `sim.js`: vier Varianten der Gegner-Defense gegen Lukas (nur Halle), Stellwerte `VAR` |
| `zone.js` | erweitert `sim.js`: Zonenverteidigung der Gegner und Mitspieler dagegen (nur Halle), wann ein Team Zone spielt, Stellwerte `ZO` |
| `konter.js` | erweitert `sim.js`: Fastbreak gegen dich, Helfen, Offensivfoul (nur Halle), Stellwerte `KO`, `HI`, `OF` |
| `chancen.js` | erweitert `sim.js`: Abschluss in der Luft (Tip-in), Nachsetzen, Alley-oop für Lukas, freier Ball und Hechten (nur Halle), Stellwerte `TIP`, `NS`, `OOP`, `RB` |
| `angriffe.js` | erweitert `sim.js`: Falle, Rücken zum Korb, Doppelpass, letzter Angriff (nur Halle), Stellwerte `ZA`, `PU`, `GI`, `LE` |
| `regie.js` | wann welche seltene Szene kommt, ohne Grafik, Stellwerte `RE` |
| `fastbreak.js` | erweitert `sim.js`: Fastbreak in der Halle, Stellwerte `FB` |
| `dreier.js` | erweitert `sim.js`: allein auf dem Feld, Dreierwettbewerb, Stellwerte `WETT` |
| `klug.js`, `klugdef.js`, `gedaechtnis.js` | erweitern `sim.js`, nur mit `gn`: kluge Mannschaften im Angriff (`KG`, `STILE`), in der Defense (`DW`), Gedächtnis über Gewohnheiten (`MW`, `mem.profil`) |
| `vorteile.js` | erweitert `sim.js`, nur mit `gn`: Eigenschaften, Vorteile, Form, Alley-oop im Platzhirsch, Stellwerte `VT` |
| `klugnba.js` | erweitert `sim.js`, nur mit `klug` oder `leg`: kluge Gegner der NBA (Doppeln, Täuschen) und Timing in „Legende“, Stellwerte `KN` |
| `crews.js`, `gotnext.js` | Platzhirsch: 16 Crews (Spoiler); Regeln der Serie ohne Grafik, Stellwerte `GW` |
| `gotnext_ui.js`, `zeichen.js`, `rand.js` | Bildschirme dazu und Testansicht; Symbole (SVG); Leute am Feldrand |
| `meute.js`, `einlauf.js`, `gn_karte.js` | nur Platzhirsch, nur Bild: Zuschauer (Stellwerte `ME`); Bilder hinter den Blättern; Teilen-Karte der Serie. Mit Überraschungen, nicht verraten |
| `figuren.js` | 3D-Figuren, prozedurales Skelett, alle Posen in `Figur.update` |
| `halle.js` | die Halle: Parkett, Tribünen, Bande, Hallenkorb (wird erst bei Bedarf gebaut) |
| `buehne.js` | Freiplatz, Korb, Netz, Licht, Kamera, Partikel, Wechsel des Spielorts |
| `korb.js`, `jubel.js`, `wiederholung.js` | Netz, Ring und Brett (Stellwerte `KO`); Jubelgesten; Aufnahme und Wiederholung des Siegwurfs (Stellwerte `WH`). Mit Überraschungen, nicht verraten |
| `luft.js`, `bank.js` | gezeigte Dunks, Korbleger, Kontakt, Fehlwürfe, Gesichter, Reaktionen (nur Bild), Stellwerte `LU`, `MIENE`; Bankspieler in der Halle, Stellwerte `BK` |
| `blitz.js`, `film.js` | Blitzszenen im Zeitraffer: Auswahl, Uhr und Drehbuch ohne Grafik, Stellwerte `BL`, Szenen `SZ`; bewegt Figuren, Ball und Kamera danach |
| `grafik.js` | misst die Bildrate und stellt die Grafik in fünf Stufen ein, Stellwerte `GR` |
| `ton.js`, `kulisse.js`, `klang/` | Klänge abspielen; Publikum, Umgebung und Musik je nach Spiellage, Stellwerte `KL` (Überraschungen, nicht verraten); Klangdateien, gebaut mit `dev/klaenge.py` |
| `version.js` | die Versionsnummer |
| `namen.js`, `story.js` | Namen und Szenen der Karriere (Spoiler) |
| `karriere.js` | Regeln der Karriere ohne Grafik: Spielstand, Hochrechnung, Note, Wachstum, Draft |
| `nba.js`, `story_nba.js` | NBA ohne Grafik: Liga, Playoffs, Energie, Zuwachs, Chronik, Stellwerte `LW`; Szenen (Spoiler) |
| `liga.js`, `bilder.js` | Spieler der Liga, Ranglisten und Vergleich ohne Grafik; gezeichnete Bilder je Ereignis (SVG) |
| `zeichnung.js`, `szenen.js` | reich gezeichnete Ereignisbilder (Spoiler, nicht verraten): Werkzeug (Verläufe, Licht, Räume, Leute, Sachen, Messung); ein Eintrag je Motiv, Liste von Ebenen |
| `sterne.js`, `story_sterne.js` | Stars über die ganze Karriere, Wechsel, neue Stars, Teams auf und ab ohne Grafik, Stellwerte `SW`; Szenen (Spoiler) |
| `legenden.js`, `liga_ui.js` | ewige Bestenliste mit Legenden, aktiven Stars und Milo ohne Grafik, Stellwerte `LA`; Bildschirme dazu und Liga-News |
| `umfeld.js`, `interviews.js` | Beziehungen, Coach-Auftrag, Sponsoren, Versprechen ohne Grafik, Stellwerte `UM`; Fragen der Interviews (Spoiler) |
| `buero.js` | Gespräch mit dem Manager, besseren Co-Star fordern ohne Grafik, Stellwerte `BU` (Spoiler); Bildschirme in `trade_ui.js` |
| `trade.js`, `trade_ui.js` | Trades, Forderung, Veto, Ex-Verein, Stellwerte `TW`; Bildschirme dazu |
| `wechsel.js`, `story_wechsel.js` | Vereinswechsel ohne Grafik: Fans, alte Halle, Superteam, Heimkehr, Trikot in der Halle, Stellwerte `WE`; Szenen (Spoiler) |
| `handel.js`, `manager.js` | Verhandeln mit den Teams, Geduld, Boni ohne Grafik, Stellwerte `HW`; Manager und ihre Sätze (Spoiler) |
| `geld.js` | Verträge, Gehalt, Betreuer, Besitz, geförderte Rookies ohne Grafik, Stellwerte `GW` |
| `platz.js`, `story_platz.js` | Freiplatz-Ausbau, Sommerturnier, Kind, nächste Karriere ohne Grafik, Stellwerte `PW`; Szenen dazu (Spoiler) |
| `olympia.js`, `olympia_ui.js`, `story_olympia.js` | Olümpia im Sommer: Regeln ohne Grafik, Stellwerte `OW`, Länder, Flaggen, Gastgeber; Bildschirme; Szenen (Spoiler) |
| `platz_ui.js`, `hof.js` | Bildschirme dazu; der ausgebaute Freiplatz in 3D (Boden, Flutlicht, Tribüne, Jugendzentrum, Denkmal, Regen) |
| `fest.js` | Weihnachten auf dem Freiplatz (24. bis 26.12.) und Rahmen der Teilen-Karte (Überraschungen, nicht verraten) |
| `block.js`, `angebote.js` | Topspiele, Pokal, Blockziel, Schonen, Rhythmus, Stellwerte `BW`; Angebote und Schuhkarton, Stellwerte `AW` (Spoiler); beide ohne Grafik |
| `block_ui.js` | Bildschirme dazu |
| `ereignisse.js`, `story_ereignisse.js`, `ereignis_ui.js` | Ereignisse, Geschichte der Saison, besondere Lagen ohne Grafik, Stellwerte `ZW`; Texte (Spoiler); Bildschirm |
| `atmo.js` | Hallen, Publikum, Schilder, Heim und auswärts, Tages- und Jahreszeit ohne Grafik, Stellwerte `AT` (Überraschungen, nicht verraten) |
| `daten.js` | Testdaten zählen und kopieren (nur auf dem Gerät) |
| `schuh.js` | Markenzeichen (Texte, Freischalten) und eigener Schuh ohne Grafik, Stellwerte `SH` |
| `ruhm.js`, `abschied.js` | Auszeichnungen, MVP-Rennen, Vermächtnis, Alter, Karriereende ohne Grafik, Stellwerte `RW`; Texte des Abschieds (Spoiler) |
| `starts.js`, `starts_ui.js`, `story_starts.js` | andere Karrierestarts (Straße, Comeback) und Familie über alle Generationen ohne Grafik, Stellwerte `SA`, `FAM`; Bildschirme; Szenen (Spoiler) |
| `ruhm_ui.js`, `sicherung.js` | Bildschirme dazu; Spielstände als Datei sichern und laden |
| `nba_ui.js`, `geld_ui.js` | Bildschirme der NBA; Vertrag, Geld und Zuhause |
| `zuhause.js` | gezeichnete Wohnungen, Autos, Regal (SVG): kleine Kachel, bis 3D fertig ist, und schwache Handys; `daten` sagt, was zu sehen ist |
| `modell.js`, `fahrzeuge.js`, `heim.js` | Zuhause in 3D: Werkzeug (runde Kanten, Himmel, Meer, Verschmelzen); fünf Autos, Yacht, Jet (Formen in `AUTO3`); sechs Wohnungen, eigene Sachen, Kamera, Ablauf, Stellwerte `HW3`, `LICHT3`, `ORT` |
| `wagen.js`, `sammlung.js`, `kleidung.js` | sieben weitere Autos; Sammlungen, Glasraum und Roboter; Klamotten für privat, alles in 3D |
| `showroom.js`, `schauraum.js` | Showroom zum Einkaufen: Bildschirm; Raum, Drehscheibe, Schuh und Figur in 3D, Kamera, Stellwerte `SR` |
| `momente.js` | große Momente der Story in 3D (Spoiler, nicht verraten): Figuren, Orte, ein Eintrag je Motiv in `SATZ`, läuft in `heim.js` mit |
| `karriere_ui.js` | Bildschirme der Karriere, drei Spielstände (`rookie2_karriere`, `_2`, `_3`) |
| `einstieg.js`, `moves_ui.js` | Titelbildschirm, erstes Spiel mit Tutorial, Wahl danach, zeigende Hand; Übungsszenen und Seite „Moves“ |
| `hinweise.js` | einmalige Hinweise für neue Spieler, kleines i zum Nachlesen |
| `karte.js`, `karte_ui.js` | Teilen-Karte: was darauf steht (ohne Grafik); Figur als Bild, gezeichnete Karte, Bildschirm zum Teilen |
| `auftritt.js` | große Momente: Draft, erster Siegwurf, erster Titel, Hall of Fame (Klänge `MELODIE` in ton.js) |
| `app.js`, `sw.js` | Installieren mit Anleitung für neue Spieler, Offline-Betrieb, Updates |
| `lib/` | `three` 0.160.0, Schrift Kanit, Lizenzen |
| `pc.js` | Spielen am Computer: Tasten, Passziel mit der Maus, Texte dafür |
| `spiel.js` | Ablauf, Joystick, Knöpfe, Shot-Meter, Texte, Speicher (`rookie2_v1`) |
| `manifest.json`, `icon/` | App-Icon, Vorlage ist `icon/icon.svg`; Vorschaubild zum Teilen, gebaut mit `dev/vorschau.py` |
| `dev/bots.js`, `dev/bots_def.js`, `dev/bots_fluss.js`, `dev/bots_ohne.js`, `dev/bots_brk.js`, `dev/brk_pass_test.js`, `dev/bots_team.js`, `dev/bots_zone.js`, `dev/bots_szenen.js`, `dev/bots_stark.js`, `dev/regie_test.js`, `dev/step_test.js`, `dev/wurf_test.js` | Testspieler für das Balancing (Offense, Defense, ohne Ball, Trefferquoten) |
| `dev/karriere_test.js`, `dev/leistung_test.js`, `dev/spannung_test.js`, `dev/nba_test.js`, `dev/handel_test.js`, `dev/test_handel.py`, `dev/test_wechsel.py`, `dev/test_liga.py`, `dev/test_karriere.py`, `dev/test_nba.py`, `dev/test_klick.py`, `dev/test_geld.py`, `dev/test_showroom.py`, `dev/test_sachen.py`, `dev/bild_auto.py`, `dev/test_meldung.py`, `dev/test_plaetze.py`, `dev/test_platz.py`, `dev/turnier_test.js`, `dev/olympia_test.js`, `dev/test_olympia.py`, `dev/test_sicherung.py`, `dev/dreier_test.js`, `dev/lehre_test.js`, `dev/test_einstieg.py`, `dev/test_hinweise.py`, `dev/test_bilder.py`, `dev/test_szenen.py`, `dev/test_momente.py`, `dev/test_abschied.py`, `dev/test_starts.py`, `dev/test_lagen.py`, `dev/test_letzter.py`, `dev/test_ereignis.py`, `dev/test_daten.py`, `dev/test_app.py`, `dev/test_install.py`, `dev/test_gefuehl.py`, `dev/test_werfer.py`, `dev/test_bewegung.py`, `dev/test_fest.py`, `dev/blitz_test.js`, `dev/test_raffer.py`, `dev/test_blitz.py`, `dev/test_blitz_halt.py`, `dev/test_geist.py`, `dev/test_fenster.py`, `dev/test_pc.py`, `dev/test_unterbrechen.py`, `dev/test_affe.py`, `dev/test_pokal.py`, `dev/schnapp_test.js`, `dev/grafik_test.js`, `dev/test_geraete.py`, `dev/test_schaerfe.py`, `dev/test_webkit.py`, `dev/alte_staende.sh`, `dev/pruefe.js` | Tests für Karriere (Bots, Browser), Spielstände, App und Vollständigkeit |
| `dev/labor.js`, `dev/labor_bots.js`, `dev/labor_bild.py`, `dev/serie_test.js`, `dev/gleich_test.js`, `dev/test_gotnext.py` | KI-Labor mit Testspielern, neuer Modus ohne und mit Bild |
| `dev/seite.py`, `dev/bildfolge.py`, `dev/test_partie.py` | Browser-Tests (ganze Partie ohne Bild), Bildfolgen für Animationen |

Die Logik meldet Ereignisse über `sim.ev`; `spiel.js` macht daraus Ton, Text und Effekte.
