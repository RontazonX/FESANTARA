import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export async function estimatePrice(item: string, location: string = "Indonesia"): Promise<{ low: number; high: number; currency: string; reasoning: string } | null> {
  if (!ai) {
    console.error("Gemini API key not configured");
    return null;
  }

  try {
    const prompt = `Estimate the price range for "${item}" for an event in ${location}. 
    Return ONLY a JSON object with the following structure:
    {
      "low": number (lower bound estimate in IDR),
      "high": number (upper bound estimate in IDR),
      "currency": "IDR",
      "reasoning": "brief explanation of the estimate"
    }
    Do not include markdown formatting.`;

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    
    const text = result.text;
    if (!text) return null;
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Error estimating price:", error);
    return null;
  }
}

export async function generateTimeline(eventDescription: string, startTime: string, durationHours: number): Promise<Array<{ time: string; activity: string; pic: string }> | null> {
    if (!ai) return null;

    try {
        const prompt = `Create a detailed event rundown/timeline for: "${eventDescription}".
        Start Time: ${startTime}
        Duration: ${durationHours} hours.
        Return ONLY a JSON array of objects with this structure:
        [
            { "time": "HH:MM", "activity": "Activity description", "pic": "Role responsible (e.g., MC, Stage Manager)" }
        ]
        Do not include markdown formatting.`;

        const result = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json"
          }
        });

        const text = result.text;
        if (!text) return null;

        return JSON.parse(text);
    } catch (error) {
        console.error("Error generating timeline:", error);
        return null;
    }
}
