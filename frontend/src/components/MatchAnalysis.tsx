import React from 'react';
import { MatchAnalysis as MatchAnalysisType } from '../types';

interface MatchAnalysisProps {
  analysis: MatchAnalysisType;
}

const MatchAnalysis: React.FC<MatchAnalysisProps> = ({ analysis }) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return '#28a745';
    if (score >= 60) return '#ffc107';
    return '#dc3545';
  };

  return (
    <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
      <h2 style={{ marginBottom: '20px', color: '#333' }}>Match Analysis</h2>
      
      <div style={{ marginBottom: '30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
          <h3 style={{ margin: 0, color: '#333' }}>Match Score:</h3>
          <div
            style={{
              fontSize: '36px',
              fontWeight: 'bold',
              color: getScoreColor(analysis.matchScore),
            }}
          >
            {analysis.matchScore}%
          </div>
        </div>
        <div
          style={{
            width: '100%',
            height: '20px',
            backgroundColor: '#e9ecef',
            borderRadius: '10px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${analysis.matchScore}%`,
              height: '100%',
              backgroundColor: getScoreColor(analysis.matchScore),
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        <div>
          <h3 style={{ color: '#28a745', marginBottom: '10px' }}>✅ Strengths</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {analysis.strengths.map((strength, index) => (
              <li
                key={index}
                style={{
                  padding: '8px',
                  marginBottom: '5px',
                  backgroundColor: 'white',
                  borderRadius: '4px',
                  borderLeft: '3px solid #28a745',
                }}
              >
                {strength}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 style={{ color: '#dc3545', marginBottom: '10px' }}>❌ Gaps</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {analysis.gaps.map((gap, index) => (
              <li
                key={index}
                style={{
                  padding: '8px',
                  marginBottom: '5px',
                  backgroundColor: 'white',
                  borderRadius: '4px',
                  borderLeft: '3px solid #dc3545',
                }}
              >
                {gap}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div>
        <h3 style={{ color: '#007bff', marginBottom: '10px' }}>💡 Key Insights</h3>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {analysis.insights.map((insight, index) => (
            <li
              key={index}
              style={{
                padding: '10px',
                marginBottom: '8px',
                backgroundColor: 'white',
                borderRadius: '4px',
                borderLeft: '3px solid #007bff',
              }}
            >
              {insight}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default MatchAnalysis;

