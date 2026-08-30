import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import pgvector from 'pgvector';
import pool from '../db/pool.js';
import { chunkFile } from './chunker.js';
import { embedChunks } from './embedder.js';

async function computeHash(filePath) {
  const content = await fs.readFile(filePath);
  return crypto.createHash('sha256').update(content).digest('hex');
}

export async function ingestDirectory(dirPath) {
  const startTime = Date.now();
  let filesProcessed = 0;
  let chunksCreated = 0;
  let skipped = 0;

  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  const files = entries
    .filter(entry => entry.isFile() && (entry.name.endsWith('.md') || entry.name.endsWith('.pdf')))
    .map(entry => path.join(dirPath, entry.name));

  for (const filePath of files) {
    console.log(`Processing ${filePath}...`);
    const basename = path.basename(filePath);
    
    try {
      const hash = await computeHash(filePath);

      const existingDocRes = await pool.query('SELECT id, file_hash FROM documents WHERE filename = $1', [basename]);
      const existingDoc = existingDocRes.rows[0];

      if (existingDoc && existingDoc.file_hash === hash) {
        console.log(`Skipping (already ingested): ${basename}`);
        skipped++;
        continue;
      }

      if (existingDoc && existingDoc.file_hash !== hash) {
        console.log(`Hash changed, deleting old document: ${basename}`);
        await pool.query('DELETE FROM documents WHERE id = $1', [existingDoc.id]);
      }

      const { chunks, fileType } = await chunkFile(filePath);
      const embeddedChunks = await embedChunks(chunks);

      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        const docRes = await client.query(
          'INSERT INTO documents (filename, file_hash, file_type, chunk_count) VALUES ($1, $2, $3, $4) RETURNING id',
          [basename, hash, fileType, embeddedChunks.length]
        );
        const documentId = docRes.rows[0].id;

        for (const chunk of embeddedChunks) {
          await client.query(
            'INSERT INTO chunks (document_id, chunk_index, content, metadata, embedding) VALUES ($1, $2, $3, $4, $5)',
            [documentId, chunk.chunkIndex, chunk.content, chunk.metadata, pgvector.toSql(chunk.embedding)]
          );
        }

        await client.query('COMMIT');
        filesProcessed++;
        chunksCreated += embeddedChunks.length;
        console.log(`Successfully ingested: ${basename} (${embeddedChunks.length} chunks)`);
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    } catch (err) {
      console.error(`Error processing file ${basename}:`, err);
    }
  }

  const timeTaken = Date.now() - startTime;
  console.log(`Ingestion Summary: ${filesProcessed} files processed, ${chunksCreated} chunks created, ${skipped} skipped in ${timeTaken}ms`);

  return { filesProcessed, chunksCreated, skipped, timeTaken };
}
