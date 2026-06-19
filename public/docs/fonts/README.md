# Humai Studio · Font Pack

Contiene tutti i font del sistema brand Humai Studio. Tre famiglie open source, 15 file TTF totali, pronti all'installazione su qualsiasi macchina.

## Cosa c'è dentro

### Bricolage Grotesque · display + titoli + logo
**6 pesi · 700 KB**
- `BricolageGrotesque-Light.ttf` · 300
- `BricolageGrotesque-Regular.ttf` · 400
- `BricolageGrotesque-Medium.ttf` · 500
- `BricolageGrotesque-SemiBold.ttf` · 600
- `BricolageGrotesque-Bold.ttf` · 700 *(usato nel logo)*
- `BricolageGrotesque-ExtraBold.ttf` · 800

Licenza: SIL Open Font License 1.1 · Atelier Triay · 2022
Fonte: github.com/ateliertriay/bricolage

### Source Serif 4 · lead, body lungo, citazioni
**6 pesi · 1.5 MB**
- `SourceSerif4-Regular.ttf` · 400
- `SourceSerif4-It.ttf` · 400 italic
- `SourceSerif4-SemiBold.ttf` · 600
- `SourceSerif4-SemiBoldIt.ttf` · 600 italic
- `SourceSerif4-Bold.ttf` · 700
- `SourceSerif4-BoldIt.ttf` · 700 italic

Licenza: SIL Open Font License 1.1 · Adobe Systems
Fonte: github.com/adobe-fonts/source-serif

Nota: Source Serif 4 è l'evoluzione di Source Serif Pro · stessa famiglia, metriche migliorate.

### JetBrains Mono · tecnico, monospace, dati
**3 pesi · 800 KB**
- `JetBrainsMono-Regular.ttf` · 400
- `JetBrainsMono-Medium.ttf` · 500
- `JetBrainsMono-Bold.ttf` · 700

Licenza: SIL Open Font License 1.1 · JetBrains s.r.o.
Fonte: github.com/JetBrains/JetBrainsMono

---

## Installazione

### macOS
1. Apri il Finder e seleziona tutti i file `.ttf` (Cmd+A dentro le 3 sottocartelle, oppure trascina ogni sottocartella)
2. Fai doppio click su qualsiasi `.ttf` · si apre **Anteprima Caratteri**
3. Clicca **Installa carattere** in basso a destra
4. Ripeti per ogni file, oppure usa **Caratteri/Tutti i caratteri** e trascina i file dentro

Oppure da Terminale, per installazione massiccia di tutta la cartella:
```bash
cp -R "/Users/giorgio/Desktop/-- IDEAS --/NEW COMPANY - DIEGO - ANDREA/BRAINSTORMING/04_BRAND/HUMAI_STUDIO_BRAND_BOOK_FINAL/fonts"/*/*.ttf ~/Library/Fonts/
```

### Windows
1. Apri Esplora file e naviga nella cartella `fonts/`
2. Seleziona tutti i `.ttf` (Ctrl+A dentro ogni sottocartella)
3. Click destro → **Installa per tutti gli utenti** (richiede admin) oppure **Installa**

Oppure da PowerShell:
```powershell
Copy-Item -Path "fonts\*\*.ttf" -Destination "$env:WINDIR\Fonts\"
```

### Linux
```bash
mkdir -p ~/.local/share/fonts
cp fonts/*/*.ttf ~/.local/share/fonts/
fc-cache -f
```

### Google Workspace / Office 365 web
I font non si installano "sul cloud". Però:
- **Google Docs/Slides**: i 3 font sono disponibili nel font picker (Google Fonts integrato per Bricolage Grotesque, Source Serif Pro, JetBrains Mono)
- **Microsoft 365 web**: importa i `.ttf` come **Caratteri personalizzati** via Word per Windows desktop, poi sincronizza

---

## Verifica installazione

### macOS · Terminale
```bash
fc-list | grep -iE "bricolage|source serif|jetbrains"
```

### Browser (qualsiasi OS)
Apri `https://humaistudio.it` (quando online) e ispeziona il testo: deve usare Bricolage Grotesque per i titoli senza dover scaricare nulla.

### Word / PowerPoint
Apri una nuova presentazione, scegli **Bricolage Grotesque** dal font picker. Se appare nella lista, è installato.

---

## Note sull'uso brand

Vedi `../HUMAI_STUDIO_BRAND_BOOK.html` sezione **05 · Font system** per la cheat sheet completa di pesi, dimensioni e letter-spacing per ogni uso (H1, H2, body, label, ecc.).

**Regola d'oro**: Bricolage Grotesque per titoli + logo · Source Serif 4 per body e citazioni · JetBrains Mono per dati tecnici, prezzi, eyebrow uppercase.

---

## Licenze

Tutti i font sono distribuiti con licenza **SIL Open Font License 1.1**. Possono essere:
- Usati commercialmente (incluso embedding in documenti, slide, PDF, video)
- Modificati
- Ridistribuiti

Non possono essere:
- Venduti standalone
- Distribuiti con un altro nome senza che il file originale sia incluso

I file di licenza completi si trovano nei repository GitHub di origine linkati sopra.
