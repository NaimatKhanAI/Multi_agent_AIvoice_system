FROM node:22-bookworm-slim AS base

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ffmpeg \
    python3 \
    python3-pip \
    python3-venv \
    espeak-ng \
    curl \
  && python3 -m venv /opt/voice \
  && /opt/voice/bin/pip install --no-cache-dir --upgrade pip \
  && /opt/voice/bin/pip install --no-cache-dir openai-whisper piper-tts \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*

ENV PATH="/opt/voice/bin:${PATH}"

FROM base AS deps
COPY package*.json ./
RUN npm install

FROM deps AS builder
COPY . .
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.ts ./next.config.ts

EXPOSE 3000
CMD ["npm", "run", "start"]
