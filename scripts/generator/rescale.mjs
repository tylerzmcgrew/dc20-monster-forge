import { MODULE_ID } from "../constants.mjs";
import { attributesFor, baseTraitCost, fillHealth, pickedTraitData, spendLeftover, traitBudget } from "./build-monster.mjs";
import { pickTraits, traitCost } from "./pick-traits.mjs";
import { ensureSummon, isLibrarySummon, summonCount } from "./summoner.mjs";

const { DialogV2 } = foundry.applications.api;
const kindOf = item => item.system.monsterTrait?.traitType;

/**
 * Moves a monster to another level.
 *
 * DC20's own level scaling (run when a scaling monster's level changes) sets HP and damage only. This also moves PD and
 * AD and the attributes along DC20's tables, and fits the traits to the new trait points: traits are dropped when there
 * are too few points (never a locked trait or the last PD attack), or picked when there are more. Points left over go to
 * stat boosts again, as for a new monster. A summoner's summons are rescaled with it.
 *
 * @returns {Promise<{added: string[], removed: string[], boosts: string[], over: number}>}
 */
export async function rescaleMonster(actor, level) {
  const M = CONFIG.DC20RPG.MONSTERS;
  const sys = actor.system;
  const oldLevel = sys.details.level ?? 0;
  const damage = Math.max(0, sys.resources.health.max - sys.resources.health.current);
  const type = sys.details.creatureType, role = sys.details.creatureRole;
  const current = foundry.utils.deepClone(sys.scaling.baseTraits ?? {});
  // Stat boosts are bought again from scratch: start from the base traits the monster had before them.
  const base = foundry.utils.deepClone(actor.getFlag(MODULE_ID, "startBase") ?? current);
  const budget = traitBudget(level, base) - baseTraitCost(base);

  const traits = actor.items.filter(i => i.isMonsterTrait && i.system.itemKey !== "reactionPoints");
  let spent = traits.reduce((s, i) => s + traitCost(i), 0);
  const removed = [], added = [];

  // Too few points: drop unlocked traits, other things before attacks, never the last PD attack.
  if ( spent > budget ) {
    const fixed = i => i.getFlag(MODULE_ID, "locked") || (i.getFlag(MODULE_ID, "summon") && !isLibrarySummon(i));
    const pdAttacks = () => traits.filter(i => kindOf(i) === "pdAttack" && !removed.includes(i));
    const order = traits.filter(i => !fixed(i) && traitCost(i) > 0)
      .sort((a, b) => (Number(kindOf(a)?.endsWith("Attack")) - Number(kindOf(b)?.endsWith("Attack"))) || (Math.random() - 0.5));
    for ( const item of order ) {
      if ( spent <= budget ) break;
      if ( kindOf(item) === "pdAttack" && pdAttacks().length <= 1 ) continue;
      removed.push(item);
      spent -= traitCost(item);
    }
    if ( removed.length ) await actor.deleteEmbeddedDocuments("Item", removed.map(i => i.id));
  }
  // More points: pick more traits to go with the ones it has.
  else if ( spent < budget ) {
    const picks = await pickTraits({ type, role, level, budget: budget - spent, keep: traits,
      exclude: actor.getFlag(MODULE_ID, "summoner") ? (i => /summon/i.test(i.name)) : null });
    const start = Math.max(0, ...traits.map(i => i.sort));
    const created = await actor.createEmbeddedDocuments("Item",
      picks.map((p, index) => pickedTraitData(p, start + ((index + 1) * CONST.SORT_INTEGER_DENSITY))));
    for ( const item of created ) {
      added.push(item.name);
      spent += traitCost(item);
      if ( isLibrarySummon(item) ) await ensureSummon(actor, item);
    }
  }
  const boosts = spent < budget ? spendLeftover(base, budget - spent, { role, level }) : { spent: 0, labels: [] };

  // Defenses move with DC20's average defense table, and with any change in the PD/AD boosts.
  const defDelta = M.AVERAGE_DEFENCE[level + 1] - M.AVERAGE_DEFENCE[oldLevel + 1];
  const src = actor._source.system;
  const update = {
    "system.details.level": level,
    "system.scaling.isScalingMonster": false,   // so DC20 doesn't ask to run its own scaling; it runs below
    // Replaced whole, so resistances a boost gave and no longer gives are gone.
    "system.scaling.baseTraits": foundry.data.operators.ForcedReplacement.create(base),
    "system.defences.precision.normal": (src.defences.precision.normal ?? 0) + defDelta - (current.pdModifier || 0) + (base.pdModifier || 0),
    "system.defences.area.normal": (src.defences.area.normal ?? 0) + defDelta - (current.adModifier || 0) + (base.adModifier || 0),
    "system.movement.ground.value": (src.movement.ground.value ?? 5) + (((base.speedIncrease || 0) - (current.speedIncrease || 0)) * 3),
    [`flags.${MODULE_ID}.boosts`]: boosts.labels,
    [`flags.${MODULE_ID}.budget`]: { total: budget, spent, boosts: boosts.spent }
  };
  if ( !actor.getFlag(MODULE_ID, "startBase") ) update[`flags.${MODULE_ID}.startBase`] = base;
  // Senses, damage reduction and resistances that boosts added or took away.
  const ranges = { darkvision: 10, tremorsense: 3, blindsight: 3, truesight: 10 };
  for ( const [key, range] of Object.entries(ranges) ) {
    if ( Boolean(base[key]) !== Boolean(current[key]) ) update[`system.senses.${key}.range`] = base[key] ? range : 0;
  }
  for ( const key of ["pdr", "edr", "mdr"] ) {
    if ( Boolean(base[key]) !== Boolean(current[key]) ) update[`system.damageReduction.${key}.active`] = Boolean(base[key]);
  }
  for ( const key of new Set([...Object.keys(base.damageResistance ?? {}), ...Object.keys(current.damageResistance ?? {})]) ) {
    if ( Boolean(base.damageResistance?.[key]) !== Boolean(current.damageResistance?.[key]) ) {
      update[`system.damageReduction.damageTypes.${key}.resistance`] = Boolean(base.damageResistance?.[key]);
    }
  }
  for ( const key of new Set([...Object.keys(base.conditionResistance ?? {}), ...Object.keys(current.conditionResistance ?? {})]) ) {
    if ( Boolean(base.conditionResistance?.[key]) !== Boolean(current.conditionResistance?.[key]) ) {
      update[`system.statusResistances.${key}.resistance`] = Boolean(base.conditionResistance?.[key]);
    }
  }
  // Attributes: a generated monster gets the spread for its role; any other keeps its own, moved by the change in maximum.
  const maxFor = l => l === 0 ? 2 : 3 + Math.floor(l / 5);
  if ( actor.getFlag(MODULE_ID, "generated") ) update["system.attributes"] = attributesFor(role, level);
  else {
    const oldMax = maxFor(oldLevel), newMax = maxFor(level);
    for ( const key of ["mig", "agi", "int", "cha"] ) {
      const v = src.attributes?.[key]?.current;
      if ( !(v > 0) ) continue;
      update[`system.attributes.${key}.current`] = Math.max(0, v + Math.round((newMax - oldMax) * v / oldMax));
    }
  }
  await actor.update(update);
  await actor.update({ "system.scaling.isScalingMonster": true });
  await actor.monsterConfig.scaleToLevel();
  await fillHealth(actor, damage);

  // The notes line about boosts.
  const journal = (actor.system.journal ?? "").replace(/<p><em>Trait points left after its traits went to:<\/em>.*?<\/p>/, "");
  const line = boosts.labels.length ? `<p><em>Trait points left after its traits went to:</em> ${boosts.labels.join(", ")}.</p>` : "";
  if ( journal + line !== (actor.system.journal ?? "") ) await actor.update({ "system.journal": journal + line });

  // Summons follow their summoner: count for a summoner, and the summon monster two levels lower.
  for ( const item of actor.items.filter(i => i.getFlag(MODULE_ID, "summon")) ) {
    const info = item.getFlag(MODULE_ID, "summon");
    const summon = await fromUuid(info.actorUuid);
    if ( !isLibrarySummon(item) ) {
      const count = summonCount(level);
      await item.update({
        [`flags.${MODULE_ID}.summon.count`]: count,
        "system.description": (item.system.description ?? "").replace(/^<p>\d+ /, `<p>${count} `)
      });
    }
    const summonLevel = Math.max(0, level - 2);
    if ( summon?.getFlag(MODULE_ID, "summonOf") && (summon.system.details.level !== summonLevel) ) {
      await rescaleMonster(summon, summonLevel);
    }
  }
  return { added, removed: removed.map(i => i.name), boosts: boosts.labels, over: Math.max(0, spent - budget) };
}

