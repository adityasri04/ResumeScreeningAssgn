import OpenAI from 'openai';

if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
  console.warn('⚠️  WARNING: OPENAI_API_KEY is not set or is using placeholder value.');
  console.warn('⚠️  Please set a valid OpenAI API key in backend/.env file.');
  console.warn('⚠️  The server will start but API calls will fail.');
}

const openai = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here'
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  : null;

export class LLMService {
  private checkAPIKey(): void {
    if (!openai) {
      throw new Error('OpenAI API key is not configured. Please set OPENAI_API_KEY in backend/.env file.');
    }
  }

  async extractResumeInfo(resumeText: string): Promise<{
    skills: string[];
    experience: string[];
    education: string[];
    summary: string;
  }> {
    this.checkAPIKey();
    const prompt = `Extract the following information from this resume in JSON format:
{
  "skills": ["skill1", "skill2", ...],
  "experience": ["experience1", "experience2", ...],
  "education": ["education1", "education2", ...],
  "summary": "brief summary"
}

Resume text:
${resumeText.substring(0, 4000)}

Return only valid JSON, no additional text.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a resume parser. Extract structured information and return only valid JSON.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
    });

    const content = response.choices[0]?.message?.content || '{}';
    try {
      return JSON.parse(content);
    } catch (error) {
      // Fallback parsing
      return {
        skills: [],
        experience: [],
        education: [],
        summary: resumeText.substring(0, 200),
      };
    }
  }

  async analyzeMatch(
    resumeData: { skills: string[]; experience: string[]; education: string[]; summary: string },
    jobDescription: string
  ): Promise<{
    matchScore: number;
    strengths: string[];
    gaps: string[];
    insights: string[];
  }> {
    this.checkAPIKey();
    const prompt = `Analyze how well this resume matches the job description.

Resume Summary:
- Skills: ${resumeData.skills.join(', ')}
- Experience: ${resumeData.experience.join('; ')}
- Education: ${resumeData.education.join('; ')}
- Summary: ${resumeData.summary}

Job Description:
${jobDescription.substring(0, 3000)}

Return a JSON object with:
{
  "matchScore": <number 0-100>,
  "strengths": ["strength1", "strength2", ...],
  "gaps": ["gap1", "gap2", ...],
  "insights": ["insight1", "insight2", ...]
}

Return only valid JSON, no additional text.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a recruitment analyst. Analyze resume-job matches and return only valid JSON.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.5,
    });

    const content = response.choices[0]?.message?.content || '{}';
    try {
      return JSON.parse(content);
    } catch (error) {
      // Fallback
      return {
        matchScore: 50,
        strengths: ['Experience in relevant technologies'],
        gaps: ['Some required skills may be missing'],
        insights: ['Further review recommended'],
      };
    }
  }

  async answerQuestion(
    question: string,
    context: string[],
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>
  ): Promise<string> {
    this.checkAPIKey();
    const contextText = context.join('\n\n---\n\n');
    
    const messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }> = [
      {
        role: 'system',
        content: `You are a helpful assistant that answers questions about resumes based on the provided context. 
Use only the information from the context. If the information is not in the context, say so.
Be concise and accurate.`,
      },
    ];

    // Add conversation history (last 5 messages for context)
    const recentHistory = conversationHistory.slice(-5);
    for (const msg of recentHistory) {
      messages.push(msg);
    }

    messages.push({
      role: 'user',
      content: `Context from resume:
${contextText}

Question: ${question}

Answer based on the context above:`,
    });

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages,
      temperature: 0.7,
    });

    return response.choices[0]?.message?.content || 'I apologize, but I could not generate an answer.';
  }
}

