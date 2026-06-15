# Deploy Railway · guida dettagliata

Tempo stimato: 5 minuti dal primo login.

---

## Prerequisiti

- Account GitHub (Giorgio già ne ha uno)
- Repo `humai-studio-internal` pushato su GitHub (vedi `README.md` → "Setup repo GitHub")
- Account Railway (free tier basta per il review interno · ~500 ore di compute/mese)

---

## Step 1 · Login Railway

1. Vai su https://railway.app
2. Click **"Login"** → **"Login with GitHub"**
3. Autorizza Railway (prima volta soltanto)

---

## Step 2 · Crea il progetto da repo GitHub

1. Dashboard Railway → **"New Project"**
2. Scegli **"Deploy from GitHub repo"**
3. Se non vedi il repo `humai-studio-internal`, click **"Configure GitHub App"** e dai accesso al repo specifico
4. Seleziona `humai-studio-internal`
5. Railway inizia subito il primo build

Il primo build può richiedere 2-3 minuti (compilazione `better-sqlite3` native con gcc).

---

## Step 3 · Aggiungi un Volume per persistenza DB

Senza volume, il file SQLite verrebbe cancellato a ogni redeploy. Devi montare un volume su `/data`.

1. Nel tuo service Railway → tab **"Settings"**
2. Scorri a **"Volumes"**
3. Click **"+ New Volume"**
4. Mount path: `/data`
5. Size: `1 GB` (più che sufficiente per anni di commenti)
6. Click **"Add"**

Railway redeploya. Il volume `/data` è ora persistente.

---

## Step 4 · Configura variabili d'ambiente

1. Tab **"Variables"** del service
2. Aggiungi (click "+ New Variable" per ognuna):

| Nome | Valore | Note |
|------|--------|------|
| `AUTH_USER` | `humai` | Username Basic Auth |
| `AUTH_PASS` | `studio2026` | Password Basic Auth · cambia prima di condividere |
| `DB_PATH` | `/data/comments.db` | Punta al volume montato |

`PORT` è auto-injected da Railway, **non aggiungerlo**.

3. Railway triggera un redeploy con le nuove variabili.

---

## Step 5 · Genera il dominio pubblico

1. Tab **"Settings"** del service
2. Sezione **"Networking"**
3. Click **"Generate Domain"**
4. Railway ti dà un URL tipo `humai-studio-internal-production.up.railway.app`
5. Apri l'URL → ti chiede user/pass → inserisci `humai` / `studio2026`
6. Vedi la landing → click "Apri sito interno principale"

---

## Step 6 · (Opzionale) Custom domain

Se vuoi un dominio tipo `internal.humaistudio.com`:

1. Settings → Networking → **"+ Custom Domain"**
2. Inserisci il dominio
3. Aggiungi il record CNAME nei DNS del registrar (Railway ti dice quale)
4. Aspetta propagazione (10 min – 1 ora)

---

## Step 7 · Deploy automatico su push

Ogni `git push origin main` triggera un redeploy automatico. Il volume `/data` rimane intatto, quindi i commenti persistono.

Per disabilitare auto-deploy: Settings → Source → **"Auto Deploy"** off.

---

## Healthcheck

Railway controlla periodicamente `GET /health` (configurato in `railway.json`). Se il server non risponde, Railway lo riavvia (max 10 retry).

Endpoint: `https://<tuo-dominio>/health` → `{"ok": true, "ts": "..."}`

---

## Costi attesi

- Free tier Railway: 500 ore/mese di compute + 1 GB di volume
- Questo progetto consuma ~30 MB RAM idle, ~50 MB attivo
- Per uso interno di 4 founder che scrivono ~100 commenti/giorno: ~$0/mese
- Se eccedi il free tier: $5/mese sul piano Hobby

---

## Backup dei dati

### Opzione 1 · Export JSON dalla UI (più semplice)

1. Vai su `https://<tuo-dominio>/all-comments.html`
2. Click **"Esporta JSON"** in alto
3. Scarica il file con tutti i commenti + voti

### Opzione 2 · Railway CLI (per scaricare il DB SQLite raw)

```bash
npm i -g @railway/cli
railway login
railway link  # seleziona il progetto
railway run -- cat /data/comments.db > backup.db
```

### Opzione 3 · Cron job di backup automatico

(Non incluso · da aggiungere se servirà a lungo termine)

---

## Killswitch

Per disattivare temporaneamente il sito (es. embargo prima di una decisione):

1. Settings → **"Remove Custom Domain"** (se hai dominio custom)
2. Oppure cambia `AUTH_PASS` con qualcosa di temporaneo

Per spegnerlo definitivamente:
- Settings → **"Delete Service"** o **"Pause Service"** (mantiene il volume per quando riattivi)

---

## Domande/blocker comuni

**"Railway dice: nixpacks failed to detect language"**
- Verifica che `package.json` sia nella root del repo (non in una sottocartella)
- Forza builder Nixpacks da Settings → Build

**"npm install fails: better-sqlite3 native compilation error"**
- Verifica che `nixpacks.toml` includa `gcc` + `python311` (già configurato in questo repo)
- Vai su Settings → Redeploy

**"401 anche con user/pass corretti"**
- Browser potrebbe avere cachato vecchie credenziali · prova in finestra incognito
- Verifica che le env vars `AUTH_USER` e `AUTH_PASS` siano impostate (Variables tab)

**"Volume montato ma DB non persiste"**
- Verifica `DB_PATH=/data/comments.db` nelle Variables
- Controlla nei log che il server dica "DB path: /data/comments.db" all'avvio