/** Asks for the new level, then rescales. */
export async function openRescaleDialog(actor) {
  if ( !actor.system.scaling?.isScalingMonster ) {
    return ui.notifications.warn(`${actor.name} isn't a DC20 scaling monster, so it can't be rescaled here.`);
  }
  if ( !actor.system.details.creatureType || !actor.system.details.creatureRole ) {
    return ui.notifications.warn("Set this monster's creature type and role on its sheet first.");
  }
  const level = await DialogV2.prompt({
    window: { title: `Rescale: ${actor.name}`, icon: "fa-solid fa-arrows-up-down" },
    content: `<div class="form-group"><label>New level</label>
      <input type="number" name="level" min="0" max="20" step="1" value="${actor.system.details.level ?? 0}" autofocus></div>
      <p class="hint">HP, damage, PD, AD and attributes follow DC20's monster tables. Traits are dropped or added to fit the
      new trait points (locked traits are kept), and any points left go to stat boosts. Summons are rescaled too.</p>`,
    ok: { label: "Rescale", icon: "fa-solid fa-arrows-up-down",
      callback: (event, button) => Math.clamp(parseInt(button.form.elements.level.value) || 0, 0, 20) },
    rejectClose: false
  });
  if ( level == null || level === actor.system.details.level ) return;
  try {
    const r = await rescaleMonster(actor, level);
    const parts = [`${actor.name} is now level ${level}.`];
    if ( r.removed.length ) parts.push(`Dropped: ${r.removed.join(", ")}.`);
    if ( r.added.length ) parts.push(`Added: ${r.added.join(", ")}.`);
    if ( r.boosts.length ) parts.push(`Boosts: ${r.boosts.join(", ")}.`);
    if ( r.over ) parts.push(`Its locked traits use ${r.over} more points than it has.`);
    ui.notifications.info(parts.join(" "));
  }
  catch(err) {
    console.error(`${MODULE_ID} |`, err);
    ui.notifications.error(`Could not rescale: ${err.message}`);
  }
}
