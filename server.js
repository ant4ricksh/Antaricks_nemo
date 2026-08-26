import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();

app.use(cors());
app.use(express.json());

// Get the current folder
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve index.html and other frontend files
app.use(express.static(__dirname));

const openai = new OpenAI({
  apiKey: process.env.NVIDIA_API_KEY,
  baseURL: 'https://integrate.api.nvidia.com/v1',
});

const MODEL = 'nvidia/nemotron-3.5-lightning-30b-a3b';

const SYSTEM_PROMPT = `You are a helpful, friendly assistant powered by NVIDIA Nemotron.
Answer clearly and concisely. If you don't know something, say so.`;

app.post('/chat', async (req, res) => {
  const { message, history } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({
      error: 'Field "message" (string) is required.'
    });
  }

  try {
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...(Array.isArray(history) ? history : []),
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