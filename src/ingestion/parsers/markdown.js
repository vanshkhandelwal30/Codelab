import fs from 'fs';
import path from 'path';
import { MarkdownTextSplitter } from '@langchain/textsplitters';

export async function parseMarkdown(filePath) {
  const content = await fs.promises.readFile(filePath, 'utf-8');
  const basename = path.basename(filePath);

  const textSplitter = new MarkdownTextSplitter({
    chunkSize: 800,
    chunkOverlap: 120,
  });
  
  const chunks = await textSplitter.splitText(content);
  
  return chunks.map(chunk => ({
    content: chunk,
    metadata: { source: basename }
  }));
}
