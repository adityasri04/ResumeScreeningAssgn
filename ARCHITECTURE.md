# Architecture Overview

## System Architecture

```
┌─────────────────┐
│   React Frontend │
│   (Port 3000)    │
└────────┬─────────┘
         │ HTTP/REST
         │
┌────────▼─────────┐
│  Express Backend │
│   (Port 3001)    │
└────────┬─────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌──▼──────┐
│ OpenAI│ │ ChromaDB│
│  API  │ │ (Vector)│
└───────┘ └─────────┘
```

## Component Architecture

### Backend Components

#### 1. PDF Parser (`src/utils/pdfParser.ts`)
- **Responsibility**: Extract text from PDF and TXT files
- **Dependencies**: `pdf-parse` library
- **Output**: Plain text string

#### 2. LLM Service (`src/services/llmService.ts`)
- **Responsibility**: 
  - Extract structured data from resumes
  - Analyze resume-job description match
  - Generate answers to questions
- **Dependencies**: OpenAI API
- **Models Used**:
  - `gpt-4o-mini`: For text extraction and analysis
  - `text-embedding-3-small`: For embeddings (via RAG Service)

#### 3. RAG Service (`src/services/ragService.ts`)
- **Responsibility**: Implement RAG pipeline
- **Components**:
  - **Document Chunking**: Split documents into ~500 char chunks
  - **Embedding Generation**: Convert chunks to vectors
  - **Vector Storage**: Store embeddings in ChromaDB or in-memory
  - **Semantic Search**: Retrieve relevant chunks for queries
- **Flow**:
  1. Document → Chunks
  2. Chunks → Embeddings
  3. Embeddings → Vector DB
  4. Query → Embedding → Search → Retrieve Top K
  5. Retrieved chunks → LLM

#### 4. Upload Routes (`src/routes/upload.ts`)
- **Endpoints**:
  - `POST /api/upload/resume`: Upload and process resume
  - `POST /api/upload/job-description`: Upload and analyze match
  - `GET /api/upload/analysis/:sessionId`: Get analysis results
- **Session Management**: Maintains session state per user

#### 5. Chat Routes (`src/routes/chat.ts`)
- **Endpoints**:
  - `POST /api/chat/message`: Send question, get RAG-powered answer
  - `GET /api/chat/history/:sessionId`: Get conversation history
  - `DELETE /api/chat/history/:sessionId`: Clear history

### Frontend Components

#### 1. FileUpload Component
- Handles file selection and upload
- Shows upload progress
- Displays uploaded file name

#### 2. MatchAnalysis Component
- Displays match score with visual progress bar
- Shows strengths, gaps, and insights
- Color-coded for easy understanding

#### 3. ChatInterface Component
- Interactive chat UI
- Sends questions to backend
- Displays conversation history
- Auto-scrolls to latest message

## Data Flow

### Resume Upload Flow
```
User uploads resume
  ↓
PDF Parser extracts text
  ↓
LLM Service extracts structured data (skills, experience, etc.)
  ↓
RAG Service chunks document and generates embeddings
  ↓
Embeddings stored in Vector DB
  ↓
Response sent to frontend with resume data
```

### Job Description Upload Flow
```
User uploads job description
  ↓
PDF Parser extracts text
  ↓
RAG Service chunks and stores embeddings
  ↓
LLM Service analyzes match (resume vs JD)
  ↓
Match analysis returned (score, strengths, gaps, insights)
```

### Chat Flow (RAG)
```
User asks question
  ↓
RAG Service converts question to embedding
  ↓
Vector DB search for similar resume chunks
  ↓
Retrieve top 5 relevant chunks
  ↓
LLM Service generates answer using:
  - Retrieved chunks (context)
  - User question
  - Conversation history
  ↓
Answer returned to user
```

## RAG Implementation Details

### Why RAG?
- **Efficiency**: Don't send entire resume to LLM for each question
- **Accuracy**: Retrieve only relevant sections
- **Cost**: Reduce token usage
- **Scalability**: Handle large documents efficiently

### Chunking Strategy
- Split by paragraphs
- Target size: ~500 characters
- Preserve context within chunks
- Detect section types (skills, experience, education)

### Embedding Model
- **Model**: `text-embedding-3-small`
- **Dimensions**: 1536
- **Use Case**: Semantic similarity search

### Vector Storage
- **Primary**: ChromaDB (persistent, scalable)
- **Fallback**: In-memory Map (for development/testing)
- **Search Method**: Cosine similarity

### Retrieval Strategy
- Convert query to embedding
- Search vector DB for similar chunks
- Retrieve top K (default: 5) chunks
- Filter by document type (resume only for chat)

## Session Management

- Each user session gets a unique session ID
- Session stores:
  - Resume ID and text
  - Resume structured data
  - Job description ID and text
  - Match analysis results
- Chat history maintained per session
- Sessions are in-memory (can be extended to Redis/DB)

## Error Handling

- File upload errors: Return 400 with error message
- PDF parsing errors: Catch and return user-friendly message
- LLM API errors: Fallback to default responses
- Vector DB errors: Fallback to in-memory storage
- Network errors: Frontend displays error messages

## Security Considerations

- File size limits (10MB)
- File type validation (PDF, TXT only)
- API key stored in environment variables
- CORS configured for frontend origin
- Input sanitization for chat messages

## Performance Optimizations

- Chunking reduces token usage
- Vector search is faster than full-text search
- Conversation history limited to last 10 messages
- Embeddings cached per document
- Async/await for non-blocking operations

## Future Enhancements

- Persistent vector database (PostgreSQL with pgvector)
- User authentication
- Database storage for sessions
- Batch processing for multiple resumes
- Export analysis reports
- Integration with ATS systems

