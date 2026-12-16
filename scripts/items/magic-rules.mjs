/**
 * DC20's magic item rules (Magic Item System v2.0), as code. The magic properties themselves are DC20 "infusion" Items,
 * read from every installed compendium (the DC20 Magic Pack has 150); this module ships none of their text.
 *
 *  - An item has at most 3 magic properties. Artifact and Cursed properties don't count toward the 3.
 *  - No property twice; Minor, Moderate and Major versions of one property count as the same property.
 *  - At most 1 property with 0 Magic Power, and at most 1 Artifact property.
 *  - Consumable properties only go on items made entirely of Consumable properties.
 *  - Magic Power = the total of the properties' Power. An item given to a PC should have at most half the PC's level
 *    (rounded up), the same as Combat Mastery.
 *  - A property only goes on the kind of item its tags allow (weapon, armor, shield, spell focus), as DC20 checks it.
 */

let infusionCache = null;

/** Every magic property (DC20 infusion Item) in every Item compendium the user can see. */
export async function allMagicProperties({ refresh = false } = {}) {
  if ( infusionCache && !refresh ) return infusionCache;
  const found = [];
  for ( const pack of game.packs ) {
    if ( pack.documentName !== "Item" || !pack.visible ) continue;
    const index = await pack.getIndex({ fields: ["type"] });
    const ids = index.filter(i => i.type === "infusion").map(i => i._id);
    if ( ids.length ) found.push(...await pack.getDocuments({ _id__in: ids }));
  }
  infusionCache = found.sort((a, b) => a.name.localeCompare(b.name));
  return infusionCache;
}

const tagsOf = prop => prop.system.infusion.tags;
export const isArtifact = prop => Boolean(tagsOf(prop).artifact?.active);
export const isCursed = prop => Boolean(tagsOf(prop).cursed?.active);
export const isConsumable = prop => Boolean(tagsOf(prop).consumable?.active);
export const isVariable = prop => Boolean(prop.system.infusion.variablePower);
export const basePower = prop => prop.system.infusion.power ?? 0;

/** A property that runs a macro when applied usually asks the GM a question (such as which damage type). */
export const asksOnApply = prop => Object.values(prop.system.macros ?? {}).some(m => m.trigger === "infusion");

/** The Magic Pack marks properties from an older magic item system as outdated and possibly unbalanced. */
export const isOutdated = prop => /outdated source/i.test(prop.system.description ?? "");

/** "Invisibility (Major)" and "Language, Minor" belong to the families "Invisibility" and "Language". */
export function family(prop) {
  return prop.name.replace(/\s*\((minor|moderate|major)\)\s*$/i, "").replace(/,\s*(minor|moderate|major)\s*$/i, "").trim();
}

/** Whether a property may go on a base item, following DC20's own infusion check. `base` is item data or an Item. */
export function fitsBase(prop, base) {
  const t = tagsOf(prop);
  const sys = base.system ?? {};
  if ( (base.type === "consumable") !== isConsumable(prop) ) return false;
  // DC20 doesn't say which consumable a consumable property is for, but the name does: Spell Potion, Spell Scroll, Spell Bomb.
  const kind = /\b(potion|scroll|bomb)\b/i.exec(prop.name)?.[1]?.toLowerCase();
  if ( kind && base.type === "consumable" && sys.consumableType !== kind ) return false;
  let needed = false, ok = false;
  if ( t.weapon?.active ) {
    needed = true;
    if ( t.weapon.ammo && sys.consumableType === "ammunition" ) ok = true;
    if ( base.type === "weapon" ) {
      if ( t.weapon.melee && sys.weaponType === "melee" ) ok = true;
      if ( t.weapon.ranged && sys.weaponType === "ranged" ) ok = true;
    }
  }
  if ( t.spellFocus?.active ) { needed = true; if ( base.type === "spellFocus" ) ok = true; }
  if ( t.armor?.active ) { needed = true; if ( ["light", "heavy"].includes(sys.equipmentType) ) ok = true; }
  if ( t.shield?.active ) { needed = true; if ( ["lshield", "hshield"].includes(sys.equipmentType) ) ok = true; }
  return ok || !needed;
}

/**
 * Checks a set of chosen properties against the rules.
 * @param {object[]} chosen  [{prop, power}]
 * @param {object} base      base item data
 * @param {number} [maxPower]
 * @returns {{power: number, problems: string[]}}
 */
export function checkItem(chosen, base, maxPower) {
  const problems = [];
  const power = chosen.reduce((sum, c) => sum + c.power, 0);
  const counted = chosen.filter(c => !isArtifact(c.prop) && !isCursed(c.prop));
  if ( !chosen.length ) problems.push("Pick at least 1 magic property.");
  if ( counted.length > 3 ) problems.push("At most 3 magic properties (Artifact and Cursed ones don't count).");
  if ( chosen.filter(c => isArtifact(c.prop)).length > 1 ) problems.push("At most 1 Artifact property.");
  if ( chosen.filter(c => c.power === 0).length > 1 ) problems.push("At most 1 property with 0 Magic Power.");
  const families = chosen.map(c => family(c.prop));
  const twice = families.filter((f, i) => families.indexOf(f) !== i);
  if ( twice.length ) problems.push(`Only one version of ${[...new Set(twice)].join(", ")}.`);
  for ( const c of chosen ) if ( !fitsBase(c.prop, base) ) problems.push(`${c.prop.name} can't go on this item.`);
  if ( (maxPower != null) && (power > maxPower) ) problems.push(`Magic Power ${power} is over the limit of ${maxPower}.`);
  return { power, problems };
}

/** The Magic Power limit for an item given to a PC of this level: half the level, rounded up (Combat Mastery). */
export const powerForLevel = level => Math.max(0, Math.ceil(level / 2));
