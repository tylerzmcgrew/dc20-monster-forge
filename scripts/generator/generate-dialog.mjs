import { MODULE_ID } from "../constants.mjs";
import { createMonster, planMonster } from "./build-monster.mjs";
import { createSummoner, planSummoner } from "./summoner.mjs";
import { MonsterPreviewApp } from "./preview-app.mjs";
import { placeTokens } from "../placement.mjs";

const { DialogV2 } = foundry.applications.api;

const esc = s => foundry.utils.escapeHTML(String(s ?? ""));

function options(labels, selected) {
  return Object.entries(labels)
    .map(([k, v]) => `<option value="${esc(k)}" ${k === selected ? "selected" : ""}>${esc(game.i18n.localize(v))}</option>`)
    .join("");
}

function formHtml(last) {
  const D = CONFIG.DC20RPG.DROPDOWN_DATA;
  return `
    <div class="dc20mf-form">
      <div class="form-group"><label>Name</label>
        <input type="text" name="name" value="${esc(last.name)}" placeholder="Monster" autofocus></div>
      <div class="form-group"><label>Creature Type</label>
        <select name="type">${options(D.creatureTypes, last.type)}</select></div>
      <div class="form-group"><label>Role</label>
        <select name="role">${options({ ...D.creatureRoles, summoner: "Summoner" }, last.role)}</select></div>
      <div class="form-group dc20mf-summon-only"><label>Summons</label>
        <select name="summonType"><option value="">Same type</option>${options(D.creatureTypes, last.summonType)}</select></div>
      <p class="hint dc20mf-summon-only">A Summoner is a DC20 Leader with a Summon trait, made with its own summon monster
        (a Minion 2 levels lower). Both go in a folder named after it.</p>
      <div class="form-group"><label>Level</label>
        <input type="number" name="level" min="0" max="20" step="1" value="${Number(last.level) || 1}"></div>
      <div class="form-group"><label>Size</label>
        <select name="size">${options(D.sizes, last.size)}</select></div>
      <div class="form-group"><label>Difficulty</label>
        <select name="tier">${options(D.monsterTiers, last.tier)}</select></div>
      <div class="form-group"><label>Rank</label>
        <select name="rank">${options(D.monsterRanks, last.rank)}</select></div>
      <div class="form-group"><label>Image</label>
        <div class="form-fields">
          <input type="text" name="img" value="${esc(last.img)}" placeholder="Optional">
          <button type="button" class="dc20mf-browse" data-tooltip="Browse"><i class="fa-solid fa-file-import"></i></button>
        </div></div>
      <div class="form-group stacked"><label>Notes (optional)</label>
        <textarea name="description" rows="3" placeholder="Shown on the monster's sheet">${esc(last.description)}</textarea></div>
      <div class="form-group"><label>Preview first</label>
        <input type="checkbox" name="preview" ${last.preview !== false ? "checked" : ""}></div>
      <div class="form-group"><label>Place on scene</label>
        <input type="checkbox" name="place" ${last.place ? "checked" : ""}></div>
      <p class="hint">Stats come from DC20's monster tables. Traits are picked to fit the type and role, within DC20's trait points.</p>
    </div>`;
}

/**
 * @param {object} [prefill]  values to fill the form with (the preview's Back button passes what was entered)
 */
export async function openGenerateDialog(prefill = null) {
  const last = {
    name: "", type: "beast", role: "brute", level: 1, size: "medium", tier: "hard", rank: "normal", preview: true,
    place: false, img: "", description: "",
    ...(game.settings.get(MODULE_ID, "lastGenerate") ?? {}),
    ...(prefill ?? {})
  };
  const result = await DialogV2.wait({
    window: { title: "Generate Monster", icon: "fa-solid fa-dragon" },
    position: { width: 420 },
    content: formHtml(last),
    buttons: [{
      action: "generate", label: "Generate", icon: "fa-solid fa-dice-d20", default: true,
      callback: (event, button) => new foundry.applications.ux.FormDataExtended(button.form).object
    }, { action: "cancel", label: "Cancel" }],
    render: (event, dialog) => {
      const role = dialog.element.querySelector('select[name="role"]');
      const toggle = () => dialog.element.querySelectorAll(".dc20mf-summon-only")
        .forEach(e => e.style.display = role.value === "summoner" ? "" : "none");
      role.addEventListener("change", () => { toggle(); dialog.setPosition({ height: "auto" }); });
      toggle();
      dialog.element.querySelector(".dc20mf-browse")?.addEventListener("click", () => {
        const input = dialog.element.querySelector('input[name="img"]');
        new foundry.applications.apps.FilePicker.implementation({
          type: "image", current: input.value, callback: path => { input.value = path; }
        }).browse();
      });
    },
    rejectClose: false
  });
  if ( !result || result === "cancel" ) return null;

  const level = Math.clamp(parseInt(result.level) || 0, 0, 20);
  const typeLabel = game.i18n.localize(CONFIG.DC20RPG.DROPDOWN_DATA.creatureTypes[result.type]);
  const roleLabel = result.role === "summoner" ? "Summoner"
    : game.i18n.localize(CONFIG.DC20RPG.DROPDOWN_DATA.creatureRoles[result.role]);
  const choice = {
    name: result.name?.trim() || `${typeLabel} ${roleLabel}`,
    type: result.type, role: result.role, level, size: result.size, tier: result.tier, rank: result.rank,
    summonType: result.summonType || "", preview: Boolean(result.preview), place: Boolean(result.place)
  };
  await game.settings.set(MODULE_ID, "lastGenerate", { ...choice, name: "" });
  const entered = { ...choice, name: result.name ?? "", img: result.img ?? "", description: result.description ?? "" };

  const notice = ui.notifications.info(`Generating ${choice.name}...`, { permanent: true });
  try {
    const o = {
      ...choice,
      img: result.img?.trim() || null,
      description: result.description?.trim() ? `<p>${esc(result.description.trim())}</p>` : null
    };
    const plan = choice.role === "summoner" ? await planSummoner(o) : await planMonster(o);
    if ( choice.preview ) {
      new MonsterPreviewApp(plan, { place: choice.place, back: () => openGenerateDialog(entered) }).render(true);
      return plan;
    }
    const actor = plan.summoner ? (await createSummoner(plan)).summoner : await createMonster(plan);
    if ( choice.place ) await placeTokens([{ actor, count: 1 }]);
    actor.sheet.render(true);
    return actor;
  }
  catch(err) {
    console.error(`${MODULE_ID} |`, err);
    ui.notifications.error(`Could not generate the monster: ${err.message}`);
    return null;
  }
  finally {
    ui.notifications.remove?.(notice);
  }
}
