
import { GoogleGenAI } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateCreatorImage = async (
  base64Image: string,
  stylePrompt: string,
  aspectRatio: "1:1" | "16:9" | "3:4" | "4:3" | "9:16" = "1:1"
): Promise<string> => {
  const ai = getAI();
  
  // We use gemini-2.5-flash-image for high speed and consistent identity preservation
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image.split(',')[1] || base64Image,
            mimeType: 'image/jpeg'
          }
        },
        {
          text: `Transform this person into a ${stylePrompt}. 
          IMPORTANT: Keep the person's face shape, skin tone, facial features, and expression 100% identical to the original. 
          Only enhance the lighting, sharpen the outfit textures, and replace the background to match the description. 
          The output must be a highly realistic photo, not a drawing or cartoon.`
        }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image data returned from AI");
};
