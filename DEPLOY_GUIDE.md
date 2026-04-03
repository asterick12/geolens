# GeoLens v3.0 — Google Cloud Deployment Guide

**By Ashutosh · BITS Pilani · 2026**

---

## What's in This Package

```
geolens-deploy/
├── backend/
│   ├── server.js          ← Express proxy server (holds your API key safely)
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.jsx        ← Your GeoLens app (modified to use backend proxy)
│       └── index.js
│   └── package.json
├── Dockerfile             ← Builds everything for Cloud Run
├── .dockerignore
├── .gcloudignore
├── .env.example
└── DEPLOY_GUIDE.md        ← This file
```

---

## Prerequisites

1. **Anthropic API Key** — Get one from https://console.anthropic.com
2. **Google Account** — Any Gmail works
3. **A computer with terminal access** (Windows CMD/PowerShell, Mac Terminal, or Linux)

---

## Step-by-Step Deployment

### STEP 1: Create Google Cloud Account

1. Go to https://console.cloud.google.com
2. Sign in with your Google account
3. You'll get **$300 free credit** for 90 days (no charge until you use it up)
4. Accept terms and set up billing (credit/debit card required, but you won't be charged)

### STEP 2: Create a Project

1. In the Google Cloud Console, click the project dropdown (top bar)
2. Click **"New Project"**
3. Name it `geolens`
4. Click **Create**
5. Make sure `geolens` is selected as the active project

### STEP 3: Install Google Cloud CLI

**On Windows:**
- Download from: https://cloud.google.com/sdk/docs/install
- Run the installer, check "Run gcloud init"

**On Mac:**
```bash
brew install --cask google-cloud-sdk
```

**On Linux:**
```bash
curl https://sdk.cloud.google.com | bash
exec -l $SHELL
```

Then initialize:
```bash
gcloud init
```
- Select your Google account
- Select the `geolens` project

### STEP 4: Enable Required APIs

Run these commands in your terminal:

```bash
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable artifactregistry.googleapis.com
```

### STEP 5: Get Your Anthropic API Key

1. Go to https://console.anthropic.com
2. Sign up or log in
3. Go to **API Keys** section
4. Create a new key
5. Copy it (starts with `sk-ant-...`)
6. **IMPORTANT:** Add credit to your Anthropic account (even $5 is enough to start)

### STEP 6: Deploy to Cloud Run

Navigate to your `geolens-deploy` folder in your terminal, then run:

```bash
gcloud run deploy geolens \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars "ANTHROPIC_API_KEY=sk-ant-api03-YOUR_KEY_HERE" \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 3
```

**Replace `sk-ant-api03-YOUR_KEY_HERE` with your actual Anthropic API key.**

The first deploy takes 3-5 minutes. It will:
- Build your React frontend
- Bundle it with the backend server
- Create a Docker container
- Deploy it to Google Cloud Run

### STEP 7: Get Your URL

After deployment, you'll see output like:

```
Service [geolens] revision [geolens-00001-xxx] has been deployed
Service URL: https://geolens-xxxxx-el.a.run.app
```

**That's your live URL!** Share it with anyone.

---

## How It All Works

```
User's Browser
      │
      │ (visits https://geolens-xxxx.a.run.app)
      ▼
┌─────────────────────────────┐
│  Google Cloud Run Container │
│                             │
│  ┌───────────────────────┐  │
│  │  Express.js Backend   │  │
│  │  (server.js)          │  │
│  │                       │  │
│  │  • Serves React app   │  │
│  │  • /api/analyze proxy │──│──► Anthropic API (Claude)
│  │  • Rate limiting      │  │    (API key is safe here)
│  │  • Input validation   │  │
│  └───────────────────────┘  │
│                             │
│  ┌───────────────────────┐  │
│  │  React Frontend       │  │
│  │  (your GeoLens app)   │  │
│  │  Served as static     │  │
│  │  files from /public   │  │
│  └───────────────────────┘  │
└─────────────────────────────┘
```

---

## Cost Breakdown

| Service              | Free Tier                         | Your Likely Cost    |
|----------------------|-----------------------------------|---------------------|
| Google Cloud Run     | 2 million requests/month free     | $0                  |
| Cloud Build          | 120 build-min/day free            | $0                  |
| Anthropic API        | Pay per token                     | ~$0.01-0.05/query   |
| **Total/month**      |                                   | **$0 + API usage**  |

The main cost is the Anthropic API. Each GeoLens analysis uses roughly 1,000-2,000 tokens, so with Sonnet it's about 1-5 cents per query.

---

## Useful Commands

**Re-deploy after code changes:**
```bash
gcloud run deploy geolens --source . --region asia-south1
```

**View logs:**
```bash
gcloud run services logs read geolens --region asia-south1
```

**Check service status:**
```bash
gcloud run services describe geolens --region asia-south1
```

**Update API key without re-deploying:**
```bash
gcloud run services update geolens \
  --region asia-south1 \
  --set-env-vars "ANTHROPIC_API_KEY=sk-ant-NEW_KEY_HERE"
```

**Delete everything (stop costs):**
```bash
gcloud run services delete geolens --region asia-south1
```

---

## Testing Locally Before Deploying

If you want to test on your own computer first:

```bash
# Terminal 1: Start backend
cd backend
npm install
ANTHROPIC_API_KEY=sk-ant-your-key node server.js

# Terminal 2: Start frontend
cd frontend
npm install
npm start
```

This opens the app at http://localhost:3000 with the backend at http://localhost:8080.

---

## Custom Domain (Optional)

If you want a custom domain like `geolens.yourdomain.com`:

1. Go to Cloud Run in Google Console
2. Click your `geolens` service
3. Go to **"Custom Domains"** tab
4. Click **"Add Mapping"**
5. Follow the DNS verification steps

---

## Troubleshooting

| Problem                          | Solution                                          |
|----------------------------------|---------------------------------------------------|
| "Permission denied" on deploy    | Run `gcloud auth login` again                     |
| "API not enabled" error          | Run the `gcloud services enable` commands (Step 4)|
| App loads but analysis fails     | Check your ANTHROPIC_API_KEY is correct            |
| Slow cold starts                 | Set `--min-instances 1` (costs ~$5/month)         |
| 429 rate limit error             | Wait 1 minute (built-in rate limiter)             |
| Build fails                      | Check Docker is building correctly with logs       |

---

## Security Features Built In

- **API key hidden** — Never sent to the browser, stored as environment variable
- **Rate limiting** — 20 requests/minute per IP to prevent abuse
- **Input validation** — Rejects malformed requests
- **Token cap** — max_tokens capped at 4096 to prevent cost spikes
- **HTTPS** — Automatic SSL from Google Cloud Run
