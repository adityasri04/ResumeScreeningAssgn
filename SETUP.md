# Setup Guide

## Quick Setup

### 1. Prerequisites
- Node.js 18 or higher
- npm or yarn
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```bash
# Copy this content to backend/.env
OPENAI_API_KEY=your_openai_api_key_here
PORT=3001
NODE_ENV=development
```

Replace `your_openai_api_key_here` with your actual OpenAI API key.

### 3. Frontend Setup

```bash
cd frontend
npm install
```

### 4. Running the Application

**Terminal 1 - Start Backend:**
```bash
cd backend
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:3001
📝 Health check: http://localhost:3001/health
```

**Terminal 2 - Start Frontend:**
```bash
cd frontend
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:3000/
```

### 5. Access the Application

Open your browser and navigate to: `http://localhost:3000`

## Environment Variables

### Backend (.env)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `OPENAI_API_KEY` | Your OpenAI API key | Yes | - |
| `PORT` | Backend server port | No | 3001 |
| `NODE_ENV` | Environment mode | No | development |
| `CHROMA_HOST` | ChromaDB host (optional) | No | http://localhost:8000 |

## Troubleshooting

### Port Already in Use

If port 3001 or 3000 is already in use:

**Backend:**
- Change `PORT` in `backend/.env` to a different port (e.g., 3002)
- Update `frontend/vite.config.ts` proxy target if needed

**Frontend:**
- Vite will automatically suggest an alternative port

### OpenAI API Key Issues

- Verify your API key is correct
- Check your OpenAI account has credits
- Ensure the API key has proper permissions

### ChromaDB Connection

The application works without ChromaDB - it will automatically fall back to in-memory storage. If you want to use ChromaDB:

1. Install ChromaDB server (optional):
   ```bash
   pip install chromadb
   chroma run --path ./chroma_db
   ```

2. Update `CHROMA_HOST` in `.env` if using a different host/port

### Module Not Found Errors

If you see "Cannot find module" errors:

```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors

If you see TypeScript compilation errors:

```bash
# Backend
cd backend
npm run type-check

# Frontend
cd frontend
npm run build
```

## Production Build

### Backend

```bash
cd backend
npm run build
npm start
```

### Frontend

```bash
cd frontend
npm run build
npm run preview
```

The built files will be in `frontend/dist/` and can be served by any static file server.

## Testing with Sample Files

Sample resumes and job descriptions are in the `samples/` folder:

- `resume_sample1.txt` - Senior Backend Developer resume
- `resume_sample2.txt` - Full Stack Developer resume
- `jd_backend_developer.txt` - Backend Developer job description
- `jd_fullstack_developer.txt` - Full Stack Developer job description

Use these files to test the application functionality.

## Next Steps

1. Upload a resume from the `samples/` folder
2. Upload a matching job description
3. Review the match analysis
4. Try asking questions in the chat interface

See `DEMO.md` for a detailed walkthrough.

