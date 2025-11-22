# Resume Screening Tool with RAG

An AI-powered Resume Screening Tool that uses Retrieval-Augmented Generation (RAG) to help recruiters analyze resumes and ask questions about candidates.

## 🎯 Features

- **Resume & Job Description Upload**: Upload PDF or TXT files
- **AI-Powered Analysis**: Automatic extraction of skills, experience, education, and summary
- **Match Scoring**: Calculate match percentage between resume and job description
- **Insights Display**: Shows strengths, gaps, and key insights
- **RAG-Powered Chat**: Ask questions about the candidate with context-aware responses
- **Real RAG Implementation**: Uses embeddings, vector storage, and retrieval (not just direct LLM queries)

## 🏗️ Architecture

### Backend (Node.js + Express + TypeScript)
- **PDF Parsing**: Extracts text from PDF and TXT files
- **LLM Integration**: Uses OpenAI API for text extraction and analysis
- **RAG Implementation**: 
  - Document chunking
  - Embedding generation (OpenAI text-embedding-3-small)
  - Vector storage (ChromaDB with in-memory fallback)
  - Semantic search and retrieval
  - Context-augmented generation
- **REST API**: Endpoints for upload, analysis, and chat

### Frontend (React + TypeScript + Vite)
- **File Upload Interface**: Drag-and-drop or click to upload
- **Match Score Display**: Visual representation of match percentage
- **Chat Interface**: Interactive Q&A about the candidate
- **Responsive Design**: Works on desktop and mobile

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- OpenAI API key

## 🚀 Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd jobtalk
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
OPENAI_API_KEY=your_openai_api_key_here
PORT=3001
NODE_ENV=development
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

### 4. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

The backend will run on `http://localhost:3001`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:3000`

## 📡 API Endpoints

### Upload Resume
```
POST /api/upload/resume
Content-Type: multipart/form-data
Headers: x-session-id (optional)
Body: file (PDF or TXT)
```

### Upload Job Description
```
POST /api/upload/job-description
Content-Type: multipart/form-data
Headers: x-session-id (required)
Body: file (PDF or TXT)
```

### Get Analysis
```
GET /api/upload/analysis/:sessionId
```

### Send Chat Message
```
POST /api/chat/message
Body: { question: string, sessionId: string }
```

### Get Chat History
```
GET /api/chat/history/:sessionId
```

## 🧪 Testing

1. Upload a resume (PDF or TXT) - see `samples/` folder for examples
2. Upload a job description (PDF or TXT)
3. View the match analysis
4. Ask questions in the chat interface:
   - "Does this candidate have a degree from a state university?"
   - "Can he lead a backend team?"
   - "What's his experience with PostgreSQL?"
   - "Is he eligible to work in the US?"

## 📁 Project Structure

```
jobtalk/
├── backend/
│   ├── src/
│   │   ├── services/
│   │   │   ├── llmService.ts      # OpenAI integration
│   │   │   └── ragService.ts      # RAG implementation
│   │   ├── routes/
│   │   │   ├── upload.ts          # Upload endpoints
│   │   │   └── chat.ts            # Chat endpoints
│   │   ├── utils/
│   │   │   └── pdfParser.ts       # PDF/TXT parsing
│   │   ├── types/
│   │   │   └── index.ts           # TypeScript types
│   │   └── index.ts               # Express server
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FileUpload.tsx
│   │   │   ├── MatchAnalysis.tsx
│   │   │   └── ChatInterface.tsx
│   │   ├── services/
│   │   │   └── api.ts             # API client
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
├── samples/                       # Sample resumes and job descriptions
└── README.md
```

## 🔑 RAG Implementation Details

The system implements true RAG (not just direct LLM queries):

1. **Document Processing**: 
   - Extracts text from PDF/TXT files
   - Chunks documents into ~500 character sections
   - Detects sections (skills, experience, education, summary)

2. **Embeddings**:
   - Uses OpenAI's `text-embedding-3-small` model
   - Generates vector embeddings for each chunk

3. **Vector Storage**:
   - Primary: ChromaDB (if available)
   - Fallback: In-memory storage with cosine similarity search

4. **Retrieval**:
   - Converts user questions to embeddings
   - Searches vector database for similar chunks
   - Retrieves top 5 most relevant chunks

5. **Augmented Generation**:
   - Passes retrieved context + question to LLM
   - LLM generates answer based on retrieved context
   - Maintains conversation history for context

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js, TypeScript
- **Frontend**: React 18, TypeScript, Vite
- **LLM**: OpenAI API (GPT-4o-mini, text-embedding-3-small)
- **Vector DB**: ChromaDB (with in-memory fallback)
- **PDF Parsing**: pdf-parse
- **File Upload**: multer

## 📝 Notes

- The system uses session-based storage for resume and job description data
- Chat history is maintained per session
- Vector embeddings are stored per document for efficient retrieval
- The system gracefully falls back to in-memory storage if ChromaDB is unavailable

## 📧 Contact

For questions or issues, please contact the development team.

