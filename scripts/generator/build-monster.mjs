import { MODULE_ID } from "../constants.mjs";
import { pickTraits, traitCost } from "./pick-traits.mjs";

/**
 * Builds a DC20 monster the way DC20's own Monster Creator does, then adds traits from pickTraits.
 * The rules math (HP, defenses, damage, trait points, role and type changes) all comes from CONFIG.DC20RPG.MONSTERS and the
 * actor's own monsterConfig.scaleToLevel(), so it stays in step with the DC20 system. Checked against DC20 0.10.7.1.
 */

/** Same starting traits as DC20's creator. */
const DEFAULT_BASE_TRAITS = {
  darkvision: false, tremorsense: false, blindsight: false, truesight: false,
  pdr: false, edr: false, mdr: false,
  maxHpModifier: 1, damageModifier: "", flatHpModifier: 0, pdModifier: 0, adModifier: 0,
  damageVulnerability: {}, damageResistance: {}, damageImmunity: {},
  conditionResistance: {}, conditionVulnerability: {}, conditionImmunity: {},
  speedIncrease: 0, speedDecrease: 0, fly: false, climb: false, swim: false, burrow: false,
  maxTraitModifier: 0
};

/** Which attribute each role leans on. The first gets the maximum, the second half of it. */
const ROLE_ATTRIBUTES = {
  brute: ["mig", "agi"],
  defender: ["mig", "cha"],
  soldier: ["mig", "agi"],
  striker: ["agi", "mig"],
  tactician: ["int", "agi"],
  leader: ["cha", "int"]
};

/** Base traits after DC20's role and type changes, exactly as the creator's Default button sets them. */
export function baseTraitsFor(type, role) {
  const base = foundry.utils.deepClone(DEFAULT_BASE_TRAITS);
  const M = CONFIG.DC20RPG.MONSTERS;
  Object.assign(base, foundry.utils.deepClone(M.ROLE_CHANGES[role] ?? {}));
  Object.assign(base, foundry.utils.deepClone(M.TYPE_CHANGES[type] ?? {}));
  return base;
}

/** Trait points the base traits use up, as DC20's creator counts them. */
export function baseTraitCost(base) {
  const costs = CONFIG.DC20RPG.MONSTERS.BASE_TRAITS_COST;
  let total = 0;
  for ( const [key, value] of Object.entries(base) ) {
    if ( key === "maxTraitModifier" ) continue;
    if ( key === "damageModifier" ) {
      if ( !value ) continue;
      const [v, s] = value.split("#");
      let cost = s === "+" ? 1 : (s === "-" ? -1 : 0);
      if ( v === "25" ) cost *= 4;
      if ( v === "50" ) cost *= 8;
      total += cost;
    }
    else if ( key === "maxHpModifier" ) {
      const v = value - 1;
      let cost = v > 0 ? 1 : (v < 0 ? -1 : 0);
      if ( Math.abs(v) === 0.25 ) cost *= 4;
      if ( Math.abs(v) === 0.5 ) cost *= 8;
      total += cost;
    }
    else {
      const each = costs[key] ?? 0;
      if ( typeof value === "object" ) total += Object.keys(value).length * each;
      else if ( typeof value === "boolean" ) total += value ? each : 0;
      else if ( typeof value === "number" ) total += each * value;
    }
  }
  return total;
}

export function traitBudget(level, base) {
  return 4 + (2 * level) + (base.maxTraitModifier || 0);
}

function attributesFor(role, level) {
  const max = level === 0 ? 2 : 3 + Math.floor(level / 5);
  const [first, second] = ROLE_ATTRIBUTES[role] ?? ["mig", "agi"];
  const attrs = { mig: 0, agi: 0, int: 0, cha: 0 };
  attrs[first] = max;
  attrs[second] = Math.ceil(max / 2);
  return Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k, { current: v }]));
}

/**
 * @param {object} o
 * @param {string} o.name
 * @param {string} o.type, o.role, o.size, o.tier, o.rank
 * @param {number} o.level
 * @param {string} [o.img]
 * @param {string} [o.description]   HTML for the monster's notes
 * @param {Folder} [o.folder]
 * @param {object[]} [o.extraTraits]  item data for traits made for this monster (a summoner's Summon), listed first;
 *                                    their cost comes out of the trait points
 * @param {Function} [o.exclude]      (item) => true for library traits this monster must not get
 * @returns {Promise<Actor>}
 */
