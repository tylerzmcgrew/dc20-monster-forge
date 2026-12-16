import { MODULE_ID } from "./constants.mjs";
import { allMonsterTraits, clearTraitCache } from "./generator/pick-traits.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** Settings window: which compendiums the trait picker takes monster traits from. */
export class TraitPacksApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "dc20mf-trait-packs",
    tag: "form",
    window: { title: "Monster Forge: Trait Packs", icon: "fa-solid fa-book" },
    position: { width: 440, height: "auto" },
    form: { handler: TraitPacksApp.#onSubmit, closeOnSubmit: true }
  };

  static PARTS = { body: { template: `modules/${MODULE_ID}/templates/trait-packs.hbs` } };

  async _prepareContext() {
    const off = new Set(game.settings.get(MODULE_ID, "traitPacks")?.off ?? []);
    const counts = {};
    for ( const t of await allMonsterTraits({ allPacks: true }) ) counts[t.pack] = (counts[t.pack] ?? 0) + 1;
    return {
      packs: Object.entries(counts).map(([id, count]) => ({
        id, count, label: game.packs.get(id)?.title ?? id, module: game.packs.get(id)?.metadata.packageName ?? "",
        on: !off.has(id)
      })).sort((a, b) => a.label.localeCompare(b.label))
    };
  }

  static async #onSubmit(event, form, formData) {
    const on = formData.object;
    const off = Object.entries(on).filter(([, v]) => !v).map(([k]) => k);
    await game.settings.set(MODULE_ID, "traitPacks", { off });
    clearTraitCache();
    ui.notifications.info(off.length ? `Monster Forge will skip ${off.length} trait pack(s).` : "Monster Forge uses every trait pack.");
  }
}
