# Humai Studio — Email Signature
**Setup guide · Gmail · Outlook · Apple Mail · v1.0**

---

## Cosa c'è in questa cartella

| File | Uso |
|------|-----|
| `signature.html`            | Versione **completa con monogramma** (richiede image hosting) |
| `signature_compact.html`    | Versione **tipografica pura** (nessuna immagine — più safe) |
| `signature_plaintext.txt`   | Fallback testo puro (per chi disabilita HTML) |
| `preview_signature.png`     | Anteprima della firma completa |
| `preview_signature_compact.png` | Anteprima della firma compact |
| `monogramma_256.png`        | Monogramma 256×256 per hosting esterno |
| `monogramma_512.png`        | Monogramma 512×512 per hosting esterno (retina) |

---

## Quale variante scegliere?

| Caso d'uso | Variante raccomandata |
|------------|----------------------|
| Vuoi un look brand visibile (immagine) | **`signature.html`** (con monogramma) |
| Setup veloce, no image hosting | **`signature_compact.html`** (tipografica) |
| Outlook desktop (Win), client legacy | **`signature_compact.html`** (più safe) |
| Mobile-first (Gmail iOS/Android) | **`signature_compact.html`** (immagini spesso bloccate) |

> **Default consigliato per Humai Studio:** `signature_compact.html` — più affidabile cross-client e coerente con la sobrietà del brand.

---

## Step 0 · Sostituisci i placeholder

Apri il file `.html` scelto in un editor di testo e sostituisci:

| Placeholder | Esempio |
|-------------|---------|
| `{{NOME COGNOME}}` | `Giorgio Sadolfo` |
| `{{Ruolo}}` | `Founder & Managing Partner` |
| `{{+39 348 0000000}}` | `+39 348 1234567` |
| `{{nome@humaistudio.it}}` | `giorgio@humaistudio.it` |
| `{{MONOGRAMMA_URL}}` | URL del monogramma 256px su CDN (vedi Step 0bis) |

### Step 0bis · Hosting del monogramma (solo per `signature.html`)

Le immagini inline nelle email vanno **hostate su un URL pubblico HTTPS**. Tre opzioni:

1. **Google Workspace** (consigliato per Humai): carica `monogramma_256.png` su Drive condiviso `Brand/Email`, poi `Share > Anyone with link can view`. Usa l'URL diretto.
2. **GitHub repo pubblico**: push del file su un repo Humai, poi usa `https://raw.githubusercontent.com/...`.
3. **CDN dedicato** (es. Cloudinary, imgur): upload + URL diretto.

⚠ **Mai** usare `<img src="data:image/...">` (base64 inline) — Gmail spesso lo blocca.

---

## Gmail (web)

1. Apri Gmail > **⚙ Impostazioni > Vedi tutte le impostazioni**.
2. Tab **Generali** > sezione **Firma**.
3. Clicca **+ Crea nuova firma** (oppure modifica una esistente).
4. Apri `signature.html` o `signature_compact.html` in un **browser** (doppio-click). Vedrai la firma renderizzata.
5. **Seleziona tutta la firma con il mouse** (Cmd+A / Ctrl+A dentro la pagina).
6. **Copia** (Cmd+C / Ctrl+C).
7. Torna su Gmail e **incolla** (Cmd+V / Ctrl+V) nel box "Firma".
8. Imposta:
   - **Firma predefinita per nuovi messaggi:** [la tua firma]
   - **Firma predefinita per risposte/inoltri:** [la tua firma]
9. Scorri in fondo > **Salva modifiche**.

### Gmail iOS/Android
La firma impostata su Gmail web **non si sincronizza** sulle app mobile. Sulle app:
- Impostazioni > [tuo account] > **Firma mobile**
- Incolla la versione `signature_plaintext.txt`.

---

## Outlook 365 / Outlook desktop (Mac e Windows)

