import { ChromaClient } from 'chromadb';
import OpenAI from 'openai';
import { v4 as uuidv4 } from 'uuid';
import { DocumentChunk } from '../types';

if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
  console.warn('⚠️  WARNING: OPENAI_API_KEY is not set or is using placeholder value.');
  console.warn('⚠️  Please set a valid OpenAI API key in backend/.env file.');
}

const openai = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here'
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  : null;

export class RAGService {
  private client: ChromaClient;
  private collection: any;
  private collectionName: string;
  private documentId: string | null = null;

  constructor() {
    // Initialize ChromaDB client (will fallback to in-memory if unavailable)
    try {
      this.client = new ChromaClient({
        path: process.env.CHROMA_HOST || 'http://localhost:8000',
      });
    } catch (error) {
      console.warn('ChromaDB client initialization failed, will use in-memory storage');
      this.client = null as any;
    }
    this.collectionName = 'resume_chunks';
  }

  async initializeCollection(): Promise<void> {
    if (!this.client) {
      this.collection = null;
      return;
    }
    
    try {
      // Try to get existing collection
      this.collection = await this.client.getOrCreateCollection({
        name: this.collectionName,
      });
      console.log('ChromaDB collection initialized successfully');
    } catch (error) {
      // If connection fails, use in-memory collection
      console.warn('ChromaDB connection failed, using in-memory storage:', error instanceof Error ? error.message : 'Unknown error');
      this.collection = null;
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    if (!openai) {
      throw new Error('OpenAI API key is not configured. Please set OPENAI_API_KEY in backend/.env file.');
    }
    
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: text,
    });

    return response.data[0].embedding;
  }

  async chunkDocument(
    text: string,
    type: 'resume' | 'job_description',
    documentId: string
  ): Promise<DocumentChunk[]> {
    // Simple chunking strategy: split by paragraphs and combine into ~500 char chunks
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    const chunks: DocumentChunk[] = [];
    let currentChunk = '';
    let chunkIndex = 0;

    for (const paragraph of paragraphs) {
      if (currentChunk.length + paragraph.length > 500 && currentChunk.length > 0) {
        chunks.push({
          id: `${documentId}_chunk_${chunkIndex}`,
          text: currentChunk.trim(),
          metadata: {
            type,
            section: this.detectSection(currentChunk),
            documentId,
          },
        });
        currentChunk = paragraph;
        chunkIndex++;
      } else {
        currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
      }
    }

    if (currentChunk.trim().length > 0) {
      chunks.push({
        id: `${documentId}_chunk_${chunkIndex}`,
        text: currentChunk.trim(),
        metadata: {
          type,
          section: this.detectSection(currentChunk),
          documentId,
        },
      });
    }

    return chunks;
  }

  private detectSection(text: string): string {
    const lowerText = text.toLowerCase();
    if (lowerText.includes('skill') || lowerText.includes('technology')) return 'skills';
    if (lowerText.includes('experience') || lowerText.includes('work') || lowerText.includes('employment')) return 'experience';
    if (lowerText.includes('education') || lowerText.includes('degree') || lowerText.includes('university')) return 'education';
    if (lowerText.includes('summary') || lowerText.includes('objective') || lowerText.includes('about')) return 'summary';
    return 'other';
  }

  async storeDocument(
    text: string,
    type: 'resume' | 'job_description',
    documentId: string
  ): Promise<void> {
    this.documentId = documentId;
    const chunks = await this.chunkDocument(text, type, documentId);

    if (!this.collection) {
      // In-memory storage fallback (store in a simple map)
      if (!(global as any).ragStorage) {
        (global as any).ragStorage = new Map();
      }
      for (const chunk of chunks) {
        const embedding = await this.generateEmbedding(chunk.text);
        (global as any).ragStorage.set(chunk.id, {
          ...chunk,
          embedding,
        });
      }
      return;
    }

    // Store in ChromaDB
    const embeddings: number[][] = [];
    const ids: string[] = [];
    const documents: string[] = [];
    const metadatas: any[] = [];

    for (const chunk of chunks) {
      const embedding = await this.generateEmbedding(chunk.text);
      embeddings.push(embedding);
      ids.push(chunk.id);
      documents.push(chunk.text);
      metadatas.push(chunk.metadata);
    }

    await this.collection.add({
      ids,
      embeddings,
      documents,
      metadatas,
    });
  }

  async retrieveRelevantChunks(query: string, limit: number = 5): Promise<DocumentChunk[]> {
    const queryEmbedding = await this.generateEmbedding(query);

    if (!this.collection) {
      // In-memory search
      if (!(global as any).ragStorage) {
        return [];
      }

      const storage = (global as any).ragStorage;
      const results: Array<{ chunk: DocumentChunk; similarity: number }> = [];

      for (const [id, data] of storage.entries()) {
        if (data.metadata.type === 'resume') {
          const similarity = this.cosineSimilarity(queryEmbedding, data.embedding);
          results.push({ chunk: data, similarity });
        }
      }

      results.sort((a, b) => b.similarity - a.similarity);
      return results.slice(0, limit).map(r => r.chunk);
    }

    // ChromaDB search
    const results = await this.collection.query({
      queryEmbeddings: [queryEmbedding],
      nResults: limit,
      where: { type: 'resume' },
    });

    const chunks: DocumentChunk[] = [];
    if (results.ids && results.ids[0]) {
      for (let i = 0; i < results.ids[0].length; i++) {
        chunks.push({
          id: results.ids[0][i],
          text: results.documents[0][i],
          metadata: results.metadatas[0][i],
        });
      }
    }

    return chunks;
  }

  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  async clearDocument(documentId: string): Promise<void> {
    if (!this.collection) {
      if ((global as any).ragStorage) {
        const storage = (global as any).ragStorage;
        for (const [id, data] of storage.entries()) {
          if (data.metadata.documentId === documentId) {
            storage.delete(id);
          }
        }
      }
      return;
    }

    // Clear from ChromaDB
    const allData = await this.collection.get({
      where: { documentId },
    });

    if (allData.ids && allData.ids.length > 0) {
      await this.collection.delete({
        ids: allData.ids,
      });
    }
  }
}

