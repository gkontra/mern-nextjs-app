# Deployment auf Hetzner mit Coolify: Frontend, Backend, Admin und MongoDB

**Ausgangspunkt:** Frontend, Backend und Admin laufen lokal, die Datenbank
hat echte Daten (Module, Kategorien, Fragen, Konten). Im Repo liegen die Docker-Dateien
(`.dockerignore`, `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`,
`admin-dashboard/Dockerfile`, Etappe 2). Node 26 lokal, ein GitHub-Konto, eine eigene Domain.

**Worum es geht:** Das ganze Projekt kommt ins Internet — auf einen **eigenen Server** bei Hetzner. Auf dem Server läuft **Coolify**, eine Oberfläche, die aus einem GitHub-Repo Container baut, sie startet, HTTPS-Zertifikate holt und bei jedem Push neu deployt. Die Datenbank läuft als Dienst daneben, mit dem Stand von eurem Rechner.

**Ziel dieser Anleitung:**

- `https://app.js-lernen.de` zeigt die Kurs-Website, Login und Quiz funktionieren.
- `https://api.js-lernen.de/api/modules` liefert die Module als JSON.
- `https://admin.js-lernen.de` ist das Admin-Dashboard; nur Trainer:innen kommen hinein.
- Die Datenbank auf dem Server hat den Stand eurer lokalen Datenbank — **mit neuen Passwörtern**.
- Ein `git push` baut und startet die geänderte App neu.

In der Anleitung steht überall **`js-lernen.de`** als Beispiel. Setzt eure eigene Domain ein.

**Geschrieben für:** Coolify v4.6 (stabile Linie, Stand November 2026), Hetzner Cloud mit Ubuntu
24.04 LTS, Node 26, MongoDB-Image `mongo:9` in Coolify.

> **Kosten:** Ein kleiner Cloud-Server kostet bei Hetzner grob **6 bis 10 € im Monat** (Stand Ende
> 2026, Preise sind 2026 zweimal gestiegen). Abgerechnet wird stundengenau: Wer den Server nach dem
> Kurs löscht, zahlt nur die Stunden. Aktuelle Preise: <https://www.hetzner.com/cloud>. Dazu kommt
> die Domain, falls ihr noch keine habt.

---

## Etappe 1 — Was wohin läuft

Lokal habt ihr drei Prozesse und eine Datenbank, jeweils auf einem eigenen Port:

```text
localhost:5173  frontend/          (Vite)
localhost:3000  backend/           (Express)   ──┐
localhost:3001  admin-dashboard/   (Next.js)   ──┴──▶ MongoDB localhost:27017
```

Auf dem Server gibt es **keine** Ports in der Adresse. Jede App bekommt eine eigene **Subdomain**, und
ein **Proxy** (in Coolify: Traefik) verteilt die Anfragen:

```text
                       ┌─▶ app.js-lernen.de    ─▶ Container frontend  (nginx, Port 80)
Browser ─HTTPS─▶ Proxy ├─▶ api.js-lernen.de    ─▶ Container backend   (Node, Port 3000) ──┐
 (443)  Coolify        ├─▶ admin.js-lernen.de  ─▶ Container admin     (Next, Port 3001) ──┴─▶ MongoDB
                       └─▶ coolify.js-lernen.de ─▶ Coolify selbst                    (nur intern)
```

| Subdomain | Was | Container-Port |
| --- | --- | --- |
| `app.js-lernen.de` | Kurs-Website (Frontend) | 80 |
| `api.js-lernen.de` | REST-API (Backend) | 3000 |
| `admin.js-lernen.de` | Admin-Dashboard | 3001 |
| `coolify.js-lernen.de` | Oberfläche von Coolify | — |

Drei Dinge sind anders als lokal:

1. **HTTPS endet am Proxy.** Der Browser spricht verschlüsselt mit dem Proxy, der Proxy unverschlüsselt
   mit dem Container im internen Netz. Die Container selbst kennen keine Zertifikate.
2. **Die Datenbank ist nicht öffentlich.** Nur Backend und Admin erreichen sie, über das interne Netz
   von Docker. Von außen gibt es keinen offenen MongoDB-Port.
3. **Konfiguration kommt aus Umgebungsvariablen**, die ihr in Coolify eintragt — nicht aus `.env`.
   Die `.env`-Dateien bleiben auf eurem Rechner und kommen nie ins Repo und nie in ein Image.

