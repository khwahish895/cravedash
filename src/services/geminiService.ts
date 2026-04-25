import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getFoodRecommendations(mood: string, previousOrders: string[] = []) {
  try {
    const prompt = `
      You are a gourmet AI food connoisseur. Based on the user's current mood: "${mood}" 
      and their order history: [${previousOrders.join(', ')}], suggest 3 specific types of dishes 
      available in a modern food delivery app.
      
      Return the response in JSON format. Do not include markdown wrappers.
      {
        "recommendations": [
          { "dish": "Dish Name", "reason": "Why this fits the mood", "emoji": "🍔" }
        ],
        "summary": "A catchy one-sentence summary for the user."
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      recommendations: [
        { dish: "Signature Truffle Burger", reason: "Satisfying and premium.", emoji: "🍔" },
        { dish: "Miso Ramen", reason: "Comfort in a bowl.", emoji: "🍜" },
        { dish: "Rainbow Sushi Roll", reason: "Refined and healthy.", emoji: "🍣" }
      ],
      summary: "We couldn't reach the AI chef, but these are our top picks!"
    };
  }
}
