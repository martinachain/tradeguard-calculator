
import { GoogleGenAI, Type } from "@google/genai";
import { OrderSide, Language } from "../types";

export const getTradingInsight = async (
  entryPrice: number,
  percentage: number,
  side: OrderSide,
  lang: Language
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const languageRequest = lang === 'zh' ? "Chinese (Simplified)" : "English";
  
  const prompt = `As an expert crypto/stock trading analyst, provide a brief insight on a trade setup. 
  Entry Price: ${entryPrice}
  Planned ${side} position with a ${percentage}% target/risk buffer.
  
  IMPORTANT: You must provide the response in ${languageRequest}.
  
  Provide a JSON response with:
  1. "analysis": A short 2-sentence analysis of this risk management strategy.
  2. "recommendation": A one-sentence professional tip on what to watch for (e.g., volatility, key levels, or liquidity).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: { type: Type.STRING },
            recommendation: { type: Type.STRING }
          },
          required: ["analysis", "recommendation"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      analysis: lang === 'zh' 
        ? "目前无法生成 AI 分析。请始终保持严格的盈亏比。" 
        : "Unable to generate AI analysis at this time. Always maintain strict risk-to-reward ratios.",
      recommendation: lang === 'zh'
        ? "关注目标价格附近的技术支撑和阻力位。"
        : "Focus on technical support and resistance levels near your target."
    };
  }
};
