import { bumpMastersVersion, nextId, readDb, updateDb } from "../data/db.js";

const MASTER_TYPES = ["buyers", "styles", "fabrics", "colors", "sizes", "units", "seasons"];

function assertType(masterType) {
  if (!MASTER_TYPES.includes(masterType)) {
    throw new Error(`Invalid masterType '${masterType}'. Allowed: ${MASTER_TYPES.join(", ")}`);
  }
}

function normalizeMaster(item) {
  return {
    id: item.id,
    code: item.code,
    name: item.name,
    label: `${item.code} - ${item.name}`,
    active: item.active,
    createdAt: item.createdAt
  };
}

export function listMasters(masterType) {
  assertType(masterType);
  const db = readDb();
  return db.masters[masterType].filter((x) => x.active).map(normalizeMaster);
}

export function listAllMasterOptions() {
  const db = readDb();
  return {
    version: db.meta.mastersVersion,
    buyers: db.masters.buyers.filter((x) => x.active).map(normalizeMaster),
    styles: db.masters.styles.filter((x) => x.active).map(normalizeMaster),
    fabrics: db.masters.fabrics.filter((x) => x.active).map(normalizeMaster),
    colors: db.masters.colors.filter((x) => x.active).map(normalizeMaster),
    sizes: db.masters.sizes.filter((x) => x.active).map(normalizeMaster),
    units: db.masters.units.filter((x) => x.active).map(normalizeMaster),
    seasons: db.masters.seasons.filter((x) => x.active).map(normalizeMaster)
  };
}

export function createMaster(masterType, payload) {
  assertType(masterType);
  const code = String(payload.code ?? "").trim().toUpperCase();
  const name = String(payload.name ?? "").trim();

  if (!code || !name) throw new Error("code and name are required");

  return updateDb((db) => {
    const bucket = db.masters[masterType];
    const duplicate = bucket.find((x) => x.code.toLowerCase() === code.toLowerCase() && x.active);
    if (duplicate) throw new Error(`${masterType} code '${code}' already exists`);

    const row = {
      id: nextId(db),
      code,
      name,
      active: true,
      createdAt: new Date().toISOString()
    };

    bucket.push(row);
    const version = bumpMastersVersion(db);
    return { master: normalizeMaster(row), version };
  });
}

export function getMasterById(masterType, id) {
  assertType(masterType);
  const db = readDb();
  const item = db.masters[masterType].find((x) => x.id === Number(id) && x.active);
  if (!item) throw new Error(`Linked ${masterType.slice(0, -1)} not found: ${id}`);
  return normalizeMaster(item);
}
