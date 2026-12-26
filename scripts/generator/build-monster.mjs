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

export function attributesFor(role, level) {
  const max = level === 0 ? 2 : 3 + Math.floor(level / 5);
  const [first, second] = ROLE_ATTRIBUTES[role] ?? ["mig", "agi"];
  const attrs = { mig: 0, agi: 0, int: 0, cha: 0 };
  attrs[first] = max;
  attrs[second] = Math.ceil(max / 2);
  return Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k, { current: v }]));
}

/* ---------------------------------------------------------------------------------------------------------------- */
/*  Leftover trait points                                                                                            */
/* ---------------------------------------------------------------------------------------------------------------- */

const DAMAGE_STEPS = ["50#-", "25#-", "", "25#+", "50#+"];
const BOOST_CONDITIONS = ["charmed", "frightened", "poisoned", "dazed", "stunned", "paralyzed", "restrained", "slowed",
  "weakened", "impaired", "blinded", "deafened", "immobilized", "taunted"];
const pickOne = list => list[Math.floor(Math.random() * list.length)];

/**
 * What a monster can buy with trait points it has left after its traits: the stat changes DC20's own Monster Creator
 * prices in BASE_TRAITS_COST (more HP, better defenses, resistances, senses, speed, more damage). Each has a limit, so the
 * points spread out instead of piling into one number. `weight` favours what suits the role.
 */
const BOOSTS = [
  { key: "hpPercent", weight: { brute: 3, defender: 3, soldier: 2 }, label: () => "+25% HP",
    can: b => (b.maxHpModifier || 1) < 1.5, apply: b => { b.maxHpModifier = (b.maxHpModifier || 1) + 0.25; } },
  { key: "damage", weight: { brute: 2, striker: 3, soldier: 1 }, label: () => "+25% damage",
    can: b => DAMAGE_STEPS.indexOf(b.damageModifier || "") < DAMAGE_STEPS.length - 1,
    apply: b => { b.damageModifier = DAMAGE_STEPS[DAMAGE_STEPS.indexOf(b.damageModifier || "") + 1]; } },
  { key: "flatHp", weight: { defender: 3, brute: 2 }, label: n => `+${n} HP`, multi: true,
    can: (b, start, level) => (b.flatHpModifier || 0) < Math.ceil(CONFIG.DC20RPG.MONSTERS.AVERAGE_HP[level + 1] / 2),
    apply: b => { b.flatHpModifier = (b.flatHpModifier || 0) + 1; } },
  { key: "pd", weight: { defender: 3, leader: 2, tactician: 2 }, label: n => `+${n} PD`, multi: true,
    can: (b, start) => (b.pdModifier || 0) < (start.pdModifier || 0) + 2, apply: b => { b.pdModifier = (b.pdModifier || 0) + 1; } },
  { key: "ad", weight: { defender: 3, leader: 2, tactician: 2 }, label: n => `+${n} AD`, multi: true,
    can: (b, start) => (b.adModifier || 0) < (start.adModifier || 0) + 2, apply: b => { b.adModifier = (b.adModifier || 0) + 1; } },
  ...["pdr", "edr", "mdr"].map(key => ({ key, weight: { defender: 2, brute: 1 }, label: () => key.toUpperCase(),
    can: b => !b[key], apply: b => { b[key] = true; } })),
  { key: "resistance", weight: { leader: 2, tactician: 2, defender: 1 }, label: (n, picks) => `Resistance (${picks.join(", ")})`,
    multi: true,
    can: b => Object.keys(b.damageResistance).length < 2,
    apply: b => {
      const D = CONFIG.DC20RPG.DROPDOWN_DATA.damageResistances;
      const free = Object.keys(D).filter(k => !b.damageResistance[k] && !b.damageVulnerability[k] && !b.damageImmunity[k]);
      const k = pickOne(free);
      if ( !k ) return null;
      b.damageResistance[k] = D[k];
      return game.i18n.localize(D[k]);
    } },
  { key: "conditionResistance", weight: { leader: 2, tactician: 2, soldier: 1 }, multi: true,
    label: (n, picks) => `Resists ${picks.join(", ")}`,
    can: b => Object.keys(b.conditionResistance).length < 2,
    apply: b => {
      const D = CONFIG.DC20RPG.DROPDOWN_DATA.conditions;
      const free = BOOST_CONDITIONS.filter(k => D[k] && !b.conditionResistance[k] && !b.conditionImmunity[k]);
      const k = pickOne(free);
      if ( !k ) return null;
      b.conditionResistance[k] = D[k];
      return game.i18n.localize(D[k]);
    } },
  { key: "darkvision", weight: {}, label: () => "Darkvision", can: b => !b.darkvision, apply: b => { b.darkvision = true; } },
  { key: "speed", weight: { striker: 3, soldier: 1 }, label: () => "+1 Speed",
    can: (b, start) => (b.speedIncrease || 0) < (start.speedIncrease || 0) + 1, apply: b => { b.speedIncrease = (b.speedIncrease || 0) + 1; } }
];