> **Warum zwei Subdomains für Frontend und Backend — und kein CORS-Problem?** `app.js-lernen.de` und
> `api.js-lernen.de` sind verschiedene **Origins** (CORS greift, `CLIENT_ORIGIN` muss stimmen), aber
> dieselbe **Site** (`js-lernen.de`). Das Cookie `auth_token` mit `sameSite: 'lax'` wird deshalb bei
> `fetch` mit `credentials` mitgeschickt. Same-Origin und Same-Site kennt ihr aus der CORS-Lektion
> (Frontend-Anleitung 4).

---

## Etappe 2 — Warum Dockerfiles (und was drinsteht)

Coolify kann eine App auf mehrere Arten bauen. Die bequemste — „erkenne selbst, was das ist“ (Nixpacks, Railpack) — geht bei uns schief: Alle drei Apps hängen über `"@mearn/shared": "file:../shared"` an `shared/`. Beim Bauen muss also der **ganze Repo-Ordner** da sein, nicht nur `backend/`. Dort liegt aber kein `package.json`, und die automatische Erkennung weiß nicht, was sie bauen soll.

Darum bekommt jede App ein **Dockerfile**: ein Rezept, das genau beschreibt, wie das Image entsteht.
Coolify baut mit **Base Directory `/`** (der Repo-Ordner ist der Build-Kontext) und einem eigenen
**Dockerfile Location** je App.

> **Im Referenzprojekt** hat Claude Code die Dateien geschrieben (Branch `feat/deploy-docker`). In eurem
> Projekt: denselben Auftrag per Prompt geben (Übung 1) und das Ergebnis mit den Dateien hier
> vergleichen.

### `.dockerignore` (im Repo-Ordner)

```text
.git
**/node_modules
**/.next
**/dist
**/.env
**/.env.*
!**/.env-example
**/*.log
**/*.tsbuildinfo
docs/
MATERIAL/
**/.claude
**/AGENTS.md
**/CLAUDE.md
**/.DS_Store
**/.vscode
```

Wie `.gitignore`, aber für `docker build`: Was hier steht, kommt gar nicht erst in den Build. Das
Wichtigste: **keine `.env`-Datei** — sonst stünden lokale Werte wie `localhost:3000` im Image.

### `backend/Dockerfile`

```dockerfile
FROM node:26-slim AS deps
WORKDIR /app/backend
# npm ci links @mearn/shared from ../shared, so it has to exist first
COPY shared/ /app/shared/
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund

FROM node:26-slim
ENV NODE_ENV=production
WORKDIR /app/backend
COPY --from=deps /app/shared /app/shared
COPY --from=deps /app/backend/node_modules ./node_modules
COPY backend/package.json ./
COPY backend/src ./src
COPY backend/scripts ./scripts
COPY backend/seed-data ./seed-data
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
```

| Stelle | Warum |
| --- | --- |
| zwei `FROM` | **Multi-Stage-Build:** Die erste Stufe installiert, die zweite übernimmt nur das Ergebnis. Was die erste Stufe sonst noch erzeugt, landet nicht im Image |
| `COPY shared/ /app/shared/` **vor** `npm ci` | `npm ci` legt `node_modules/@mearn/shared` als Link auf `../shared` an. Ohne den Ordner bricht es ab |
| erst `package*.json`, dann `npm ci`, dann der Code | Docker merkt sich jede Stufe. Ändert sich nur Code, wird `npm ci` nicht wiederholt |
| `--omit=dev` | keine Testwerkzeuge (vitest, supertest) im Server-Image |
| `USER node` | der Prozess läuft nicht als `root` — ein Fehler im Code kann weniger anrichten |
| `CMD ["node", …]` statt `npm start` | Stop-Signale kommen direkt bei Node an (Etappe 9, `--init`) |

### `frontend/Dockerfile` und `frontend/nginx.conf`

```dockerfile
FROM node:26-slim AS build
ARG VITE_API_URL
ARG VITE_USE_MOCK_API=false
RUN test -n "$VITE_API_URL" || { echo "Build arg VITE_API_URL is missing, e.g. https://api.js-lernen.de/api" >&2; exit 1; }
WORKDIR /app/frontend
COPY shared/ /app/shared/
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM nginx:1-alpine
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/dist /usr/share/nginx/html
EXPOSE 80
```

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # TLS ends at the Coolify proxy: redirects must not point to http://…:80
    absolute_redirect off;

    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/javascript application/javascript application/json application/manifest+json image/svg+xml;

    location /assets/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
        try_files $uri =404;
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

