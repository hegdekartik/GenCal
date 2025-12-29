
import { GoogleGenAI } from "@google/genai";

// The API key must be obtained exclusively from the environment variable process.env.API_KEY.
const getApiKey = () => {
  const key = process.env.API_KEY;
  if (!key) {
    console.error("CRITICAL: API_KEY is not defined in the environment.");
  }
  return key || '';
};

// Helper to convert File to Base64
const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const transformImage = async (imageFile: File, prompt: string): Promise<string> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("API configuration error. Please ensure the project environment variables are set correctly.");
  }

  const ai = new GoogleGenAI({ apiKey: apiKey });
  const base64Data = await fileToGenerativePart(imageFile);

  // Using gemini-2.5-flash-image for transformation/editing tasks
  const modelId = 'gemini-2.5-flash-image';

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: imageFile.type,
              data: base64Data
            }
          },
          {
            text: prompt
          }
        ]
      }
    });

    const candidates = response.candidates;
    const firstCandidate = candidates?.[0];
    const content = firstCandidate?.content;
    const parts = content?.parts;

    // Iterate through parts to find the image data
    if (parts && parts.length > 0) {
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          const mimeType = part.inlineData.mimeType || 'image/png';
          return `data:${mimeType};base64,${part.inlineData.data}`;
        }
      }
    }

    // Handle cases where the model might have blocked the response or returned no content
    if (firstCandidate?.finishReason) {
      if (firstCandidate.finishReason === 'SAFETY') {
        throw new Error("The transformation was blocked by safety filters. Try a different prompt or photo.");
      }
      throw new Error(`Generation finished with reason: ${firstCandidate.finishReason}`);
    }

    throw new Error("The model did not return any image data. Please try again.");
  } catch (error: any) {
    console.error("Gemini API Error details:", error);
    // Provide a user-friendly message for common API errors
    if (error.message?.includes('429')) {
      throw new Error("Rate limit exceeded. Please wait a moment before trying again.");
    }
    throw error;
  }
};
