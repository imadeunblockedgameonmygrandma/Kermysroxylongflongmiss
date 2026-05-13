# 🐸 KermyProxy
### *Hop through the web anonymously*

---

## 🚀 Deploy to Netlify (Production)

Netlify hosts the **frontend only** (static React build).  
The **backend** (Express proxy) needs a separate server — pick any free option below.

### Step 1 — Deploy the Backend

**Option A: Railway** (recommended, free tier, 30s setup)
1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Point it at the `backend/` folder (or push just `backend/` as its own repo)
3. Railway auto-detects Node, uses `railway.toml`
4. Copy the generated URL: `https://kermyproxy-backend.up.railway.app`

**Option B: Render** (also free, ~1min cold starts on free tier)
1. Go to [render.com](https://render.com) → New Web Service
2. Connect your repo, set **Root Directory** to `backend`
3. Build command: `npm install` · Start command: `node server.js`
4. Copy the generated URL: `https://kermyproxy-backend.onrender.com`

**Option C: Fly.io**
```bash
cd backend
fly launch --name kermyproxy-backend
fly deploy
```

---

### Step 2 — Deploy the Frontend to Netlify

**Option A: Netlify CLI**
```bash
npm install -g netlify-cli
cd frontend
echo "REACT_APP_BACKEND_URL=https://YOUR-BACKEND-URL" > .env.local
npm run build
netlify deploy --prod --dir=build
```

**Option B: Drag & Drop**
1. `cd frontend && npm install && npm run build`
2. Drag `frontend/build/` onto netlify.com

**Option C: GitHub auto-deploy** (best for ongoing updates)
1. Push repo to GitHub
2. Netlify → New Site → Import from Git
3. Set build settings:
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `frontend/build`
4. Add env var: `REACT_APP_BACKEND_URL` = your backend URL
5. Deploy — every push auto-rebuilds

---

### Step 3 — Wire Them Together

On your backend host, set:
- `FRONTEND_URL` = `https://kermyproxy.netlify.app` (your Netlify URL)

This enables the CORS allowlist so the frontend can talk to the backend.

---

## 💻 Local Dev

```bash
chmod +x deploy.sh && ./deploy.sh
npm run dev
```

---

## 📁 Structure

```
kermyproxy/
├── frontend/
│   ├── src/App.js          # Full UI
│   ├── src/App.css         # Dark swamp green design system
│   ├── netlify.toml        # SPA redirect + security headers
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── server.js           # Express proxy + DDG search
│   ├── railway.toml
│   ├── render.yaml
│   └── package.json
├── deploy.sh
└── README.md
```

## ⚙️ Env Vars

| Variable | Where | Value |
|---|---|---|
| `REACT_APP_BACKEND_URL` | Netlify | `https://your-backend.railway.app` |
| `FRONTEND_URL` | Railway/Render | `https://yoursite.netlify.app` |

*"It's not easy being anonymous. But deployment should be."* 🐸
