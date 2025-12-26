
import { GoogleGenAI, Type } from "@google/genai";
import { GroundingSource, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const fetchLatestAINews = async (
  language: Language = 'en',
  query?: string
) => {
  const defaultQuery = "Comprehensive update on global AI breakthroughs: LLMs, Multi-modal models, AI for Science, Robotics, Hardware (NVIDIA/TPUs), Open Source (Meta/Mistral), and Regulatory updates from the last 24-48 hours.";
  
  const targetQuery = query || defaultQuery;
  const targetLang = language === 'zh' ? 'Chinese (Simplified)' : 'English';

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Search for the most recent and significant AI developments worldwide. 
      Be exhaustive. Look for news from major labs, Arxiv pre-prints, and industry announcements.
      
      User search intent: ${targetQuery}
      
      CRITICAL INSTRUCTIONS:
      1. Response Language: ${targetLang}.
      2. Daily Intelligence Summary: Provide a detailed 2-3 paragraph overview of the current 'vibe' in the AI industry.
      3. News Highlights: Provide exactly 12-15 specific news items. 
      4. Diversity: Ensure items cover Research, Product Launches, Hardware, Policy, and specialized fields like Medical AI or Robotics.
      5. Scoring: For each, assign an Impact Score (1-10) and a brief justification for that score.`,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: `You are a world-class AI research analyst and tech journalist. 
        Your goal is to provide a "Wall Street Journal" level depth report on AI. 
        Do not skip smaller but important technical breakthroughs. 
        Output language must be ${targetLang}.`,
      },
    });

    const text = response.text || "No content generated.";
    
    const sources: GroundingSource[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    chunks.forEach((chunk: any) => {
      if (chunk.web) {
        sources.push({
          title: chunk.web.title || "Source",
          uri: chunk.web.uri
        });
      }
    });

    const uniqueSources = Array.from(new Map(sources.map(s => [s.uri, s])).values());

    return {
      text,
      sources: uniqueSources
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const parseAISummary = async (rawText: string, language: Language = 'en') => {
  const targetLang = language === 'zh' ? 'Chinese' : 'English';
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Convert this exhaustive AI report into a structured JSON object. 
    Maintain all 12-15 highlights from the source.
    ALL textual content MUST be in ${targetLang}.
    
    REPORT:
    ${rawText}
    
    JSON Schema:
    {
      "dailySummary": "string (Detailed 2-3 paragraph overview)",
      "highlights": [
        {
          "title": "string",
          "summary": "string (Detailed description, 2-3 sentences)",
          "category": "Research | Product | Policy | Hardware",
          "impact": number (1-10)
        }
      ]
    }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          dailySummary: { type: Type.STRING },
          highlights: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                category: { 
                  type: Type.STRING,
                  description: "Must be one of: Research, Product, Policy, Hardware"
                },
                impact: { type: Type.NUMBER }
              },
              required: ["title", "summary", "category", "impact"]
            }
          }
        },
        required: ["dailySummary", "highlights"]
      }
    }
  });

  return JSON.parse(response.text);
};
