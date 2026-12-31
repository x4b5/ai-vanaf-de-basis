# AI vanaf de basis

**Bekijk de site: https://x4b5.github.io/ai-vanaf-de-basis/**

Nederlandstalige leersite over de techniek achter AI, in zestien interactieve hoofdstukken:
van één knop en één lijn tot taalmodellen, RAG en agents.

Elk hoofdstuk heeft twee lagen:

- **De hoofdlijn** staat open en leest zonder voorkennis, zonder formules en met een volwassen toon. Wie alleen die leest, heeft een compleet verhaal.
- **De verdieping** staat ingeklapt (`<details class="diep">`) en gaat tot universitair niveau: formules in MathML met een gewone zin eronder die elke letter benoemt, rekenmodellen, meetgegevens, open vragen en vakliteratuur.

Bovenaan elk hoofdstuk opent of sluit één knop alle verdieping. Die keuze geldt overal en wordt bewaard onder `ai-vanaf-de-basis-diep`.
Formules staan onder elkaar als ze samen te breed zijn: op een scherm van 360 pixels hoeft niemand opzij te schuiven.

Elk hoofdstuk heeft een eigen route, die volgt uit het onderwerp. Er is geen vaste reeks koppen. Meestal probeer je eerst iets,
en loopt het verhaal verder vanaf wat er toen gebeurde:

| Hoofdstuk | Hoe het begint |
|---|---|
| 1 · Regels schrijven of laten leren | je test drie dagen lang een lijst met verboden woorden |
| 2 · Een model | je schat een taxirit zonder tarieven te kennen |
| 3 · Leren | je zoekt het laagste punt van een kromme die je niet kunt overzien |
| 4 · Het neuron | je stelt de knoppen van één neuron af |
| 5 · Van neuron naar netwerk | je probeert veertig punten met één rechte grens te scheiden |
| 6 · Backpropagation | je meet per gewicht wat het met de fout doet, en daarna alles in één keer |
| 7 · Begrijpen of uit het hoofd leren | je onderzoekt Kluge Hans, het paard dat kon rekenen |
| 8 · Tokens | je typt een zin en ziet hem in stukjes vallen |
| 9 · Embeddings | je leert een verzonnen woord uit drie zinnen |
| 10 · Het volgende woord | je vult zelf een tekst over kokend water aan, woord voor woord |
| 11 · Attention | je kijkt naar welke woorden een woord luistert |
| 12 · Van ruis tot assistent | je volgt één model door zijn training heen |
| 13 · Het contextvenster | je zoekt uit waarom een chatbot een notenallergie vergeet |
| 14 · RAG | je vraagt iets over een handboek dat het model nooit las |
| 15 · Tools en agents | je kijkt mee terwijl een agent een klus doet |
| 16 · De hele kaart | je bouwt een eigen taalmodel van alle onderdelen |

Onder aan elk hoofdstuk, behalve het laatste, staat een korte toets. Wat daar fout gaat, komt in de herhaaltoets van het laatste hoofdstuk vaker terug.
Schrijf je een hoofdstuk bij, kies dan eerst wat de lezer moet meemaken en bouw daar de koppen omheen.

