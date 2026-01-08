import { STORIES } from '../constants';
import { VectorChunk } from '../types';
import { getEmbeddings } from './geminiService';

let vectorStore: VectorChunk[] = [];
let isIngested = false;

// Helper: Cosine Similarity
const cosineSimilarity = (vecA: number[], vecB: number[]): number => {
  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    magnitudeA += vecA[i] * vecA[i];
    magnitudeB += vecB[i] * vecB[i];
  }
  
  magnitudeA = Math.sqrt(magnitudeA);
  magnitudeB = Math.sqrt(magnitudeB);
  
  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct / (magnitudeA * magnitudeB);
};

// Helper: Clean Text
const cleanText = (text: string): string => {
  return text.replace(/\s+/g, " ").trim();
};

// Ingest Process
export const ingestDocuments = async (onProgress: (msg: string) => void): Promise<void> => {
  if (isIngested) return;

  onProgress("Preprocessing stories...");
  const textChunks: { text: string; source: string }[] = [];

  // 1. Chunking Strategy (Split by Sanskrit sentence delimiters । or ॥)
  STORIES.forEach(story => {
    const cleanContent = cleanText(story.contentSanskrit);
    // Split by delimiters but keep them attached to the previous sentence if possible
    // Simplified split for demo:
    const rawParts = cleanContent.split(/[।॥]/);
    
    rawParts.forEach(part => {
      const trimmed = part.trim();
      if (trimmed.length > 20) { // Filter out very short noise
        textChunks.push({
          text: trimmed + "।", // Re-add delimiter for context
          source: story.title
        });
      }
    });
  });

  onProgress(`Generating embeddings for ${textChunks.length} chunks...`);
  
  // 2. Generate Embeddings
  // We process in small batches to avoid hitting rate limits if using API
  const BATCH_SIZE = 5;
  for (let i = 0; i < textChunks.length; i += BATCH_SIZE) {
    const batch = textChunks.slice(i, i + BATCH_SIZE);
    onProgress(`Embedding batch ${Math.floor(i/BATCH_SIZE) + 1}/${Math.ceil(textChunks.length/BATCH_SIZE)}...`);
    
    try {
      const embeddings = await getEmbeddings(batch.map(b => b.text));
      
      batch.forEach((item, index) => {
        vectorStore.push({
          text: item.text,
          sourceTitle: item.source,
          vector: embeddings[index]
        });
      });
    } catch (e) {
      console.error("Error embedding batch", e);
      // Continue best effort
    }
  }

  isIngested = true;
  onProgress("Ingestion complete.");
};

// Retrieval Function
export const retrieveContext = async (query: string, topK: number = 4): Promise<string[]> => {
  if (vectorStore.length === 0) return [];

  // Embed query
  const queryEmbeddings = await getEmbeddings([query]);
  const queryVec = queryEmbeddings[0];

  // Calculate scores
  const scoredChunks = vectorStore.map(chunk => ({
    ...chunk,
    score: cosineSimilarity(queryVec, chunk.vector)
  }));

  // Sort and Slice
  scoredChunks.sort((a, b) => b.score - a.score);
  
  // Return top K text
  return scoredChunks.slice(0, topK).map(chunk => chunk.text);
};

export const getVectorStoreSize = () => vectorStore.length;