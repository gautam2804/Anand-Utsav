# Anandotsav 2026–27 — Official Cultural Fest Portal

Official event showcase, 4-day schedule, and student registration portal for **Sharda Education Society's Anand Vishwa Gurukul Senior Night College** (College Code: 11).

## Project Structure
- `client/` — React + Vite frontend (`dist/` build output)
- `worker/` — Cloudflare Worker entry point (`index.js`) serving `/api/*` and `client/dist` static assets
- `functions/` — API handlers (`/api/health`, `/api/events`, `/api/registrations`) built with `mysql2` (`nodejs_compat` + `disableEval: true`)
- `server/` — Express API for local development + SQL schemas (`db/schema.sql` and `db/hostinger_setup.sql`)
- `shared/` — Shared registration validation and code generation helpers
- `wrangler.jsonc` — Cloudflare Workers + Static Assets configuration (`main: worker/index.js`, `assets.directory: ./client/dist`, `nodejs_compat`)

---

## Deployment Guide (GitHub + Cloudflare Pages + Hostinger MySQL)

### 1. Set Up Hostinger MySQL
1. Log in to **Hostinger hPanel** &rarr; **Databases** &rarr; **Management** and create a MySQL database and user. Note down:
   - **Database Host** (from **Remote MySQL** in hPanel, e.g. `srvXXXX.hstgr.io` or IP — do *not* use `localhost`)
   - **Database Name**, **Username**, and **Password**
2. In **Hostinger Remote MySQL**, add `%` (Any Host) so Cloudflare Workers/Pages Functions can connect.
   - *(Optional for faster connection pooling: create a Cloudflare Hyperdrive config pointing to your Hostinger Remote MySQL and bind `HYPERDRIVE` in `wrangler.jsonc` / Cloudflare Dashboard.)*
3. Open **phpMyAdmin** for your new database and import [`server/db/hostinger_setup.sql`](server/db/hostinger_setup.sql). This creates the `events` and `registrations` tables and seeds all 16 official Anandotsav competitions.

### 2. Push to GitHub
```powershell
git init
git add .
git commit -m "Initial Anandotsav 2026-27 portal"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
> `.gitignore` already excludes `node_modules/`, `client/dist/`, and `.env` files so local secrets are never pushed.

### 3. Deploy on Cloudflare Pages via GitHub
1. In the **Cloudflare Dashboard**, go to **Workers & Pages** &rarr; **Create** &rarr; **Pages** &rarr; **Connect to Git**.
2. Select your GitHub repository and configure build settings:
   - **Framework preset**: `None` (or leave default)
   - **Build command**: `npm run build`
   - **Build output directory**: `client/dist`
   - **Root directory**: `/` (leave blank)
3. Go to **Settings** &rarr; **Environment variables** (set for both **Production** and **Preview**) and add:
   - `DB_HOST` = your Hostinger Remote MySQL hostname/IP
   - `DB_PORT` = `3306`
   - `DB_USER` = your Hostinger MySQL username
   - `DB_PASSWORD` = your Hostinger MySQL password
   - `DB_NAME` = your Hostinger MySQL database name
   - `DB_SSL` = `false` (or `true` if SSL is enabled on your Hostinger MySQL host)
4. Ensure **Compatibility Flags** includes `nodejs_compat` (configured automatically via `wrangler.jsonc`; verify in **Settings &rarr; Functions &rarr; Compatibility Flags** if prompted).
5. Trigger deployment and verify:
   - `https://<your-site>.pages.dev/api/health` &rarr; `{"ok":true,"database":"connected"}`
   - `https://<your-site>.pages.dev/api/events` &rarr; returns all 16 events

---

## Local Development
1. Ensure local MySQL / MariaDB is running and check `server/.env` (see `server/.env.example`).
2. Install dependencies & run backend + frontend:
   ```powershell
   npm install
   npm --prefix server install
   npm --prefix client install
   npm --prefix server run dev
   ```
   In a second terminal:
   ```powershell
   npm --prefix client run dev
   ```
3. Open `http://localhost:5173`.
