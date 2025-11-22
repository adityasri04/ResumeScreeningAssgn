import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import { parseDocument } from '../utils/pdfParser';
import { LLMService } from '../services/llmService';
import { RAGService } from '../services/ragService';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();
const llmService = new LLMService();
const ragService = new RAGService();

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

// Store current session data
interface SessionData {
  resumeId: string | null;
  resumeText: string | null;
  resumeData: any;
  jobDescriptionId: string | null;
  jobDescriptionText: string | null;
  matchAnalysis: any;
}

const sessions = new Map<string, SessionData>();

// Initialize RAG service
ragService.initializeCollection().catch(console.error);

router.post('/resume', upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const sessionId = req.headers['x-session-id'] as string || uuidv4();
    
    // Parse document (pass original filename to help detect file type)
    const text = await parseDocument(req.file.path, req.file.originalname);
    
    // Extract resume data using LLM
    const resumeData = await llmService.extractResumeInfo(text);
    
    // Store in RAG
    const resumeId = uuidv4();
    await ragService.storeDocument(text, 'resume', resumeId);
    
    // Store session data
    if (!sessions.has(sessionId)) {
      sessions.set(sessionId, {
        resumeId: null,
        resumeText: null,
        resumeData: null,
        jobDescriptionId: null,
        jobDescriptionText: null,
        matchAnalysis: null,
      });
    }
    
    const session = sessions.get(sessionId)!;
    session.resumeId = resumeId;
    session.resumeText = text;
    session.resumeData = resumeData;
    
    // Clean up uploaded file
    await fs.unlink(req.file.path);
    
    res.json({
      success: true,
      sessionId,
      resumeData,
      message: 'Resume uploaded and processed successfully',
    });
  } catch (error) {
    console.error('Error uploading resume:', error);
    
    // Provide more helpful error message for missing API key
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    if (errorMessage.includes('OpenAI API key')) {
      return res.status(400).json({
        error: 'OpenAI API key not configured',
        message: 'Please set your OPENAI_API_KEY in backend/.env file. Get your API key from https://platform.openai.com/api-keys',
        details: errorMessage,
      });
    }
    
    res.status(500).json({
      error: 'Failed to process resume',
      message: errorMessage,
    });
  }
});

router.post('/job-description', upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const sessionId = req.headers['x-session-id'] as string || uuidv4();
    
    // Parse document (pass original filename to help detect file type)
    const text = await parseDocument(req.file.path, req.file.originalname);
    
    // Store in RAG
    const jobDescriptionId = uuidv4();
    await ragService.storeDocument(text, 'job_description', jobDescriptionId);
    
    // Get session data
    if (!sessions.has(sessionId)) {
      return res.status(400).json({ error: 'Please upload resume first' });
    }
    
    const session = sessions.get(sessionId)!;
    
    if (!session.resumeData) {
      return res.status(400).json({ error: 'Resume data not found' });
    }
    
    // Analyze match
    const matchAnalysis = await llmService.analyzeMatch(session.resumeData, text);
    
    // Store session data
    session.jobDescriptionId = jobDescriptionId;
    session.jobDescriptionText = text;
    session.matchAnalysis = matchAnalysis;
    
    // Clean up uploaded file
    await fs.unlink(req.file.path);
    
    res.json({
      success: true,
      sessionId,
      matchAnalysis,
      message: 'Job description uploaded and analyzed',
    });
  } catch (error) {
    console.error('Error uploading job description:', error);
    
    // Provide more helpful error message for missing API key
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    if (errorMessage.includes('OpenAI API key')) {
      return res.status(400).json({
        error: 'OpenAI API key not configured',
        message: 'Please set your OPENAI_API_KEY in backend/.env file. Get your API key from https://platform.openai.com/api-keys',
        details: errorMessage,
      });
    }
    
    res.status(500).json({
      error: 'Failed to process job description',
      message: errorMessage,
    });
  }
});

router.get('/analysis/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const session = sessions.get(sessionId);
    
    if (!session || !session.matchAnalysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }
    
    res.json({
      success: true,
      resumeData: session.resumeData,
      matchAnalysis: session.matchAnalysis,
    });
  } catch (error) {
    console.error('Error fetching analysis:', error);
    res.status(500).json({
      error: 'Failed to fetch analysis',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;

