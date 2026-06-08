// ─────────────────────────────────────────────
//  Joyal B Biju — Portfolio AI Proxy Server
//  Keeps your Anthropic API key server-side.
//  Deploy on Railway, Render, or any Node host.
// ─────────────────────────────────────────────

const express = require('express');
const cors    = require('cors');
const fetch   = require('node-fetch');

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// POST /chat  — called by index.html
app.post('/chat', async (req, res) => {
  const { message, history = [], systemPrompt } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'No message provided.' });
  }

  // Build messages array from history + new user message
  const messages = [
    ...history.map(h => ({ role: h.role, content: h.content })),
    { role: 'user', content: message }
  ];

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':         process.env.ANTHROPIC_API_KEY,   // set in .env / Railway env vars
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model:      'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system:     systemPrompt,
        messages
      })
    });

    const data = await response.json();

    if (data.error) {
      console.error('Anthropic API error:', data.error);
      return res.status(500).json({ error: data.error.message });
    }

    const reply = data.content?.[0]?.text || 'No response from AI.';
    res.json({ reply });

  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// Health check
app.get('/', (req, res) => res.send('Joyal-DevOps-Bot proxy is running.'));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
