# NVIDIA Nemotron Chatbot

This version replaces Gemini with NVIDIA Nemotron through NVIDIA's OpenAI-compatible API.

## 1. Install dependencies

```bash
npm install
```

## 2. Create `.env`

Copy `.env.example` to `.env` and replace the placeholder with your NVIDIA API key:

```env
NVIDIA_API_KEY=your_real_nvidia_api_key
PORT=3000
```

Never commit `.env` or expose the NVIDIA API key in frontend JavaScript.

## 3. Run

```bash
npm start
```

The backend exposes:

`POST /chat`

Request:

```json
{"message":"Hello"}
```

Response:

```json
{"reply":"Hello! How can I help?"}
```

The existing frontend can continue using the same `/chat` request format.