| Stelle | Warum |
| --- | --- |
| `ARG VITE_API_URL` | Vite schreibt `import.meta.env.VITE_API_URL` beim **Bauen** in das JavaScript. Darum ist die Adresse ein **Build-Argument**, keine Laufzeit-Variable |
| `test -n … \|\| exit 1` | ohne Adresse bricht der Build mit klarer Meldung ab — statt still eine App zu bauen, die `'/api'` auf der falschen Domain aufruft |
| `nginx:1-alpine` | im fertigen Image ist **kein Node** mehr, nur der Webserver und die Dateien aus `dist/` |
| `try_files … /index.html` | **SPA-Rückfall:** `/quiz` gibt es nicht als Datei. nginx liefert dann `index.html`, und React Router zeigt die Seite. Ohne diese Zeile: 404 beim Neuladen |
| `immutable` nur unter `/assets/` | Vite hängt dort einen Hash an jeden Dateinamen. Ändert sich die Datei, ändert sich der Name — Cache für ein Jahr ist also sicher |
| `no-cache` für `index.html` | sie verweist auf die aktuellen Asset-Namen und muss nach jedem Deployment neu geladen werden |
| `absolute_redirect off` | nginx weiß nichts vom HTTPS davor und würde sonst auf `http://…:80/` umleiten |

### `admin-dashboard/Dockerfile`

```dockerfile
FROM node:26-slim AS deps
WORKDIR /app/admin-dashboard
COPY shared/ /app/shared/
COPY admin-dashboard/package.json admin-dashboard/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund

FROM node:26-slim AS build
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app/admin-dashboard
COPY shared/ /app/shared/
COPY admin-dashboard/package.json admin-dashboard/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY admin-dashboard/ ./
RUN npm run build && rm -rf .next/cache

FROM node:26-slim
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
WORKDIR /app/admin-dashboard
COPY --from=deps /app/shared /app/shared
COPY --from=deps /app/admin-dashboard/node_modules ./node_modules
COPY --from=build /app/admin-dashboard/package.json /app/admin-dashboard/next.config.ts /app/admin-dashboard/tsconfig.json ./
COPY --from=build /app/admin-dashboard/public ./public
# next start writes its runtime cache into .next
COPY --from=build --chown=node:node /app/admin-dashboard/.next ./.next
USER node
EXPOSE 3001
CMD ["node_modules/.bin/next", "start", "--port", "3001"]
```

| Stelle | Warum |
| --- | --- |
| drei Stufen | `deps`: nur Produktionspakete. `build`: **alle** Pakete (Sass, TypeScript, React Compiler) für `next build`. Das fertige Image bekommt die Pakete aus `deps` und den Build aus `build` |
| `/app/shared` auch im fertigen Image | `turbopack.root: '..'` zeigt auf `/app`, und `@mearn/shared` ist ein Link nach `../shared` |
| kein `MONGODB_URI` beim Bauen | jede Seite mit Daten liest zuerst die Sitzung (`cookies()`). Mit Cache Components wird so eine Seite beim Bauen nicht vorgerendert — die Datenbank wird erst bei einer Anfrage gebraucht. **Secrets gehören nie in den Build** |
| `--chown=node:node` nur für `.next` | Next.js schreibt zur Laufzeit in `.next`. Alles andere bleibt schreibgeschützt |
| `next start` ohne `--hostname` | lauscht auf allen Schnittstellen. Das lokale `--hostname localhost` aus dem `dev`-Skript wäre im Container falsch — der Proxy käme nicht heran |

---

## Etappe 3 — Server bei Hetzner bestellen

### SSH-Schlüssel

Auf den Server kommt ihr nur mit einem **SSH-Schlüssel**, nicht mit einem Passwort. Habt ihr noch
keinen eigenen für diesen Zweck:

```bash
ssh-keygen -t ed25519 -C "hetzner js-lernen" -f ~/.ssh/hetzner_ed25519
cat ~/.ssh/hetzner_ed25519.pub
```

Die zweite Zeile zeigt den **öffentlichen** Schlüssel (`ssh-ed25519 AAAA…`). Nur der kommt zu Hetzner.
Die Datei ohne `.pub` bleibt auf eurem Rechner.

### Konto, Projekt, Firewall

1. Konto bei Hetzner anlegen und in die **Hetzner Console** wechseln: <https://console.hetzner.com>.
2. **Projekt** anlegen, z. B. `js-lernen`.
3. Im Projekt **Firewalls → Firewall erstellen**, Name `coolify`. Eingehende Regeln:

| Port | Protokoll | Wofür | Später |
| --- | --- | --- | --- |
| 22 | TCP | SSH | bleibt |
| 80 | TCP | HTTP (Umleitung auf HTTPS, Zertifikate) | bleibt |
| 443 | TCP | HTTPS | bleibt |
| 8000 | TCP | Coolify, nur bis zur eigenen Domain (Etappe 6) | **schließen** |
| 6001, 6002 | TCP | Coolify: Live-Updates und Terminal im Browser | bleibt |
| — | ICMP | `ping` | bleibt |

