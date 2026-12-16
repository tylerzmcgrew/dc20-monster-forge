import { MODULE_ID } from "../constants.mjs";
import { allBaseItems } from "./base-items.mjs";
import {
  allMagicProperties, asksOnApply, basePower, checkItem, family, fitsBase, isArtifact, isCursed, isOutdated, isVariable
} from "./magic-rules.mjs";

const pickOne = list => list[Math.floor(Math.random() * list.length)];

function weightedOne(list, weight) {
  const total = list.reduce((s, x) => s + weight(x), 0);
  if ( total <= 0 ) return null;
  let roll = Math.random() * total;
  for ( const x of list ) {
    roll -= weight(x);
    if ( roll < 0 ) return x;
  }
  return list.at(-1);
}

/**
 * Rolls a random magic item that follows DC20's rules.
 * Properties that ask the GM a question when applied (such as "which damage type") are left to the builder, so a
 * random item never stops for input. Properties the Magic Pack marks as outdated (possibly unbalanced) are left out too.
 * @param {object} o
 * @param {number} o.maxPower            Magic Power limit
 * @param {string} [o.group]             base item group (weapon, armor, shield, spellFocus, worn, consumable), or random
 * @param {string} [o.baseId]            a specific base item
 * @param {boolean} [o.allowCursed]
 * @param {boolean} [o.allowArtifact]
 * @param {boolean} [o.allowAsking]      also use properties that ask a question when the item is made (and consumables)
 * @returns {Promise<{base: object, chosen: {prop: Item, power: number}[], name: string}|null>}
 */
export async function rollMagicItem({ maxPower, group, baseId, allowCursed = false, allowArtifact = false, allowAsking = false }) {
  const props = (await allMagicProperties()).filter(p => (allowAsking || !asksOnApply(p)) && !isOutdated(p));
  const bases = await allBaseItems();
  const usable = prop => (allowCursed || !isCursed(prop)) && (allowArtifact || !isArtifact(prop));

  let base = baseId ? bases.find(b => b.id === baseId) : null;
  if ( !base ) {
    // Worn items come up twice as often, as there are 8 kinds. Consumables are left out: every consumable property in the
    // Magic Pack asks which spell it holds, so they are made in the builder.
    const groups = group ? [group] : ["weapon", "armor", "shield", "spellFocus", "worn", "worn", ...(allowAsking ? ["consumable"] : [])];
    for ( let tries = 0; tries < 20 && !base; tries++ ) {
      const g = pickOne(groups);
      const b = pickOne(bases.filter(x => x.group === g));
      if ( b && props.some(p => usable(p) && fitsBase(p, b.data) && basePower(p) <= maxPower) ) base = b;
    }
  }
  if ( !base ) return null;

  const fits = props.filter(p => usable(p) && fitsBase(p, base.data));
  const chosen = [];
  let left = maxPower;
  const taken = () => new Set(chosen.map(c => family(c.prop)));

  // A curse first, when allowed: it doesn't use one of the 3 places, and a negative one leaves more Power for the rest.
  if ( allowCursed && Math.random() < 0.3 ) {
    const curse = pickOne(fits.filter(p => isCursed(p) && basePower(p) <= left));
    if ( curse ) { chosen.push({ prop: curse, power: basePower(curse) }); left -= basePower(curse); }
  }
  if ( allowArtifact && Math.random() < 0.3 ) {
    const art = pickOne(fits.filter(p => isArtifact(p) && !isCursed(p) && basePower(p) <= left));
    if ( art ) { chosen.push({ prop: art, power: basePower(art) }); left -= basePower(art); }
  }

  // 1 to 3 more: 40% one, 40% two, 20% three.
  const r = Math.random();
  let places = r < 0.4 ? 1 : (r < 0.8 ? 2 : 3);
  while ( places > 0 ) {
    const zeroUsed = chosen.some(c => c.power === 0);
    const list = fits.filter(p => !isCursed(p) && !isArtifact(p) && !taken().has(family(p))
      && basePower(p) >= 0 && basePower(p) <= left && !(zeroUsed && basePower(p) === 0));
    // Prefer stronger properties, so the item uses its Power: weight = Power + 1, but a 0-Power one only when nothing else fits.
    const strong = list.filter(p => basePower(p) > 0);
    const prop = weightedOne(strong.length ? strong : list, p => basePower(p) + 1);
    if ( !prop ) break;
    chosen.push({ prop, power: basePower(prop) });
    left -= basePower(prop);
    places--;
  }
  if ( !chosen.some(c => !isCursed(c.prop)) ) return null;

  // Variable Power properties take whatever Power is left.
  const variable = chosen.find(c => isVariable(c.prop));
  if ( variable && left > 0 ) variable.power += left;

  const { problems } = checkItem(chosen, base.data, maxPower);
  if ( problems.length ) {
    console.warn(`${MODULE_ID} | rolled an item that breaks a rule, rolling again:`, problems);
    return null;
  }
  return { base, chosen, name: itemName(base, chosen) };
}

