# CivicVoice AI

An AI-powered multi-agent voice assistant that remembers users, researches information in real time, and helps manage smart-city power outage events through natural voice conversations.

## What It Includes

- Next.js frontend with voice input, chat history, dark mode, streaming responses, and outage operations panels.
- Node.js agent backend with an Orchestrator Agent, Research Agent, Memory Agent, and Smart City Power Outage Agent.
- Whisper STT support through the local `whisper` CLI.
- Piper TTS support through the local `piper` CLI.
- OpenAI API LLM integration by default for zero local model storage.
- Optional Ollama fallback for fully local reasoning.
- MySQL/XAMPP for durable memories and outage reports.
- Optional SearxNG and ChromaDB hooks can be re-enabled, but the default MVP uses MySQL only for storage.
- Docker Compose for the app, using your existing XAMPP MySQL on the host.

## Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:3000`.

## Full Docker Stack

```bash
docker compose up --build
```

Set your OpenAI API key:

```bash
set OPENAI_API_KEY=your_api_key_here
```

Seed demo data:

```bash
npm run seed
```

The app runs at `http://localhost:3000`.

## Voice Setup

The Dockerfile installs open-source Whisper and Piper Python packages. Whisper can run immediately, though the first transcription downloads the selected model.

For Piper, place a voice model in `./voices`, for example:

```bash
mkdir voices
# Download an open Piper voice from the Piper voices repository:
# https://huggingface.co/rhasspy/piper-voices
```

Set `PIPER_VOICE_PATH` in `.env` or `docker-compose.yml` to the `.onnx` voice file. If Piper or Whisper is unavailable during a demo, the app keeps running and reports the missing service instead of crashing.

## Low Storage LLM

The default provider is OpenAI API, which uses no local model storage:

```env
LLM_PROVIDER="openai"
OPENAI_API_KEY="your_api_key_here"
OPENAI_MODEL="gpt-5.4-mini"
```

This requires an OpenAI API key and usage may be billed by OpenAI. If you want a fully local free mode later, set `LLM_PROVIDER="ollama"` and use a small local model such as `qwen2.5:0.5b`.

Groq is also supported:

```env
LLM_PROVIDER="groq"
GROQ_API_KEY="gsk_..."
GROQ_MODEL="llama-3.1-8b-instant"
```

## Agent Design

- Orchestrator Agent: classifies the request and composes one answer from specialist outputs.
- Research Agent: uses a local fallback by default; set `ENABLE_WEB_SEARCH=true` and run SearxNG if live web research is needed.
- Memory Agent: stores and recalls conversations through MySQL.
- Power Outage Agent: simulates failures, scores risk, analyzes active outage reports, and recommends response actions.

## MySQL Only Mode

The default `.env` uses MySQL/XAMPP only:

```env
ENABLE_CHROMA="false"
ENABLE_WEB_SEARCH="false"
MYSQL_HOST="127.0.0.1"
MYSQL_PORT="3306"
MYSQL_USER="root"
MYSQL_PASSWORD=""
MYSQL_DATABASE="civicvoice"
```

This keeps the demo lighter: no ChromaDB and no SearxNG container are required. The app still keeps memory, outage reports, OpenAI reasoning, Whisper STT, and Piper TTS.

See [docs/architecture.md](docs/architecture.md) for Mermaid diagrams.

## Useful Prompts

- "Research current best practices for communicating city power outages."
- "Simulate a transformer failure near a hospital corridor."
- "Analyze active outage reports and prioritize crews."
- "Remember that I prefer concise incident summaries."
- "What do you remember about my preferences?"

## Hackathon Notes

This MVP keeps the voice and storage stack open-source. The default LLM path uses OpenAI API to avoid local model storage; use Ollama only if you want a fully local free LLM later.