MongoDB (27017) steht **nicht** in der Liste — und kommt auch nicht hinein.

### Server

**Server hinzufügen**, dann:

| Feld | Wahl | Warum |
| --- | --- | --- |
| Standort | Nürnberg oder Falkenstein | Deutschland, kurze Wege |
| Image | **Ubuntu 24.04** | von Coolify getestet |
| Typ | **CX23** (2 vCPU, 4 GB RAM, 40 GB) | Coolify braucht mindestens 2 Kerne und 2 GB. Drei Builds, drei Apps und MongoDB passen in 4 GB |
| Netzwerk | IPv4 **und** IPv6 | IPv4 braucht ihr für die Domain |
| SSH-Key | den aus `hetzner_ed25519.pub` hinzufügen | **nachträglich geht das nicht** |
| Firewall | `coolify` | |
| Backups | optional (kostet Aufpreis) | Snapshots des ganzen Servers |
| Name | `js-lernen` | |

Ist der CX23 gerade nicht bestellbar, nehmt den **CAX21** (ARM, 4 vCPU, 8 GB). Die Images bauen auch
auf ARM — die Lockfiles enthalten die nötigen Pakete für beide Prozessoren.

**Erstellen & kaufen.** Nach etwa einer Minute steht die **IPv4-Adresse** in der Übersicht, z. B.
`203.0.113.10`. Notieren.

Erster Test:

```bash
ssh -i ~/.ssh/hetzner_ed25519 root@203.0.113.10
```

Beim ersten Mal fragt SSH, ob ihr dem Server traut: `yes`. Danach seid ihr als `root` auf dem Server.

> **Bequemer:** in `~/.ssh/config`
>
> ```text
> Host js-lernen
>   HostName 203.0.113.10
>   User root
>   IdentityFile ~/.ssh/hetzner_ed25519
> ```
>
> Dann reicht `ssh js-lernen`.

---

## Etappe 4 — Domain und DNS

Vier Einträge, alle auf dieselbe IP. Wo ihr sie eintragt, hängt davon ab, wo die Domain verwaltet
wird: beim Anbieter, bei dem ihr sie gekauft habt, oder in der Hetzner Console unter **DNS**.

| Typ | Name | Wert |
| --- | --- | --- |
| A | `app` | `203.0.113.10` |
| A | `api` | `203.0.113.10` |
| A | `admin` | `203.0.113.10` |
| A | `coolify` | `203.0.113.10` |

Mit IPv6 dieselben vier Namen noch einmal als **AAAA** mit der IPv6-Adresse des Servers.

Prüfen (kann einige Minuten dauern):

```bash
dig +short app.js-lernen.de
dig +short coolify.js-lernen.de
```

**Erwartet:** beide Male die IP des Servers.

> **Warum vor Coolify?** Coolify holt die HTTPS-Zertifikate bei Let's Encrypt. Das klappt nur, wenn
> der Name schon auf den Server zeigt. Ein Zertifikat, das beim ersten Versuch scheitert, wird erst
> nach einer Wartezeit neu versucht.

---

## Etappe 5 — Coolify installieren

Auf dem Server (als `root`):

```bash
apt update && apt upgrade -y
curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash
```

Das Skript installiert Docker, legt Coolify unter `/data/coolify` an und startet es. Das dauert ein
paar Minuten. Am Ende steht die Adresse der Oberfläche:

```text
Your instance is ready to use!
You can access Coolify through your Public IP: http://203.0.113.10:8000
```

**Sofort** <http://203.0.113.10:8000> öffnen und das **Admin-Konto** anlegen. Bis das passiert ist,
kann jede:r, die die Adresse findet, es selbst anlegen.

Danach im Assistenten:

- **Server:** „This Machine“ (Localhost) — Coolify deployt auf denselben Server.
- **Projekt:** `mearn-app` anlegen, Umgebung `production`.

> **Die Zugangsdaten sichern:** Das Skript legt in `/data/coolify/source/.env` Schlüssel an, ohne die
> eine Neuinstallation die Daten nicht mehr lesen kann. Diese Datei gehört in euren Passwort-Manager,
> nicht ins Repo.

---

## Etappe 6 — Coolify unter der eigenen Domain

