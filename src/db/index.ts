import 'dotenv/config';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';
import { memoryDb } from './memory-db';
import { PROMPTS_TABLE_DDL } from './prompts-ddl';

const databaseUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.STORAGE_URL;

const isLivePostgresUrl =
  Boolean(databaseUrl) &&
  !databaseUrl?.includes('ep-sample-pooler') &&
  !databaseUrl?.includes('placeholder') &&
  databaseUrl?.startsWith('postgres');

export const db: any = isLivePostgresUrl
  ? drizzle(neon(databaseUrl!), { schema })
  : memoryDb;

// The prompts table was added after the initial launch. Create it on first use
// (once per server instance) so existing deployments need no manual migration.
let promptsTableReady: Promise<void> | null = null;

export function ensurePromptsTable(): Promise<void> {
  if (!isLivePostgresUrl) return Promise.resolve();
  if (!promptsTableReady) {
    const sql = neon(databaseUrl!);
    promptsTableReady = sql(PROMPTS_TABLE_DDL)
      .then(() => undefined)
      .catch((err) => {
        promptsTableReady = null;
        throw err;
      });
  }
  return promptsTableReady;
}
