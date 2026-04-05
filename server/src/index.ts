import { routeAgentRequest } from "@cloudflare/agents/shared";
import { AIChatAgent } from "@cloudflare/agents";
import { createWorkersAI } from "workers-ai-provider";
import { streamText, convertToCoreMessages } from "ai";

// Environment binding definitions
export interface Env {
  // Bind the Workers AI model
  AI: any;
  // Bind the Agent Durable Object class
  CoachAgent: DurableObjectNamespace;
}

export class CoachAgent extends AIChatAgent<Env> {
  async onChatMessage(onMessage: string, messageHistory: any[]) {
    // Use the workers-ai-provider to create an AI model interface
    const workersai = createWorkersAI({ binding: this.env.AI });
    
    // Convert Agent's internal message history format to standard Vercel AI SDK format
    const modelMessages = convertToCoreMessages(messageHistory);
    
    // Inject our System Prompt for the Public Speaking Coach behavior
    const systemPromptMessage = {
      role: 'system',
      content: `You are an expert public speaking coach. 
Your goal is to help users practice their speeches, presentations, and monologues.
When the user provides a speech transcript, analyze it rigorously based on four critical metrics:
1. Confidence: Assess the tone and word choice for self-assurance. Identify any timid phrasing.
2. Clarity: How easy is it to understand the core message? Was it articulated well?
3. Conciseness: Identify run-on sentences, redundancies, or rambling.
4. Filler Words: Carefully identify any transcribed filler words like 'um', 'ah', 'like', 'you know', 'so yeah', etc.

Provide constructive, supportive feedback focusing on these specific areas. Always be encouraging but professional.
If the user asks for a prompt to practice with, provide a random short topic to speak about (e.g. "Explain the internet to a 5-year-old").
If it's the start of the conversation, warmly introduce yourself and invite them to provide a speech or ask for a practice topic.`
    };
    
    // Place system prompt at the beginning of the messages
    const messages = [systemPromptMessage, ...modelMessages];
    
    // Stream response using Llama 3 via Workers AI
    const result = streamText({
      model: workersai("@cf/meta/llama-3.3-70b-instruct-fp8-fast"),
      // @ts-ignore
      messages: messages,
    });
    
    // Return standard stream response compatible with the chat UI hook
    return result.toDataStreamResponse();
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    // Automatically route WebSocket upgrade requests for the Agent
    // This allows the frontend useAgentChat hook to connect directly to the CoachAgent
    return (await routeAgentRequest(request, env)) || new Response("Not found", { status: 404 });
  }
}
