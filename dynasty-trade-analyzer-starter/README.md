# Dynasty Trade Analyzer (Vite + React)

This is a ready-to-deploy project for Vercel. It includes your Analyzer code in `src/App.jsx`.

## Run locally
```bash
npm install
npm run dev
```
Open the printed URL (usually http://localhost:5173).

## Deploy to Vercel (GitHub route)
1. Create a new repo on GitHub and push this folder.
2. On https://vercel.com → Add New Project → Import your repo.
3. Framework Preset: **Vite**, Build: `vite build`, Output: `dist`.
4. Deploy and share the URL.

## Deploy to Vercel (CLI route)
```bash
npm i -g vercel
vercel login
vercel        # first deploy (accept defaults)
vercel --prod # subsequent production deploys
```
