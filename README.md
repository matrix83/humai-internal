# Humai Studio · Sito interno

Sito di review interno per i founder Humai Studio (Giorgio, Andrea, Diego, Alessandro). Permette di leggere il sito interno principale + 11 schede prodotto + lasciare commenti persistenti e voti per sezione. Auth con username/password condivisi. Pensato per chiudere le decisioni aperte in 3 giorni.

## Cosa contiene

- 1 sito interno principale (4 pilastri + decisioni)
- 11 schede prodotto catalogo (Conformità AI Act, Officina AI, Famiglia 1 satellite, Decisione strategica, Prova generale, Compagnia di mestiere, Comunità continua, Mestiere trasmesso, Memoria istituzionale, Pronto agli agenti, SaaS Y2-Y3)
- Sidebar commenti per ogni sezione (3 voti: Approvo / Discuti / No)
- Vista aggregata `/all-comments.html` con tabelle filtrabili + decisioni votate + export JSON
- Backend Node.js + Express + SQLite, zero build step lato frontend

---

## Setup locale (5 minuti)

```bash
cd humai-studio-internal
npm install
npm start
# Apri http://localhost:3000
# User: humai · Pass: studio2026
```

Se `npm install` fallisce sul pacchetto `better-sqlite3` (richiede toolchain native: Python + gcc + make), su Mac installa Xcode CLI tools (`xcode-select --install`). Su Railway la compilation funziona out-of-the-box grazie a `nixpacks.toml`.

---

## Setup repo GitHub (3 minuti)

1. Vai su https://github.com/new
2. Crea un repo **privato** con nome `humai-studio-internal` (o quello che preferisci)
3. **Non aggiungere** README, .gitignore, license (li abbiamo già)
4. In locale, lancia lo script di setup (fa cleanup file temp + `git init` + primo commit):

```bash
cd "humai-studio-internal"
bash ./setup-git.sh
```

5. Collega il remote e pusha:

```bash
git remote add origin https://github.com/<tuo-username>/humai-studio-internal.git
git push -u origin main
```

---

## Setup Railway (5 minuti)

1. Vai su https://railway.app · login con GitHub
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Autorizza Railway a leggere i tuoi repo (solo la prima volta) e seleziona `humai-studio-internal`
4. Railway auto-detect Node + esegue `npm install` + `node server.js` via `nixpacks.toml`
5. **Aggiungi un Volume per persistenza DB**:
   - Settings → **Volumes** → **+ New Volume**
   - Mount path: `/data`
   - Size: 1 GB (più che sufficiente)
6. **Aggiungi le variabili d'ambiente**:
   - Settings → **Variables** → aggiungi:
     - `AUTH_USER` = `humai` (o cambia se vuoi)
     - `AUTH_PASS` = `studio2026` (o cambia se vuoi)
     - `DB_PATH` = `/data/comments.db`
   - `PORT` è auto-impostato da Railway, non aggiungerlo
7. **Genera il dominio pubblico**:
   - Settings → **Networking** → **Generate Domain**
   - Ottieni un URL tipo `humai-studio-internal-production.up.railway.app`
8. Railway redeploya automaticamente. Apri l'URL, inserisci user/pass, fatto.

Ogni `git push` triggera un nuovo deploy automatico. I dati nel volume persistono tra deploy.

---

## Come usarlo (per i founder)

1. Giorgio condivide il link Railway + user/pass via Slack o email
2. Andrea, Diego, Alessandro aprono il link
3. Tutti scelgono il proprio nome dal selettore in alto a destra della sidebar commenti (ricordato in localStorage)
4. Per ogni sezione che hanno opinione:
   - Lasciano un commento in lingua naturale
   - Votano Approvo / Discuti / No
5. Giorgio apre `/all-comments.html` per vedere lo stato di tutte le decisioni: chi ha votato cosa, chi ha commentato dove
6. Si decide in call sulle sezioni con voti divergenti

---

## Come funzionano i commenti

- La sidebar destra si apre cliccando il pulsante in basso a destra
- Il sistema rileva automaticamente la sezione attiva (basato su `section.page.active` nei nostri HTML)
- Commenti e voti sono legati alla coppia `pagina + sezione`
- Ogni utente può cambiare il proprio voto (l'ultimo conta)
- I commenti sono append-only (no edit/delete via UI per audit trail)
- Polling automatico ogni 30 secondi quando la sidebar è aperta

---

## Backup dei dati

Il DB è un singolo file SQLite in `/data/comments.db` (su Railway) o `./data/comments.db` (locale).

**Scaricare il DB da Railway**:
1. Railway CLI: `railway login` → `railway link` → `railway run ls /data`
2. Oppure aggiungi temporaneamente una route `/api/comments/all` (già presente) + `/api/votes` e scarica tutto come JSON
3. Oppure usa il button **"Esporta JSON"** in `/all-comments.html` (più semplice, scarica un file con tutti i commenti + voti)

---

## Troubleshooting

**`npm install` fallisce su better-sqlite3 in locale**
- Su Mac: `xcode-select --install`
- Su Linux: `sudo apt install build-essential python3`
- Su Windows: installa "Desktop development with C++" da Visual Studio Build Tools
- Su Railway funziona out-of-the-box

**Railway deploy fallisce con "Module not found: better-sqlite3"**
- Verifica che `nixpacks.toml` sia stato committato (nixPkgs include `gcc` + `python311`)
- Forza un redeploy manuale dalle settings Railway

**Auth non funziona**
- Verifica le env vars su Railway: settings → Variables
- Controlla che il browser non abbia cachato vecchie credenziali (apri in finestra incognito)

**I commenti non persistono tra deploy**
- Hai aggiunto il Volume montato su `/data`? Senza il volume, il file SQLite viene cancellato a ogni redeploy
- Verifica che `DB_PATH` punti a `/data/comments.db`

**Non vedo la sidebar commenti**
- Apri devtools, verifica che `/assets/comments.css` e `/assets/comments.js` restituiscano 200
- Il pulsante è in basso a destra (icona 💬), potrebbe essere coperto da widget di altri tool

---

## Struttura repo

```
humai-studio-internal/
├── server.js                    # Express + auth + routes API
├── db.js                        # SQLite init + queries
├── package.json
├── railway.json                 # Config Railway (healthcheck /health)
├── nixpacks.toml                # Build config (nodejs + python + gcc)
├── .env.example
├── .gitignore
├── README.md
├── DEPLOY_RAILWAY.md            # Guida deploy dettagliata
├── data/                        # DB SQLite (locale · ignorato da git)
├── public/
│   ├── index.html               # Landing / indice
│   ├── all-comments.html        # Vista aggregata commenti + voti
│   ├── site/HUMAI_STUDIO_SITO_INTERNO.html
│   ├── catalogo/                # 11 schede prodotto
│   └── assets/
│       ├── comments.js          # Logic sidebar
│       └── comments.css         # Styling sidebar
└── docs/                        # MD sorgenti (riferimento)
```

---

## Stack tecnico

- Node.js 18+
- Express 4
- better-sqlite3 (synchronous, zero deps esterne, perfetto per write-heavy collab interna)
- basic-auth (HTTP Basic Auth shared password)
- Frontend vanilla JS · zero build step · funziona iniettato negli HTML esistenti

---

## Credenziali default

- User: `humai`
- Pass: `studio2026`

Cambia via env vars `AUTH_USER` e `AUTH_PASS` su Railway prima di condividere il link.
