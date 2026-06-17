# Architecture

## System Overview

```mermaid
flowchart LR
  User["User voice or text"] --> UI["Next.js UI"]
  UI --> ChatAPI["/api/chat SSE"]
  UI --> STT["/api/voice/stt"]
  UI --> TTS["/api/voice/tts"]
  STT --> Whisper["Whisper CLI"]
  TTS --> Piper["Piper CLI"]
  ChatAPI --> Orchestrator["Orchestrator Agent"]
  Orchestrator --> Memory["Memory Agent"]
  Orchestrator --> Research["Research Agent"]
  Orchestrator --> Outage["Smart City Power Outage Agent"]
  Orchestrator --> LLM["OpenAI API or optional Ollama"]
  Memory --> MySQL["MySQL / XAMPP"]
  Research --> Local["Local fallback knowledge"]
  Outage --> MySQL
  LLM --> Orchestrator
  Orchestrator --> ChatAPI
  ChatAPI --> UI
```

## Agent Routing

```mermaid
sequenceDiagram
  participant U as User
  participant UI as Next.js UI
  participant O as Orchestrator
  participant M as Memory Agent
  participant R as Research Agent
  participant P as Power Outage Agent
  participant L as LLM Provider

  U->>UI: Speaks or types request
  UI->>O: Chat history
  O->>M: Recall relevant context
  alt Research keywords
    O->>R: Use local fallback or optional web search
  end
  alt Outage or grid keywords
    O->>P: Simulate or analyze outage reports
  end
  O->>L: Compose final answer from agent outputs
  O-->>UI: Streaming response and agent metadata
```

## Data Flow

```mermaid
flowchart TD
  A["Voice input"] --> B["Whisper transcript"]
  B --> C["User message"]
  C --> D["Intent routing"]
  D --> E["Memory recall"]
  D --> F["Research fallback or optional web search"]
  D --> G["Outage analytics"]
  E --> H["LLM synthesis"]
  F --> H
  G --> H
  H --> I["Streaming assistant reply"]
  I --> J["Piper audio response"]
  I --> K["MySQL conversation memory"]
  K --> L["MySQL text recall"]
```
