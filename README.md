# AI vanaf de basis

**Bekijk de site: https://x4b5.github.io/ai-vanaf-de-basis/**

Nederlandstalige leersite over de techniek achter AI, in zestien interactieve hoofdstukken:
van één knop en één lijn tot taalmodellen, RAG en agents. Geen wiskunde- of programmeerkennis nodig.

Elk hoofdstuk heeft dezelfde opbouw: het probleem dat de techniek oplost, het idee in gewone taal,
een vergelijking uit het dagelijks leven, een interactief lab en een korte toets.
Wie de wiskunde wil zien, klapt het blok *De formule erachter* open.

## Wat je zelf kunt proberen

| Deel | Labs |
|---|---|
| 1 · Het fundament | spamfilter met een drempel, een lijn door huizenprijzen, gradient descent in één en twee dimensies, een neuron met schuifjes, een netwerk dat je traint, backpropagation stap voor stap, overfitting |
| 2 · Taalmodellen | tokens tellen, zelf een woordenlijst laten ontstaan (BPE), een woordkaart met embeddings, een mini-taalmodel dat één of twee woorden terugkijkt, attention als tabel |
| 3 · Erbovenop bouwen | het contextvenster dat volloopt, zoeken op woorden tegenover zoeken op betekenis (RAG), een agent die denkt, doet en kijkt |

Alle modellen rekenen echt in de browser: er wordt niets naar een server gestuurd.
De voortgang van de toetsen wordt alleen in de browser zelf bewaard.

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
| `style.css` | Vormgeving, licht en donker thema, telefoon en print |
| `core.js` | Navigatie, voortgang, toetsen en de uitleg bij vaktermen |
| `quiz.js` | De toetsvragen |
| `viz-fundament.js` | Labs van deel 1 |
| `viz-taal.js` | Labs van deel 2 |
| `viz-bouwen.js` | Labs van deel 3 |
| `favicon.svg`, `og.png` | Pictogram en deelafbeelding |
