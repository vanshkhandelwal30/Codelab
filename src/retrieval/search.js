import { query } from '../db/pool.js';
import { embedQuery } from '../ingestion/embedder.js';
import pgvector from 'pgvector';

export async function searchChunks(queryText, topK = 5) {
  const embedding = await embedQuery(queryText);
  const sql = `
    SELECT c.id, c.content, c.metadata, c.chunk_index, d.filename,
           1 - (c.embedding <=> $1::vector) AS similarity
    FROM chunks c
    JOIN documents d ON d.id = c.document_id
    ORDER BY c.embedding <=> $1::vector
    LIMIT $2
  `;
  const result = await query(sql, [pgvector.toSql(embedding), topK]);
  return result.rows.map(row => ({
    id: row.id,
    content: row.content,
    metadata: row.metadata,
    chunkIndex: row.chunk_index,
    filename: row.filename,
    similarity: row.similarity
  }));
}
