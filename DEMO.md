# Demo Guide

## Quick Start Demo

### Step 1: Start the Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm run dev
```

### Step 2: Access the Application

Open your browser and navigate to: `http://localhost:3000`

### Step 3: Upload Resume

1. Click "Choose File" under "Upload Resume"
2. Select a PDF or TXT file (see `samples/` folder for examples)
3. Wait for upload and processing
4. You should see the resume data extracted (skills, experience, education, summary)

### Step 4: Upload Job Description

1. Click "Choose File" under "Upload Job Description"
2. Select a job description file (PDF or TXT)
3. Wait for analysis
4. View the match analysis:
   - Match Score (percentage)
   - Strengths (green)
   - Gaps (red)
   - Key Insights (blue)

### Step 5: Ask Questions

1. Scroll down to the chat interface
2. Type a question about the candidate, for example:
   - "Does this candidate have a degree from a state university?"
   - "Can he lead a backend team?"
   - "What's his experience with PostgreSQL?"
   - "Is he eligible to work in the US?"
   - "What programming languages does he know?"
3. Press Enter or click "Send"
4. View the AI's response based on the resume content

## Sample Questions to Try

### Education Questions
- "Does the candidate have a computer science degree?"
- "What university did they attend?"
- "Do they have a master's degree?"

### Experience Questions
- "How many years of experience does the candidate have?"
- "What companies has the candidate worked for?"
- "Does the candidate have experience with React?"

### Skills Questions
- "What programming languages does the candidate know?"
- "Does the candidate have cloud experience?"
- "What databases has the candidate worked with?"

### Role-Specific Questions
- "Can the candidate handle backend architecture?"
- "Is the candidate suitable for a senior developer role?"
- "Does the candidate have leadership experience?"

## Expected Behavior

### Resume Upload
- File uploads successfully
- Resume text is extracted
- Structured data is extracted (skills, experience, education, summary)
- File name is displayed

### Job Description Upload
- File uploads successfully
- Match analysis is performed
- Match score is calculated (0-100%)
- Strengths, gaps, and insights are displayed

### Chat Interface
- Questions are answered based on resume content
- Answers are context-aware
- Conversation history is maintained
- Multiple questions can be asked in sequence

## Troubleshooting

### Backend Not Starting
- Check if port 3001 is available
- Verify `.env` file exists with `OPENAI_API_KEY`
- Check Node.js version (18+)

### Frontend Not Starting
- Check if port 3000 is available
- Verify all dependencies are installed
- Check browser console for errors

### Upload Fails
- Check file size (max 10MB)
- Verify file format (PDF or TXT)
- Check backend logs for errors

### Chat Not Working
- Ensure both resume and job description are uploaded
- Check OpenAI API key is valid
- Verify backend is running

### No Match Analysis
- Ensure resume is uploaded first
- Check that job description upload was successful
- Verify session ID is consistent

## Video Demo Script

1. **Introduction** (30 seconds)
   - Show the application interface
   - Explain the purpose: AI-powered resume screening

2. **Upload Resume** (1 minute)
   - Select and upload a sample resume
   - Show extracted data (skills, experience, education)

3. **Upload Job Description** (1 minute)
   - Upload a job description
   - Show match analysis results
   - Explain the match score, strengths, and gaps

4. **Chat Interface** (2 minutes)
   - Ask 3-4 different questions
   - Show how answers are based on resume content
   - Demonstrate context awareness

5. **Conclusion** (30 seconds)
   - Summarize key features
   - Highlight RAG implementation

## Sample Files

Sample resumes and job descriptions are provided in the `samples/` folder:
- `resume_sample1.txt`
- `resume_sample2.txt`
- `jd_backend_developer.txt`
- `jd_fullstack_developer.txt`

Use these files for testing the application.