1. **Settings → General:** **Instance's Domain** auf `https://coolify.js-lernen.de` setzen, speichern.
2. Ein bis zwei Minuten warten, dann <https://coolify.js-lernen.de> öffnen — mit Schloss im Browser.
3. In der Hetzner Console die Firewall-Regel für **Port 8000 löschen**. Ab jetzt nur noch über HTTPS.
4. Im eigenen Profil **Zwei-Faktor-Anmeldung** einschalten. Wer an Coolify kommt, kommt an alle
   Secrets.

**Prüfen:** <http://203.0.113.10:8000> lädt nicht mehr.

---

## Etappe 7 — Eigenes GitHub-Repo und GitHub App

### Das Projekt als eigenes Repo

Coolify baut aus einem Git-Repo. Bei euch liegt `mearn-app` aber **in einem größeren Repo**
(`js-mit-ki`, mit allen Kurstagen). Auf den Server soll nur `mearn-app` — mit seiner Geschichte, denn
die Commits sind Lehrmaterial.

`git subtree split` schneidet genau das heraus: einen Branch, der nur die Dateien unter einem Ordner
enthält, mit allen Commits, die ihn betroffen haben, und diesem Ordner als neuer Wurzel.

1. Auf GitHub ein **leeres, privates** Repo `mearn-app` anlegen (ohne README, ohne `.gitignore`).
2. Im **obersten** Repo-Ordner (dort, wo `.git` liegt):

   ```bash
   cd ~/Documents/KI/courses/js-mit-ki
   git status --short        # muss leer sein
   git subtree split --prefix=07_ai-integration-1/unterricht/tag52/mearn-app -b mearn-app-export
   git log --oneline -3 mearn-app-export
   git ls-tree --name-only mearn-app-export
   ```

   **Erwartet:** oben im Log die letzten Commits des Projekts. `ls-tree` zeigt `admin-dashboard`,
   `backend`, `frontend`, `shared`, `.dockerignore`, `.gitignore` … — **nicht**
   `07_ai-integration-1`.

3. Prüfen, dass nichts Geheimes dabei ist:

   ```bash
   git ls-tree -r --name-only mearn-app-export | grep -E '(^|/)\.env|AGENTS\.md|CLAUDE\.md|TRAINER-NOTES|telma'
   ```

   **Erwartet:** nur Zeilen mit `.env-example`. Alles andere hält die `.gitignore` seit Anfang
   draußen.

4. Hochladen:

   ```bash
   git push git@github.com:<euer-konto>/mearn-app.git mearn-app-export:main
   git branch -D mearn-app-export
   ```

**Ist euer Projekt schon ein eigenes Repo** (`mearn-app` mit eigenem `.git`), entfällt der Split:
`git remote add origin git@github.com:<euer-konto>/mearn-app.git` und `git push -u origin main`.

> **Später aktualisieren:** dieselben drei Befehle — `subtree split`, `push`, Branch löschen. Der Split
> erzeugt für dieselben Commits immer dieselben Hashes, darum ist der Push ein ganz normaler
> Fast-Forward.

### GitHub App in Coolify

Damit Coolify ein **privates** Repo lesen darf und bei jedem Push Bescheid bekommt:

1. In Coolify **Sources → New source → GitHub App**, Name `github`, **Continue**.
2. Unter **Automated installation** die Instanz-Adresse als Webhook-Endpunkt nehmen
   (`https://coolify.js-lernen.de`), dann **Register with GitHub**.
3. Auf GitHub einen eindeutigen App-Namen vergeben, z. B. `coolify-js-lernen`, **Create GitHub App**.
4. **Install repositories:** **Only select repositories** → `mearn-app` → **Install**.

Coolify kann jetzt nur dieses eine Repo lesen. Ein Push löst über einen Webhook ein Deployment aus —
das richtet die App selbst ein.

---

## Etappe 8 — MongoDB in Coolify und die Daten vom eigenen Rechner

### Datenbank anlegen

1. Projekt `mearn-app` → `production` → **+ New** → **Databases → MongoDB**.
2. Server „This Machine“, Netzwerk wie vorgeschlagen.
3. In **General**: Image `mongo:9` lassen, **Public access** aus lassen. **Start**.
4. Wenn der Status **Running (healthy)** zeigt: **Mongo URL (internal)** kopieren. Sie hat diese
   Form:

   ```text
   mongodb://root:<passwort>@<container-name>:27017/?directConnection=true
   ```

Daraus wird die Adresse für Backend und Admin — mit **Datenbankname** und **`authSource`**:

```text
mongodb://root:<passwort>@<container-name>:27017/mearn-app?authSource=admin&directConnection=true
```

