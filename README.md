# AI Public Speaking Coach

An AI-powered public speaking coach built with Cloudflare Agents SDK and React (Vite). This application evaluates user speeches and provides feedback on clarity, confidence, conciseness, and filler words.

## Architecture Diagram (Text-based)

```text
[ User Browser ]
      |
      | 1. Connects via WebSockets / User inputs speech via Voice (Web Speech API) or Text
      v
[ Cloudflare Pages (Frontend) ] -- Hosts the React/Vite UI
      |
      | 2. API calls / WebSocket connection routed to backend Agent
      v
[ Cloudflare Workers (Backend) ]
      |
      | 3. RouteAgentRequest handles message and state
      v
[ CoachAgent (Durable Object) ] <--> [ Built-in Agent SQLite Storage for Memory ]
      |
      | 4. Contextual memory and system prompt sent to AI
      v
[ Cloudflare Workers AI ] -- Evaluates via LLaMa 3 (e.g. @cf/meta/llama-3.3-70b-instruct-fp8-fast)
```

## Setup Instructions

### Prerequisites
- Node.js > 18
- NPM or another package manager
- Cloudflare Wrangler CLI (`npm i -g wrangler`)

### Local Development
From the root of this monorepo project:

```bash
# Install dependencies for both modules
npm install

# Start the frontend and backend simultaneously (using workspaces)
npm run dev
```

The frontend will run on `http://localhost:5173` and proxy requests to the local Agent emulator running on port `8787`.

### Deployment

Deploying is split into two parts: deploying the backend Agent (Durable Object) and the frontend application (Pages).

1. Deploy the backend:
```bash
cd server
npm run deploy
```

2. Deploy the frontend:
```bash
cd ../app
npm run build
wrangler pages deploy dist --project-name cf-ai-coach
```

## Example Usage
1. Open the application in your browser.
2. Click the microphone icon to begin dictating a speech using the Web Speech API.
3. Speak normally, perhaps purposely using "um" and "ah" to test the system.
4. Stop the microphone and click "Send".
5. The Cloudflare Agent processes the message, recalls previous context using its Durable Object memory, and streams back real-time feedback covering clarity, conciseness, confidence, and filler text.
