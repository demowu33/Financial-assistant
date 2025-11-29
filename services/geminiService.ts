import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, Insight } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateFinancialInsights = async (transactions: Transaction[]): Promise<Insight[]> => {
  if (!apiKey) {
    console.warn("No API Key provided for Gemini");
    return [{
      title: "API Key Missing",
      description: "Please configure your Gemini API key to receive smart insights.",
      type: 'warning'
    }];
  }

  // Summarize data to reduce token usage
  const recentTransactions = transactions.slice(0, 30); // Last 30 transactions
  const summary = JSON.stringify(recentTransactions.map(t => ({
    d: t.date.split('T')[0],
    a: t.amount,
    c: t.category,
    t: t.type
  })));

  const prompt = `
    Analyze these recent financial transactions: ${summary}.
    Provide 3 distinct, helpful financial insights or advice for the user.
    Focus on spending habits, potential savings, or unusual patterns.
    Return JSON with structure: [{ "title": string, "description": string, "type": "positive" | "warning" | "neutral", "actionable": string }]
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['positive', 'warning', 'neutral'] },
              actionable: { type: Type.STRING }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as Insight[];
  } catch (error) {
    console.error("Error generating insights:", error);
    return [{
      title: "Analysis Failed",
      description: "Could not generate insights at this time. Please try again later.",
      type: 'neutral'
    }];
  }
};

export const categorizeExpense = async (description: string): Promise<string> => {
  if (!apiKey) return 'Other';

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Categorize this expense description into one of: Food, Transportation, Shopping, Entertainment, Utilities, Housing, Health, Other. Description: "${description}". Return only the category name.`,
    });
    return response.text?.trim() || 'Other';
  } catch (e) {
    console.error(e);
    return 'Other';
  }
};