import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";

const safetySetting = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
  },
];

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash-lite",
  safetySetting,
});

/**
 * Sends a message to the Gemini model
 * @param {Array} history - Conversation history in Gemini format
 * @param {String} message - User's message
 * @param {Object} imageData - Optional image data
 * @returns {Promise<String>} - The model's response
 */
export const generateResponse = async (history, message, imageData = null) => {
  try {
    // Create a chat with history
    const chat = model.startChat({
      history: history.map(({ role, parts }) => ({
        role,
        parts: parts.map(part => ({ text: part.text || "" }))
      })),
      generationConfig: {
        // temperature: 0.9,
        // topK: 32,
        // topP: 0.95,
        maxOutputTokens: 8192,
      },
    });

    // Send the message, with image if provided
    const content = imageData ? [imageData, message] : message;
    const result = await chat.sendMessage(content);
    
    return result.response.text();
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error("Failed to generate response from AI model");
  }
};

export default generateResponse;