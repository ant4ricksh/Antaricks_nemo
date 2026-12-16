# Antaricks_nemo — NVIDIA Nemotron Chatbot

An AI chatbot powered by NVIDIA Nemotron, through NVIDIA's OpenAI-compatible API.

This version replaces Gemini with Nemotron. The backend is Express, it serves the web frontend, and it answers through one endpoint: `POST /chat`.

## Model

- **Model:** `nvidia/nemotron-3.5-lightning-30b-a3b`
- **API:** `https://integrate.api.nvidia.com/v1` (OpenAI-compatible)
- **Backend:** Node.js + Express + `openai` client, `cors`, `dotenv`

## API

`POST /chat`

Request:

```json
{ "message": "Hello" }
```

Response:

```json
{ "reply": "Hello! How can I help?" }
```

`message` is required. `history` can be sent along with it. The frontend uses the same `/chat` request format as the Gemini version.

## Run it

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file with your NVIDIA API key:

```env
NVIDIA_API_KEY=your-key-here
PORT=3000
```

3. Start it:

```bash
npm start
```

Then open the frontend served by the same server.

## Security

Never commit `.env`, and never put the NVIDIA API key in frontend JavaScript. The key stays on the server only.

## License

MIT — see [LICENSE](LICENSE).
