# PromptForge — Guide de démarrage

## Prérequis
- Node.js 18+ installé
- Une clé API Gemini gratuite : https://aistudio.google.com/app/apikey

---

## 1. Installation

```bash
npm install
```

---

## 2. Configuration

Créez un fichier `.env.local` à la racine du projet :

```
GEMINI_API_KEY=collez_votre_clé_ici
```

---

## 3. Développement local (Windows)

Ouvrez **deux terminaux** dans le dossier du projet.

**Terminal 1 — API :**
```bash
npm run api
```
→ Démarre le serveur API sur http://localhost:3000

**Terminal 2 — Interface :**
```bash
npm run dev
```
→ Démarre l'interface sur http://localhost:5173

Ouvrez http://localhost:5173 dans votre navigateur.

---

## 4. Déploiement sur Vercel

```bash
# Installer Vercel CLI (une seule fois)
npm i -g vercel

# Se connecter
vercel login

# Déployer
vercel --prod
```

Sur le tableau de bord Vercel → Settings → Environment Variables :
- Ajoutez `GEMINI_API_KEY` avec votre clé
- Environments : Production ✓

Redéployez :
```bash
vercel --prod
```

---

## Structure du projet

```
promptforge/
├── api/
│   └── generate.ts        ← Fonction serverless Vercel
├── client/
│   ├── index.html
│   └── src/
│       ├── App.tsx
│       ├── data/aiModels.ts
│       ├── hooks/
│       ├── services/
│       ├── components/
│       └── types/
├── dev-server.mjs          ← Serveur API local (remplace vercel dev)
├── package.json
├── vercel.json
└── .env.local              ← À créer (non versionné)
```