| Teil | Warum |
| --- | --- |
| `/mearn-app` | ohne Namen landet alles in der Datenbank `test` |
| `authSource=admin` | `root` ist in der Datenbank `admin` angelegt. Mit `/mearn-app` in der Adresse sucht MongoDB den Benutzer sonst in `mearn-app` — und die Anmeldung scheitert |
| `<container-name>` | der Name im internen Docker-Netz. Von außen gibt es diesen Namen nicht |

Diese Adresse ist ein **Secret**: in den Passwort-Manager, nicht ins Repo, nicht in einen Chat.

### Die eigenen Daten übertragen

Auf **eurem Rechner** eine Sicherung der lokalen Datenbank:

```bash
mongodump --db=mearn-app --archive=mearn-app.archive.gz --gzip
ls -lh mearn-app.archive.gz
```

In Coolify bei der Datenbank **Backups → Import backup**:

1. **Backup source:** **File**, `mearn-app.archive.gz` hochladen.
2. **Show import command** anklicken und lesen: Dort steht der `mongorestore`-Befehl, den Coolify
   gleich ausführt.
3. Import starten, bestätigen, **Database Restore Output** bis zum Ende verfolgen.

Prüfen in **Terminal** der Datenbank (in Coolify):

```bash
mongosh -u root -p --authenticationDatabase admin --quiet --eval 'const d = db.getSiblingDB("mearn-app"); print(d.categories.countDocuments(), d.questions.countDocuments(), d.users.countDocuments())'
```

**Erwartet:** dieselben Zahlen wie lokal (im Referenzprojekt `9 50` und die Zahl eurer Konten).

> **Die Sicherung danach löschen.** `mearn-app.archive.gz` enthält alle Konten mit ihren
> Passwort-Hashes. Nicht ins Repo, nicht in den Downloads liegen lassen.

### Demo-Passwörter ersetzen — Pflicht

Mit den Daten sind auch `trainer@example.com` und `teilnehmer@example.com` auf dem Server — mit den
Passwörtern, die **im Repo stehen** (`backend/scripts/seed.js`). Online kann sich damit jede:r als
Trainer:in anmelden. Die Konten bleiben, die Passwörter werden ersetzt.

**1. Hash auf eurem Rechner erzeugen** (im Ordner `admin-dashboard/`, dort gibt es `bcryptjs` und
`@mearn/shared`):

```bash
cd admin-dashboard
read -rs NEW_PW && export NEW_PW
node --input-type=module -e "import bcrypt from 'bcryptjs'; import { BCRYPT_COST } from '@mearn/shared/auth'; console.log(await bcrypt.hash(process.env.NEW_PW, BCRYPT_COST));"
unset NEW_PW
```

`read -rs` liest das Passwort, ohne es anzuzeigen und ohne dass es in der Shell-Geschichte landet. Die
Ausgabe beginnt mit `$2b$12$` — das ist der Hash, kein Passwort.

**2. Im Terminal der Datenbank eintragen** (Hash in **einfache** Anführungszeichen, wegen der `$`):

```bash
mongosh -u root -p --authenticationDatabase admin --quiet --eval 'printjson(db.getSiblingDB("mearn-app").users.updateOne({ email: "trainer@example.com" }, { $set: { passwordHash: "<hash>" } }))'
```

**Erwartet:** `matchedCount: 1, modifiedCount: 1`. Dasselbe mit einem **anderen** Passwort für
`teilnehmer@example.com`. Beide Passwörter in den Passwort-Manager.

> **Warum über den Hash?** Die Datenbank speichert nie das Passwort selbst, nur `passwordHash`
> (Backend-Anleitung 3). `BCRYPT_COST` kommt aus `@mearn/shared` — derselbe Wert, mit dem Backend und
> Admin beim Login vergleichen.

---

## Etappe 9 — Backend

Projekt `mearn-app` → `production` → **+ New** → **Private Repository (with GitHub App)** → Quelle
`github` → Repo `mearn-app` → **Load Repository**.

| Feld | Wert |
| --- | --- |
| Branch | `main` |
| Build pack | **Dockerfile** |
| Base Directory | `/` |
| Dockerfile Location | `/backend/Dockerfile` |
| Ports Exposes | `3000` |

**Continue**, dann in den Einstellungen der App:

**Domains → Add domain:** Protokoll `https`, Domain `api.js-lernen.de`. Die Umleitung von HTTP auf
HTTPS einschalten.

**Environment Variables** — alle mit **Build time: Not available during build**, **Runtime:
Available in the container**, und mit **Lock** gesperrt, wo es ein Secret ist:

