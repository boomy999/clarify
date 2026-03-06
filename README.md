# Clarify — Clinical AI Assistant

A clinical documentation tool for therapists. Generates structured session notes, pre-session prep briefs, and analyzes uploaded documents and transcripts.

---

## Deploy to Vercel (5 minutes)

### 1. Push to GitHub
- Create a new repo at github.com (name it `clarify`)
- Upload all these files to it

### 2. Connect to Vercel
- Go to vercel.com and sign in with GitHub
- Click "Add New Project"
- Select your `clarify` repo
- Click Deploy

### 3. Add your API key
- In Vercel, go to your project → Settings → Environment Variables
- Add: `ANTHROPIC_API_KEY` = your Anthropic API key
- Redeploy (Deployments tab → Redeploy)

Your live URL will be: `https://clarify-[yourname].vercel.app`

---

## Run locally

```bash
npm install
cp .env.local.example .env.local
# Add your Anthropic API key to .env.local
npm run dev
```

Open http://localhost:3000

---

## Features

- **Session Notes** — paste rough notes or upload a PDF, get a formatted BIRP/SOAP/DAP/TARP note
- **Session Prep** — upload or paste prior session summary, get working hypothesis + probing questions
- **Upload & Analyze** — upload clinical documents or paste transcripts, generate notes automatically
- Mechanism-to-intervention mapping for Plan section
- No data stored — all processing happens in real time
