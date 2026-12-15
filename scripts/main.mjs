import { MODULE_ID } from "./constants.mjs";
import { checkLibrary, rebuildTraitPack } from "./library/pack.mjs";

Hooks.once("init", () => {
  game.modules.get(MODULE_ID).api = { checkLibrary, rebuildTraitPack };
});

Hooks.once("ready", () => {
  if ( game.system.id !== "dc20rpg" ) {
    ui.notifications.warn("DC20 Monster Forge needs the DC20 system (dc20rpg).");
    return;
  }
  console.log(`${MODULE_ID} | ready on dc20rpg ${game.system.version}`);
});

/** The Generate Monster button in the Actors sidebar, for GMs. The generator itself comes in step 3. */
Hooks.on("renderActorDirectory", (app, html) => {
  if ( !game.user.isGM || (game.system.id !== "dc20rpg") ) return;
  const root = html instanceof HTMLElement ? html : html[0];
  const actions = root?.querySelector(".header-actions");
  if ( !actions || actions.querySelector(".dc20mf-generate") ) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "dc20mf-generate";
  button.innerHTML = `<i class="fa-solid fa-dragon"></i> ${game.i18n.localize("DC20MF.generate")}`;
  button.addEventListener("click", () => ui.notifications.info("The monster generator is coming in the next step."));
  actions.append(button);
});