| Name | Wert | Secret |
| --- | --- | --- |
| `MONGODB_URI` | die Adresse aus Etappe 8 (mit `/mearn-app?authSource=admin…`) | ja |
| `JWT_SECRET` | `openssl rand -hex 32` auf eurem Rechner, Ausgabe einfügen (64 Zeichen) | ja |
| `CLIENT_ORIGIN` | `https://app.js-lernen.de` — exakt so, ohne `/` am Ende | nein |
| `NODE_ENV` | `production` | nein |

**General → Custom Docker Options:** `--init`

**Healthcheck:** aus lassen. Im Image gibt es weder `curl` noch `wget`, die der Check bräuchte.

**Deploy.** Im **Deployment Log** laufen die Docker-Stufen durch, im **Log** der App erscheint:

```text
Server läuft auf http://localhost:3000
```

(„localhost“ in der Meldung ist der Text aus `server.js` — der Prozess lauscht trotzdem auf allen
Schnittstellen.)

**Prüfen:**

```bash
curl -s https://api.js-lernen.de/api/modules | head -c 200
```

**Erwartet:** JSON mit den Modulen aus eurer Datenbank.

| Stelle | Warum |
| --- | --- |
| Secrets „Not available during build“ | sie landen sonst als Build-Argument in den Metadaten des Images |
| `JWT_SECRET` neu, nicht aus `.env` | das lokale Secret hat schon in Dateien, Terminals und vielleicht Screenshots gestanden. Produktion bekommt ein eigenes |
| `CLIENT_ORIGIN` exakt | `cors({ origin })` vergleicht Zeichen für Zeichen. Ein `/` am Ende oder `http` statt `https` → CORS-Fehler im Browser |
| `NODE_ENV=production` | das Cookie `auth_token` bekommt `secure`, der simulierte Serverfehler (`server-fehler@example.com`) ist aus |
| `--init` | ein kleiner Startprozess reicht das Stop-Signal an Node weiter. Ohne ihn wartet Docker bei jedem Redeploy 10 Sekunden und beendet den Container dann hart |

> **Keine Datenbank-Sicherung zur Hand?** Dann im **Terminal** der Backend-App
> `node scripts/seed.js` und `node scripts/import-questions.js` — und danach trotzdem die
> Demo-Passwörter ersetzen (Etappe 8).

---

## Etappe 10 — Frontend

Wie in Etappe 9 eine neue App aus demselben Repo:

| Feld | Wert |
| --- | --- |
| Build pack | **Dockerfile** |
| Base Directory | `/` |
| Dockerfile Location | `/frontend/Dockerfile` |
| Ports Exposes | `80` |
| Domain | `https://app.js-lernen.de` |

**Environment Variables** — hier **umgekehrt**: Build time ja, Runtime nicht nötig:

| Name | Wert | Build time | Runtime |
| --- | --- | --- | --- |
| `VITE_API_URL` | `https://api.js-lernen.de/api` | **Available during build** | Not available in the container |
| `VITE_USE_MOCK_API` | `false` | Available during build | Not available in the container |

Keine Secrets: Alles, was mit `VITE_` beginnt, steht später **lesbar** im JavaScript im Browser.

**Deploy**, dann prüfen:

1. <https://app.js-lernen.de> zeigt die Startseite mit den Modulkarten.
2. <https://app.js-lernen.de/login> direkt aufrufen und neu laden → Login-Seite, **kein** 404
   (SPA-Rückfall).
3. DevTools → Network: eine Datei unter `/assets/` hat `cache-control: public, max-age=31536000,
   immutable`, `index.html` hat `no-cache`.
4. Als `teilnehmer@example.com` mit dem **neuen** Passwort anmelden → Profil lädt. In DevTools →
   Application → Cookies → `https://api.js-lernen.de`: `auth_token` mit **HttpOnly** und **Secure**.
   Die Konsole zeigt keinen CORS-Fehler.
5. Ein Quiz starten und abgeben.

> **Die Akzentschrift Telma fehlt online.** Sie ist aus Lizenzgründen git-ignoriert und kommt deshalb
> nicht ins Repo und nicht auf den Server. Das Akzentwort fällt auf eine Serifenschrift zurück,
> DevTools → Network zeigt 404 für `/fonts/telma/…`. Das ist gewollt — siehe README.

---

## Etappe 11 — Admin-Dashboard

| Feld | Wert |
| --- | --- |
| Build pack | **Dockerfile** |
| Base Directory | `/` |
| Dockerfile Location | `/admin-dashboard/Dockerfile` |
| Ports Exposes | `3001` |
| Domain | `https://admin.js-lernen.de` |

**Environment Variables** — Runtime only, beide gesperrt:

