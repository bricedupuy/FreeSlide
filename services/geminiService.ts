import { GoogleGenAI } from "@google/genai";

// FIX: Aligned with Gemini API guidelines.
// The API key is sourced directly from `process.env.API_KEY` and assumed to be available.
// Manual checks for the API key have been removed.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export async function generateText(prompt: string): Promise<string> {
  try {
    // FIX: Refactored to use `systemInstruction` for better prompt separation, per API guidelines.
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are a creative assistant for a presentation app. Generate a short, concise text based on the following prompt. Do not use markdown.',
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error generating text with Gemini:", error);
    return `Error: Could not generate text. ${error instanceof Error ? error.message : 'Unknown error'}`;
  }
}
