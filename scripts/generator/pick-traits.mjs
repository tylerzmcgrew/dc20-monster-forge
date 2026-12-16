import { MODULE_ID } from "../constants.mjs";

/**
 * Picks monster traits for a type, role and trait-point budget.
 *
 * DC20's own Random Traits takes any trait whose type OR role matches, with no preference, so a Dragon Brute can come out
 * with a Fey charm and a Construct cannon. This picker scores each trait instead:
 *   3  fits the type and the role
 *   2  fits the type only
 *   1  fits any type and the role (or, for traits from other packs that list no types, the role)
 * It draws the group first and then a trait inside it, so a big pack of generic traits (DC20's Monster Collection has over
 * a hundred per role) can't crowd out the handful written for one type.
 */

/** Every monster trait in every Item compendium the user can see, read once per session. */
let traitCache = null;

export async function allMonsterTraits({ refresh = false, allPacks = false } = {}) {
  if ( traitCache && !refresh && !allPacks ) return traitCache;
  const traits = [];
  const off = new Set(allPacks ? [] : (game.settings.get(MODULE_ID, "traitPacks")?.off ?? []));
  for ( const pack of game.packs ) {
    if ( pack.documentName !== "Item" || !pack.visible || off.has(pack.collection) ) continue;
    const index = await pack.getIndex({ fields: ["type", "system.featureType", "system.monsterTrait"] });
    const ids = index.filter(i => (i.type === "feature") && (i.system?.featureType === "monster") && i.system?.monsterTrait?.traitType)
      .map(i => i._id);
    if ( !ids.length ) continue;
    const docs = await pack.getDocuments({ _id__in: ids });
    traits.push(...docs.filter(d => d.isMonsterTrait));
  }
  if ( !allPacks ) traitCache = traits;
  return traits;
}

export function clearTraitCache() {
  traitCache = null;
}

/** The types and roles a trait fits. Our own traits keep their roles in flags (see build-trait.mjs). */
export function traitFit(item) {
  const own = item.flags?.[MODULE_ID];
  if ( own?.library ) {
    const all = (list, labels) => list === "all" ? Object.keys(labels) : list;
    return {
      types: all(own.types, CONFIG.DC20RPG.DROPDOWN_DATA.creatureTypes),
      roles: all(own.roles, CONFIG.DC20RPG.DROPDOWN_DATA.creatureRoles),
      anyType: own.types === "all"
    };
  }
  const t = item.system.monsterTrait;
  const types = Object.keys(t.creatureTypes ?? {});
  return { types, roles: Object.keys(t.creatureRoles ?? {}), anyType: !types.length };
}

export function traitScore(item, type, role) {
  const fit = traitFit(item);
  const typeFits = fit.types.includes(type);
  const roleFits = fit.roles.includes(role);
  if ( typeFits && roleFits ) return 3;
  if ( typeFits && !fit.anyType ) return 2;
  if ( fit.anyType && roleFits ) return 1;
  return 0;
}

export const traitCost = item => parseInt(item.system.monsterTrait?.traitValue) || 0;
const kindOf = item => item.system.monsterTrait?.traitType;
const ATTACKS = new Set(["pdAttack", "adAttack"]);

/** How often each group is drawn: 60% fit type and role, 30% fit the type, 10% generic for the role. */
const GROUP_CHANCE = { 3: 0.6, 2: 0.3, 1: 0.1 };

/**
 * Draws a group by GROUP_CHANCE among the groups that have something in them, then a trait from it at random
 * (weighted by `weight` when given).
 */
function groupPick(list, weight) {
  if ( !list.length ) return null;
  const groups = {};
  for ( const c of list ) (groups[c.score] ??= []).push(c);
  const scores = Object.keys(groups);
  const total = scores.reduce((sum, k) => sum + GROUP_CHANCE[k], 0);
  let roll = Math.random() * total;
  let score = scores.at(-1);
  for ( const k of scores ) {
    roll -= GROUP_CHANCE[k];
    if ( roll < 0 ) { score = k; break; }
  }
  const group = groups[score];
  if ( weight ) {
    let w = Math.random() * group.reduce((sum, c) => sum + weight(c), 0);
    for ( const c of group ) {
      w -= weight(c);
      if ( w < 0 ) return c;
    }
  }
  return group[Math.floor(Math.random() * group.length)];
}

/**
 * @param {object} o
 * @param {string} o.type       creature type key
 * @param {string} o.role       role key
 * @param {number} o.level
 * @param {number} o.budget     trait points to spend
 * @param {Item[]} [o.pool]     traits to choose from (default: every installed monster trait)
 * @param {Item[]} [o.keep]     traits already chosen (their cost is already out of the budget)
 * @param {Function} [o.exclude] (item) => true for traits never to pick
 * @returns {Promise<Item[]>}   the chosen traits, without the kept ones
 */
