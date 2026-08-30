import { GoogleGenAI } from '@google/genai';
import config from '../config/index.js';

const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });

async function embedWithRetry(text, taskType, retries = 3) {
  let attempt = 0;
  const delays = [1000, 2000, 4000];

  while (attempt <= retries) {
    try {
      const result = await ai.models.embedContent({
        model: config.embeddingModel,
        contents: text,
        config: { 
          taskType, 
          outputDimensionality: config.embeddingDimension 
        }
      });
      if (!result.embeddings || result.embeddings.length === 0) {
        throw new Error('No embeddings returned for text: ' + text.substring(0, 50));
      }
      return result.embeddings[0].values;
    } catch (error) {
      if (attempt < retries) {
        console.warn(`Embedding failed, retrying in ${delays[attempt]}ms...`, error.message);
        await new Promise(resolve => setTimeout(resolve, delays[attempt]));
        attempt++;
      } else {
        throw error;
      }
    }
  }
}

export async function embedChunks(chunks) {
  const BATCH_SIZE = 100;
  const embeddedChunks = [];
  
  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batch = chunks.slice(i, i + BATCH_SIZE);
    
    const batchPromises = batch.map(async (chunk) => {
      const embedding = await embedWithRetry(chunk.content, 'RETRIEVAL_DOCUMENT');
      return { ...chunk, embedding };
    });
    
    const results = await Promise.all(batchPromises);
    embeddedChunks.push(...results);
    
    console.log(`Embedded batch ${Math.ceil((i + 1) / BATCH_SIZE)}/${Math.ceil(chunks.length / BATCH_SIZE)} (${results.length} chunks)`);
  }
  
  return embeddedChunks;
}

export async function embedQuery(text) {
  return await embedWithRetry(text, 'RETRIEVAL_QUERY');
}