export async function buildMonster(o) {
  const M = CONFIG.DC20RPG.MONSTERS;
  const base = baseTraitsFor(o.type, o.role);
  const level = o.level;
  const reactionPoints = o.rank === "legendary" ? 6 : (o.rank === "epic" ? 3 : 0);

  const avgDef = M.AVERAGE_DEFENCE[level + 1];
  const damageTypes = {};
  for ( const key of Object.keys(CONFIG.DC20RPG.DROPDOWN_DATA.damageTypes) ) {
    if ( key === "true" ) continue;
    damageTypes[key] = {
      vulnerability: Boolean(base.damageVulnerability[key]),
      resistance: Boolean(base.damageResistance[key]),
      immune: Boolean(base.damageImmunity[key])
    };
  }
  const statusResistances = {};
  for ( const key of new Set([...Object.keys(base.conditionVulnerability), ...Object.keys(base.conditionResistance),
    ...Object.keys(base.conditionImmunity)]) ) {
    statusResistances[key] = {
      vulnerability: Boolean(base.conditionVulnerability[key]),
      resistance: Boolean(base.conditionResistance[key]),
      immunity: Boolean(base.conditionImmunity[key])
    };
  }

  const data = {
    name: o.name,
    type: "npc",
    folder: o.folder?.id ?? null,
    flags: { [MODULE_ID]: { generated: true } },
    system: {
      details: { level, creatureType: o.type, creatureRole: o.role },
      size: { size: o.size },
      attributes: attributesFor(o.role, level),
      senses: {
        darkvision: { range: base.darkvision ? 10 : 0 },
        tremorsense: { range: base.tremorsense ? 3 : 0 },
        blindsight: { range: base.blindsight ? 3 : 0 },
        truesight: { range: base.truesight ? 10 : 0 }
      },
      movement: {
        ground: { value: 5 + (base.speedIncrease * 3) - base.speedDecrease },
        climbing: { fullSpeed: base.climb },
        swimming: { fullSpeed: base.swim },
        burrow: { fullSpeed: base.burrow },
        flying: { fullSpeed: base.fly }
      },
      defences: {
        precision: { normal: avgDef + (base.pdModifier || 0) },
        area: { normal: avgDef + (base.adModifier || 0) }
      },
      damageReduction: {
        pdr: { active: base.pdr }, edr: { active: base.edr }, mdr: { active: base.mdr },
        damageTypes
      },
      statusResistances,
      scaling: { isScalingMonster: true, tier: o.tier, rank: o.rank, reactionPoints, baseTraits: base }
    }
  };
  if ( o.img ) {
    data.img = o.img;
    data.prototypeToken = { texture: { src: o.img } };
  }
  if ( o.description ) data.system.journal = o.description;

  // Pick traits before creating anything, so a failure leaves no half-made actor behind.
  const budget = traitBudget(level, base) - baseTraitCost(base);
  const extra = o.extraTraits ?? [];
  const traits = await pickTraits({ type: o.type, role: o.role, level, budget: budget - extra.reduce((s, t) => s + traitCost(t), 0),
    keep: extra, exclude: o.exclude });

  const actor = await Actor.implementation.create(data);
  await actor.monsterConfig.scaleToLevel();
  if ( reactionPoints ) await actor.monsterConfig.addReactionPoints();
  const extraData = extra.map((t, index) => ({ ...foundry.utils.deepClone(t), sort: (index + 1) * CONST.SORT_INTEGER_DENSITY }));
  await actor.createEmbeddedDocuments("Item", [...extraData, ...traits.map((t, index) => {
    const obj = t.toObject();
    obj.sort = (extra.length + index + 1) * CONST.SORT_INTEGER_DENSITY;
    obj._stats = { ...(obj._stats ?? {}), compendiumSource: t.uuid };
    foundry.utils.setProperty(obj, `flags.${MODULE_ID}.picked`, true);
    return obj;
  })]);
  const spent = [...extra, ...traits].reduce((sum, t) => sum + traitCost(t), 0);
  await actor.setFlag(MODULE_ID, "budget", { total: budget, spent });
  return actor;
}