export async function pickTraits({ type, role, level, budget, pool, keep = [], exclude }) {
  pool ??= await allMonsterTraits();
  const taken = new Set(keep.map(i => i.name));
  const candidates = pool
    .map(item => ({ item, score: traitScore(item, type, role) }))
    .filter(c => c.score > 0 && !taken.has(c.item.name) && !exclude?.(c.item));

  // How many traits: about one for every 2.5 points (most traits cost 1 or 2), 3 to 10 in all, give or take one.
  const keptCost = keep.reduce((sum, i) => sum + traitCost(i), 0);
  const target = Math.clamp(Math.round((budget + keptCost) / 2.5), 3, 10) + Math.floor(Math.random() * 3) - 1;
  let slots = Math.max(1, target - keep.length);
  let points = budget;
  const chosen = [];

  const take = c => {
    chosen.push(c.item);
    taken.add(c.item.name);
    points -= traitCost(c.item);
    slots--;
  };
  const open = () => candidates.filter(c => !taken.has(c.item.name));
  const affordable = list => list.filter(c => traitCost(c.item) <= points);
  // With points to spare for each place left, lean towards the bigger traits.
  const weight = () => (points / Math.max(1, slots)) >= 3 ? (c => Math.max(1, traitCost(c.item))) : null;

  // Every monster needs a way to hurt things: one PD attack, then an AD attack if one fits. The PD attack is taken even
  // when the points can't pay for it (a level 0 Defender has none), using the cheapest one.
  const keptKinds = new Set(keep.map(kindOf));
  for ( const kind of ["pdAttack", "adAttack"] ) {
    if ( keptKinds.has(kind) || slots <= 0 ) continue;
    const ofKind = open().filter(c => kindOf(c.item) === kind);
    let c = groupPick(affordable(ofKind), weight());
    if ( !c && kind === "pdAttack" && ofKind.length ) {
      const cheapest = Math.min(...ofKind.map(x => traitCost(x.item)));
      c = groupPick(ofKind.filter(x => traitCost(x.item) === cheapest));
    }
    if ( c ) take(c);
  }

  // Fill the rest. At most 3 attacks in all, and a trait that gives points back only now and then.
  while ( slots > 0 && points > 0 ) {
    const attacks = [...keep, ...chosen].filter(i => ATTACKS.has(kindOf(i))).length;
    let list = affordable(open()).filter(c => !(ATTACKS.has(kindOf(c.item)) && attacks >= 3));
    if ( Math.random() > 0.2 ) list = list.filter(c => traitCost(c.item) > 0);
    if ( !list.length ) break;
    // Prefer something that uses the last points exactly, the way DC20's own picker does.
    const exact = list.filter(c => traitCost(c.item) === points);
    const c = groupPick(exact.length && Math.random() < 0.5 ? exact : list, weight());
    if ( !c ) break;
    take(c);
  }
  return chosen;
}

/**
 * Picks one trait to replace `old` on a monster: same kind when possible (an attack stays an attack of the same defense),
 * fitting the monster's type and role, and costing no more than the old trait plus the points the monster has left.
 * @param {object} o
 * @param {Item}   o.old        the trait being replaced
 * @param {Item[]} o.others     the monster's other traits (kept, and never picked again)
 * @param {string} o.type, o.role
 * @param {number} o.points     points available: the old trait's cost plus any unspent points
 * @returns {Promise<Item|null>}
 */
export async function pickReplacement({ old, others, type, role, points, pool, exclude }) {
  pool ??= await allMonsterTraits();
  const taken = new Set([old.name, ...others.map(i => i.name)]);
  const kind = kindOf(old);
  const candidates = pool
    .map(item => ({ item, score: traitScore(item, type, role) }))
    .filter(c => c.score > 0 && !taken.has(c.item.name) && traitCost(c.item) <= points && !exclude?.(c.item));
  const attacks = others.filter(i => ATTACKS.has(kindOf(i))).length;
  const sameKind = candidates.filter(c => kindOf(c.item) === kind);
  const anyKind = candidates.filter(c => !(ATTACKS.has(kindOf(c.item)) && attacks >= 3) && traitCost(c.item) > 0);
  // An attack is only swapped for another attack, so a monster never loses its way to hurt things.
  const list = sameKind.length ? sameKind : (ATTACKS.has(kind) ? [] : anyKind);
  return groupPick(list)?.item ?? null;
}
