import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();

app.use(cors());
app.use(express.json({ limit: '64kb' }));

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Serve ONLY the frontend page. express.static(__dirname) also served
// server.js, package.json and every other file in the repo folder.
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/health', (req, res) => {
  res.json({ ok: true, nvidiaConfigured: Boolean(process.env.NVIDIA_API_KEY) });
});

const openai = process.env.NVIDIA_API_KEY
  ? new OpenAI({
      apiKey: process.env.NVIDIA_API_KEY,
      baseURL: 'https://integrate.api.nvidia.com/v1',
    })
  : null;

const MODEL = 'nvidia/nemotron-3.5-lightning-30b-a3b';

const SYSTEM_PROMPT = `You are a helpful, friendly assistant powered by NVIDIA Nemotron.
Answer clearly and concisely. If you don't know something, say so.`;

// Only user/assistant turns with plain string content may come from the
// client — no client-supplied system messages, no unbounded history.
function cleanHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (m) =>
        m &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.length <= 4000
    )
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content }));
}

app.post('/chat', async (req, res) => {
  const { message, history } = req.body || {};

  if (!message || typeof message !== 'string' || message.length > 4000) {
    return res.status(400).json({
      error: 'Field "message" (string, max 4000 characters) is required.'
    });
  }
  if (!openai) {
    return res.status(500).json({ error: 'Server is missing its NVIDIA_API_KEY.' });
  }

  try {
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...cleanHistory(history),
        { role: 'user', content: message }
      ],
      temperature: 1,
      top_p: 0.95,
      max_tokens: 4096,
      chat_template_kwargs: {
        enable_thinking: false
      }
    });

    const reply =
      completion.choices[0]?.message?.content?.trim() || '';

    res.json({ reply });

  } catch (err) {
    console.error(
      'Nemotron API error:',
      err?.status,
      err?.message
    );

    res.status(502).json({
      error: 'Failed to get a response from the model.'
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Nemotron chatbot backend running on port ${PORT}`);
});
