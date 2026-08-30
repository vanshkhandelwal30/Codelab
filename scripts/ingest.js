import path from 'path';
import { ingestDirectory } from '../src/ingestion/ingest.js';
import { close } from '../src/db/pool.js';

async function main() {
  try {
    const dirArg = process.argv[2] || './docs';
    const dirPath = path.resolve(dirArg);
    
    console.log('🔄 Starting document ingestion...');
    console.log(`Directory: ${dirPath}`);
    
    const results = await ingestDirectory(dirPath);
    
    console.log(`Files processed: ${results?.filesProcessed || 0}`);
    console.log(`Chunks created: ${results?.chunksCreated || 0}`);
    console.log(`Files skipped: ${results?.skipped || 0}`);
    console.log(`Time taken: ${results?.timeTaken || 0}ms`);
    
  } catch (error) {
    console.error('Error during ingestion:', error);
    process.exitCode = 1;
  } finally {
    await close();
  }
}

main();
