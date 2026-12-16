import { MODULE_ID } from "../constants.mjs";
import { allBaseItems, BASE_GROUPS } from "./base-items.mjs";
import { createMagicItem, itemName, rerollProperty, rollMagicItem } from "./generate-item.mjs";
import { openTreasureDialog } from "./treasure.mjs";
import {
  allMagicProperties, asksOnApply, basePower, checkItem, family, fitsBase, isArtifact, isConsumable, isCursed, isOutdated,
  isVariable,
  powerForLevel
} from "./magic-rules.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/**
 * The Magic Item Forge: roll a random magic item, or build one property by property, then make it.
 * Random fills in the builder, so a rolled item can be changed before it is made.
 */
export class MagicItemApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "dc20mf-magic-item",
    classes: ["dc20mf-magic"],
    window: { title: "Magic Item Forge", icon: "fa-solid fa-wand-sparkles", resizable: true },
    position: { width: 620, height: 720 },
    actions: {
      random: MagicItemApp.#onRandom,
      add: MagicItemApp.#onAdd,
      remove: MagicItemApp.#onRemove,
      create: MagicItemApp.#onCreate,
      openProp: MagicItemApp.#onOpenProp,
      rerollProp: MagicItemApp.#onRerollProp,
      treasure: MagicItemApp.#onTreasure
    }
  };

  static PARTS = { body: { template: `modules/${MODULE_ID}/templates/magic-item.hbs`, scrollable: [".dc20mf-props"] } };

  constructor(options = {}) {
    super(options);
    const last = game.settings.get(MODULE_ID, "lastMagicItem") ?? {};
    this.forge = {
      level: last.level ?? 5,
      maxPower: last.maxPower ?? powerForLevel(last.level ?? 5),
      group: last.group ?? "",
      baseId: "",
      allowCursed: last.allowCursed ?? false,
      allowArtifact: last.allowArtifact ?? false,
      allowAsking: last.allowAsking ?? false,
      giveTo: "",
      name: "",
      nameEdited: false,
      chosen: [],   // [{uuid, power}]
      search: ""
    };
  }

  async _prepareContext() {
    const s = this.forge;
    const bases = await allBaseItems();
    const props = await allMagicProperties();
    const base = bases.find(b => b.id === s.baseId) ?? null;
    const chosen = s.chosen.map(c => ({ prop: props.find(p => p.uuid === c.uuid), power: c.power })).filter(c => c.prop);
    const check = base ? checkItem(chosen, base.data, s.maxPower) : { power: 0, problems: ["Pick a base item."] };
    const takenFamilies = new Set(chosen.map(c => family(c.prop)));

    const tags = p => [
      isConsumable(p) && "Consumable", isArtifact(p) && "Artifact", isCursed(p) && "Cursed",
      p.system.infusion.tags.attunement?.active && "Attunement", p.system.infusion.tags.charges?.active && "Charges",
      asksOnApply(p) && "Asks a question", isOutdated(p) && "Outdated"
    ].filter(Boolean).join(", ");

    return {
      s,
      noProps: !props.length,
      groups: Object.entries(BASE_GROUPS).map(([key, label]) => ({
        key, label, selected: key === s.group,
        items: bases.filter(b => b.group === key).map(b => ({ id: b.id, label: b.label, selected: b.id === s.baseId }))
      })),
      base,
      chosen: chosen.map(c => ({
        uuid: c.prop.uuid, name: c.prop.name, img: c.prop.img, power: c.power, variable: isVariable(c.prop),
        min: basePower(c.prop), tags: tags(c.prop)
      })),
      power: check.power,
      problems: check.problems,
      canCreate: Boolean(base) && !check.problems.length,
      characters: game.actors.filter(a => a.type === "character")
        .map(a => ({ id: a.id, name: a.name, selected: a.id === s.giveTo }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      available: base ? props.filter(p => fitsBase(p, base.data) && !takenFamilies.has(family(p))).map(p => ({
        uuid: p.uuid, name: p.name, img: p.img, power: basePower(p) + (isVariable(p) ? "+" : ""), tags: tags(p),
        over: basePower(p) > s.maxPower - check.power
      })) : []
    };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    const el = this.element;
    const s = this.forge;
    const on = (sel, ev, fn) => el.querySelector(sel)?.addEventListener(ev, fn);
    on('[name="level"]', "change", e => {
      s.level = Math.clamp(parseInt(e.target.value) || 0, 0, 20);
      s.maxPower = powerForLevel(s.level);
      this.render();
    });
    on('[name="maxPower"]', "change", e => { s.maxPower = Math.max(0, parseInt(e.target.value) || 0); this.render(); });
    on('[name="group"]', "change", e => { s.group = e.target.value; this.render(); });
    on('[name="baseId"]', "change", async e => {
      s.baseId = e.target.value;
      // Keep only the properties that still fit.
      const props = await allMagicProperties();
      const base = (await allBaseItems()).find(b => b.id === s.baseId);
      s.chosen = base ? s.chosen.filter(c => fitsBase(props.find(p => p.uuid === c.uuid), base.data)) : [];
      this.#autoName();
      this.render();
    });
    on('[name="allowCursed"]', "change", e => { s.allowCursed = e.target.checked; });
    on('[name="allowArtifact"]', "change", e => { s.allowArtifact = e.target.checked; });
    on('[name="allowAsking"]', "change", e => { s.allowAsking = e.target.checked; });
    on('[name="giveTo"]', "change", e => { s.giveTo = e.target.value; });
    on('[name="name"]', "input", e => { s.name = e.target.value; s.nameEdited = Boolean(e.target.value); });
    el.querySelectorAll('input[data-power-for]').forEach(input => input.addEventListener("change", e => {
      const c = s.chosen.find(x => x.uuid === e.target.dataset.powerFor);
      if ( c ) c.power = Math.max(parseInt(e.target.min) || 0, parseInt(e.target.value) || 0);
      this.render();
    }));
    // Filter the property list as you type, without redrawing the window.
    const search = el.querySelector('[name="search"]');
    const filter = () => {
      const q = search.value.trim().toLowerCase();
      s.search = search.value;
      el.querySelectorAll(".dc20mf-props [data-name]").forEach(li => {
        li.style.display = !q || li.dataset.name.toLowerCase().includes(q) ? "" : "none";
      });
    };
    search?.addEventListener("input", filter);
    if ( search ) filter();
  }

  async #autoName() {
    if ( this.forge.nameEdited ) return;
    const props = await allMagicProperties();
    const base = (await allBaseItems()).find(b => b.id === this.forge.baseId);
    if ( !base ) return;
    const chosen = this.forge.chosen.map(c => ({ prop: props.find(p => p.uuid === c.uuid), power: c.power })).filter(c => c.prop);
    this.forge.name = itemName(base, chosen);
  }

  #remember() {
    const { level, maxPower, group, allowCursed, allowArtifact, allowAsking } = this.forge;
    game.settings.set(MODULE_ID, "lastMagicItem", { level, maxPower, group, allowCursed, allowArtifact, allowAsking });
  }

  static async #onRandom() {
    const s = this.forge;
    if ( s.group === "consumable" && !s.allowAsking ) {
      return ui.notifications.info("Every consumable property asks a question (such as which spell it holds). Tick \"Properties that ask a question\" "
        + "to roll one; you answer when the item is made.");
    }
    let rolled = null;
    for ( let i = 0; i < 10 && !rolled; i++ ) {
      rolled = await rollMagicItem({ maxPower: s.maxPower, group: s.group || undefined,
        allowCursed: s.allowCursed, allowArtifact: s.allowArtifact, allowAsking: s.allowAsking });
    }
    if ( !rolled ) return ui.notifications.warn("No magic item fits those choices. Try a higher Magic Power or another kind of item.");
    s.baseId = rolled.base.id;
    s.chosen = rolled.chosen.map(c => ({ uuid: c.prop.uuid, power: c.power }));
    s.name = rolled.name;
    s.nameEdited = false;
    this.#remember();
    this.render();
  }

  static async #onAdd(event, target) {
    const uuid = target.closest("[data-uuid]").dataset.uuid;
    const prop = (await allMagicProperties()).find(p => p.uuid === uuid);
    if ( !prop || this.forge.chosen.some(c => c.uuid === uuid) ) return;
    this.forge.chosen.push({ uuid, power: basePower(prop) });
    await this.#autoName();
    this.render();
  }

  static async #onRemove(event, target) {
    const uuid = target.closest("[data-uuid]").dataset.uuid;
    this.forge.chosen = this.forge.chosen.filter(c => c.uuid !== uuid);
    await this.#autoName();
    this.render();
  }

  static async #onRerollProp(event, target) {
    const s = this.forge;
    const uuid = target.closest("[data-uuid]").dataset.uuid;
    const props = await allMagicProperties();
    const base = (await allBaseItems()).find(b => b.id === s.baseId);
    const chosen = s.chosen.map(c => ({ prop: props.find(p => p.uuid === c.uuid), power: c.power })).filter(c => c.prop);
    const index = chosen.findIndex(c => c.prop.uuid === uuid);
    if ( !base || index < 0 ) return;
    const pick = await rerollProperty({ base, chosen, index, maxPower: s.maxPower, allowAsking: s.allowAsking });
    if ( !pick ) return ui.notifications.warn(`Nothing else fits in place of ${chosen[index].prop.name}.`);
    s.chosen[s.chosen.findIndex(c => c.uuid === uuid)] = { uuid: pick.uuid, power: basePower(pick) };
    await this.#autoName();
    this.render();
  }

  static #onTreasure() {
    openTreasureDialog({ level: this.forge.level });
  }

  static async #onOpenProp(event, target) {
    (await fromUuid(target.closest("[data-uuid]").dataset.uuid))?.sheet.render(true);
  }

  static async #onCreate(event, target) {
    const s = this.forge;
    const props = await allMagicProperties();
    const base = (await allBaseItems()).find(b => b.id === s.baseId);
    const chosen = s.chosen.map(c => ({ prop: props.find(p => p.uuid === c.uuid), power: c.power })).filter(c => c.prop);
    if ( !base || checkItem(chosen, base.data, s.maxPower).problems.length ) return;
    target.disabled = true;
    try {
      const item = await createMagicItem({ name: s.name.trim(), base, chosen });
      this.#remember();
      const owner = s.giveTo ? game.actors.get(s.giveTo) : null;
      if ( owner ) {
        const [given] = await owner.createEmbeddedDocuments("Item", [item.toObject()]);
        ui.notifications.info(`${item.name} was made (Magic Power ${item.system.magicPower ?? 0}) and given to ${owner.name}.`);
        given?.sheet.render(true);
      }
      else {
        ui.notifications.info(`${item.name} was made (Magic Power ${item.system.magicPower ?? 0}).`);
        item.sheet.render(true);
      }
      s.chosen = [];
      s.name = "";
      s.nameEdited = false;
      this.render();
    }
    catch(err) {
      console.error(`${MODULE_ID} |`, err);
      ui.notifications.error(`Could not make the item: ${err.message}`);
      target.disabled = false;
    }
  }
}

export function openMagicItemApp() {
  const open = foundry.applications.instances.get("dc20mf-magic-item");
  if ( open ) return open.bringToFront();
  new MagicItemApp().render(true);
}