/** "Longsword of Tracker": the base item and its strongest property that isn't a curse. */
export function itemName(base, chosen) {
  const main = [...chosen].filter(c => !isCursed(c.prop)).sort((a, b) => b.power - a.power)[0] ?? chosen[0];
  const word = main ? family(main.prop).replace(/^\[[^\]]*\]\s*/, "") : "";
  if ( !word ) return base.data.name;
  // "Spell Scroll", not "Scroll of Spell Scroll".
  if ( word.toLowerCase().includes(base.data.name.toLowerCase()) ) return word;
  return `${base.data.name} of ${word}`;
}

/**
 * Picks a new property to replace one on an item: the same sort (a curse stays a curse, an artifact property stays an
 * artifact property), fitting the base, no family twice, within the Magic Power left.
 * @returns {Promise<Item|null>}
 */
export async function rerollProperty({ base, chosen, index, maxPower, allowAsking = false }) {
  const old = chosen[index].prop;
  const others = chosen.filter((c, i) => i !== index);
  const families = new Set(others.map(c => family(c.prop)));
  families.add(family(old));
  const used = others.reduce((s, c) => s + c.power, 0);
  const zeroUsed = others.some(c => c.power === 0 && !isCursed(c.prop) && !isArtifact(c.prop));
  const sort = p => isCursed(p) ? "curse" : (isArtifact(p) ? "artifact" : "normal");
  const list = (await allMagicProperties()).filter(p => fitsBase(p, base.data) && !families.has(family(p))
    && sort(p) === sort(old) && (allowAsking || !asksOnApply(p)) && !isOutdated(p)
    && (used + basePower(p) <= maxPower) && !(zeroUsed && basePower(p) === 0));
  // Mostly keep the item about as strong as it was.
  const same = list.filter(p => basePower(p) === basePower(old));
  return pickOne(same.length && Math.random() < 0.7 ? same : list) ?? null;
}

/** Folder "Magic Items" in the Items sidebar, made when first needed. */
async function itemFolder() {
  return game.folders.find(f => f.type === "Item" && f.name === "Magic Items" && f.getFlag(MODULE_ID, "magicItems"))
    ?? Folder.implementation.create({ name: "Magic Items", type: "Item", flags: { [MODULE_ID]: { magicItems: true } } });
}

/**
 * Makes the magic item: a copy of the base item in the Items sidebar, with each property applied by DC20's own infusion
 * code (so its effects, charges and attunement work as DC20 intends).
 * @param {object} o
 * @param {string} o.name
 * @param {object} o.base     from allBaseItems()
 * @param {{prop: Item, power: number}[]} o.chosen
 * @param {Folder} [o.folder]  default: "Magic Items"
 * @returns {Promise<Item>}
 */
export async function createMagicItem({ name, base, chosen, folder }) {
  folder ??= await itemFolder();
  const data = foundry.utils.deepClone(base.data);
  data.name = name || data.name;
  data.folder = folder.id;
  delete data._id;
  foundry.utils.setProperty(data, `flags.${MODULE_ID}.magicItem`, true);
  if ( data.system?.quantity != null ) data.system.quantity = 1;
  const item = await Item.implementation.create(data);

  for ( const { prop, power } of chosen ) {
    let infusion = prop;
    // A Variable Power property: give DC20 a copy with the Power already set, so it doesn't ask.
    if ( isVariable(prop) ) {
      const copy = prop.toObject();
      copy.system.infusion.power = power;
      copy.system.infusion.variablePower = false;
      infusion = new Item.implementation(copy);
    }
    const ok = await item.infusions.apply(infusion, null);
    if ( !ok ) ui.notifications.warn(`${prop.name} could not be applied to ${item.name}.`);
  }
  // DC20's rule: a magic item only works while it is wielded or equipped (and attuned, if it needs it). Most magic
  // properties in the Magic Pack don't mark their effects that way, so the item's effects are marked here.
  const loose = item.effects.filter(e => e.system?.requireEquip === false);
  if ( loose.length ) await item.updateEmbeddedDocuments("ActiveEffect", loose.map(e => ({ _id: e.id, "system.requireEquip": true })));
  return item;
}

