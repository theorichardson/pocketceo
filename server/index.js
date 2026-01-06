import express from 'express';
import cors from 'cors';
import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import {
  buildLearnMorePrompt,
  buildSimulatePathsPrompt,
  buildConsultTeamPrompt
} from './prompts.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Middleware
app.use(cors());
app.use(express.json());

/**
 * Build prompt based on action type
 */
function buildPrompt(action, scenario, gameState) {
  switch (action) {
    case 'learn_more':
      return buildLearnMorePrompt(scenario, gameState);
    case 'simulate_paths':
      return buildSimulatePathsPrompt(scenario, gameState);
    case 'consult_team':
      return buildConsultTeamPrompt(scenario, gameState);
    default:
      throw new Error(`Unknown action: ${action}`);
  }
}

/**
 * POST /api/deliberate
 * 
 * Request body:
 * {
 *   action: "learn_more" | "simulate_paths" | "consult_team",
 *   scenario: { id, title, description, optionA, optionB },
 *   gameState: { cash, valuation, morale, market, innovation, turn, recentDecisions }
 * }
 */
app.post('/api/deliberate', async (req, res) => {
  try {
    const { action, scenario, gameState } = req.body;

    if (!action || !scenario || !gameState) {
      return res.status(400).json({ error: 'Missing required fields: action, scenario, gameState' });
    }

    const prompt = buildPrompt(action, scenario, gameState);

    // Stream all responses via SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders(); // Send headers immediately

    try {
      const stream = await anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 800,
        stream: true,
        messages: [{ role: 'user', content: prompt }],
      });

      for await (const event of stream) {
        if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
          res.write(`data: ${JSON.stringify({ content: event.delta.text })}\n\n`);
        }
      }

      // Send done event
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (streamError) {
      console.error('Streaming error:', streamError);
      res.write(`data: ${JSON.stringify({ error: 'Streaming failed' })}\n\n`);
      res.end();
    }
  } catch (error) {
    console.error('API error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Endpoints:');
  console.log('  POST /api/deliberate - AI deliberation');
  console.log('  GET  /api/health     - Health check');
});

