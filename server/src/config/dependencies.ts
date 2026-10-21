import type { Db } from 'mongodb';
import { getDatabase } from './database.js';

// Tests can supply a temporary database and clock without changing application code.
export interface AppOptions {
  database?: () => Promise<Db>;
  now?: () => Date;
  origin?: string;
  production?: boolean;
}

export function resolveDependencies(options: AppOptions) {
  return {
    database: options.database || getDatabase,
    now: options.now || (() => new Date()),
    origin: options.origin || process.env.APP_ORIGIN,
    production: options.production ?? process.env.NODE_ENV === 'production',
  };
}

export type AppDependencies = ReturnType<typeof resolveDependencies>;
