const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8080;

// ─── OpenRouter API key (FREE from openrouter.ai — any Gmail works) ───
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

if (!OPENROUTER_API_KEY) {
  console.error("⚠️  OPENROUTER_API_KEY environment variable is required!");
  console.error("   Get your FREE key from: https://openrouter.ai/settings/keys");
  process.exit(1);
}

// ─── Model ───
// Free models (add :free suffix):
//   "meta-llama/llama-3.3-70b-instruct:free"   — Best quality, GPT-4 level
//   "deepseek/deepseek-chat-v3-0324:free"       — Very capable
//   "openrouter/free"                            — Auto-picks best available free model
const MODEL = process.env.MODEL || "meta-llama/llama-3.3-70b-instruct:free";

// ─── Middleware ───
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// ─── Rate limiting ───
const rateLimiter = {};
const RATE_LIMIT = 18;
const RATE_WINDOW = 60 * 1000;

function checkRateLimit(ip) {
  const now = Date.now();
  if (!rateLimiter[ip] || now - rateLimiter[ip].start > RATE_WINDOW) {
    rateLimiter[ip] = { start: now, count: 1 };
    return true;
  }
  rateLimiter[ip].count++;
  return rateLimiter[ip].count <= RATE_LIMIT;
}

setInterval(() => {
  const now = Date.now();
  for (const ip in rateLimiter) {
    if (now - rateLimiter[ip].start > RATE_WINDOW * 2) delete rateLimiter[ip];
  }
}, 5 * 60 * 1000);

// ─── API Proxy Endpoint ───
app.post("/api/analyze", async (req, res) => {
  const clientIP = req.ip || req.connection.remoteAddress;

  if (!checkRateLimit(clientIP)) {
    return res.status(429).json({
      error: { message: "Too many requests. Please wait a minute and try again." }
    });
  }

  const { system, messages, max_tokens } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({
      error: { message: "Invalid request: messages array is required." }
    });
  }

  const safeMaxTokens = Math.min(max_tokens || 4000, 8000);

  try {
    // ─── OpenRouter uses OpenAI-compatible format ───
    const orMessages = [];
    if (system) {
      orMessages.push({ role: "system", content: system });
    }
    orMessages.push(...messages);

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": "https://geolens.app",
        "X-Title": "GeoLens",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: orMessages,
        max_tokens: safeMaxTokens,
        temperature: 0.3,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenRouter API error:", JSON.stringify(data));
      const errMsg = data.error?.message || "API request failed.";
      return res.status(response.status).json({ error: { message: errMsg } });
    }

    // ─── Convert OpenAI format → Anthropic-like format ───
    const anthropicFormat = {
      content: (data.choices || []).map(choice => ({
        type: "text",
        text: choice.message?.content || "",
      })),
    };

    res.json(anthropicFormat);
  } catch (err) {
    console.error("Server error:", err.message);
    res.status(500).json({
      error: { message: "Server error. Please try again." }
    });
  }
});

// ─── Health check ───
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    model: MODEL,
    provider: "OpenRouter",
    timestamp: new Date().toISOString(),
  });
});

// ─── Serve React frontend ───
app.use(express.static(path.join(__dirname, "public")));
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`🌍 GeoLens server running on port ${PORT}`);
  console.log(`🤖 Using model: ${MODEL}`);
  console.log(`🔗 Provider: OpenRouter (free tier)`);
});
