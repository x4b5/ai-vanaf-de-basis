# AI vanaf de basis

**Bekijk de site: https://x4b5.github.io/ai-vanaf-de-basis/**

Nederlandstalige leersite over de techniek achter AI, in zestien interactieve hoofdstukken:
van één knop en één lijn tot taalmodellen, RAG en agents. Geen wiskunde- of programmeerkennis nodig.

Elk hoofdstuk heeft dezelfde opbouw: het probleem dat de techniek oplost, het idee in gewone taal, het verhaal van hoe het zo gekomen is (*Hoe het zo gekomen is*: van Gauss die in 1801 een verdwenen planeet terugvond tot de robot Shakey),
een vergelijking uit het dagelijks leven, een getekend voorbeeld uit de praktijk (*Uit de praktijk*: vier panelen met echte getallen, zoals een taximeter, de douche of de woordsuggesties op je telefoon), een interactief lab met een opdracht (en een uitklapbaar antwoord), een kaartje *Wist je dat?* met een verrassend feitje en een korte toets.
Wie de wiskunde wil zien, klapt het blok *De formule erachter* open.

## Wat je zelf kunt proberen

| Deel | Labs |
|---|---|
| 1 · Het fundament | spamfilter met één en met twee kenmerken, een lijn door huizenprijzen, gradient descent in één en twee dimensies, een race tussen batchgroottes bij gelijk rekenwerk, een neuron met schuifjes, een netwerk dat je traint, backpropagation stap voor stap, overfitting met 10 of 40 oefenpunten |
| 2 · Taalmodellen | tokens tellen, zelf een woordenlijst laten ontstaan (BPE), een woordkaart met embeddings, betekenis uit buurwoorden, een mini-taalmodel dat één of twee woorden terugkijkt, attention als tabel, zelf beoordelaar zijn voor een beloningsmodel |
| 3 · Erbovenop bouwen | het contextvenster dat volloopt, een prompt in lagen opbouwen, zoeken op woorden tegenover zoeken op betekenis (RAG), hoe groot je documenten in stukken knipt, een agent die denkt, doet, kijkt en een fout herstelt, een verborgen opdracht in een mail (prompt-injectie), en een oefening: welke techniek past bij welk probleem? |

Het slothoofdstuk laat je problemen aan hun oplossing koppelen, zet alle vijftien onder elkaar, zet alle verhalen uit de geschiedenis op een tijdlijn, ontkracht zeven veelgehoorde
misverstanden over AI, zet alle samenvattingen op een rij als spiekbriefje, wijst bronnen aan om verder te leren en heeft een herhaaltoets die vragen die je
eerder fout had vaker terug laat komen.

Aan het eind van deel 1 en 2 vat een tussenstop samen wat je in dat deel hebt opgebouwd.

Elk hoofdstuk vraagt je vóór de samenvatting om de kern in je eigen woorden op te schrijven. Wat je schrijft, blijft
bewaard in je browser en komt terug in het spiekbriefje.

De hoofdstukken 7 tot en met 15 sluiten af met een vraag die je aan een echte chatbot kunt stellen,
zodat je het principe terugziet in een model dat je zelf gebruikt.

Alle modellen rekenen echt in de browser: er wordt niets naar een server gestuurd.
De voortgang van de toetsen wordt alleen in de browser zelf bewaard.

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
| `core.js` | Navigatie, voortgang, toetsen en de uitleg bij vaktermen |
| `toneel.js` | Het bewegende beeld: één groep deeltjes die zich per hoofdstuk verbouwt, en het scrollverhaal op de startpagina |
| `scenes.js` | De scènes zelf, één per hoofdstuk |
| `quiz.js` | De toetsvragen |
| `viz-fundament.js` | Labs van deel 1 |
| `viz-taal.js` | Labs van deel 2 |
| `viz-bouwen.js` | Labs van deel 3 |
| `meester.js` | De meesterproef in het slothoofdstuk |
| `foto/` | De foto's bij *Hoe het zo gekomen is*, van Wikimedia Commons. Maker en licentie staan in het onderschrift en moeten daar blijven staan |
| `favicon.svg`, `og.png` | Pictogram en deelafbeelding |
