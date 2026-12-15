/**
 * Turns a short trait entry from the library into a full DC20 monster trait (a "feature" Item with featureType "monster").
 *
 * A trait entry:
 * {
 *   key: "mf_grave_chill",            unique, becomes system.itemKey; its hash becomes the Item id
 *   name: "Grave Chill",
 *   img: "icons/...",                  a Foundry core icon
 *   kind: "pdAttack",                  DC20 trait type: pdAttack, adAttack, offense, defense, movement, senses,
 *                                      checkSave, damageMitigation, utility, statistics, roundAction
 *   cost: 1,                           trait points (DC20 gives a monster 4 + 2 x level)
 *   types: ["undead"] | "all",         creature types it suits
 *   roles: ["brute"] | "all",          roles it suits (omit for none)
 *   ap: 1, reaction: false,            action cost; reaction traits are used outside the monster's turn
 *   text: "<p>...</p>",                the rules text players and the GM read; @lookup(sdmg) prints the damage
 *   attack: {                          only for attacks
 *     range: "melee" | "ranged" | "area",
 *     reach: 1, distance: 10,          melee reach and ranged distance, in Spaces
 *     vs: "pd" | "ad",                 which defense it targets
 *     check: "martial" | "spell",
 *     damage: "@sdmg", type: "slashing",
 *     area: { shape: "cone", size: 3 } area attacks only
 *   },
 *   save: { key: "mig", status: "prone" }   a save the target makes on a hit; status is applied on a failure
 *   effects: [{ name, changes: [...] }]      passive effects on the monster itself
 * }
 */
import { MODULE_ID } from "../constants.mjs";

const TYPE_LABELS = () => CONFIG.DC20RPG.DROPDOWN_DATA.creatureTypes;
const ROLE_LABELS = () => CONFIG.DC20RPG.DROPDOWN_DATA.creatureRoles;

/** A stable 16-character Foundry id from a trait key, so rebuilding the pack keeps every id. */
export function stableId(key) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  let id = "";
  for ( let round = 0; id.length < 16; round++ ) {
    for ( const ch of `${key}#${round}` ) {
      h1 = Math.imul(h1 ^ ch.charCodeAt(0), 16777619) >>> 0;
      h2 = Math.imul(h2 + ch.charCodeAt(0), 2246822519) >>> 0;
    }
    let n = (h1 ^ h2) >>> 0;
    for ( let i = 0; (i < 5) && (id.length < 16); i++ ) { id += chars[n % 62]; n = Math.floor(n / 62); }
  }
  return id;
}

function labels(list, all) {
  if ( !list ) return {};
  const keys = list === "all" ? Object.keys(all) : list;
  return Object.fromEntries(keys.map(k => {
    if ( !(k in all) ) throw new Error(`${MODULE_ID} | unknown key "${k}"`);
    return [k, all[k]];
  }));
}

function subId(key, part) {
  return stableId(`${key}:${part}`);
}

export function buildTrait(def) {
  const system = {
    description: def.text,
    featureType: "monster",
    itemKey: def.key,
    usable: Boolean(def.attack || def.ap || def.reaction),
    isReaction: Boolean(def.reaction),
    costs: { resources: { ap: def.ap ?? null }, charges: { subtract: 0 } },
    monsterTrait: {
      creatureTypes: labels(def.types, TYPE_LABELS()),
      // DC20's picker takes a trait if its type OR its role matches, so a type-specific trait that also listed roles
      // would turn up on every creature type with those roles. Only traits for any type carry roles for DC20;
      // the roles of the others live in this module's flags, for its own generator.
      creatureRoles: def.types === "all" ? labels(def.roles, ROLE_LABELS()) : {},
      traitValue: def.cost,
      traitType: def.kind,
      impact: 0
    },
    effectsConfig: { toggleItem: true }
  };

  if ( def.attack ) {
    const a = def.attack;
    const vs = a.vs === "ad" ? "area" : "precision";
    system.actionType = "attack";
    system.attack = { rangeType: a.range, checkType: a.check ?? "martial", targetDefence: vs, closeQuarters: false };
    system.check = { checkKey: (a.check === "spell") ? "spe" : "mar", againstDC: true, checkDC: 10 };
    system.range = { melee: a.reach ?? 1, normal: a.distance ?? null };
    system.target = { areas: { default: a.area ? { area: a.area.shape, distance: a.area.size } : {} } };
    // damage: null for an attack that only applies its save, such as a web that restrains.
    system.formulas = a.damage === null ? {} : {
      [subId(def.key, "damage")]: { formula: a.damage ?? "@sdmg", type: a.type, category: "damage" }
    };
  }
  else if ( def.ap || def.reaction ) system.actionType = "other";

  if ( def.save ) {
    system.rollRequests = {
      [subId(def.key, "save")]: {
        category: "save", saveKey: def.save.key, contestedKey: "",
        dcCalculation: def.attack?.check === "spell" ? "spell" : "martial", dc: 0, addMasteryToDC: true
      }
    };
    if ( def.save.status ) {
      system.againstStatuses = {
        [subId(def.key, "status")]: { id: def.save.status, stacks: 1, repeatedSaveKey: def.save.key }
      };
    }
  }

  const effects = (def.effects ?? []).map((e, i) => ({
    _id: subId(def.key, `effect${i}`),
    name: e.name ?? def.name,
    img: def.img,
    disabled: false,
    transfer: true,
    description: e.description ?? "",
    system: {
      applyToSelf: true,
      changes: e.changes.map(c => ({ useCustom: false, phase: "initial", priority: null, type: "add", ...c }))
    }
  }));

  return {
    _id: stableId(def.key),
    name: def.name,
    type: "feature",
    img: def.img,
    system,
    effects,
    flags: { [MODULE_ID]: {
      library: true, key: def.key,
      types: def.types === "all" ? "all" : (def.types ?? []),
      roles: def.roles === "all" ? "all" : (def.roles ?? [])
    } }
  };
}
