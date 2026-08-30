import pg from 'pg';
import { registerTypes } from 'pgvector/pg';
import config from '../config/index.js';

const { Pool } = pg;

const pool = new Pool({
  host: config.postgresHost,
  port: config.postgresPort,
  database: config.postgresDb,
  user: config.postgresUser,
  password: config.postgresPassword,
});

pool.on('connect', async (client) => {
  await registerTypes(client);
});

export const query = (text, params) => pool.query(text, params);

export const getClient = () => pool.connect();

export const close = () => pool.end();

export default pool;
