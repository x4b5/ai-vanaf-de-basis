# AI vanaf de basis

Nederlandstalige leersite over de techniek achter AI, in zestien interactieve hoofdstukken:
van één knop en één lijn tot taalmodellen, RAG en agents.

Elk hoofdstuk heeft dezelfde opbouw: het probleem dat de techniek oplost, het idee in gewone taal,
een vergelijking uit het dagelijks leven, een interactief lab en een korte toets.

## Lokaal bekijken

Het is een statische site zonder bouwstap. Open `index.html` in een browser, of start een lokale server:

```bash
python3 -m http.server 8000
```

## Bestanden

| Bestand | Inhoud |
|---|---|
| `index.html` | Alle teksten van de zestien hoofdstukken |
| `style.css` | Vormgeving, licht en donker thema |
| `core.js` | Navigatie, voortgang en toetsen |
| `quiz.js` | De toetsvragen |
| `viz-fundament.js` | Labs van deel 1 (model, gradient descent, neuron, netwerk, backpropagation) |
| `viz-taal.js` | Labs van deel 2 (tokens, embeddings, volgend woord, attention) |
| `viz-bouwen.js` | Labs van deel 3 (contextvenster, RAG, agents) |
