import { MODULE_ID } from "../constants.mjs";
import { TRAITS } from "./index.mjs";
import { buildTrait } from "./build-trait.mjs";

export const TRAIT_PACK = `${MODULE_ID}.traits`;

/** Checks every entry: unique keys, known trait types, and that every icon exists. Returns a list of problems. */
export async function checkLibrary() {
  const problems = [];
  const seen = new Set();
  const kinds = CONFIG.DC20RPG.DROPDOWN_DATA.monsterTraitTypes;
  const statuses = new Set(Object.keys(CONFIG.DC20RPG.DROPDOWN_DATA.allStatuses));
  for ( const def of TRAITS ) {
    if ( seen.has(def.key) ) problems.push(`${def.key}: duplicate key`);
    seen.add(def.key);
    if ( !(def.kind in kinds) ) problems.push(`${def.key}: unknown kind "${def.kind}"`);
    if ( def.save?.status && !statuses.has(def.save.status) ) problems.push(`${def.key}: unknown status "${def.save.status}"`);
    if ( !Number.isInteger(def.cost) ) problems.push(`${def.key}: cost must be a whole number`);
    try { buildTrait(def); } catch(err) { problems.push(`${def.key}: ${err.message}`); }
    const res = await fetch(def.img, { method: "HEAD" });
    if ( !res.ok ) problems.push(`${def.key}: missing icon ${def.img}`);
  }
  return problems;
}

/** Rebuilds the traits compendium from the library, keeping every id. GM only, for development. */
export async function rebuildTraitPack() {
  const pack = game.packs.get(TRAIT_PACK);
  if ( !pack ) throw new Error(`${TRAIT_PACK} is missing`);
  const problems = await checkLibrary();
  if ( problems.length ) {
    console.error(`${MODULE_ID} | library problems`, problems);
    throw new Error(`${problems.length} library problem(s), see the console`);
  }
  const wasLocked = pack.locked;
  if ( wasLocked ) await pack.configure({ locked: false });
  const old = await pack.getIndex();
  if ( old.size ) await Item.implementation.deleteDocuments([...old.keys()], { pack: TRAIT_PACK });
  const created = await Item.implementation.createDocuments(TRAITS.map(buildTrait), { pack: TRAIT_PACK, keepId: true });
  if ( wasLocked ) await pack.configure({ locked: true });
  return created.length;
}
