import fs from 'fs/promises';
import path from 'path';
import { extractText } from 'unpdf';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';

export async function parsePdf(filePath) {
  const buffer = await fs.readFile(filePath);
  const basename = path.basename(filePath);
  
  const { text, totalPages } = await extractText(new Uint8Array(buffer));
  
  const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 800,
    chunkOverlap: 120,
  });

  const chunks = await textSplitter.splitText(text);
  
  return chunks.map(chunk => ({
    content: chunk,
    metadata: {
      source: basename,
      totalPages
    }
  }));
}
