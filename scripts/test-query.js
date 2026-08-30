import { searchChunks } from '../src/retrieval/search.js';
import { close } from '../src/db/pool.js';

async function main() {
  try {
    const queryText = process.argv[2];
    if (!queryText) {
      console.log('Usage: node scripts/test-query.js "your question here"');
      process.exit(1);
    }

    console.log(`🔍 Query: "${queryText}"`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    const results = await searchChunks(queryText);

    if (results.length === 0) {
      console.log('❌ No results found.');
    } else {
      results.forEach((result, index) => {
        let section = 'None';
        if (result.metadata) {
          const levels = [];
          if (result.metadata.h1) levels.push(result.metadata.h1);
          if (result.metadata.h2) levels.push(result.metadata.h2);
          if (result.metadata.h3) levels.push(result.metadata.h3);
          if (levels.length > 0) section = levels.join(' > ');
        }

        let content = result.content;
        if (content.length > 200) {
          content = content.substring(0, 200) + '...';
        }

        console.log(`📄 Result ${index + 1} (similarity: ${result.similarity.toFixed(4)})`);
        console.log(`   Source: ${result.filename}`);
        console.log(`   Section: ${section}`);
        console.log(`   Content: ${content}\n`);
      });
    }
  } catch (error) {
    console.error('Error during query:', error);
    process.exitCode = 1;
  } finally {
    await close();
  }
}

main();
