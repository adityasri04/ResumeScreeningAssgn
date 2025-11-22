import express, { Request, Response } from 'express';
import { RAGService } from '../services/ragService';
import { LLMService } from '../services/llmService';

const router = express.Router();
const ragService = new RAGService();
const llmService = new LLMService();

// Store conversation history per session
const conversations = new Map<string, Array<{ role: 'user' | 'assistant'; content: string }>>();

router.post('/message', async (req: Request, res: Response) => {
  try {
    const { question, sessionId } = req.body;
    
    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }
    
    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }
    
    // Retrieve relevant chunks using RAG
    const relevantChunks = await ragService.retrieveRelevantChunks(question, 5);
    const context = relevantChunks.map(chunk => chunk.text);
    
    // Get conversation history
    if (!conversations.has(sessionId)) {
      conversations.set(sessionId, []);
    }
    const history = conversations.get(sessionId)!;
    
    // Generate answer using LLM with RAG context
    const answer = await llmService.answerQuestion(question, context, history);
    
    // Update conversation history
    history.push({ role: 'user', content: question });
    history.push({ role: 'assistant', content: answer });
    
    // Keep only last 10 messages
    if (history.length > 10) {
      conversations.set(sessionId, history.slice(-10));
    }
    
    res.json({
      success: true,
      answer,
      relevantChunks: relevantChunks.map(chunk => ({
        text: chunk.text.substring(0, 200) + '...',
        section: chunk.metadata.section,
      })),
    });
  } catch (error) {
    console.error('Error processing chat message:', error);
    res.status(500).json({
      error: 'Failed to process chat message',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

router.get('/history/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const history = conversations.get(sessionId) || [];
    
    res.json({
      success: true,
      history,
    });
  } catch (error) {
    console.error('Error fetching chat history:', error);
    res.status(500).json({
      error: 'Failed to fetch chat history',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

router.delete('/history/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    conversations.delete(sessionId);
    
    res.json({
      success: true,
      message: 'Chat history cleared',
    });
  } catch (error) {
    console.error('Error clearing chat history:', error);
    res.status(500).json({
      error: 'Failed to clear chat history',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;

