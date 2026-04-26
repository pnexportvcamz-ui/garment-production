import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.resolve(__dirname, "../../data/erp.json");

const defaultDb = {
  meta: {
    nextId: 1,
    mastersVersion: Date.now(),
    updatedAt: new Date().toISOString()
  },
  masters: {
    buyers: [],
    styles: [],
    fabrics: [],
    colors: [],
    sizes: [],
    units: [],
    seasons: []
  },
  production: {
    orders: [],
    operations: []
  }
};

function ensureDb() {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDb, null, 2));
  }
}

export function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw);
}

export function writeDb(db) {
  db.meta.updatedAt = new Date().toISOString();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

export function nextId(db) {
  const id = db.meta.nextId;
  db.meta.nextId += 1;
  return id;
}

export function bumpMastersVersion(db) {
  db.meta.mastersVersion = Date.now();
  return db.meta.mastersVersion;
}

export function updateDb(mutator) {
  const db = readDb();
  const result = mutator(db);
  writeDb(db);
  return result;
}
