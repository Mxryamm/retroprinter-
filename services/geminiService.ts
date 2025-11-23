import { GoogleGenAI, Type } from "@google/genai";
import { CaptionData } from '../types';

// Ensure API key is present
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateRetroCaption = async (imageBase64: string): Promise<CaptionData | null> => {
  if (!apiKey) {
    console.error("API Key is missing");
    return null;
  }

  try {
    // Clean base64 string if it has the data prefix
    const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          },
          {
            text: "Analyze this image and generate a retro, nostalgic 90s style receipt description for it. Return a JSON object with a short catchy 'title', a poetic 1-sentence 'description' (max 15 words), and a 'date' (random date from the 90s). The tone should be sentimental and lo-fi."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            date: { type: Type.STRING }
          },
          required: ["title", "description", "date"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text) as CaptionData;
  } catch (error) {
    console.error("Error generating caption:", error);
    return null;
  }
};
