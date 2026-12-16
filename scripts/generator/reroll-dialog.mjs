import { MODULE_ID } from "../constants.mjs";
import { baseTraitCost, pickedTraitData, traitBudget } from "./build-monster.mjs";
import { pickReplacement, pickTraits, traitCost, traitScore } from "./pick-traits.mjs";
import { ensureSummon, isLibrarySummon } from "./summoner.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const esc = s => foundry.utils.escapeHTML(String(s ?? ""));

/** Trait points a monster has: DC20's 4 + 2 x level, minus what its base traits (role and type changes) cost. */
export function monsterPoints(actor) {
  const base = actor.system.scaling?.baseTraits ?? {};
  const total = traitBudget(actor.system.details.level ?? 0, base) - baseTraitCost(base);
  const traits = actor.items.filter(i => i.isMonsterTrait && i.system.itemKey !== "reactionPoints")
    .sort((a, b) => (a.sort - b.sort) || a.name.localeCompare(b.name));
  const spent = traits.reduce((sum, i) => sum + traitCost(i), 0);
  return { total, spent, left: total - spent, traits };
}

/**
 * Rerolls one trait: deletes it and adds a replacement picked by pickReplacement.
 * @returns {Promise<Item|null>} the new trait, or null when nothing fits (the old trait is then kept)
 */
export async function rerollTrait(actor, itemId) {
  const old = actor.items.get(itemId);
  if ( !old || (old.getFlag(MODULE_ID, "summon") && !isLibrarySummon(old)) ) return null;
  const { left, traits } = monsterPoints(actor);
  const others = traits.filter(i => i.id !== itemId);
  const pick = await pickReplacement({
    old, others, type: actor.system.details.creatureType, role: actor.system.details.creatureRole,
    points: traitCost(old) + Math.max(0, left), exclude: excludeFor(actor)
  });
  if ( !pick ) return null;
  // Keep the old trait's place in the list.
  const data = pickedTraitData(pick, old.sort);
  await old.delete();
  const [created] = await actor.createEmbeddedDocuments("Item", [data]);
  if ( isLibrarySummon(created) ) await ensureSummon(actor, created);
  return created;
}

/** A summoner already has its own Summon trait. */
const excludeFor = actor => actor.getFlag(MODULE_ID, "summoner") ? (i => /summon/i.test(i.name)) : null;

/** Traits a reroll never touches: locked ones, and a summoner's own Summon. */
const isFixed = item => Boolean(item.getFlag(MODULE_ID, "summon") && !isLibrarySummon(item)) || Boolean(item.getFlag(MODULE_ID, "locked"));

/**
 * Rerolls every trait that isn't locked: deletes them and picks new ones with the points they used plus any left.
 * @returns {Promise<Item[]>} the new traits
 */
export async function rerollUnlocked(actor) {
  const { total, traits } = monsterPoints(actor);
  const keep = traits.filter(isFixed);
  const loose = traits.filter(i => !isFixed(i));
  if ( !loose.length ) return [];
  const budget = total - keep.reduce((s, i) => s + traitCost(i), 0);
  const picks = await pickTraits({
    type: actor.system.details.creatureType, role: actor.system.details.creatureRole, level: actor.system.details.level ?? 0,
    budget, keep, exclude: excludeFor(actor)
  });
  const start = Math.max(0, ...keep.map(i => i.sort));
  await actor.deleteEmbeddedDocuments("Item", loose.map(i => i.id));
  const created = await actor.createEmbeddedDocuments("Item",
    picks.map((p, index) => pickedTraitData(p, start + ((index + 1) * CONST.SORT_INTEGER_DENSITY))));
  for ( const item of created ) if ( isLibrarySummon(item) ) await ensureSummon(actor, item);
  // Spend what's left the way a new monster does (a scaling monster only): stat boosts are bought again.
  if ( actor.system.scaling?.isScalingMonster ) {
    const { rescaleMonster } = await import("./rescale.mjs");
    const r = await rescaleMonster(actor, actor.system.details.level ?? 0);
    created.push(...r.added.map(name => actor.items.getName(name)).filter(Boolean));
  }
  return created;
}

/** The Reroll Traits window: the monster's traits, each with a Reroll button and how well it fits. */
export class RerollTraitsApp extends HandlebarsApplicationMixin(ApplicationV2) {
  constructor(actor, options = {}) {
    super(options);
    this.actor = actor;
  }

  static DEFAULT_OPTIONS = {
    classes: ["dc20mf-reroll"],
    window: { icon: "fa-solid fa-dice", resizable: true },
    position: { width: 460, height: "auto" },
    actions: {
      reroll: RerollTraitsApp.#onReroll,
      rerollRest: RerollTraitsApp.#onRerollRest,
      lock: RerollTraitsApp.#onLock,
      open: RerollTraitsApp.#onOpen
    }
  };

  static PARTS = { body: { template: `modules/${MODULE_ID}/templates/reroll-traits.hbs` } };

  get title() {
    return `Reroll Traits: ${this.actor.name}`;
  }

  async _prepareContext() {
    const actor = this.actor;
    const type = actor.system.details.creatureType;
    const role = actor.system.details.creatureRole;
    const D = CONFIG.DC20RPG.DROPDOWN_DATA;
    const points = monsterPoints(actor);
    const FIT = { 3: "Type and role", 2: "Type", 1: "Role", 0: "Other" };
    return {
      ready: Boolean(type && role),
      type: game.i18n.localize(D.creatureTypes[type] ?? "none"),
      role: game.i18n.localize(D.creatureRoles[role] ?? "none"),
      points,
      traits: points.traits.map(i => ({
        id: i.id, name: i.name, img: i.img, cost: traitCost(i),
        kind: game.i18n.localize(D.monsterTraitTypes[i.system.monsterTrait?.traitType] ?? ""),
        fit: (i.getFlag(MODULE_ID, "summon") && !isLibrarySummon(i)) ? "made for this summoner" : FIT[traitScore(i, type, role)],
        fixed: Boolean(i.getFlag(MODULE_ID, "summon") && !isLibrarySummon(i)),
        locked: Boolean(i.getFlag(MODULE_ID, "locked"))
      }))
    };
  }

  static async #onReroll(event, target) {
    const row = target.closest("[data-item-id]");
    const name = this.actor.items.get(row.dataset.itemId)?.name;
    target.disabled = true;
    const created = await rerollTrait(this.actor, row.dataset.itemId);
    if ( created ) ui.notifications.info(`${name} was replaced by ${created.name}.`);
    else ui.notifications.warn(`Nothing else fits in place of ${name}, so it was kept.`);
    this.render();
  }

  static async #onRerollRest(event, target) {
    target.disabled = true;
    const created = await rerollUnlocked(this.actor);
    if ( created.length ) ui.notifications.info(`New traits: ${created.map(i => i.name).join(", ")}.`);
    else ui.notifications.warn("Every trait is locked, so nothing was rerolled.");
    this.render();
  }

  static async #onLock(event, target) {
    const item = this.actor.items.get(target.closest("[data-item-id]").dataset.itemId);
    if ( !item ) return;
    await item.setFlag(MODULE_ID, "locked", !item.getFlag(MODULE_ID, "locked"));
    this.render();
  }

  static #onOpen(event, target) {
    const row = target.closest("[data-item-id]");
    this.actor.items.get(row.dataset.itemId)?.sheet.render(true);
  }
}

export function openRerollDialog(actor) {
  new RerollTraitsApp(actor).render(true);
}
