const { GoogleGenAI } = require("@google/genai");

// Create Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

// Generate outing suggestions
const generateOutingPlans = async (prompt) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt
    });

    return response.text;

  } catch (error) {
    console.error("Gemini API error:", error.message);
    throw new Error("Failed to generate outing plans.");
  }
};

module.exports = { generateOutingPlans };