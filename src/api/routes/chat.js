import { Router } from 'express';
import { GoogleGenAI } from '@google/genai';
import { searchChunks } from '../../retrieval/search.js';
import { logConversation, updateFeedback } from '../../db/conversations.js';
import config from '../../config/index.js';

const router = Router();
const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });

const SYSTEM_PROMPT = `You are a helpful customer support AI for Acme Cloud.
You answer questions based ONLY on the provided context below.
Rules:
1. If the answer is not in the context, or if the user explicitly asks to speak to a human/agent, you MUST output the exact token: [ESCALATE]
2. Do not use outside knowledge.
3. Keep your answers concise and polite.
4. When you provide an answer, cite the source filename (e.g., "[getting-started.md]").`;

router.post('/', async (req, res) => {
  try {
    const { message, session_id } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const chunks = await searchChunks(message, 3);
    
    let contextText = '';
    if (chunks && chunks.length > 0) {
      contextText = chunks.map((c, i) => `Context ${i + 1} (Source: ${c.metadata.source}):\n${c.content}`).join('\n\n');
    }

    const fullPrompt = `${SYSTEM_PROMPT}\n\n=== RELEVANT CONTEXT ===\n${contextText || 'No context found.'}\n\n=== USER MESSAGE ===\n${message}`;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3.6-flash',
      contents: fullPrompt
    });

    let fullAiResponse = '';

    for await (const chunk of responseStream) {
      if (chunk.text) {
        fullAiResponse += chunk.text;
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }

    const isEscalated = fullAiResponse.includes('[ESCALATE]');
    if (isEscalated) {
      // Mock Webhook Trigger
      console.log(`🔔 WEBHOOK TRIGGERED: Human handoff requested for session ${session_id || 'anonymous'}`);
    }

    // Save to database
    const conversationId = await logConversation(session_id || 'anonymous', message, fullAiResponse, isEscalated);

    res.write(`data: ${JSON.stringify({ conversationId, isEscalated })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();

  } catch (error) {
    console.error('Chat error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to process request' });
    } else {
      res.write(`data: ${JSON.stringify({ error: 'An error occurred during generation.' })}\n\n`);
      res.end();
    }
  }
});

// Feedback Endpoint
router.post('/feedback', async (req, res) => {
  try {
    const { conversation_id, score } = req.body;
    if (!conversation_id || score === undefined) {
      return res.status(400).json({ error: 'conversation_id and score are required' });
    }
    
    // Validate score is 1 (thumbs up) or -1 (thumbs down)
    if (![1, -1].includes(score)) {
      return res.status(400).json({ error: 'score must be 1 or -1' });
    }

    await updateFeedback(conversation_id, score);
    res.json({ success: true });
  } catch (error) {
    console.error('Feedback error:', error);
    res.status(500).json({ error: 'Failed to update feedback' });
  }
});

export default router;
