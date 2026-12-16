import { MODULE_ID } from "../constants.mjs";
import { createMonster, planSpent, planStats, refreshBoosts } from "./build-monster.mjs";
import { pickReplacement, pickTraits, traitCost, traitScore } from "./pick-traits.mjs";
import { createSummoner } from "./summoner.mjs";
import { placeTokens } from "../placement.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

const FIT = { 3: "Type and role", 2: "Type", 1: "Role", 0: "Other" };

/**
 * Shows a planned monster before it is made: its stats and traits. Traits can be locked, rerolled one at a time, or all
 * the unlocked ones rerolled at once. Nothing is created until Create is pressed.
 */
export class MonsterPreviewApp extends HandlebarsApplicationMixin(ApplicationV2) {
  /**
   * @param {object} plan     from planMonster or planSummoner
   * @param {object} options
   * @param {boolean} [options.place]  put a token on the current scene after creating
   * @param {Function} [options.back]  reopens the Generate form
   */
  constructor(plan, options = {}) {
    super(options);
    this.plan = plan;
    this.place = Boolean(options.place);
    this.back = options.back ?? null;
    this.locked = new Set();   // trait names
    this.busy = false;
  }

  static DEFAULT_OPTIONS = {
    classes: ["dc20mf-reroll", "dc20mf-preview"],
    window: { icon: "fa-solid fa-dragon", resizable: true },
    position: { width: 480, height: "auto" },
    actions: {
      reroll: MonsterPreviewApp.#onReroll,
      rerollRest: MonsterPreviewApp.#onRerollRest,
      lock: MonsterPreviewApp.#onLock,
      open: MonsterPreviewApp.#onOpen,
      create: MonsterPreviewApp.#onCreate,
      back: MonsterPreviewApp.#onBack
    }
  };

  static PARTS = { body: { template: `modules/${MODULE_ID}/templates/monster-preview.hbs` } };

  get title() {
    return `Preview: ${this.plan.o.name}`;
  }

  async _prepareContext() {
    const { o } = this.plan;
    const D = CONFIG.DC20RPG.DROPDOWN_DATA;
    const L = (labels, key) => game.i18n.localize(labels[key] ?? key);
    const stats = planStats(this.plan);
    const spent = planSpent(this.plan);
    return {
      summary: `Level ${o.level} ${L(D.creatureTypes, o.type)} ${this.plan.summoner ? "Summoner" : L(D.creatureRoles, o.role)}`,
      detail: `${L(D.sizes, o.size)} · ${L(D.monsterRanks, o.rank)} · ${L(D.monsterTiers, o.tier)} damage`,
      stats,
      points: { total: this.plan.budget, traits: spent, boosts: this.plan.boosts.spent },
      boosts: this.plan.boosts.labels.join(", "),
      summoner: this.plan.summoner
        ? `${this.plan.summoner.count} summons: a Minion ${this.plan.summoner.typeLabel} of level ${Math.max(0, o.level - 2)}, made with it.`
        : "",
      traits: [
        ...this.plan.extra.map(t => ({ name: t.name, img: t.img, cost: traitCost(t), kind: kindLabel(t),
          fit: "made for this monster", fixed: true })),
        ...this.plan.traits.map((t, index) => ({
          index, name: t.name, img: t.img, cost: traitCost(t), kind: kindLabel(t),
          fit: FIT[traitScore(t, o.type, o.role)], locked: this.locked.has(t.name)
        }))
      ],
      place: this.place,
      busy: this.busy
    };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    this.element.querySelector('[name="place"]')?.addEventListener("change", e => { this.place = e.target.checked; });
  }

  /** Points free for one trait: its own cost plus what went to stat boosts (those are worked out again after). */
  #pointsFor(trait) {
    return traitCost(trait) + Math.max(0, this.plan.budget - planSpent(this.plan));
  }

  static async #onReroll(event, target) {
    const index = Number(target.closest("[data-index]").dataset.index);
    const plan = this.plan;
    const old = plan.traits[index];
    const pick = await pickReplacement({
      old, others: [...plan.extra, ...plan.traits.filter((t, i) => i !== index)], type: plan.o.type, role: plan.o.role,
      points: this.#pointsFor(old), exclude: plan.o.exclude
    });
    if ( !pick ) return ui.notifications.warn(`Nothing else fits in place of ${old.name}.`);
    plan.traits[index] = pick;
    refreshBoosts(plan);
    this.render();
  }

  static async #onRerollRest() {
    const plan = this.plan;
    const kept = plan.traits.filter(t => this.locked.has(t.name));
    const keep = [...plan.extra, ...kept];
    const budget = plan.budget - keep.reduce((s, t) => s + traitCost(t), 0);
    const fresh = await pickTraits({ type: plan.o.type, role: plan.o.role, level: plan.o.level, budget, keep,
      exclude: plan.o.exclude });
    plan.traits = [...kept, ...fresh];
    refreshBoosts(plan);
    this.render();
  }

  static #onLock(event, target) {
    const name = this.plan.traits[Number(target.closest("[data-index]").dataset.index)]?.name;
    if ( !name ) return;
    if ( this.locked.has(name) ) this.locked.delete(name);
    else this.locked.add(name);
    this.render();
  }

  static #onOpen(event, target) {
    const index = target.closest("[data-index]")?.dataset.index;
    if ( index !== undefined ) this.plan.traits[Number(index)]?.sheet.render(true);
  }

  static async #onBack() {
    await this.close();
    this.back?.();
  }

  static async #onCreate(event, target) {
    if ( this.busy ) return;
    this.busy = true;
    target.disabled = true;
    try {
      const actor = this.plan.summoner ? (await createSummoner(this.plan)).summoner : await createMonster(this.plan);
      if ( this.place ) await placeTokens([{ actor, count: 1 }]);
      await this.close();
      actor.sheet.render(true);
    }
    catch(err) {
      console.error(`${MODULE_ID} |`, err);
      ui.notifications.error(`Could not create the monster: ${err.message}`);
      this.busy = false;
      target.disabled = false;
    }
  }
}

function kindLabel(t) {
  const type = t.system?.monsterTrait?.traitType;
  return game.i18n.localize(CONFIG.DC20RPG.DROPDOWN_DATA.monsterTraitTypes[type] ?? "");
}
