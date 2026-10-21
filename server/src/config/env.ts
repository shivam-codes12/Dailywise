import { config } from 'dotenv';
import { join } from 'node:path';
import { SERVER_ROOT } from './paths.js';

// Resolve relative to this package, so root and workspace commands use the same file.
config({ path: join(SERVER_ROOT, '.env'), quiet: true });
