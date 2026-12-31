#!/usr/bin/env python3
"""Zoekt in de git-geschiedenis op wanneer elke pagina gemaakt en voor het laatst gewijzigd is,
en schrijft dat in datums.json naast dit bestand, met de naam die op de deur van de voorpagina staat. GitHub draait dit na elke samenvoeging zelf
(.github/workflows/datums.yml). Met de hand: python3 stijl/datums.py [--uitleg <pagina>]

Alleen wat de lezer merkt telt als wijziging: tekst, tekeningen, proefjes en foto's.
Opmaak (.css), nummers achter ?v= en het laden van bestanden tellen niet mee."""
import functools, html, json, os, re, subprocess, sys
from datetime import datetime
from zoneinfo import ZoneInfo

HIER = os.path.dirname(os.path.abspath(__file__))
WORTEL = subprocess.run(['git', '-C', HIER, 'rev-parse', '--show-toplevel'], capture_output=True, text=True, check=True).stdout.strip()
git = lambda *a: subprocess.run(['git', '-C', WORTEL, '-c', 'core.quotepath=off', *a], capture_output=True, check=True).stdout
if git('rev-parse', '--is-shallow-repository').strip() == b'true':
    sys.exit('De geschiedenis is niet compleet opgehaald. Doe eerst: git fetch --unshallow')

TELT = ('.html', '.js', '.svg', '.jpg', '.jpeg', '.png', '.webp', '.gif', '.json', '.mp3', '.ogg', '.wasm')
TEKST = ('.html', '.js', '.svg', '.json')
lezer = subprocess.Popen(['git', '-C', WORTEL, 'cat-file', '--batch'], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
def blob(h):
    if not h.strip('0'): return b''
    lezer.stdin.write(h.encode() + b'\n'); lezer.stdin.flush()
    n = int(lezer.stdout.readline().split()[2]); b = lezer.stdout.read(n); lezer.stdout.read(1)
    return b
@functools.lru_cache(maxsize=None)
def kaalblob(h): return kaal(blob(h))
def kaal(b):
    """De inhoud zonder alles waar een lezer niets van merkt."""
    t = b.decode('utf8', 'replace')
    t = re.sub(r'<link\b[^>]*>|<script\b[^>]*\bsrc=[^>]*>\s*</script>|<meta\b[^>]*>', '', t)
    t = re.sub(r'\?v=\d+', '', t)
    t = re.sub(r'\s(?:target|rel)="[^"]*"', '', t)
    return re.sub(r'\s+', '', t)

# elke commit, oudste eerst: (dag, titel, [(oude blob, nieuwe blob, bestand)])
commits = []
for regel in git('log', '--no-merges', '--reverse', '--topo-order', '--raw', '--no-abbrev', '--no-renames', '--format=@%H %aI %s').decode('utf8').splitlines():
    if regel.startswith('@'):
        h, wanneer, titel = (regel[1:] + ' ').split(' ', 2)
        dag = datetime.fromisoformat(wanneer).astimezone(ZoneInfo('Europe/Amsterdam')).date().isoformat()
        commits.append((dag, h[:7] + ' ' + titel.strip(), h, []))
    elif regel.startswith(':'):
        meta, naam = regel.split('\t', 1); d = meta.split(); commits[-1][3].append((d[2], d[3], naam))

bestanden = git('ls-files').decode('utf8').splitlines()
paginas = [b for b in bestanden if b.endswith('.html') and not b.startswith('bron/')]
mappen = {os.path.dirname(p) for p in paginas if os.path.basename(p) == 'index.html'}
def van(naam):
    """Bij welke pagina hoort dit bestand? Een losse .html is zelf een pagina, de rest hoort bij de index.html van de map."""
    if naam in paginas: return naam
    if naam.endswith('.html') or not naam.endswith(TELT) or 'favicon' in naam: return None
    m = os.path.dirname(naam)
    if m == '': return 'index.html'
    if m.split('/')[0] in ('stijl', 'bron', '.github'): return None
    while m and m not in mappen: m = os.path.dirname(m)
    return m + '/index.html' if m else None

uit, waarom = {}, {}
def noteer(sleutel, dag, titel):
    uit.setdefault(sleutel, [dag, dag])
    uit[sleutel] = [min(uit[sleutel][0], dag), max(uit[sleutel][1], dag)]
    waarom.setdefault(sleutel, []).append(dag + ' ' + titel)

HOOFDSTUK = re.compile(r'<section class="view[^"]*" data-view="([^"]+)"')
if HOOFDSTUK.search(open(os.path.join(WORTEL, 'index.html'), encoding='utf8').read()):
    # één pagina met hoofdstukken: vergelijk de tekst per hoofdstuk
    for dag, titel, _, delen in commits:
        for oud, nieuw, naam in delen:
            if naam != 'index.html': continue
            def hoofdstukken(h):
                stuk = HOOFDSTUK.split(blob(h).decode('utf8', 'replace'))
                return {n: kaal(re.split(r'</section>\s*(?:<!-- =|</main>|$)', t)[0].encode()) for n, t in zip(stuk[1::2], stuk[2::2])}
            was, is_ = hoofdstukken(oud), hoofdstukken(nieuw)
            for n, t in is_.items():
                if was.get(n) != t: noteer('#' + n, dag, titel)
    nu = set(HOOFDSTUK.findall(open(os.path.join(WORTEL, 'index.html'), encoding='utf8').read()))
    uit = {k: v for k, v in uit.items() if k[1:] in nu}
else:
    for dag, titel, _, delen in commits:
        for oud, nieuw, naam in delen:
            p = van(naam)
            if p and (not naam.endswith(TEKST) or kaalblob(oud) != kaalblob(nieuw)):
                noteer(re.sub(r'index\.html$', '', p) or './', dag, titel)

# de naam van het onderwerp: de titel van de deur die naar de pagina of naar een map erboven wijst
voordeur = open(os.path.join(WORTEL, 'index.html'), encoding='utf8').read()
namen = {}
for deur in re.findall(r'<section class="deur".*?</section>', voordeur, re.S):
    kop = re.search(r'<h2[^>]*>(.*?)</h2>', deur, re.S)
    if kop:
        naam = html.unescape(re.sub(r'<[^>]+>|\u00ad|&shy;', '', kop[1])).strip()
        for doel in re.findall(r'href="([a-z0-9-]+/)', deur): namen.setdefault(doel, naam)
if namen:
    for k in uit: uit[k].append(namen.get(k.split('/')[0] + '/', ''))

if '--uitleg' in sys.argv:
    print('\n'.join(dict.fromkeys(waarom.get(sys.argv[-1], ['Onbekende pagina. Kies uit: ' + ' '.join(sorted(uit))])))); sys.exit()
doel = os.path.join(HIER, 'datums.json')
with open(doel, 'w', encoding='utf8') as f:
    f.write('{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(uit[k], ensure_ascii=False)}' for k in sorted(uit)) + '\n}\n')
print(len(uit), 'pagina\'s in', os.path.relpath(doel, WORTEL))
