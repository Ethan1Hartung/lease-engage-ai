import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, '..', 'db.json');

async function ensureDb() {
  try {
    await fs.access(DB_PATH);
  } catch (_) {
    await fs.writeFile(DB_PATH, JSON.stringify({ calls: [] }, null, 2), 'utf-8');
  }
}

async function readDb() {
  await ensureDb();
  const content = await fs.readFile(DB_PATH, 'utf-8');
  try {
    return JSON.parse(content || '{"calls":[]}');
  } catch (_) {
    return { calls: [] };
  }
}

async function writeDb(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

export async function addCallRecord({ leadName = 'Prospect', transcript, objection, response }) {
  const db = await readDb();
  const now = new Date().toISOString();
  const record = {
    id: randomUUID(),
    leadName,
    transcript,
    objection,
    response,
    createdAt: now,
  };
  db.calls.unshift(record);
  await writeDb(db);
  return record;
}

export async function getAllCalls() {
  const db = await readDb();
  return db.calls || [];
}
