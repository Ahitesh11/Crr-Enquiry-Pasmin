
import { GoogleGenAI } from "@google/genai";
import { EnquiryData } from "../types";

/**
 * Service to analyze enquiry data and provide business insights.
 * Complies with @google/genai SDK guidelines.
 */
export const analyzeEnquiries = async (data: EnquiryData[]): Promise<string> => {
  // Ensure API key is available from environment
  if (!process.env.API_KEY) return "AI insights are unavailable without an API key.";

  try {
    // Create a new GoogleGenAI instance right before making an API call 
    // to ensure it always uses the most up-to-date API key.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following Enquiry FMS data and provide 3-4 key insights about delays, salesperson performance, and top products. Keep it concise.
      
      Data: ${JSON.stringify(data.slice(0, 10))}`,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    // Directly access the .text property from GenerateContentResponse
    return response.text || "No insights generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to generate AI insights.";
  }
};
