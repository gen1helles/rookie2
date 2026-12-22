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
 karolina:{ort:'North Karolina',name:'North Karolina Tar Heelies',kurz:'NKAR',jersey:0x8cc8f2,shorts:0xffffff,num:'#ffffff',stil:'pick',text:'Greifen ständig nach dem Ball.'}
};
const TEAM={name:'Millbrook Comets',kurz:'MILL'}, COACH='Coach Pike', REPORTER='Lena Storm, Campus Radio';
const RIVALE={name:'Milo Vance',kurz:'Milo',look:{skin:0x7d4c31,hair:'dutt',hairCol:0xd9a441,shoe:0xffd23f,num:'0'}};
/* Mitspieler, Reihenfolge wie auf dem Feld (KOPF in spiel.js) */
const MITSPIELER=[['7','Sunny'],['23','Big Ben'],['11','Rico'],['32','Tank']];
/* NBA von schwach nach stark. So wird im Draft auch gewählt. */
const NBA=[['Washington Wizzards',0xd8324a],['Utah Jazzer',0x6a3fa0],['Charlotte Hornissen',0x12a3a8],['Brooklyn Netzwerk',0x3a3a3f],['Portland Trail Mixers',0xe0393e],['New Orleans Pelikane',0x1f3f73],['Toronto Raptops',0xce2140],['San Antonio Spurts',0x9aa4ad],['Sacramento Kinglets',0x6b3fb0],['Philadelphia 67ers',0x2360c8],['Phoenix Sunnies',0xf08a24],['Chicago Bullis',0xd0263c],['Dallas Moovericks',0x2a6fd6],['Memphis Frizzlies',0x5d7fb0],['Atlanta Hoaxes',0xe0463c],['Indiana Pacemakers',0xf2b832],['Miami Heatwave',0xc22a4a],['Milwaukee Bugs',0x2f7a48],['L.A. Slippers',0xd33b52],['Detroit Pit Stops',0x2a56c0],['Golden Gate Worriers',0xf4c02c],['Orlando Tragic',0x1f78d0],['Minnesota Timberwoofs',0x2d5f8a],['New York Nix',0xf5822a],['L.A. Lakesiders',0x7a3fc0],['Boston Keltics',0x1f8f4f],['Cleveland Cavemen',0x96304a],['Houston Pockets',0xd42a3c],['Denver Nougats',0xe8b23a],['Oklahoma City Blunder',0x2b93d6]];
/* Andere Talente der Draft Night */
const VOR=['Andre','Tyrell','Kofi','Darius','Emeka','Isaiah','Viktor','Theo','Dario','Marcus','Jamal','Pavel','Quincy','Leon','Omar','Terrence','Nico','Cedric','Hugo','Malik','Bogdan','Curtis','Elias','Rashad','Sven','Dwight'];
const NACH=['Airball','Halfcourt','Timeout','Crossmann','Buckets','Overtime','Bankshot','Tipoff','Benchley','Rimsby','Backdoor','Traveller','Swishkowski','Dribblanovic','Alleyoop','Pumpfake','Hookshot','Jumpman-Meier','Pickett-Roll','Sixthman','Boxout','Freethrow','Fastbreak','Zonenberg','Layupsen','Stealwell'];
G.NAMEN={COLLEGES,TEAM,COACH,REPORTER,RIVALE,MITSPIELER,NBA,VOR,NACH};
if(typeof module!=='undefined') module.exports=G.NAMEN;
})(typeof window!=='undefined'?window:globalThis);
