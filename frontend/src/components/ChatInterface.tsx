import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { sendChatMessage, getChatHistory } from '../services/api';

interface ChatInterfaceProps {
  sessionId: string;
  enabled: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ sessionId, enabled }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (enabled && sessionId) {
      loadChatHistory();
    }
  }, [enabled, sessionId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadChatHistory = async () => {
    try {
      const response = await getChatHistory(sessionId);
      if (response.success && response.history) {
        setMessages(response.history);
      }
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading || !enabled) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await sendChatMessage(input.trim(), sessionId);
      if (response.success) {
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: response.answer,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      style={{
        marginTop: '30px',
        padding: '20px',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        display: 'flex',
        flexDirection: 'column',
        height: '500px',
      }}
    >
      <h2 style={{ marginBottom: '15px', color: '#333' }}>Ask Questions About This Candidate</h2>
      
      {!enabled && (
        <div style={{ padding: '10px', backgroundColor: '#fff3cd', borderRadius: '4px', marginBottom: '15px' }}>
          Please upload both resume and job description to enable chat.
        </div>
      )}

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '15px',
          backgroundColor: 'white',
          borderRadius: '4px',
          marginBottom: '15px',
          border: '1px solid #dee2e6',
        }}
      >
        {messages.length === 0 ? (
          <div style={{ color: '#666', textAlign: 'center', padding: '20px' }}>
            No messages yet. Ask a question about the candidate!
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              style={{
                marginBottom: '15px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: message.role === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              <div
                style={{
                  padding: '10px 15px',
                  borderRadius: '10px',
                  maxWidth: '70%',
                  backgroundColor: message.role === 'user' ? '#007bff' : '#e9ecef',
                  color: message.role === 'user' ? 'white' : '#333',
                }}
              >
                <div style={{ fontWeight: 'bold', marginBottom: '5px', fontSize: '12px' }}>
                  {message.role === 'user' ? 'You' : 'AI'}
                </div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{message.content}</div>
              </div>
            </div>
          ))
        )}
        {loading && (
          <div style={{ color: '#666', fontStyle: 'italic' }}>AI is thinking...</div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your question..."
          disabled={!enabled || loading}
          style={{
            flex: 1,
            padding: '10px',
            borderRadius: '5px',
            border: '1px solid #dee2e6',
            fontSize: '14px',
          }}
        />
        <button
          onClick={handleSend}
          disabled={!enabled || loading || !input.trim()}
          style={{
            padding: '10px 20px',
            backgroundColor: enabled && !loading && input.trim() ? '#007bff' : '#ccc',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: enabled && !loading && input.trim() ? 'pointer' : 'not-allowed',
            fontSize: '14px',
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;

