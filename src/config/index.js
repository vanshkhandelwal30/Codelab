import dotenv from 'dotenv';
dotenv.config();

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY is missing in environment variables.');
}

const config = {
  geminiApiKey: process.env.GEMINI_API_KEY,
  postgresHost: process.env.POSTGRES_HOST || 'localhost',
  postgresPort: parseInt(process.env.POSTGRES_PORT || '5432', 10),
  postgresDb: process.env.POSTGRES_DB || 'ai_support',
  postgresUser: process.env.POSTGRES_USER || 'postgres',
  postgresPassword: process.env.POSTGRES_PASSWORD || 'postgres',
  embeddingModel: 'gemini-embedding-2',
  embeddingDimension: 768,
  chunkSize: 800,
  chunkOverlap: 120
};

export default config;