/**
 * Spends `points` on BOOSTS. Changes `base` in place.
 * @returns {{spent: number, labels: string[]}}
 */
export function spendLeftover(base, points, { role, level }) {
  const start = foundry.utils.deepClone(base);
  const bought = new Map();   // key -> {n, picks}
  let spent = 0;
  for ( let guard = 0; guard < 100 && points > 0; guard++ ) {
    const options = [];
    for ( const boost of BOOSTS ) {
      if ( !boost.can(base, start, level) ) continue;
      const trial = foundry.utils.deepClone(base);
      boost.apply(trial);
      const cost = baseTraitCost(trial) - baseTraitCost(base);
      if ( cost > 0 && cost <= points ) options.push({ boost, cost, weight: boost.weight[role] ?? 1 });
    }
    if ( !options.length ) break;
    let roll = Math.random() * options.reduce((sum, o) => sum + o.weight, 0);
    const choice = options.find(o => (roll -= o.weight) < 0) ?? options.at(-1);
    const pick = choice.boost.apply(base);
    points -= choice.cost;
    spent += choice.cost;
    const entry = bought.get(choice.boost.key) ?? { boost: choice.boost, n: 0, picks: [] };
    entry.n++;
    if ( typeof pick === "string" ) entry.picks.push(pick);
    bought.set(choice.boost.key, entry);
  }
  // "+25% HP" bought twice reads better as "+50% HP".
  const labels = [...bought.values()].map(({ boost, n, picks }) => {
    if ( boost.key === "hpPercent" || boost.key === "damage" ) return boost.label().replace("25", String(25 * n));
    return boost.label(n, picks);
  });
  return { spent, labels };
}

/* ---------------------------------------------------------------------------------------------------------------- */
/*  Plan, then create                                                                                                */
/* ---------------------------------------------------------------------------------------------------------------- */

/**
 * Plans a monster without making anything: its base traits, trait points and picked traits. Pass the plan to
 * createMonster to make it, or change plan.traits first (the preview window does).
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
 * @param {boolean} [o.spendLeftover=true]  spend points left after the traits on stat boosts
 */
export async function planMonster(o) {
  const startBase = baseTraitsFor(o.type, o.role);
  const budget = traitBudget(o.level, startBase) - baseTraitCost(startBase);
  const extra = o.extraTraits ?? [];
  const extraCost = extra.reduce((s, t) => s + traitCost(t), 0);
  const traits = await pickTraits({ type: o.type, role: o.role, level: o.level, budget: budget - extraCost,
    keep: extra, exclude: o.exclude });
  const plan = { o, startBase, budget, extra, traits, base: null, boosts: { spent: 0, labels: [] } };
  refreshBoosts(plan);
  return plan;
}

/** Points a plan's traits use, the extra (made-for-it) traits included. */
export const planSpent = plan => [...plan.extra, ...plan.traits].reduce((s, t) => s + traitCost(t), 0);

/** Works out the stat boosts again after the plan's traits changed. */
export function refreshBoosts(plan) {
  plan.base = foundry.utils.deepClone(plan.startBase);
  const left = plan.budget - planSpent(plan);
  plan.boosts = (plan.o.spendLeftover !== false && left > 0)
    ? spendLeftover(plan.base, left, { role: plan.o.role, level: plan.o.level })
    : { spent: 0, labels: [] };
  return plan;
}

