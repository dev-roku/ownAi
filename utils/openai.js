import { GoogleGenAI } from "@google/genai";
import "dotenv/config";

const client = new GoogleGenAI({ 
    apiKey: process.env.OPENAI_API_KEY
});

const getOpenAIResponse = async (messages) => {
    try {
        const formattedMessages = messages.map(msg => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
        }));

        const response = await client.models.generateContent({
            model: "gemini-2.5-flash",
            contents: formattedMessages,
        });

        return response.text;
    } catch (err) {
        console.error("Gemini API Error:", err.message);
        throw err;
    }
};

export default getOpenAIResponse;