### Outlook desktop (Mac)
1. **Outlook > Preferenze > Firme**.
2. Clicca **+** per nuova firma. Dai un nome (es. "Humai").
3. Apri `signature.html` in **Safari** (doppio click).
4. Seleziona tutto > Copia.
5. Incolla nel pannello editor firma di Outlook.
6. Imposta come **firma predefinita** per nuovi messaggi e risposte.

### Outlook desktop (Windows)
1. **File > Opzioni > Posta > Firme**.
2. Clicca **Nuova**. Dai un nome (es. "Humai").
3. Apri `signature.html` in **Edge** o **Chrome**.
4. Seleziona tutto > Copia > Incolla nel box firma.
5. Imposta come default.

### Outlook 365 web
1. ⚙ > **Visualizza tutte le impostazioni di Outlook** > Posta > **Comporre e rispondi**.
2. Apri `signature.html` in browser, copia, incolla nel box "Firma e-mail".
3. Imposta come default per nuovi messaggi e risposte.

⚠ **Outlook desktop Windows può scrostare i font custom** e ricadere su Calibri. Se i caratteri non appaiono corretti, è normale — il fallback `Helvetica Neue / Arial` farà il suo lavoro.

---

## Apple Mail (macOS)

1. **Mail > Impostazioni > Firme**.
2. Seleziona l'account a sinistra (es. `giorgio@humaistudio.it`).
3. Clicca **+** per nuova firma. Dai un nome.
4. **Importante**: di default Apple Mail blocca incolla HTML. Procedura corretta:
   - Apri il **Finder**, seleziona `signature.html`.
   - Doppio click → si apre in Safari.
   - In Safari: **Modifica > Seleziona tutto > Copia**.
   - In Apple Mail Firme, **incolla** (Cmd+V).
5. **Disattiva** la checkbox "Usa stesso font dei messaggi predefiniti" in fondo, altrimenti Mail sovrascrive il tuo styling.
6. Assegna come firma predefinita.

---

## Apple Mail iOS

Apple Mail iOS **non supporta firme HTML** nativamente. Due opzioni:

1. **Plain text**: copia `signature_plaintext.txt`, incolla in Impostazioni > Mail > Firma.
2. **Hack HTML**: invia da Mac un'email a te stesso con la firma renderizzata, apri su iPhone, **tieni premuto sulla firma > Copia**, poi incolla nelle impostazioni firma. La maggior parte degli stili si preserva.

---

## Testing della firma

Prima di adottarla, fai test cross-client:

1. Invia un'email a te stesso con la firma.
2. Apri la stessa email da:
   - Gmail web (Chrome)
   - Outlook desktop
   - Apple Mail Mac
   - Gmail/Outlook su iPhone
   - Yahoo Mail / altri client comuni dei tuoi clienti
3. Verifica che:
   - Il monogramma si carica (se usi `signature.html`)
   - I font fallback sono leggibili
   - I link sono cliccabili
   - Non ci sono spazi vuoti strani sopra/sotto

---

## Errori comuni

| Sintomo | Causa | Soluzione |
|---------|-------|-----------|
| Firma vuota dopo incollaggio | Editor strippa HTML | Copia direttamente da browser (non da editor di testo) |
| Monogramma non si vede | URL immagine non pubblico | Carica su Drive/GitHub e usa URL HTTPS |
| Font diversi (Calibri ovunque) | Client desktop sovrascrive | Lascia il fallback Helvetica / Arial — è il comportamento atteso |
| Spazio bianco enorme prima/dopo | Editor email aggiunge `<p>` | Usa "Codice HTML" nella firma se disponibile |
| Colori sbagliati su dark mode | Client invertono | Accetta — non c'è workaround universale |

---

## Brand notes

- La firma è **discreta**, non un mini-deck. Massimo 6-8 righe.
- L'accento terracotta sulle label `T E W` è la cifra Humai — non rimuoverlo.
- La tagline `AI con cultura.` è sempre in Source Serif italic — è la nostra firma vocale.
- Non aggiungere claim, link social, logo cliente. La sobrietà è il messaggio.

---

*Brand Book v1.0 · giugno 2026 · humai studio*