/** HP, defenses and speed the monster will have, worked out the way DC20's scaleToLevel does. */
export function planStats(plan) {
  const M = CONFIG.DC20RPG.MONSTERS;
  const { level, rank } = plan.o;
  const b = plan.base;
  let multiplier = b.maxHpModifier || 1;
  if ( rank === "legendary" ) multiplier *= 4;
  else if ( rank === "epic" ) multiplier *= 2;
  else if ( rank === "minion" ) multiplier *= 0.5;
  const avgDef = M.AVERAGE_DEFENCE[level + 1];
  return {
    hp: Math.ceil(M.AVERAGE_HP[level + 1] * multiplier) + (b.flatHpModifier || 0),
    pd: avgDef + (b.pdModifier || 0),
    ad: avgDef + (b.adModifier || 0),
    speed: 5 + (b.speedIncrease * 3) - b.speedDecrease
  };
}

function actorData(plan) {
  const o = plan.o;
  const base = plan.base;
  const level = o.level;
  const reactionPoints = o.rank === "legendary" ? 6 : (o.rank === "epic" ? 3 : 0);
  const stats = planStats(plan);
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
    flags: { [MODULE_ID]: { generated: true, startBase: plan.startBase, boosts: plan.boosts.labels } },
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
        ground: { value: stats.speed },
        climbing: { fullSpeed: base.climb },
        swimming: { fullSpeed: base.swim },
        burrow: { fullSpeed: base.burrow },
        flying: { fullSpeed: base.fly }
      },
      defences: {
        precision: { normal: stats.pd },
        area: { normal: stats.ad }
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
  let journal = o.description ?? "";
  if ( plan.boosts.labels.length ) {
    journal += `<p><em>Trait points left after its traits went to:</em> ${plan.boosts.labels.join(", ")}.</p>`;
  }
  if ( journal ) data.system.journal = journal;
  return { data, reactionPoints };
}

/** Item data for a trait picked from a compendium, ready to add to a monster. */
export function pickedTraitData(item, sort) {
  const obj = item.toObject();
  obj.sort = sort;
  obj._stats = { ...(obj._stats ?? {}), compendiumSource: item.uuid };
  foundry.utils.setProperty(obj, `flags.${MODULE_ID}.picked`, true);
  return obj;
}

/**
 * Sets a monster's current HP to its maximum, less any damage it has taken. DC20's own scaling changes only the maximum,
 * which leaves a new monster at the system's default current HP.
 */
export async function fillHealth(actor, damage = 0) {
  const health = actor.system.resources.health;
  const current = Math.max(1, health.max - damage);
  if ( health.max > 0 && health.current !== current ) await actor.update({ "system.resources.health.current": current });
}

/** Makes the monster a plan describes. */
export async function createMonster(plan) {
  const { data, reactionPoints } = actorData(plan);
  const actor = await Actor.implementation.create(data);
  await actor.monsterConfig.scaleToLevel();
  if ( reactionPoints ) await actor.monsterConfig.addReactionPoints();
  const extra = plan.extra;
  const extraData = extra.map((t, index) => ({ ...foundry.utils.deepClone(t), sort: (index + 1) * CONST.SORT_INTEGER_DENSITY }));
  const created = await actor.createEmbeddedDocuments("Item", [...extraData,
    ...plan.traits.map((t, index) => pickedTraitData(t, (extra.length + index + 1) * CONST.SORT_INTEGER_DENSITY))]);
  await actor.setFlag(MODULE_ID, "budget", { total: plan.budget, spent: planSpent(plan), boosts: plan.boosts.spent });
  // Library traits that summon monsters (Summon Lesser Fiends) get their summon monster now.
  const { ensureSummon, isLibrarySummon } = await import("./summoner.mjs");
  for ( const item of created ) if ( isLibrarySummon(item) ) await ensureSummon(actor, item);
  await fillHealth(actor);
  return actor;
}

/** Plans and makes a monster in one go. */
export async function buildMonster(o) {
  return createMonster(await planMonster(o));
}
