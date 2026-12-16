import { MODULE_ID } from "../constants.mjs";
import { createMagicItem, rollMagicItem } from "./generate-item.mjs";
import { powerForLevel } from "./magic-rules.mjs";

const { DialogV2 } = foundry.applications.api;
const d = n => 1 + Math.floor(Math.random() * n);

/**
 * A treasure roll: magic items within DC20's Magic Power guideline for the level, Healing Potions from DC20's own
 * Inventory compendium, and coin.
 *
 * DC20 has no treasure table, so the amounts are this module's own guide: Healing Potions of level 1 at PC levels 1-4,
 * level 2 at 5-8 and so on up to level 5, and (PC level + 1) x 2d6 x 5 gp.
 *
 * @param {object} o
 * @param {number} o.level          PC level
 * @param {number} [o.magicItems=1]
 * @param {boolean} [o.potions=true]
 * @param {boolean} [o.coin=true]
 * @param {boolean} [o.allowCursed=false]
 * @returns {Promise<{folder: Folder, items: Item[], gp: number}>}
 */
export async function rollTreasure({ level, magicItems = 1, potions = true, coin = true, allowCursed = false }) {
  const folder = await Folder.implementation.create({
    name: `Treasure (level ${level})`, type: "Item", flags: { [MODULE_ID]: { treasure: true } }
  });
  const items = [];
  for ( let n = 0; n < magicItems; n++ ) {
    let rolled = null;
    for ( let i = 0; i < 10 && !rolled; i++ ) rolled = await rollMagicItem({ maxPower: powerForLevel(level), allowCursed });
    if ( rolled ) items.push(await createMagicItem({ name: rolled.name, base: rolled.base, chosen: rolled.chosen, folder }));
  }
  if ( potions ) {
    const tier = Math.clamp(Math.ceil(level / 4), 1, 5);
    const pack = game.packs.get("dc20rpg.inventory");
    const entry = pack?.index.find(i => i.name === `Healing Potion (Level ${tier})`);
    const potion = entry && await pack.getDocument(entry._id);
    if ( potion ) {
      const data = potion.toObject();
      data.folder = folder.id;
      data.system.quantity = d(3);
      data._stats = { ...(data._stats ?? {}), compendiumSource: potion.uuid };
      items.push(await Item.implementation.create(data));
    }
  }
  const gp = coin ? (level + 1) * (d(6) + d(6)) * 5 : 0;

  const list = items.map(i => `<li>@UUID[${i.uuid}]{${i.name}}${i.system.quantity > 1 ? ` x${i.system.quantity}` : ""}</li>`);
  if ( gp ) list.push(`<li>${gp} gp</li>`);
  await ChatMessage.implementation.create({
    content: `<h3>Treasure (level ${level})</h3><ul>${list.join("") || "<li>Nothing this time.</li>"}</ul>`
      + `<p class="hint">Made in the Items folder "${folder.name}".</p>`,
    whisper: ChatMessage.implementation.getWhisperRecipients("GM").map(u => u.id),
    speaker: { alias: "Monster Forge" }
  });
  return { folder, items, gp };
}

/** Asks for the level and what to include, then rolls the treasure. */
export async function openTreasureDialog({ level = 5 } = {}) {
  const last = { level, magicItems: 1, potions: true, coin: true, allowCursed: false,
    ...(game.settings.get(MODULE_ID, "lastTreasure") ?? {}) };
  const result = await DialogV2.prompt({
    window: { title: "Treasure", icon: "fa-solid fa-sack-dollar" },
    content: `<div class="dc20mf-form">
      <div class="form-group"><label>PC level</label>
        <input type="number" name="level" min="0" max="20" value="${last.level}"></div>
      <div class="form-group"><label>Magic items</label>
        <input type="number" name="magicItems" min="0" max="6" value="${last.magicItems}"></div>
      <div class="form-group"><label>Healing Potions</label><input type="checkbox" name="potions" ${last.potions ? "checked" : ""}></div>
      <div class="form-group"><label>Coin</label><input type="checkbox" name="coin" ${last.coin ? "checked" : ""}></div>
      <div class="form-group"><label>Cursed items</label><input type="checkbox" name="allowCursed" ${last.allowCursed ? "checked" : ""}></div>
      <p class="hint">Magic items stay within half the PC level in Magic Power, as DC20 advises. DC20 has no treasure table,
        so the potions and coin are a rough guide: (level + 1) x 2d6 x 5 gp. The list is whispered to you.</p>
    </div>`,
    ok: { label: "Roll", icon: "fa-solid fa-dice",
      callback: (event, button) => new foundry.applications.ux.FormDataExtended(button.form).object },
    rejectClose: false
  });
  if ( !result ) return null;
  const o = {
    level: Math.clamp(parseInt(result.level) || 0, 0, 20), magicItems: Math.clamp(parseInt(result.magicItems) || 0, 0, 6),
    potions: Boolean(result.potions), coin: Boolean(result.coin), allowCursed: Boolean(result.allowCursed)
  };
  await game.settings.set(MODULE_ID, "lastTreasure", o);
  try {
    const r = await rollTreasure(o);
    ui.notifications.info(`Treasure rolled: ${r.items.length} item(s)${r.gp ? ` and ${r.gp} gp` : ""}.`);
    return r;
  }
  catch(err) {
    console.error(`${MODULE_ID} |`, err);
    ui.notifications.error(`Could not roll treasure: ${err.message}`);
    return null;
  }
}
