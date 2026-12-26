'use strict';
/* Alle Namen der Karriere: ironisch abgewandelt oder erfunden. Farben erinnern nur ans Vorbild. */
(function(G){
/* Gegner am College. stil = Spielweise aus TEAMS (gegner.js) */
const COLLEGES={
 buttler:{ort:'Buttler',name:'Buttler Bullfrogs',kurz:'BUTT',jersey:0x3a5bd0,shorts:0xf2f4ff,num:'#ffffff',stil:'wall',text:'Machen den Korb dicht, langsame Beine.'},
 gonzola:{ort:'Gonzola',name:'Gonzola Bulldoggies',kurz:'GONZ',jersey:0xf2f4ff,shorts:0x1c2f66,num:'#c8102e',stil:'hooks',text:'Können alles ein bisschen.'},
 dook:{ort:'Dook',name:'Dook Blue Demons',kurz:'DOOK',jersey:0x1d3fb8,shorts:0x14286e,num:'#ffffff',stil:'hooks',text:'Die große Uni. Jedes Spiel im Fernsehen.'},
 kanzas:{ort:'Kanzas',name:'Kanzas Jayhopps',kurz:'KNZ',jersey:0x2f62e0,shorts:0xd8263a,num:'#ffffff',stil:'bull',text:'Drücken zum Korb und holen Rebounds.'},
 villa:{ort:'Villa Nova',name:'Villa Nova Wildkätzchen',kurz:'VILL',jersey:0x7fb4ff,shorts:0x173a7a,num:'#173a7a',stil:'rain',text:'Werfen Dreier, sobald sie Platz haben.'},
 kentacky:{ort:'Kentacky',name:'Kentacky Wildcards',kurz:'KENT',jersey:0x2450e8,shorts:0xffffff,num:'#ffffff',stil:'fast',text:'Schnell am Ball, viele Crossover.'},
 karolina:{ort:'North Karolina',name:'North Karolina Tar Heelies',kurz:'NKAR',jersey:0x8cc8f2,shorts:0xffffff,num:'#ffffff',stil:'pick',text:'Verteidigen den Raum. Lass den Ball laufen.'}
};
const TEAM={name:'Millbrook Comets',kurz:'MILL'}, COACH='Coach Pike', REPORTER='Lena Storm, Campus Radio';
const RIVALE={name:'Milo Vance',kurz:'Milo',look:{skin:0x7d4c31,hair:'dutt',hairCol:0xd9a441,shoe:0xffd23f,num:'0'}};
/* Mitspieler, Reihenfolge wie auf dem Feld (KOPF in spiel.js) */
const MITSPIELER=[['7','Sunny'],['23','Big Ben'],['11','Rico'],['32','Tank']];
/* NBA von schwach nach stark. So wird im Draft auch gewählt. Reihenfolge und Kürzel nie ändern, Spielstände hängen daran.
   Name, Trikot, Kürzel, Hose, Nummernfarbe, Conference (O/W), Spielweise aus TEAMS, Coach, Star: [Name, Position g/f/c, Klasse 1..10, Nummer, Haut, Frisur, Haarfarbe] */
const NBA=[
 ['Washington Wizzards',0xd8324a,'WAS',0x2b5fa8,'#ffffff','O','fast','Brian Kiefer',['Trey Jung','g',7,'11',0xe0aa7d,'glatze']],
 ['Utah Jazzer',0x6a3fa0,'UTA',0xf2c230,'#ffffff','W','rain','Will Hardly',['Lauri Markkaroni','f',6,'24',0xf0c19a,'zopf',0xd9a441]],
 ['Charlotte Hornissen',0x12a3a8,'CHA',0x4b2a80,'#ffffff','O','fast','Charles Lieh',['LaMelone Ball','g',7,'1',0xc98658,'dutt',0x7a3b20]],
 ['Brooklyn Netzwerk',0x3a3a3f,'BKN',0xe8e8ee,'#ffffff','O','rain','Jordi Fernandel',['Mikey Portier jr.','f',5,'17',0xc98658,'band']],
 ['Portland Trail Mixers',0xe0393e,'POR',0x26242e,'#ffffff','W','bull','Tiago Splittner',['Denny Avocadia','f',6,'8',0xe0aa7d,'band']],
 ['New Orleans Pelikane',0x1f3f73,'NOP',0xc9a35a,'#ffffff','W','bull','James Borregard',['Zyon Willhelmson','f',7,'1',0x8a5638,'afro']],
 ['Toronto Raptops',0xce2140,'TOR',0x26242e,'#ffffff','O','hooks','Darko Radiakovic',['Scotty Barns','f',6,'4',0x8a5638,'zopf']],
 ['San Antonio Spurts',0x9aa4ad,'SAS',0x26242e,'#26242e','W','wall','Mitch Jonson',['Viktor Wembanyamba','c',10,'1',0x7d4c31,'afro']],
 ['Sacramento Kinglets',0x6b3fb0,'SAC',0x26242e,'#ffffff','W','hooks','Doug Crispie',['Domantas Sabonbon','c',6,'10',0xf0c19a,'glatze']],
 ['Philadelphia 67ers',0x2360c8,'PHI',0xd8324a,'#ffffff','O','fast','Nick Norse',['Tyrus Maxi','g',8,'0',0x8a5638,'iro']],
 ['Phoenix Sunnies',0xf08a24,'PHX',0x4a2a80,'#ffffff','W','rain','Jordan Otter',['Devon Buchner','g',8,'2',0xe0aa7d,'glatze']],
 ['Chicago Bullis',0xd0263c,'CHI',0x26242e,'#ffffff','O','hooks','Billy Donoven',['Josh Giddy-Up','g',5,'3',0xf0c19a,'zopf',0xb5532a]],
 ['Dallas Moovericks',0x2a6fd6,'DAL',0x14286e,'#ffffff','W','wall','Jason Kitt',['Cooper Flagge','f',8,'32',0xf0c19a,'iro']],
 ['Memphis Frizzlies',0x5d7fb0,'MEM',0x1c2f66,'#ffffff','W','pick','Tuomas Eissalon',['Yah Morant','g',7,'12',0x8a5638,'zopf']],
 ['Atlanta Hoaxes',0xe0463c,'ATL',0xf2c230,'#ffffff','O','fast','Quin Schneider',['Jaylen Jonsson','f',7,'1',0x8a5638,'dutt']],
 ['Indiana Pacemakers',0xf2b832,'IND',0x1c2f66,'#1c2f66','O','fast','Rick Carlight',['Tyreese Halliburger','g',8,'0',0xc98658,'glatze']],
 ['Miami Heatwave',0xc22a4a,'MIA',0x26242e,'#ffffff','O','wall','Eric Spülstra',['Bämm Adebayou','c',7,'13',0x7d4c31,'glatze']],
 ['Milwaukee Bugs',0x2f7a48,'MIL',0xf2ead0,'#ffffff','O','bull','Doc Reavers',['Yannis Adetokumbro','f',10,'34',0x7d4c31,'iro']],
 ['L.A. Slippers',0xd33b52,'LAC',0x2a4fb0,'#ffffff','W','wall','Ty Luhe',['Kawai Leonardo','f',8,'2',0x8a5638,'zopf']],
 ['Detroit Pit Stops',0x2a56c0,'DET',0xd8324a,'#ffffff','O','bull','J.B. Zankerstaff',['Cade Cunningfox','g',9,'2',0x8a5638,'dutt']],
 ['Golden Gate Worriers',0xf4c02c,'GSW',0x2450b8,'#2450b8','W','rain','Steve Kehr',['Stefan Kurry','g',10,'30',0xe0aa7d,'glatze']],
 ['Orlando Tragic',0x1f78d0,'ORL',0x26242e,'#ffffff','O','wall','Jamal Mosli',['Paolo Bankero','f',8,'5',0xc98658,'glatze']],
 ['Minnesota Timberwoofs',0x2d5f8a,'MIN',0x6fc04a,'#ffffff','W','wall','Chris Fink',['Anton Edwarts','g',9,'5',0x7d4c31,'glatze']],
 ['New York Nix',0xf5822a,'NYK',0x2360c8,'#ffffff','O','pick','Mike Braun',['Jalen Brunchson','g',9,'11',0xc98658,'band']],
 ['L.A. Lakesiders',0x7a3fc0,'LAL',0xf2c230,'#ffd23f','W','hooks','J.J. Rettich',['Luca Donkic','g',10,'77',0xf0c19a,'iro']],
 ['Boston Keltics',0x1f8f4f,'BOS',0xf4f4f8,'#ffffff','O','rain','Joe Mozzarella',['Jason Tantum','f',9,'0',0xc98658,'glatze']],
 ['Cleveland Cavemen',0x96304a,'CLE',0xd9a441,'#ffffff','O','hooks','Kenny Atkinsohn',['Donovan Mitschell','g',9,'45',0x8a5638,'iro']],
 ['Houston Pockets',0xd42a3c,'HOU',0x26242e,'#ffffff','W','pick','Ime Udoku',['Kevin Dörrant','f',9,'7',0x8a5638,'afro']],
 ['Denver Nougats',0xe8b23a,'DEN',0x14286e,'#14286e','W','hooks','David Edelmann',['Nikola Joking','c',10,'15',0xf0c19a,'glatze']],
 ['Oklahoma City Blunder',0x2b93d6,'OKC',0xf07a24,'#ffffff','W','pick','Mark Dagnoh',['Shy Gilgamesch-Alexander','g',10,'2',0x8a5638,'zopf']]];
/* Spielweise der Stars (STIL in moves.js): scharf Dreier von weit draußen, wucht mit Kraft zum Korb, ball Dribbler, regie Spielmacher, mitte Halbdistanz, turm Center am Ring, post Center, der passt */
const STERN={WAS:'scharf',UTA:'scharf',CHA:'regie',BKN:'scharf',POR:'wucht',NOP:'wucht',TOR:'wucht',SAS:'turm',SAC:'post',PHI:'ball',PHX:'mitte',CHI:'regie',DAL:'wucht',MEM:'ball',ATL:'wucht',IND:'regie',MIA:'turm',MIL:'wucht',LAC:'mitte',DET:'regie',GSW:'scharf',ORL:'wucht',MIN:'ball',NYK:'mitte',LAL:'scharf',BOS:'scharf',CLE:'ball',HOU:'mitte',DEN:'post',OKC:'mitte'};
/* Zweiter Star neben dem ersten, nur für Texte und die Topscorer */
const DUO={LAL:['LeBaron Jones',8]};
/* Sponsoren: Name, Klasse 1..3 (kleine Firma bis Weltmarke), Bedingung (BED in umfeld.js), Satz zum Angebot */
const SPONSOREN=[
 ['Pizza Paolo',1,'pkt','Du machst die Punkte, ich mach die Pizza.'],['Matratzen Mike',1,'fit','Wer gut schläft, ist immer dabei.'],['Autohaus Rostig',1,'drei','Für jeden Dreier hupen wir.'],['Burger Prinz',1,'dunk','Wir wollen dich fliegen sehen!'],['Zahnarzt Dr. Weiß',1,'image','Unser Gesicht muss beliebt sein.'],['Brumm Kopfhörer',1,'a','Wer gut zuhört, passt auch gut.'],
 ['Gaterade',2,'pkt','Unser Star muss Punkte machen. Viele Punkte.'],['Weeties',2,'a','Das Frühstück für Teamspieler.'],['Beets',2,'image','Wir arbeiten nur mit Leuten, die alle mögen.'],['Pumba',2,'dunk','Zeig den Leuten, wie hoch unsere Schuhe fliegen.'],['Staatsfarm',2,'fit','Wir sind eine Versicherung. Verletz dich bitte nicht.'],['Under Amour',2,'drei','Unser Spot zeigt nur Dreier. Also triff sie.'],
 ['Nikey',3,'pkt','Wir nehmen nur Scorer.'],['Red Bulle',3,'dunk','Wir verleihen dir Hörner. Du musst nur springen.'],['Äppel',3,'image','Dein Bild kommt in jeden Laden der Welt. Benimm dich.'],['Rollix',3,'drei','Genau. Teuer. So wie deine Dreier.'],['Abidas',3,'a','Drei Streifen, viele Pässe.'],['Koka-Kohla',3,'fit','Du bist in jedem Werbeblock. Also bitte auch in jedem Spiel.']];
/* Schuhe und Ärmel fürs Feld, Outfit, Kopf und Kette für privat (kleidung.js), nur Optik: Kennung, Art, Name, Preis in Tausend Dollar, Farbe */
const KLEIN=[['s1','schuh','Pumba Blitz',100,0x3fc96a],['s2','schuh','Abidas Drei',100,0x2f62e0],['s3','schuh','Under Amour Turbo',150,0xd8263a],['s4','schuh','Air Jordanien',250,0x26242e],['s5','schuh','Nikey Wolke',250,0xff8fc7],['s6','schuh','Rollix Gold',400,0xf2b832],
 ['a1','arm','Ärmel weiß',50,0xffffff],['a2','arm','Ärmel rot',50,0xd8263a],['a3','arm','Ärmel gold',100,0xf2b832],
 ['out1','outfit','Jogginganzug',50,0x1f6ad8],['out2','outfit','Hoodie',50,0x7a4fc8],['out3','outfit','Hawaiihemd',100,0xff7a5a],['out4','outfit','Anzug',300,0x2a3a7a],['out5','outfit','Kunstpelz',800,0xf0b45a],['out6','outfit','Goldanzug',3000,0xffc22e],
 ['kopf1','kopf','Cap',50,0xe0393e],['kopf2','kopf','Beanie',50,0x1f8f8a],['kopf3','kopf','Sonnenbrille',100,0x17132e],['kopf4','kopf','Kopfhörer',150,0xff4f8a],['kopf5','kopf','Krone',2000,0xffc22e],
 ['ket1','kette','Silberkette',200,0xdfe4f4],['ket2','kette','Goldkette',1000,0xffc22e],['ket3','kette','Viel zu groß',5000,0xffc22e]];
/* Schuhkarton (angebote.js): Kennung, Stufe 0 bis 3, Name, Farbe, Sohle. Stufe 4 wird nie ausgelost. Farbe null = die Schuhe vom Anfang */
const KARTON=[['k1',0,'Pausenhof',0x5b8cff,0xffffff],['k2',0,'Rote Karte',0xd8263a,0xffffff],['k3',0,'Rasenmäher',0x3f8a5a,0xfff4dc],['k4',0,'Betonmischer',0x8f93b5,0x26242e],['k5',0,'Vanilleeis',0xfff4dc,0xc98a4e],['k6',0,'Orangensaft',0xff8a2a,0xffffff],['k7',0,'Aubergine',0x5a2a8a,0xffffff],['k8',0,'Schoko',0x7a4630,0xfff4dc],['k9',0,'Teekanne',0x1c8f86,0xfff4dc],['k10',0,'Schwarzfahrer',0x26242e,0xffffff],
 ['k11',1,'Kaugummi',0xff8fc7,0x1cbcab],['k12',1,'Wespe',0xffd23f,0x26242e],['k13',1,'Wassermelone',0x3fc96a,0xff5a4a],['k14',1,'Nachtbus',0x24408f,0xffd23f],['k15',1,'Flamingo',0xff5a9a,0xffd23f],['k16',1,'Pistazie',0xa8d86a,0x7a3fb0],['k17',1,'Zirkus',0xff3b30,0x2f62e0],
 ['k18',2,'Lavalampe',0x2a1650,0xff5a36],['k19',2,'Polarlicht',0x1cbcab,0xb04aff],['k20',2,'Giftfrosch',0x26242e,0x5dff3b],['k21',2,'Sonnenbrand',0xff6a5a,0xffe14a],
 ['k22',3,'Goldesel',0xf2b832,0xfff1b8],['k23',3,'Mondstaub',0xe8e8ff,0x8a7fff],['k24',3,'Königswasser',0x7a3fc0,0xffd23f],['kz',4,'Alte Treter',null,0xc9b48a]];
/* Kabinennachbar im ersten Jahr */
const GUS='Gus Pfister';
/* Andere Talente der Draft Night */
const VOR=['Andre','Tyrell','Kofi','Darius','Emeka','Isaiah','Viktor','Theo','Dario','Marcus','Jamal','Pavel','Quincy','Leon','Omar','Terrence','Nico','Cedric','Hugo','Malik','Bogdan','Curtis','Elias','Rashad','Sven','Dwight'];
const NACH=['Airball','Halfcourt','Timeout','Crossmann','Buckets','Overtime','Bankshot','Tipoff','Benchley','Rimsby','Backdoor','Traveller','Swishkowski','Dribblanovic','Alleyoop','Pumpfake','Hookshot','Jumpman-Meier','Pickett-Roll','Sixthman','Boxout','Freethrow','Fastbreak','Zonenberg','Layupsen','Stealwell'];
/* Typen vom Freiplatz fürs Turnier (platz.js): Name, was sie können, Aussehen. sunny und ben sind die Kumpel vom Anfang */
const S=(name,kann,skin,hair,hairCol,shoe,num)=>({name,kann,look:{skin,hair,hairCol,shoe,num}});
const STRASSE={sunny:S('Sunny','Kumpel',0xf0c19a,'zopf',0xb5532a,0xffffff,'7'),ben:S('Big Ben','Kumpel',0x7d4c31,'afro',0x241a1a,0x1cbcab,'23'),
 opa:S('Opa Horst','Dreier',0xf0c19a,'band',0xe8e8ee,0xffffff,'61'),tina:S('Turbo Tina','Tempo',0xc98658,'zopf',0xd8263a,0xffd23f,'99'),schrank:S('Der Schrank','Rebounds',0x8a5638,'glatze',0x241a1a,0x26242e,'50'),krake:S('Die Krake','Steals',0xe0aa7d,'dutt',0x7a3fc0,0x1cbcab,'8'),
 dj:S('DJ Airball','Würfe',0x7d4c31,'afro',0xff8a3c,0xff5a36,'0'),doktor:S('Frau Doktor','Pässe',0xc98658,'dutt',0x241a1a,0xffffff,'42'),wand:S('Die Wand','Blocks',0x7d4c31,'iro',0x241a1a,0xd8263a,'77'),kalle:S('Känguru-Kalle','Dunks',0xf0c19a,'iro',0xd9a441,0x3fc96a,'13'),
 conny:S('Kiosk-Conny','Dreier',0xe0aa7d,'dutt',0xd9a441,0xff5a36,'24'),manni:S('Metzger Manni','Kraft',0xf0c19a,'glatze',0x241a1a,0xd8263a,'88'),lotte:S('Flotte Lotte','Tempo',0x8a5638,'zopf',0x241a1a,0x3fc96a,'3'),gerda:S('Oma Gerda','Midrange',0xf0c19a,'dutt',0xe8e8ee,0xff7ab8,'70'),
 schatten:S('Der Schatten','Steals',0x7d4c31,'band',0x241a1a,0x26242e,'00'),lars:S('Leuchtturm-Lars','Blocks',0xf0c19a,'iro',0xff5a36,0xffffff,'55'),paul:S('Postbote Paul','Pässe',0xc98658,'band',0x7a3b20,0xffd23f,'12'),emma:S('Eiskalt-Emma','Würfe',0xe0aa7d,'afro',0xb5532a,0x8df0ff,'32')};
const KINDER=['Juno','Mika','Toni','Robin','Nuri','Sascha','Kim','Charlie'];
/* Wer im Raum verteidigt (zone.js, ZART): NBA-Teams, ein College und im freien Spiel Brick Wall. Eigene Liste, weil sich mehrere Teams einen Stil teilen */
const ZONEN={POR:'spaet',TOR:'breit',SAS:'turm',MIA:'falle',DEN:'rein',karolina:'rein',wall:'rein'};
G.NAMEN={ZONEN,STRASSE,KINDER,COLLEGES,TEAM,COACH,REPORTER,RIVALE,MITSPIELER,NBA,DUO,STERN,SPONSOREN,KLEIN,KARTON,GUS,VOR,NACH};
if(typeof module!=='undefined') module.exports=G.NAMEN;
})(typeof window!=='undefined'?window:globalThis);
