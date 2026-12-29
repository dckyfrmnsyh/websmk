import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LIB_DIR = path.dirname(fileURLToPath(import.meta.url));

/** Folder server/ */
export const SERVER_DIR = path.resolve(LIB_DIR, '..');

/** Root project (tempat package.json, dist, .env) */
export const PROJECT_ROOT = path.resolve(SERVER_DIR, '..');

/** Folder penyimpanan file media yang diupload */
export const UPLOADS_DIR = path.resolve(SERVER_DIR, 'uploads');

/** Folder hasil build frontend (Vite) */
export const DIST_DIR = path.resolve(PROJECT_ROOT, 'dist');
