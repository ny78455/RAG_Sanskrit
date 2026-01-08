import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Embedding Function (using Gemini instead of local heavy transformers for web performance)
// We use 'text-embedding-004' which is standard for Gemini embeddings.
export const getEmbeddings = async (texts: string[]): Promise<number[][]> => {
  const embeddings: number[][] = [];
  
  // Batching is limited in some tiers, doing sequential for safety in this demo
  for (const text of texts) {
    const response = await ai.models.embedContent({
      model: "text-embedding-004",
      contents: [
        {
          parts: [{ text }]
        }
      ]
    });
    
    if (response.embedding?.values) {
      embeddings.push(response.embedding.values);
    } else {
      // Fallback zero vector if fails
      embeddings.push(new Array(768).fill(0));
    }
  }
  return embeddings;
};

// Generation Function
export const generateRAGResponse = async (query: string, context: string): Promise<string> => {
  const prompt = `
    तव कार्यं अस्ति केवलं अधोलिखित-संदर्भेण प्रश्नस्य उत्तरं दातुम्।
    
    Context (संदर्भः):
    ${context}

    Question (प्रश्नः):
    ${query}

    Instructions:
    1. Answer strictly based on the provided Context.
    2. Provide the answer in Sanskrit first.
    3. Then provide the English translation clearly separated.
    4. Format the output exactly as:
    
    संस्कृत उत्तर:
    [Sanskrit Answer Here]

    English Answer:
    [English Answer Here]
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview', // Using the instructed model for text tasks
    contents: prompt,
    config: {
      temperature: 0.3, // Lower temperature for more factual RAG responses
    }
  });

  return response.text || "Error generating response.";
};