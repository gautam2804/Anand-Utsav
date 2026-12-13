# Anand Utsav 2026–27 — Event Showcase & Student Registration Portal

Official cultural fest website for **Sharda Education Society's Anand Vishwa Gurukul Senior Night College** (College Code: 11), built with **React + Vite** and **Express + MySQL**.

## Features
- **Single-Tab Light Theme UI**: Styled after the college website (`seniorcollege.anandvishwagurukul.com`) with crisp white surfaces, royal purple (`#4D0AA4`), vivid indigo (`#605BE5`), and magenta (`#FD346E` / `#F00A73`) accents.
- **Official 15 Events & Coordinators**: Automatically seeded into MySQL (`anand_utsav.events`) on server startup.
- **Student Registration**: Click **Register** on any event card to submit student details, view duplicate-entry checks per event, and receive a generated Registration Code (`AU27-E01-XXXX`).

## Project Structure
- `server/` — Express REST API (`index.js`, `db/schema.sql`, `db/pool.js`, `db/seedEvents.js`, `routes/`)
- `client/` — React + Vite frontend (`src/App.jsx`, `src/components/`)

## Quick Start
1. Ensure MySQL / MariaDB is running locally (default config in `server/.env`: `127.0.0.1:3306`, user `root`, empty password, database `anand_utsav`).
2. Start the backend API (auto-creates database/tables and seeds all 15 events):
   ```powershell
   cd "e:\Anand Utsav\server"
   npm.cmd run dev
   ```
   (API runs on `http://localhost:4100`.)
3. In another terminal, start the React frontend:
   ```powershell
   cd "e:\Anand Utsav\client"
   npm.cmd run dev
   ```
4. Open `http://localhost:5173`.
