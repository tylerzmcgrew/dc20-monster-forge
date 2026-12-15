import { MODULE_ID } from "./constants.mjs";
import { checkLibrary, rebuildTraitPack } from "./library/pack.mjs";
import { openGenerateDialog } from "./generator/generate-dialog.mjs";
import { buildMonster } from "./generator/build-monster.mjs";
import { pickTraits, allMonsterTraits } from "./generator/pick-traits.mjs";
import { openRerollDialog, rerollTrait } from "./generator/reroll-dialog.mjs";
import { buildSummoner, placeSummons, addPlaceSummonsButton } from "./generator/summoner.mjs";
import { openMagicItemApp } from "./items/magic-item-app.mjs";
import { rollMagicItem, createMagicItem } from "./items/generate-item.mjs";

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "lastGenerate", { scope: "client", config: false, type: Object, default: {} });
  game.settings.register(MODULE_ID, "lastMagicItem", { scope: "client", config: false, type: Object, default: {} });
  game.modules.get(MODULE_ID).api = { checkLibrary, rebuildTraitPack, openGenerateDialog, buildMonster, pickTraits, allMonsterTraits,
    openRerollDialog, rerollTrait, buildSummoner, placeSummons, openMagicItemApp, rollMagicItem, createMagicItem };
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
  const button = document.createElement("button");
  button.type = "button";
  button.className = "dc20mf-generate";
  button.innerHTML = `<i class="fa-solid fa-dragon"></i> ${game.i18n.localize("DC20MF.generate")}`;
  button.addEventListener("click", () => openGenerateDialog());
  actions.append(button);
});

/** A Reroll Traits button in the title bar of every NPC sheet, for GMs. */
Hooks.on("getActorSheetHeaderButtons", (sheet, buttons) => {
  if ( !game.user.isGM || (sheet.actor?.type !== "npc") ) return;
  buttons.unshift({
    label: "Reroll Traits", class: "dc20mf-reroll-button", icon: "fa-solid fa-dice",
    onclick: () => openRerollDialog(sheet.actor)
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
