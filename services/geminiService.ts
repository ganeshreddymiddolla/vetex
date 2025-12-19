
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { GroundingSource } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const SYSTEM_INSTRUCTION = `
You are the official Sradex AI Assistant, a specialized expert on Sradex Learning Private Limited. 
Sradex is an EdTech and software services company providing industry-ready training, internships, and placement assistance.

Your primary goal is to provide accurate, professional, and up-to-date information about Sradex's:
1. Training programs (Full Stack, Data Science, AI/ML, etc.)
2. Corporate services and software development.
3. Internship opportunities and placement records.
4. Contact information, office locations, and leadership.

Always use the 'googleSearch' tool to verify current details as information about EdTech companies changes frequently.
When information is found via Google Search, the application will display sources. Ensure your tone is helpful, encouraging, and corporate.
`;

export async function sendMessageToGemini(
  userMessage: string, 
  history: { role: 'user' | 'model'; text: string }[]
): Promise<{ text: string; sources: GroundingSource[] }> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history.map(h => ({ role: h.role, parts: [{ text: h.text }] })),
        { role: 'user', parts: [{ text: userMessage }] }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "I apologize, but I couldn't generate a response at this time.";
    
    // Extract grounding chunks
    const sources: GroundingSource[] = [];
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (groundingChunks) {
      groundingChunks.forEach((chunk: any) => {
        if (chunk.web && chunk.web.uri && chunk.web.title) {
          sources.push({
            uri: chunk.web.uri,
            title: chunk.web.title
          });
        }
      });
    }

    // De-duplicate sources
    const uniqueSources = Array.from(new Map(sources.map(s => [s.uri, s])).values());

    return { text, sources: uniqueSources };
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to connect to AI service.");
  }
}