| Name | Wert |
| --- | --- |
| `MONGODB_URI` | dieselbe Adresse wie beim Backend |
| `ADMIN_SESSION_SECRET` | ein **neues** `openssl rand -hex 32` — nicht dasselbe wie `JWT_SECRET` |

**General → Custom Docker Options:** `--init` · **Healthcheck:** aus.

**Deploy.** Im Deployment Log steht die Routen-Übersicht von `next build` — dieselbe wie lokal
(`○ /`, sonst `◐`, `ƒ Proxy`). Der Build braucht **keine** der beiden Variablen.

**Prüfen:**

1. <https://admin.js-lernen.de> → Weiterleitung auf `/login?next=%2F`.
2. Als `teilnehmer@example.com` anmelden → „E-Mail oder Passwort ist falsch.“ (nur Trainer:innen).
3. Als `trainer@example.com` mit dem **neuen** Passwort → Übersicht. Module, Kategorien und Fragen
   zeigen eure Daten.
4. Cookie `admin_session` unter `https://admin.js-lernen.de` mit **HttpOnly** und **Secure**.
5. Mit dem **alten** Demo-Passwort anmelden → abgewiesen.

> **Warum ein zweites Secret?** Frontend-Sitzung und Admin-Sitzung sind zwei verschiedene Schlüssel
> (Admin-Anleitung 2). Wer eines kennt, kann damit keine Sitzung für das andere fälschen.

---

## Etappe 12 — Änderungen ausliefern

Der Ablauf ab jetzt:

```text
lokal ändern ─▶ committen ─▶ (subtree split) ─▶ push nach GitHub ─▶ Coolify baut die betroffene App neu
```

1. Lokal eine kleine sichtbare Änderung im Frontend, committen.
2. Hochladen wie in Etappe 7 („Später aktualisieren“).
3. In Coolify: Bei **allen drei** Apps startet ein Deployment — sie hängen am selben Repo und Branch.
4. Nach dem Deployment ist die Änderung auf `app.js-lernen.de` zu sehen.

> **Nur die App bauen, die sich geändert hat:** In den Einstellungen jeder App lassen sich
> **Watch Paths** setzen, z. B. `frontend/**` und `shared/**` für das Frontend. Ein Push, der nur
> `backend/` ändert, baut das Frontend dann nicht neu. `shared/**` gehört bei allen drei dazu.

**Zurück auf eine ältere Version:** In der App unter **Deployments** ein früheres, erfolgreiches
Deployment wählen und erneut starten (**Rollback**). Schneller als ein Revert-Commit, wenn gerade etwas
brennt.

**Datenbank-Backups:** Bei der MongoDB unter **Backups** einen Zeitplan anlegen, z. B. täglich. Ohne
eigenen S3-Speicher liegen die Sicherungen auf **demselben** Server — gegen versehentliches Löschen
hilft das, gegen einen kaputten Server nicht.

---

## Etappe 13 — Gesamttest

| # | Prüfung | Erwartet |
| --- | --- | --- |
| 1 | `dig +short` für alle vier Namen | die IP des Servers |
| 2 | <https://coolify.js-lernen.de> | Login mit Schloss; Port 8000 von außen zu |
| 3 | `curl -s https://api.js-lernen.de/api/modules` | JSON mit Modulen |
| 4 | `curl -sI http://app.js-lernen.de` | Umleitung auf `https://` |
| 5 | <https://app.js-lernen.de/quiz> neu laden | Seite (bzw. Login), kein 404 |
| 6 | Login Website mit **neuem** Passwort | Profil und Verlauf laden, kein CORS-Fehler |
| 7 | Login Website mit **altem** Demo-Passwort | abgewiesen |
| 8 | <https://admin.js-lernen.de> | Weiterleitung auf `/login` |
| 9 | Admin als Trainer:in, **neues** Passwort | Module, Kategorien, Fragen mit euren Daten |
| 10 | Eine Frage im Admin als Entwurf speichern | erscheint **nicht** im Quiz der Website |
| 11 | Terminal jeder App: `ls -a` | keine `.env`, keine `AGENTS.md`, keine `CLAUDE.md` |
| 12 | `nc -vz 203.0.113.10 27017` auf eurem Rechner | keine Verbindung — MongoDB ist nicht öffentlich |
| 13 | ein Push mit kleiner Änderung | Deployment startet von selbst, Änderung sichtbar |


---

## Ausblick

- **Weiterlesen:** Coolify-Doku <https://coolify.io/docs>, Hetzner Cloud
  <https://docs.hetzner.com/cloud>, Next.js „Self-Hosting“ (lokal in
  `admin-dashboard/node_modules/next/dist/docs/`).
