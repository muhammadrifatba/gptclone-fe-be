import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import fetch from 'node-fetch'; // You'll need to install this: npm install node-fetch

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

// Helper function to fetch an image and convert it to base64
async function getImageData(imageUrl) {
  try {
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.statusText}`);
    }
    
    const arrayBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    
    // Determine MIME type based on file extension
    let mimeType = "image/jpeg"; // Default
    if (imageUrl.endsWith(".png")) {
      mimeType = "image/png";
    } else if (imageUrl.endsWith(".gif")) {
      mimeType = "image/gif";
    }
    
    return {
      mimeType,
      data: base64
    };
  } catch (error) {
    console.error("Error fetching image:", error);
    throw error;
  }
}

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
        maxOutputTokens: 8192,
      },
    });

    // If there's image data, prepare the content properly
    let content;
    
    if (imageData && imageData.url) {
      // Fetch and prepare the image
      const fullImageUrl = imageData.url;
      const image = await getImageData(fullImageUrl);
      
      // Format content for Gemini API with both image and text
      content = [
        {
          inlineData: {
            mimeType: image.mimeType,
            data: image.data
          }
        },
        { text: message }
      ];
    } else {
      content = [{ text: message }];
    }

    // Send the message
    const result = await chat.sendMessage(content);
    
    return result.response.text();
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error(`Failed to generate response from AI model: ${error.message}`);
  }
};

export default generateResponse;