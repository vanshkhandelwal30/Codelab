import path from 'path';
import { parseMarkdown } from './parsers/markdown.js';
import { parsePdf } from './parsers/pdf.js';

export async function chunkFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  let rawChunks;
  let fileType;

  if (ext === '.md') {
    rawChunks = await parseMarkdown(filePath);
    fileType = 'markdown';
  } else if (ext === '.pdf') {
    rawChunks = await parsePdf(filePath);
    fileType = 'pdf';
  } else {
    throw new Error(`Unsupported file type: ${ext}`);
  }

  const chunks = rawChunks.map((chunk, index) => ({
    ...chunk,
    chunkIndex: index
  }));

  return { chunks, fileType };
}
