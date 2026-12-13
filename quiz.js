/* Toetsvragen per hoofdstuk. c = index van het goede antwoord. */
window.QUIZ = {
  'regels-of-leren': [
    { q: 'Wat is het wezenlijke verschil tussen klassieke software en machine learning?',
      a: ['Machine learning draait op snellere computers.', 'Bij klassieke software schrijft een mens de regels; bij machine learning zoekt de computer ze in voorbeelden.', 'Machine learning gebruikt geen programmacode.'], c: 1,
      why: 'Precies. De programmeur levert voorbeelden en een manier om te meten hoe goed het gaat; de regel zelf wordt gevonden.' },
    { q: 'In het lab kreeg je nooit 20 van de 20 mails goed. Waar ligt dat aan?',
      a: ['De computer zocht niet lang genoeg.', 'Eén kenmerk, het aantal uitroeptekens, bevat te weinig informatie om spam en gewone mail volledig te scheiden.', 'Er zat een fout in de data.'], c: 1,
      why: 'Klopt. De groepen overlappen op dit ene kenmerk. Langer zoeken helpt niet; meer en betere kenmerken wel.' },
    { q: 'Welke uitspraak over de begrippen klopt?',
      a: ['Machine learning is een onderdeel van AI, en neurale netwerken zijn één soort machine learning.', 'AI en machine learning zijn twee woorden voor hetzelfde.', 'Neurale netwerken zijn een alternatief voor machine learning.'], c: 0,
      why: 'Juist: AI is het brede veld, machine learning de lerende aanpak daarbinnen, neurale netwerken één type lerend model.' }
  ],
  'model': [
    { q: 'Wat zijn de parameters van een model?',
      a: ['De voorbeelden waarmee het getraind wordt.', 'De instelbare getallen die bepalen wat het model voorspelt.', 'De voorspellingen die eruit komen.'], c: 1,
      why: 'Ja. Bij de lijn waren het er twee: helling en startpunt. Ze heten ook gewichten.' },
    { q: 'De loss van model A is 12, die van model B is 3, gemeten op dezelfde voorbeelden. Wat weet je?',
      a: ['Model B past beter bij deze voorbeelden.', 'Model A is vier keer zo nauwkeurig.', 'Model B heeft meer parameters.'], c: 0,
      why: 'Klopt. De loss meet hoe ver het model ernaast zit, dus lager is beter.' }
  ],
  'leren': [
    { q: 'Wat vertelt de gradiënt?',
      a: ['Hoeveel voorbeelden er nog nodig zijn.', 'In welke richting en hoe sterk de loss verandert als je een knop een beetje verdraait.', 'Wat de beste stand van de knop is.'], c: 1,
      why: 'Precies. De gradiënt geeft alleen de helling op de plek waar je nu staat, niet de bestemming. Daarom zijn er veel stappen nodig.' },
    { q: 'Je zette het leertempo op 1,20 en de bal vloog het dal uit. Waarom?',
      a: ['De stappen waren zo groot dat het model steeds verder over het laagste punt heen sprong.', 'Het model had te weinig voorbeelden.', 'De gradiënt wees de verkeerde kant op.'], c: 0,
      why: 'Juist. De richting was steeds goed, maar de stap te groot. Elke sprong kwam hoger op de andere helling uit.' },
    { q: 'Op de hoogtekaart ging de bal eerst snel en daarna heel langzaam. Hoe komt dat?',
      a: ['Het leertempo werd onderweg automatisch kleiner.', 'De wand van het dal is steil, dus grote stappen; de bodem van het smalle dal is bijna vlak, dus kleine stappen.', 'De computer werd moe.'], c: 1,
      why: 'Precies. De stapgrootte is leertempo maal helling. Op de vlakke bodem van een smal dal is de helling klein, dus de voortgang traag.' },
    { q: 'Waarom probeert een model niet gewoon alle mogelijke standen van de knoppen?',
      a: ['Dat geeft een slechter resultaat.', 'Met veel knoppen zijn er onvoorstelbaar veel combinaties; dat is niet door te rekenen.', 'Dat mag niet van de wiskunde.'], c: 1,
      why: 'Klopt. Het aantal combinaties groeit explosief met elke extra knop. Gradient descent hoeft alleen lokaal de helling te kennen.' }
  ],
  'neuron': [
    { q: 'Een neuron heeft voor het signaal regen een gewicht van −3. Wat betekent dat?',
      a: ['Regen wordt genegeerd.', 'Regen telt zwaar tegen: hoe meer regen, hoe lager de uitvoer.', 'Het neuron is kapot; gewichten kunnen niet negatief zijn.'], c: 1,
      why: 'Ja. Het teken geeft de richting (voor of tegen), de grootte hoe zwaar het signaal telt.' },
    { q: 'Wat doet de activatiefunctie?',
      a: ['Ze kiest welke invoeren meedoen.', 'Ze zet de opgetelde som om naar de uitvoer van het neuron, bijvoorbeeld een waarde tussen 0 en 1.', 'Ze berekent de loss.'], c: 1,
      why: 'Precies. En doordat ze niet recht is, kunnen netwerken van neuronen ook kromme verbanden leren.' },
    { q: 'Je zette alle gewichten op 0. Waar hing de uitvoer toen nog van af?',
      a: ['Alleen van de bias.', 'Van de warmte.', 'Van niets; de uitvoer was altijd 50%.'], c: 0,
      why: 'Klopt. Alle invoeren vallen weg, dus alleen de bias blijft over. De uitvoer is 50% als ook de bias 0 is.' }
  ],
  'netwerk': [
    { q: 'Waarom kon één neuron de cirkel niet leren?',
      a: ['Het had te weinig trainingsrondes.', 'Eén neuron kan alleen een rechte grens trekken, en een cirkel scheid je niet met één rechte lijn.', 'Het leertempo stond verkeerd.'], c: 1,
      why: 'Juist. Langer trainen verandert daar niets aan; het model is te simpel voor dit patroon.' },
    { q: 'Waar kijkt een neuron in de tweede laag naar?',
      a: ['Naar de oorspronkelijke invoer.', 'Naar de uitkomsten van de neuronen in de laag ervoor.', 'Naar het gewenste antwoord.'], c: 1,
      why: 'Precies. Daardoor kan elke laag voortbouwen op wat de vorige al heeft herkend.' },
    { q: 'Wat is het belangrijkste verschil tussen het netwerk uit dit lab en een groot taalmodel?',
      a: ['Een taalmodel werkt met een totaal ander principe.', 'Vooral de schaal: miljarden parameters in plaats van enkele tientallen.', 'Een taalmodel heeft geen gewichten.'], c: 1,
      why: 'Klopt. De bouwstenen en de manier van trainen zijn dezelfde. Een taalmodel heeft daarnaast een slimme opbouw (hoofdstuk 11).' }
  ],
  'backpropagation': [
    { q: 'Welk probleem lost backpropagation op?',
      a: ['Het bepaalt voor elk gewicht in het netwerk hoeveel het bijdroeg aan de fout.', 'Het kiest hoeveel lagen een netwerk nodig heeft.', 'Het voorkomt dat een netwerk fouten maakt.'], c: 0,
      why: 'Ja. Die bijdrage per gewicht is de gradiënt, en die heeft gradient descent nodig om bij te stellen.' },
    { q: 'In welke volgorde verloopt één trainingsronde?',
      a: ['Terug, bijstellen, vooruit, fout meten.', 'Vooruit, fout meten, terug, bijstellen.', 'Fout meten, vooruit, bijstellen, terug.'], c: 1,
      why: 'Juist. Eerst een voorspelling maken, dan de fout bepalen, die terugverdelen en ten slotte de gewichten aanpassen.' },
    { q: 'Een gewicht droeg nauwelijks bij aan een foute uitkomst. Wat gebeurt ermee?',
      a: ['Het wordt net zo sterk aangepast als de rest.', 'Het wordt bijna niet aangepast.', 'Het wordt verwijderd.'], c: 1,
      why: 'Klopt. De aanpassing is evenredig met het aandeel in de fout. Weinig schuld, weinig verandering.' }
  ],
  'generaliseren': [
    { q: 'Een model scoort 99% op de trainingsdata en 60% op nieuwe data. Wat is er aan de hand?',
      a: ['Underfitting: het model is te simpel.', 'Overfitting: het model heeft de voorbeelden onthouden.', 'Niets; dit is een goed model.'], c: 1,
      why: 'Precies. Het grote gat tussen training en test is het kenmerk van overfitting.' },
    { q: 'Waarom houd je een deel van de data achter als testdata?',
      a: ['Om te meten hoe het model presteert op gevallen die het niet kon onthouden.', 'Omdat trainen op alle data te lang duurt.', 'Om het model extra te laten oefenen.'], c: 0,
      why: 'Ja. Alleen een cijfer op ongeziene data zegt iets over hoe het model zich in de praktijk houdt.' }
  ],
  'tokens': [
    { q: 'Waarom knippen taalmodellen tekst in woorddelen en niet in hele woorden?',
      a: ['Woorddelen zijn makkelijker te lezen voor mensen.', 'Met een beperkte lijst woorddelen kun je elk woord opbouwen, ook woorden die nieuw of zeldzaam zijn.', 'Hele woorden nemen te veel schijfruimte in.'], c: 1,
      why: 'Juist. Een vaste lijst hele woorden zou altijd tekortschieten; met stukjes kan het model alles aan.' },
    { q: 'Hoe ontstaat de woordenlijst van een tokenizer zoals BPE?',
      a: ['Taalkundigen schrijven alle woorddelen op.', 'Een algoritme telt welke twee stukjes het vaakst naast elkaar staan, voegt die samen en herhaalt dat.', 'Elk woord uit het woordenboek krijgt een nummer.'], c: 1,
      why: 'Klopt. Door steeds het vaakste paar samen te voegen worden veelvoorkomende woorddelen vanzelf één token.' },
    { q: 'Wat krijgt het model uiteindelijk binnen?',
      a: ['De letters van de tekst.', 'Een rij nummers: voor elk token het nummer uit de woordenlijst.', 'Een plaatje van de tekst.'], c: 1,
      why: 'Klopt. Het model ziet geen letters en weet dus ook niet vanzelf hoe een woord gespeld is.' }
  ],
  'embeddings': [
    { q: 'Wat is een embedding?',
      a: ['Het volgnummer van een token in de woordenlijst.', 'Een lijst getallen die een token een plek geeft in een ruimte waar verwante woorden dicht bij elkaar liggen.', 'Een definitie uit een woordenboek.'], c: 1,
      why: 'Precies. Het tokennummer is alleen een etiket; de embedding draagt de betekenis.' },
    { q: 'Hoe komen embeddings aan hun waarden?',
      a: ['Taalkundigen vullen ze met de hand in.', 'Ze worden geleerd tijdens het trainen, net als de andere gewichten.', 'Ze worden willekeurig gekozen en blijven zo.'], c: 1,
      why: 'Ja. Ze beginnen willekeurig en schuiven tijdens het trainen naar plekken die het voorspellen makkelijker maken.' },
    { q: 'Wat zegt het dat koning − man + vrouw vlak bij koningin uitkomt?',
      a: ['Dat het model een woordenboek heeft geraadpleegd.', 'Dat een richting in de ruimte een betekenisverschil kan vastleggen, hier mannelijk naar vrouwelijk.', 'Dat de woorden alfabetisch geordend zijn.'], c: 1,
      why: 'Klopt. Verbanden tussen woorden worden richtingen, en daar kun je mee rekenen.' }
  ],
  'volgend-woord': [
    { q: 'Wat geeft een taalmodel terug bij elke stap?',
      a: ['Het ene juiste volgende woord.', 'Een kans voor elk token in de woordenlijst.', 'Een complete zin.'], c: 1,
      why: 'Juist. Daarna wordt er één token gekozen, en dat gaat samen met de rest opnieuw het model in.' },
    { q: 'Waarom hoeft niemand de oefenvoorbeelden voor een taalmodel na te kijken?',
      a: ['Omdat het model zichzelf nakijkt met een tweede model.', 'Omdat het goede antwoord al in de tekst staat: het woord dat er werkelijk op volgt.', 'Omdat fouten bij taal niet uitmaken.'], c: 1,
      why: 'Precies. Bestaande tekst levert vraag en antwoord tegelijk. Daardoor kan er op enorme hoeveelheden getraind worden.' },
    { q: 'Waarom kan een taalmodel iets beweren dat niet klopt?',
      a: ['Het kiest tokens die waarschijnlijk zijn, en controleert niet of het resultaat waar is.', 'Het is geprogrammeerd om af en toe te liegen.', 'Dat gebeurt alleen bij een te lage temperatuur.'], c: 0,
      why: 'Klopt. Waarschijnlijk en waar vallen vaak samen, maar niet altijd. Zo ontstaat een hallucinatie.' }
  ],
  'attention': [
    { q: 'Welk probleem lost attention op?',
      a: ['Dat tekst eerst in tokens geknipt moet worden.', 'Dat de betekenis van een woord kan afhangen van woorden die ver weg staan in de tekst.', 'Dat modellen te veel parameters hebben.'], c: 1,
      why: 'Ja. Elk token kan rechtstreeks informatie ophalen bij elk ander token, hoe ver weg ook.' },
    { q: 'In het lab twijfelde het tweede «het» tussen «dier» en «straat». Waarom?',
      a: ['Het model is slecht getraind.', 'Een taalmodel kijkt alleen terug. Bij «het» bestaat «moe» of «breed» nog niet, dus is er nog geen aanwijzing.', 'Omdat dier en straat even lang zijn.'], c: 1,
      why: 'Juist. Pas bij «moe» of «breed» komt de aanwijzing, en dat woord kan terugkijken naar «dier» of «straat».' },
    { q: 'In «… omdat het te breed was» keek «breed» vooral naar «straat». Wie heeft dat zo ingesteld in een echt model?',
      a: ['Een programmeur, met regels voor verwijswoorden.', 'Niemand; het model heeft dat tijdens het trainen geleerd.', 'De gebruiker, via de prompt.'], c: 1,
      why: 'Juist. Ook attention bestaat uit gewichten die met backpropagation zijn gevonden.' },
    { q: 'Waaruit bestaat één laag van een transformer?',
      a: ['Attention, gevolgd door een stukje gewoon neuraal netwerk.', 'Alleen een tokenizer.', 'Een database met feiten.'], c: 0,
      why: 'Klopt. Eerst wisselen de tokens informatie uit, daarna wordt elk token verder verwerkt. Dat herhaalt zich tientallen keren.' }
  ],
  'training': [
    { q: 'Wat levert de voortraining op?',
      a: ['Een model met brede kennis van taal en de wereld, dat tekst kan voortzetten.', 'Een model dat direct een behulpzame assistent is.', 'Een lijst met feiten.'], c: 0,
      why: 'Precies. Het basismodel weet veel, maar gedraagt zich nog niet als gesprekspartner.' },
    { q: 'Wat verandert er tijdens fine-tuning?',
      a: ['De tokenizer wordt vervangen.', 'De bestaande gewichten worden bijgeschaafd met een kleinere, gerichte set voorbeelden.', 'Er wordt een nieuw model vanaf nul getraind.'], c: 1,
      why: 'Ja. Het is dezelfde manier van leren, maar op andere voorbeelden en veel korter.' },
    { q: 'Je corrigeert een chatbot in een gesprek. Wat gebeurt er met de gewichten van het model?',
      a: ['Die worden direct bijgewerkt.', 'Niets; tijdens gebruik liggen de gewichten vast.', 'Die worden gewist en opnieuw getraind.'], c: 1,
      why: 'Klopt. Je correctie staat alleen in de tekst van dit gesprek. Hoe dat werkt, lees je in het volgende hoofdstuk.' }
  ],
  'context': [
    { q: 'Hoe «onthoudt» een chatbot wat je eerder in het gesprek zei?',
      a: ['Het model past zijn gewichten aan na elk bericht.', 'De app stuurt bij elk nieuw bericht het hele gesprek opnieuw mee.', 'Het model bewaart een dagboek per gebruiker.'], c: 1,
      why: 'Juist. Het geheugen zit in de invoer, niet in het model.' },
    { q: 'In het lab viel het bericht over de notenallergie uit het venster. Wat is het gevolg?',
      a: ['Het model weet het nog, maar minder zeker.', 'Voor het model bestaat die informatie niet meer.', 'Het model vraagt er vanzelf opnieuw naar.'], c: 1,
      why: 'Klopt. Wat niet in de context staat, kan het model niet gebruiken. Het merkt ook niet dat er iets ontbreekt.' },
    { q: 'Waarom helpt het om in een prompt context en voorbeelden te geven?',
      a: ['Omdat het model dan langer nadenkt.', 'Omdat het model voortbouwt op wat er staat; een rijkere invoer maakt een goed vervolg waarschijnlijker.', 'Omdat het model daarvan bijleert voor volgende gebruikers.'], c: 1,
      why: 'Precies. Je stuurt het model met de tekst die je het geeft. Iets anders heeft het niet.' }
  ],
  'rag': [
    { q: 'Voor welk probleem is RAG de oplossing?',
      a: ['Het model is te traag.', 'Het model mist kennis die niet in de trainingsdata zat, zoals eigen of actuele documenten.', 'Het model schrijft te formeel.'], c: 1,
      why: 'Ja. RAG brengt de ontbrekende kennis in de context, op het moment dat ze nodig is.' },
    { q: 'De vraag «Hoeveel vrije dagen krijg ik?» vond bij zoeken op betekenis het fragment over vakantie. Waarom lukte dat op letterlijke woorden niet?',
      a: ['Het fragment bevat het woord «vrij» niet; zoeken op woorden ziet niet dat vrije dagen en vakantie hetzelfde betekenen.', 'Zoeken op woorden is trager.', 'Het fragment was te lang.'], c: 0,
      why: 'Juist. Embeddings leggen betekenis vast, niet spelling. Daarom gebruiken echte RAG-systemen ze om te zoeken.' },
    { q: 'Wat verandert er aan het model zelf wanneer je RAG toevoegt?',
      a: ['Niets. Alleen de invoer wordt aangevuld met opgezochte fragmenten.', 'De gewichten worden bijgetraind op de documenten.', 'Het krijgt een groter contextvenster.'], c: 0,
      why: 'Klopt. Daarom is RAG snel bij te werken: je vervangt een document en klaar.' },
    { q: 'Bij de vraag over thuiswerken vond het systeem geen passend fragment. Wat is dan het beste gedrag?',
      a: ['Toch een antwoord geven dat aannemelijk klinkt.', 'Zeggen dat de bronnen hier niets over vermelden.', 'Het dichtstbijzijnde fragment als antwoord gebruiken.'], c: 1,
      why: 'Juist. Een goed RAG-systeem instrueert het model om alleen de bronnen te gebruiken en het te melden als het antwoord er niet in staat.' }
  ],
  'agents': [
    { q: 'Het model «gebruikt» de rekenmachine. Wat gebeurt er feitelijk?',
      a: ['Het model voert zelf de berekening uit.', 'Het model schrijft op dat het de tool wil aanroepen; de software eromheen voert hem uit en geeft het resultaat terug.', 'Een mens typt het antwoord in.'], c: 1,
      why: 'Precies. Het model produceert alleen tekst. De uitvoering gebeurt daarbuiten.' },
    { q: 'Wat maakt een systeem tot een agent?',
      a: ['Het model is groter.', 'Het model werkt in een lus: het bepaalt een stap, voert die uit met een tool, bekijkt het resultaat en beslist dan verder.', 'Het heeft een stem.'], c: 1,
      why: 'Klopt. Denken, doen, kijken, en dat herhalen tot de taak af is.' },
    { q: 'Waarom zijn agents riskanter dan een gewone chatbot?',
      a: ['Ze kunnen handelingen uitvoeren met echte gevolgen, en een vroege fout werkt door in latere stappen.', 'Ze hallucineren nooit, waardoor je te veel vertrouwt.', 'Ze gebruiken meer stroom.'], c: 0,
      why: 'Ja. Daarom horen onomkeerbare acties, zoals betalen of versturen, een bevestiging te vragen.' }
  ],
  'overzicht': [
    { q: 'Een model moet vragen beantwoorden over handleidingen die elke week veranderen. Wat ligt het meest voor de hand?',
      a: ['Fine-tuning, elke week opnieuw.', 'RAG: de actuele fragmenten opzoeken en meegeven.', 'Een hogere temperatuur.'], c: 1,
      why: 'Juist. Het is een kennisprobleem met snel veranderende informatie. Dat is waar RAG voor bedoeld is.' },
    { q: 'Het model geeft goede antwoorden, maar steeds als lange lap tekst terwijl jij een tabel wilt. Waar begin je?',
      a: ['Bij de prompt: zeg welke vorm je wilt en geef een voorbeeld.', 'Bij fine-tuning.', 'Bij een agent met tools.'], c: 0,
      why: 'Klopt. Het is een kwestie van instructie. Begin altijd met de eenvoudigste oplossing.' },
    { q: 'Welke zin vat een taalmodel het best samen?',
      a: ['Een database die antwoorden opzoekt.', 'Een zeer groot neuraal netwerk dat, getraind met gradient descent, steeds het volgende token voorspelt.', 'Een verzameling door mensen geschreven regels over taal.'], c: 1,
      why: 'Precies. En daarmee heb je het hele leerpad in één zin. Goed gedaan.' }
  ]
};
