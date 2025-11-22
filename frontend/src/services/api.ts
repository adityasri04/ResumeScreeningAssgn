import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const uploadResume = async (file: File, sessionId?: string) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const headers: Record<string, string> = {};
  if (sessionId) {
    headers['x-session-id'] = sessionId;
  }
  
  const response = await api.post('/upload/resume', formData, {
    headers: {
      ...headers,
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data;
};

export const uploadJobDescription = async (file: File, sessionId: string) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post('/upload/job-description', formData, {
    headers: {
      'x-session-id': sessionId,
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data;
};

export const getAnalysis = async (sessionId: string) => {
  const response = await api.get(`/upload/analysis/${sessionId}`);
  return response.data;
};

export const sendChatMessage = async (question: string, sessionId: string) => {
  const response = await api.post('/chat/message', {
    question,
    sessionId,
  });
  return response.data;
};

export const getChatHistory = async (sessionId: string) => {
  const response = await api.get(`/chat/history/${sessionId}`);
  return response.data;
};

export const clearChatHistory = async (sessionId: string) => {
  const response = await api.delete(`/chat/history/${sessionId}`);
  return response.data;
};

