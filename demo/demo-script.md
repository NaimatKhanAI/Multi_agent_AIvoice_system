# Demo Script

Pitch line:

> An AI-powered multi-agent voice assistant that remembers users, researches information in real time, and helps manage smart-city power outage events through natural voice conversations.

Try these prompts:

1. "Remember that I prefer short operational summaries with action items."
2. "Research current best practices for communicating city power outages."
3. "Simulate a transformer failure near a hospital corridor and recommend what the city should do."
4. "What do you remember about how I like incident summaries?"
5. "Analyze the active outage reports and prioritize crews."

Judge-facing talking points:

- Voice layer uses Whisper for speech-to-text and Piper for open-source text-to-speech.
- Orchestrator routes each request to specialist agents.
- LLM layer defaults to OpenAI API to avoid local model storage; Ollama remains optional.
- Research Agent uses a local fallback by default; live search can be enabled later with SearxNG.
- Memory Agent persists and recalls chat context in MySQL.
- Smart City Power Outage Agent turns the demo into a civic operations use case, not only a chatbot.
