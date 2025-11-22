import React, { useState, useEffect } from 'react';
import FileUpload from './components/FileUpload';
import MatchAnalysis from './components/MatchAnalysis';
import ChatInterface from './components/ChatInterface';
import { uploadResume, uploadJobDescription, getAnalysis } from './services/api';
import { ResumeData, MatchAnalysis as MatchAnalysisType } from './types';
import './App.css';

const App: React.FC = () => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [matchAnalysis, setMatchAnalysis] = useState<MatchAnalysisType | null>(null);
  const [resumeUploaded, setResumeUploaded] = useState(false);
  const [jdUploaded, setJdUploaded] = useState(false);

  useEffect(() => {
    // Generate a session ID on mount
    const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(newSessionId);
  }, []);

  const handleResumeUpload = async (file: File) => {
    if (!sessionId) return;
    
    try {
      const response = await uploadResume(file, sessionId);
      if (response.success) {
        setResumeData(response.resumeData);
        setResumeUploaded(true);
        if (response.sessionId) {
          setSessionId(response.sessionId);
        }
      }
    } catch (error) {
      console.error('Resume upload error:', error);
      throw error;
    }
  };

  const handleJobDescriptionUpload = async (file: File) => {
    if (!sessionId) {
      alert('Please upload resume first');
      return;
    }

    try {
      const response = await uploadJobDescription(file, sessionId);
      if (response.success) {
        setMatchAnalysis(response.matchAnalysis);
        setJdUploaded(true);
      }
    } catch (error) {
      console.error('Job description upload error:', error);
      throw error;
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Resume Screening Tool</h1>
        <p>AI-powered resume analysis with RAG-powered Q&A</p>
      </header>

      <main className="app-main">
        <section className="upload-section">
          <h2>Upload Documents</h2>
          
          <FileUpload
            label="Upload Resume"
            accept=".pdf,.txt"
            onUpload={handleResumeUpload}
            disabled={false}
          />

          <FileUpload
            label="Upload Job Description"
            accept=".pdf,.txt"
            onUpload={handleJobDescriptionUpload}
            disabled={!resumeUploaded}
          />
        </section>

        {matchAnalysis && (
          <MatchAnalysis analysis={matchAnalysis} />
        )}

        {sessionId && (
          <ChatInterface
            sessionId={sessionId}
            enabled={resumeUploaded && jdUploaded}
          />
        )}
      </main>
    </div>
  );
};

export default App;