Onder elk hoofdstuk staan twee links naar verwante onderwerpen op [Vanaf de basis](https://x4b5.github.io/vanaf-de-basis/) (`aside.raakt`). Citaten bij de verhalen zijn `blockquote.citaat`, met de Engelse tekst en de bron eronder.

## Wat je zelf kunt proberen

| Deel | Labs |
|---|---|
| 1 · Het fundament | spamfilter met één en met twee kenmerken, een lijn door huizenprijzen, gradient descent in één en twee dimensies, een race tussen batchgroottes bij gelijk rekenwerk, een neuron met schuifjes, een netwerk dat je traint, backpropagation stap voor stap, overfitting met 10 of 40 oefenpunten |
| 2 · Taalmodellen | tokens tellen, zelf een woordenlijst laten ontstaan (BPE), een woordkaart met embeddings, betekenis uit buurwoorden, een mini-taalmodel dat één of twee woorden terugkijkt, attention als tabel, zelf beoordelaar zijn voor een beloningsmodel |
| 3 · Erbovenop bouwen | het contextvenster dat volloopt, een prompt in lagen opbouwen, zoeken op woorden tegenover zoeken op betekenis (RAG), hoe groot je documenten in stukken knipt, een agent die denkt, doet, kijkt en een fout herstelt, een verborgen opdracht in een mail (prompt-injectie), en een oefening: welke techniek past bij welk probleem? |

Het slothoofdstuk laat je een taalmodel bouwen, volgt één vraag door alle lagen, zet de vijftien problemen en oplossingen onder elkaar, zet alle verhalen uit de geschiedenis op een tijdlijn, ontkracht zeven veelgehoorde
misverstanden over AI, zet alle samenvattingen op een rij als spiekbriefje, wijst bronnen aan om verder te leren en heeft een herhaaltoets die vragen die je
eerder fout had vaker terug laat komen.

In het spiekbriefje van het slothoofdstuk kun je per hoofdstuk de kern in je eigen woorden opschrijven. Dat blijft bewaard in je browser.

Alle modellen rekenen echt in de browser: er wordt niets naar een server gestuurd.
Je voortgang wordt alleen in de browser zelf bewaard, onder de sleutel `ai-vanaf-de-basis-v1`.

Een hoofdstuk is afgerond als je iets hebt uitgeprobeerd en het einde hebt bereikt, of als je op *Zet dit hoofdstuk op afgerond* klikt.
Wie een hoofdstuk eerder met de toetsvragen afrondde, houdt dat. Verander daarom de sleutel en de nummers van de vragen in `quiz.js` niet.

Op de gepubliceerde site kun je de leersite op je telefoon of computer installeren als app. Na één bezoek werkt hij ook
zonder internet (alleen de lettertypes kunnen dan terugvallen op een standaardletter als ze nog niet bewaard waren).

## Het beeld

Het AI-thema heeft een eigen gezicht: lichtblauw met kobalt, titels in Spectral, en tekeningen als een werkplaats, met machines
van binnen, witte panelen en gekleurde knoppen. De basis komt uit de map `stijl/` van
[vanaf-de-basis](https://github.com/x4b5/vanaf-de-basis): `plaat.css`, `helder.css` en `helder.js` zijn daar letterlijk uit overgenomen.
Wijzig ze daar en kopieer ze opnieuw; aanpassingen voor alleen deze site horen in `style.css`.

Kleur betekent overal hetzelfde, en is nooit het enige verschil (er is ook een vorm, streepjeslijn of woord):

| Kleur | In een machine | In een grafiek of schema |
|---|---|---|
| oranje | wat erin gaat | de tweede groep, of wat tegen telt |
| roze | een draaiknop of gewicht | een draaiknop |
| blauw | de machine of het model | de eerste groep, of wat voor telt |
| groen | wat eruit komt | goed |
| rood | fout of gevaar | fout |
| geel | het gekozen onderdeel | waar je op moet letten |

Vijftien hoofdstukken hebben een opengewerkte plaat met genummerde onderdelen (`platen.js`). Klik op een cijfer voor de uitleg,
of laat je overhoren. Bij zes platen draai je ook aan een knop en verandert de tekening mee.
Een tekening ligt altijd op een licht vel, ook in het donkere thema: gebruik er vaste kleuren, geen `--inkt` of `--papier`.

Door de hele site reist één groep van 360 knoppen mee. Op de startpagina vertellen ze al scrollend het verhaal in zes stappen.
Elk hoofdstuk opent met een eigen scène, en aan het eind staat de scène van het volgende hoofdstuk al klaar.
Onder elke scène zit één schuif waarmee je het idee zelf bedient, met een opdracht erbij (`proef` in `scenes.js`). Rond je een hoofdstuk af, dan licht het op in de route van het slothoofdstuk.
Met de pauzeknop zet je de beweging stil. Wie op het apparaat minder beweging heeft ingesteld, krijgt stilstaande beelden.
Elk lab kan op het hele scherm, met de opdracht ernaast. Het leerpad kun je op een breed scherm verbergen.

Een scène aanpassen of toevoegen doe je in `scenes.js`: geef de deeltjes een plek in een vlak van 100 bij 100.

## De rekenmodellen in de verdieping

Elk model rekent met de formule die erboven staat, en is waar het kan aan een gepubliceerd getal getoetst:

- schaalwetten: bij het rekenwerk van Chinchilla komen 70 miljard parameters en 1,4 biljoen tokens uit de vuistregel, de echte maten van dat model;
- diep of breed: de ondergrens van Montúfar e.a. (2014) tegen het exacte maximum van één laag;
- KV-cache: de maten van Llama 2 7B geven een half megabyte per token;
- bias en variantie: 200 gesimuleerde trainingssets uit dezelfde kromme als in het lab van hoofdstuk 7.

Snel verouderend: de tijdshorizon van METR in hoofdstuk 15 (stand november 2026).

## Lokaal bekijken

Het is een statische site zonder bouwstap. Open `index.html` in een browser, of start een lokale server:

```bash
python3 -m http.server 8000
```

## Publiceren via GitHub Pages

Settings → Pages → *Deploy from a branch* → `main` en map `/ (root)`. Het bestand `.nojekyll` zorgt dat
GitHub de bestanden ongewijzigd serveert.

## Bestanden

| Bestand | Inhoud |
|---|---|
| `index.html` | Alle teksten van de zestien hoofdstukken |
| `plaat.css`, `helder.css`, `helder.js` | De gedeelde stijl, de kleuren per thema en de labels in tekeningen, een kopie uit vanaf-de-basis |
| `platen.js` | De vijftien opengewerkte platen |
| `style.css` | Vormgeving van deze site, licht en donker thema, telefoon en print |
| `core.js` | Navigatie, voortgang, afronden, toetsen en de uitleg bij vaktermen |
| `toneel.js` | Het bewegende beeld: één groep deeltjes die zich per hoofdstuk verbouwt, en het scrollverhaal op de startpagina |
| `scenes.js` | De scènes zelf, één per hoofdstuk |
| `quiz.js` | De vragen van de toets onder elk hoofdstuk en van de herhaaltoets: `q` vraag, `naar` de kop waar het antwoord staat, `a` drie antwoorden, `c` het goede, `why` de uitleg, `w` per fout antwoord waarom het niet klopt |
| `eindtoets.js`, `eindtoets.css` | Het onderdeel dat de toets toont, naar het voorbeeld van `stijl/eindtoets` in vanaf-de-basis |
| `proeven.js` | De proefjes waarmee acht hoofdstukken beginnen |
| `verdieping.js` | De twaalf rekenmodellen in de verdieping, en de knop die alle verdieping opent of sluit |
| `viz-fundament.js` | Labs van deel 1 |
| `viz-taal.js` | Labs van deel 2 |
| `viz-bouwen.js` | Labs van deel 3 |
| `meester.js` | De meesterproef in het slothoofdstuk |
| `foto/` | De foto's, van Wikimedia Commons. Maker en licentie staan in het onderschrift en moeten daar blijven staan |
| `favicon.svg`, `og.png` | Pictogram en deelafbeelding |

## Datums bij de hoofdstukken

Boven elke titel staat wanneer het hoofdstuk gemaakt en gewijzigd is. `datum.js` leest dat uit `datums.json`. Vul de datums niet met de hand in:
na elke samenvoeging op `main` zoekt GitHub ze zelf op in de geschiedenis (`.github/workflows/datums.yml` draait `datums.py`). Alleen de tekst van het hoofdstuk zelf telt mee.
