'use strict';
/* ACHTUNG, SPOILER: das Kind vom Freiplatz und der Beginn der nächsten Karriere. Nichts davon in Antworten, PR-Texten oder ENTWICKLUNG.md verraten.
   Aufbau und Regeln wie in story_nba.js. Das Kind heißt K.kind.name, nie „er“ oder „sie“. Es redet direkt, zählt alles mit und will nicht wie ein Kind behandelt werden. Jeden Sommer genau eine Szene, sie richtet sich nach dem Alter.
   Szenen mit _e am Ende ersetzen die gleichnamige Szene, wenn man selbst als dieses Kind begonnen hat (K.erbe). */
(function(G){
const node=typeof module!=='undefined', S0=node?require('./story.js'):G.STORY, N=node?require('./namen.js'):G.NAMEN, X=node?require('./karriere.js'):G.KARRIERE;
const P=X.platz, k=K=>K.kind.name, a=K=>P.alter(K), MI=N.RIVALE.kurz, GU='Gus', tm=id=>N.NBA.find(t=>t[2]===id)[0], statue=K=>['unsterblich','hof','platz'].includes(K.erbe.art), da=(K,id)=>K.gesehen[id];
const Z={
 k_erst:{wer:'Freiplatz, am ersten Abend',text:K=>K.erbe?['Am Zaun sitzt ein Kind mit einem viel zu großen Ball. Genau da hast du früher auch gesessen.',[k(K),'Du bist doch das Kind, das immer hier war.'],[k(K),'Ich bin '+k(K)+'. Ich bin '+a(K)+'. Jetzt bin ich das Kind, das immer hier ist.']]:[K.platz&&K.platz.stufe?'Neues Brett, neues Netz. Es riecht noch nach Farbe.':'Das neue Netz hat im Winter jemand geklaut. Jetzt hängt wieder die alte Kette.','Am Zaun sitzt ein Kind mit einem viel zu großen Ball.',[k(K),'Ich bin '+k(K)+'. Ich bin '+a(K)+'. Du wirfst zu flach.']],wahl:[
  {t:'„Dann zeig mal, wie es geht.“',e:{team:1},merk:{kBall:'wurf'},echo:K=>['Der Ball kommt nicht mal bis zum Ring.',[k(K),'Das war Absicht. Damit du dich nicht schlecht fühlst.']]},
  {t:'Einen kleineren Ball schenken',e:{image:1},merk:{kBall:'ball'},echo:K=>['Am nächsten Abend steht ein Name darauf. Mit Filzstift, sehr groß.',[k(K),'Damit ihn keiner klaut. So wie das Netz.']]},
  {t:'„Hast du kein Zuhause?“',e:{coach:1},merk:{kBall:'spruch'},echo:K=>[[k(K),'Doch. Du auch?'],'Ihr werft, bis es dunkel ist.']}]},
 k_spaet:{wer:'Freiplatz, am ersten Abend',text:K=>['Am Zaun lehnt jemand mit einem Ball unter dem Arm. Den hast du hier schon oft gesehen.',[k(K),k(K)+'. '+a(K)+' Jahre alt. Ich habe hier jeden Sommer auf dich gewartet.'],[k(K),'Du warst ziemlich beschäftigt.']],wahl:[
  {t:'„Jetzt bin ich da.“',e:{team:1},echo:K=>[[k(K),'Gut. Check Ball.']]},
  {t:'„Du hättest ja etwas sagen können.“',e:{coach:1},echo:K=>[[k(K),'Habe ich. Du hattest Kopfhörer auf.']]}]},
 k_9:{wer:'Freiplatz',text:K=>[[k(K),'Ich habe mitgezählt. Diesen Winter: 4112 Würfe.'],['Du','Und wie viele waren drin?'],[k(K),'Das ist nicht die Frage.'],...(K.merk.kBall==='ball'?['Von dem Namen auf dem Ball sieht man nur noch zwei Buchstaben.']:[])]},
 k_10:{wer:'Freiplatz',text:K=>[k(K)+' hat einen Gips am linken Arm.',[k(K),'Ich wollte dunken. Es hat fast geklappt.'],['Du','Wie hoch bist du gesprungen?'],[k(K),'Gar nicht. Ich hatte eine Leiter.']],wahl:[
  {t:'Auf dem Gips unterschreiben',e:{image:2},echo:K=>['Drei Wochen später kommt der Gips ab. '+k(K)+' hebt ihn auf. Er riecht furchtbar.']},
  {t:'„Dann üben wir jetzt mit rechts.“',e:{coach:2},echo:K=>['Nach einer Stunde sitzt der Korbleger.',[k(K),'Mit rechts kann ich ja alles.']]}]},
 k_11:{wer:'Freiplatz',text:K=>['Klack, klack, klack. '+k(K)+' trägt Schuhe, die mindestens fünf Nummern zu groß sind.',[k(K),'Das sind deine. Aus dem Müll hinter der Halle.'],[k(K),'Sag nichts. Ich wachse noch.']]},
 k_12:{wer:'Freiplatz',text:K=>['Ein Spiel zum Nachmachen: Einer wirft vor, der andere muss genauso treffen.',k(K)+' wirft von der Bank aus. Im Sitzen. Mit geschlossenen Augen. Drin.',[k(K),'Du bist dran.']],wahl:[
  {t:'Es versuchen',e:{team:1},echo:K=>['Dein Ball landet in einem Baum. Er hängt da bis heute.',[k(K),'Ein Eis. Drei Kugeln. Jetzt.']]},
  {t:'„Das zählt nicht.“',e:{coach:1},echo:K=>[[k(K),'Das sagen alle, die verlieren.'],'Es werden am Ende vier Kugeln.']}]},
 k_13:{wer:'Freiplatz',text:K=>[k(K)+' redet heute nicht viel. Auf der Bank liegt ein Heft, darin eine große rote Fünf.',[k(K),'Mathe. Prozentrechnung.'],[k(K),'Frag ruhig. Alle fragen.']],wahl:[
  {t:'„Du wirfst 40 Mal und triffst 18. Wie viel Prozent?“',e:{coach:2},echo:K=>[[k(K),'45. Das ist leicht.'],[k(K),'Moment. DAS ist Prozentrechnung?']]},
  {t:'Gar nicht fragen, einfach werfen',e:{team:2},echo:K=>['Nach einer Stunde kommt es von allein.',[k(K),'Hilfst du mir? Aber sag es keinem.']]}]},
 k_14:{wer:'Freiplatz, spät',text:K=>[k(K)+' sitzt mit dem Rücken zum Korb. Das Schulteam hat zwölf Plätze. Es gab dreizehn Bewerber.',[k(K),'Rate mal, wer Nummer dreizehn ist.']],wahl:[
  {t:'„Ich habe meinen ersten Platz auch nicht bekommen.“',e:{team:2},merk:{kMut:1},echo:K=>['Du erzählst von damals. Von dem Anruf, der nie kam.',[k(K),'Und dann?'],['Du','Dann habe ich weitergeworfen.']]},
  {t:'„Morgen um sechs. Hier. Sei pünktlich.“',e:{coach:2},merk:{kMut:2},echo:K=>['Um zehn vor sechs hörst du schon den Ball.',[k(K),'Du bist zu spät.']]}]},
 k_15:{wer:'Freiplatz',text:K=>['Eins gegen eins. '+k(K)+' täuscht links an, geht rechts vorbei, und du stehst da wie ein Laternenpfahl.',[k(K),'Schulteam. Startplatz. Wollte ich nur mal erwähnen.'],['Du','Den Zug hast du von mir.'],[k(K),'Den habe ich aus dem Internet.']]},
 k_16:{wer:'Freiplatz',text:K=>['Fünf Kinder stehen in einer Reihe. Davor steht '+k(K)+' und zeigt ihnen den Wurf.',[k(K),'Regel eins: Nicht zu flach.'],'Dann ein Blick zu dir.',[k(K),'Beim Turnier fehlt dir doch bestimmt noch jemand.']]},
 k_17:{wer:'Freiplatz',text:K=>[k(K)+' hält dir drei Briefe hin. Drei Colleges.',[k(K),'Dook hat das schönste Papier. Bei Millbrook ist ein Wasserfleck auf dem Umschlag.']],wahl:[
  {t:'„Geh dahin, wo du spielst.“',e:{coach:2},merk:{kCol:'Millbrook'},echo:K=>[[k(K),'Also Millbrook.'],[k(K),'Der Coach hat mit der Hand geschrieben. Macht der das immer?']]},
  {t:'„Geh zu den Besten.“',e:{image:1},merk:{kCol:'Dook'},echo:K=>[[k(K),'Dook also.'],'Eine Pause.',[k(K),'Aber den Wasserfleck behalte ich.']]},
  {t:'„Das entscheidest nur du.“',e:{team:2},merk:{kCol:'Millbrook'},echo:K=>['Es dauert vier Tage. Dann hängt ein Brief am Zaun: der mit dem Wasserfleck.']}]},
 k_18:{wer:'Freiplatz, letzter Abend',text:K=>['Am Zaun steht ein Koffer. Morgen fährt der Bus zum College.',K.merk.kBall==='ball'?'Aus dem Koffer schaut ein kleiner, kahler Ball.':'Ihr werft noch einmal, bis das Licht ausgeht.',[k(K),'Wer zählt jetzt deine Würfe mit?'],['Du','Keiner.'],[k(K),'Dann triff halt.']]},
 k_19:{wer:'Freiplatz',text:K=>['Semesterferien. '+k(K)+' ist einen Kopf größer und isst dir das zweite Brot weg.',[k(K),(K.merk.kCol||'Millbrook')+' ist gut. Aber der Korb ist zu gerade.'],'Dann ein Anlauf, ein Sprung und ein Krachen. Der Ring wackelt noch, als das Brot schon weg ist.',[k(K),'Diesmal ohne Leiter.']]},
 k_20:{wer:'Freiplatz, Draft Night',text:K=>['Jemand hat einen Fernseher auf die Bank gestellt. Das Kabel reicht bis in die dritte Straße.','„Mit dem nächsten Pick wählen die '+tm(K.kind.team)+': '+k(K)+'!“',...(P.nah(K,K.liga.team)?['Alle schreien. Dein Handy klingelt, es ist dein eigener Coach.',[k(K),'Eine Frage: Welcher Spind ist noch frei?']]:['Alle schreien. '+k(K)+' schaut dich ganz ruhig an.',[k(K),'Ich weiß, wohin du gehst, wenn es eng wird. Ich habe jeden Sommer mitgezählt.']])],e:{image:2}},
 k_21:{wer:'Freiplatz',text:K=>P.nah(K,K.liga.team)?[[k(K),'In der Kabine tun alle so, als wärst du eine Legende.'],['Du','Und du?'],[k(K),K.gesehen.k_12?'Ich habe erzählt, dass dein Ball seit Jahren in dem Baum da hängt.':'Ich habe erzählt, dass du zu flach wirfst.']]:[[k(K),'Mein Coach hat ein Video von dir gezeigt. Eine Stunde lang.'],['Du','Und, was gelernt?'],[k(K),'Nein. Ich war ja dabei.']]},
 k_22:{wer:'Freiplatz',text:K=>['Am Zaun sitzt ein Kind mit einem viel zu großen Ball.',k(K)+' setzt sich daneben.',['Das Kind','Du wirfst zu flach.'],k(K)+' schaut zu dir herüber. Ihr sagt beide nichts.'],e:{team:2}},
 k_23:{wer:'Freiplatz',text:K=>[[k(K),'Tut dir das Knie weh?'],['Du','Nein.'],[k(K),'Du setzt dich seit heute Morgen in drei Etappen hin.'],'Kurz darauf liegt ein Eisbeutel neben dir.'],e:{team:1}},
 k_24:{wer:'Freiplatz',text:K=>['Ihr sitzt auf der Bank und schaut den Kleinen zu.',[k(K),'Weißt du noch, mein erster Wurf?'],['Du',K.merk.kBall==='wurf'?'Der war Absicht.':'Er war zu flach.'],k(K)+' lacht so laut, dass das Spiel anhält.'],e:{image:1}},
 k_25:{wer:'Freiplatz',text:K=>[[k(K),'Wenn du irgendwann aufhörst: Darf ich deinen Platz am Zaun haben?'],['Du','Der gehört dir doch schon.'],[k(K),'Ich wollte nur höflich sein.']],e:{team:1}},
 x_hund:{wer:'Zuhause',text:()=>['Er schnüffelt an deinen Schuhen, an deinem Trikot und am Kühlschrank. Dann klaut er den Ball und legt sich darauf.','Auf seinem Halsband ist noch Platz für einen Namen.'],wahl:[
  {t:'„Rebound“',e:{team:1},merk:{hund:'Rebound'},echo:()=>['Du wirfst den Ball. Er bringt ihn sofort zurück.','Passt.']},
  {t:'„Coach“',e:{coach:-1,team:2},merk:{hund:'Coach'},echo:K=>['„Coach, sitz!“ Die ganze Kabine liegt am Boden vor Lachen.',[P.trainer(K),'Ich habe das gehört.']]},
  {t:'„Kekse“',e:{image:1},merk:{hund:'Kekse'},echo:()=>['Beim ersten Interview bellt er dazwischen. Am Abend kennt ihn das ganze Land.']}]},
 x_hund2:{wer:'Morgens um sechs',text:K=>['Dein linker Schuh fehlt. In zwei Stunden ist Training.',K.merk.hund+' schaut dich an. Sehr unschuldig.'],wahl:[
  {t:'Den Schuh suchen',e:{en:-3,coach:1},echo:K=>['Er liegt vor der Tür, tief im Blumenbeet. Daneben: die Fernbedienung'+(K.platz&&K.platz.siege?' und dein Pokal vom Freiplatz.':' und ein Löffel.'),[P.trainer(K),'Du riechst nach Erde. Aber du bist pünktlich.']]},
  {t:'Zwei verschiedene Schuhe anziehen',e:{image:2,coach:-1},echo:()=>['Am nächsten Tag tragen Kinder im ganzen Land zwei verschiedene Schuhe.']}]},
 x_hund3:{wer:'Nach dem Finale',text:K=>['Zuhause ist es still. Du legst die Medaille auf den Tisch und schläfst sofort ein.','Am Morgen ist sie weg. '+K.merk.hund+' trägt sie um den Hals und knurrt, wenn du näher kommst.']},
 k_26:{wer:'Freiplatz',text:K=>['Ein Spiel zum Nachmachen. Du wirfst von der Bank aus, im Sitzen, mit geschlossenen Augen. Drin.',[k(K),'Wie lange hast du das geübt?'],['Du','Zwölf Jahre.']],e:{image:1}}
};
/* Welche Szene? Nach dem Alter, die erste Begegnung kommt immer zuerst */
X.kindszene=K=>{ const n=a(K),g=K.gesehen,erst=!g.k_erst&&!g.k_spaet,id=erst?(n<13?'k_erst':'k_spaet'):n>26?'k_'+(25+n%2):n<9?'k_9':'k_'+n; if(erst&&n>=20){ g.k_spaet=K.liga.jahr; } g[id]=K.liga.jahr; return [id]; };

/* ---------- Die nächste Karriere ---------- */
const netz=(K,ich)=>{ const gut=K.milo>=10; return ich?(gut?['Nachts auf dem Freiplatz. Milo hält die Leiter, du malst deine Nummer an die Mauer.',[MI,'Okay, das hast du gewonnen. Aber lass Platz für meine.'],'Dann spielt ihr, bis das Licht ausgeht.']:['Nachts auf dem Freiplatz. Du malst deine Nummer an die Mauer, ganz allein.','Am nächsten Morgen klebt ein Zettel darüber.',['Der Zettel','Schöne Nummer. Ich male bald größer. Milo']]):(gut?['Nachts auf dem Freiplatz. An der Mauer steht schon eine Null, noch ganz nass.',[MI,'Tja, ich war schneller. Aber allein malen ist langweilig.'],'Er gibt dir den Pinsel. Danach spielt ihr, bis das Licht ausgeht.']:['Nachts auf dem Freiplatz. An der Mauer steht schon eine Null, noch ganz nass.',['Der Zettel daran','Eins zu null für mich. Milo'],'Du lässt sie stehen. Erst mal.']); };
const alt=(id,o)=>({...S0.SZENEN[id],...o});
const E={
 prolog1_e:{wer:'Zurück auf Anfang',text:K=>['Bevor dich die ganze Liga kannte, warst du das Kind auf diesem Platz.',(statue(K)?'Neben dem Feld steht '+K.erbe.name+', aus Bronze und mit einer Taube auf dem Kopf.':'An der Mauer: '+K.erbe.name+', drei Meter hoch gemalt.'),'Der Typ neben dir heißt Milo Vance. Wie sein Onkel. Er redet auch so.',[MI,'Alter, wer von uns zuerst in die NBA kommt, malt seine Nummer an die Mauer. Deal?'],'Ihr schlagt ein.']},
 netz_e:{wer:'Eine Woche später',text:K=>{ const d=K.draft; return netz(K,d.mein&&d.mein<d.milo); }},
 n_ankunft_e:alt('n_ankunft',{wahl:S0.SZENEN.n_ankunft.wahl.map((w,i)=>i===1?{...w,echo:['Badelatschen, Salbe, ein Foto von einem Hund. Und ganz hinten eine Tüte, in der es rasselt.',[GU,'Ich hab eine einzige Regel. Eine!']]}:w)}),
 n_weihnacht_e:alt('n_weihnacht',{text:K=>['Danach lädt Gus alle ein, die hier keine Familie haben.',[GU,'Es gibt Kartoffelsalat. Und zum Nachtisch gibt es auch Kartoffelsalat.'],'Du erzählst vom Freiplatz: die Mauer, der Zaun, die langen Abende. Gus hört plötzlich auf zu essen.',[GU,'Kenn ich nicht. Nie gehört.']]}),
 n_netz_e:alt('n_netz',{text:K=>[K.merk.knie==='coach'?'Wochenlang hat Gus nicht mit dir geredet. Jetzt setzt er sich neben dich, mit einer Tüte in der Hand.':'Alle sind weg, nur Gus nicht. Er setzt sich neben dich, mit einer Tüte in der Hand.','In der Tüte rasselt eine alte Kette. Die hing früher am Korb, als Netz.',[GU,'Dein Freiplatz. Da habe ich spielen gelernt, lange vor '+K.erbe.name+'.'],[GU,'Als ich in die NBA kam, habe ich die Kette mitgenommen. Ich wollte sie mit einem Titel zurückbringen.'],[GU,'Das ist siebzehn Jahre her.']]}),
 n_netz2_e:alt('n_netz2',{text:()=>[[GU,'Im Sommer höre ich auf. Nimm du sie.'],[GU,'Aber häng sie erst auf, wenn du einen Titel hast. Versprochen?']],wahl:S0.SZENEN.n_netz2.wahl.map((w,i)=>i===2?{...w,t:'„Du hast uns die Kette geklaut?!“'}:i===1?{...w,t:'„Wir hängen sie zusammen auf.“'}:w)}),
 n_titelNetz_e:alt('n_titelNetz',{text:K=>K.merk.netz?['Du hast die Tüte dabei. Und du bist nicht allein.',K.merk.netz===2?[GU,'Neun Stunden Fahrt, mit diesem Knie! Wo ist die Leiter?']:[GU,'Ich hab das Finale gesehen. Da bin ich sofort losgefahren.'],'Ihr hängt die alte Kette auf. Beim ersten Treffer klirrt es durch die ganze Straße.',K.milo>=10?[MI,'Alter, jetzt will ich auch einen Titel. Los, wirf!']:'Am Zaun steht Milo. Er kommt nicht näher, aber er klatscht.']:['Unter dem Korb liegt ein Paket. Darin ist eine alte, rostige Kette.',['Der Zettel dazu','Du hast dein Versprechen gehalten, ohne es zu geben. Häng sie auf, Kleiner. Gus']]}),
 n_titel2_e:alt('n_titel2',{text:()=>['Schon wieder Meister!',[GU,'Langsam wird mein Regal zu klein.'],'Auf dem Freiplatz klirrt jetzt jeden Abend die alte Kette.']}),
 n_brief_e:alt('n_brief',{text:K=>S0.SZENEN.n_brief.text(K).map(z=>Array.isArray(z)&&z[0]==='Der Junge'?[z[0],'Stimmt die Geschichte mit der Kette?']:z)})
};
Object.assign(S0.SZENEN,Z,E);
if(node) module.exports=X;
})(typeof window!=='undefined'?window:globalThis);
