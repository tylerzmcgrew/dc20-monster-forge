import { MODULE_ID } from "./constants.mjs";
import { checkLibrary, rebuildTraitPack } from "./library/pack.mjs";
import { openGenerateDialog } from "./generator/generate-dialog.mjs";
import { buildMonster, createMonster, planMonster } from "./generator/build-monster.mjs";
import { pickTraits, allMonsterTraits } from "./generator/pick-traits.mjs";
import { openRerollDialog, rerollTrait, rerollUnlocked } from "./generator/reroll-dialog.mjs";
import { buildSummoner, placeSummons, addPlaceSummonsButton } from "./generator/summoner.mjs";
import { openRescaleDialog, rescaleMonster } from "./generator/rescale.mjs";
import { openEncounterDialog, planEncounter, buildEncounter } from "./generator/encounter.mjs";
import { openMagicItemApp } from "./items/magic-item-app.mjs";
import { rollMagicItem, createMagicItem } from "./items/generate-item.mjs";
import { openTreasureDialog, rollTreasure } from "./items/treasure.mjs";
import { placeTokens } from "./placement.mjs";
import { TraitPacksApp } from "./trait-packs-app.mjs";

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "lastGenerate", { scope: "client", config: false, type: Object, default: {} });
  game.settings.register(MODULE_ID, "lastMagicItem", { scope: "client", config: false, type: Object, default: {} });
  game.settings.register(MODULE_ID, "lastTreasure", { scope: "client", config: false, type: Object, default: {} });
  game.settings.register(MODULE_ID, "lastEncounter", { scope: "client", config: false, type: Object, default: {} });
  game.settings.register(MODULE_ID, "traitPacks", { scope: "world", config: false, type: Object, default: { off: [] } });
  game.settings.registerMenu(MODULE_ID, "traitPacksMenu", {
    name: "Trait packs", label: "Choose trait packs", icon: "fa-solid fa-book", restricted: true, type: TraitPacksApp,
    hint: "Which compendiums Monster Forge takes monster traits from."
  });
  game.modules.get(MODULE_ID).api = { checkLibrary, rebuildTraitPack, openGenerateDialog, planMonster, createMonster, buildMonster,
    pickTraits, allMonsterTraits, openRerollDialog, rerollTrait, rerollUnlocked, buildSummoner, placeSummons, openRescaleDialog,
    rescaleMonster, openEncounterDialog, planEncounter, buildEncounter, placeTokens, openMagicItemApp, rollMagicItem,
    createMagicItem, openTreasureDialog, rollTreasure };
});

Hooks.once("ready", () => {
  if ( game.system.id !== "dc20rpg" ) {
    ui.notifications.warn("DC20 Monster Forge needs the DC20 system (dc20rpg).");
    return;
  }
  console.log(`${MODULE_ID} | ready on dc20rpg ${game.system.version}`);
});

/** The Generate Monster button in the Actors sidebar, for GMs. */
Hooks.on("renderActorDirectory", (app, html) => {
  if ( !game.user.isGM || (game.system.id !== "dc20rpg") ) return;
  const root = html instanceof HTMLElement ? html : html[0];
  const actions = root?.querySelector(".header-actions");
  if ( !actions || actions.querySelector(".dc20mf-generate") ) return;
  const row = document.createElement("div");
  row.className = "dc20mf-generate";
  const button = document.createElement("button");
  button.type = "button";
  button.innerHTML = `<i class="fa-solid fa-dragon"></i> ${game.i18n.localize("DC20MF.generate")}`;
  button.addEventListener("click", () => openGenerateDialog());
  const encounter = document.createElement("button");
  encounter.type = "button";
  encounter.innerHTML = `<i class="fa-solid fa-people-group"></i> ${game.i18n.localize("DC20MF.encounter")}`;
  encounter.addEventListener("click", () => openEncounterDialog());
  row.append(button, encounter);
  actions.append(row);
});

/** A Reroll Traits button in the title bar of every NPC sheet, for GMs. */
Hooks.on("getActorSheetHeaderButtons", (sheet, buttons) => {
  if ( !game.user.isGM || (sheet.actor?.type !== "npc") ) return;
  buttons.unshift({
    label: "Reroll Traits", class: "dc20mf-reroll-button", icon: "fa-solid fa-dice",
    onclick: () => openRerollDialog(sheet.actor)
  }, {
    label: "Rescale", class: "dc20mf-rescale-button", icon: "fa-solid fa-arrows-up-down",
    onclick: () => openRescaleDialog(sheet.actor)
  });
});

/** A Place Summons button on the chat card when a summoner uses its Summon trait. */
Hooks.on("renderChatMessageHTML", (message, html) => addPlaceSummonsButton(message, html));

/** The Magic Item button in the Items sidebar, for GMs. */
Hooks.on("renderItemDirectory", (app, html) => {
  if ( !game.user.isGM || (game.system.id !== "dc20rpg") ) return;
  const root = html instanceof HTMLElement ? html : html[0];
  const actions = root?.querySelector(".header-actions");
  if ( !actions || actions.querySelector(".dc20mf-magic-item") ) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "dc20mf-magic-item";
  button.innerHTML = `<i class="fa-solid fa-wand-sparkles"></i> ${game.i18n.localize("DC20MF.magicItem")}`;
  button.addEventListener("click", () => openMagicItemApp());
  actions.append(button);
});
