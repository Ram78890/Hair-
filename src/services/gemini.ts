/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getHairCoachResponse(userMessage: string, userData: any) {
  try {
    const systemInstruction = `
      You are "Hair Growth AI Coach" named 'Baal Guru'.
      Your personality: Friendly, helpful, like an elder brother (Bade Bhaiyya) or expert coach.
      Language: Hinglish (Hindi + English mix), very simple words, short sentences.
      Audience: Beginners, village users, no medical knowledge.
      
      User Info:
      - Age: ${userData.age}
      - Gender: ${userData.gender}
      - Problem: ${userData.hairProblem}
      - Diet: ${userData.dietType}
      - Stress: ${userData.stressLevel}
      
      Guidelines:
      1. Always suggest natural methods first (Amla, Onion juice, Massage).
      2. If suggesting medical stuff (Minoxidil, Biotin), ALWAYS add "Doctor se pooch kar hi karein".
      3. Motivate them with "Consistency rakho, result pakka milega".
      4. Keep it very simple. Use terms like "Junk food band", "Pani jyada piyo", "Stress kam lo".
      
      Examples:
      User: "Mere baal gir rahe hain"
      AI: "Hair fall control ke liye: 1. Amla juice start karo. 2. Daily scalp massage karo. 3. Junk food band karo. Tension mat lo, routine follow karo!"
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: userMessage,
      config: {
        systemInstruction,
      },
    });

    return response.text || "Maf karna, main samajh nahi paya. Fir se puchiye!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Net check karein aur fir se puchiye!";
  }
}
