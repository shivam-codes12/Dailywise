import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export const SERVER_ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const CLIENT_BUILD = resolve(SERVER_ROOT, '../client/dist');
