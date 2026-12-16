import { MODULE_ID } from "../constants.mjs";
import { buildMonster, createMonster, planMonster } from "./build-monster.mjs";
import { freeSpaces } from "../placement.mjs";

/**
 * The Summoner: a DC20 Leader that comes with its own summons.
 *
 * DC20 has no summoner role, so a summoner is built as a Leader (more trait points, less damage), with a Summon trait made
 * for it. The summon is a separate monster: a Minion two levels lower, built with the same DC20 math. Both go in one folder.
 * When the summoner uses Summon, its chat card gets a Place Summons button that puts the tokens next to it.
 */

export const SUMMON_COST = 3;
const SUMMON_ROLES = ["brute", "soldier", "striker"];

/** 2 summons, and one more at levels 5, 10, 15 and 20. */
export const summonCount = level => 2 + Math.floor(level / 5);

/** True for library traits about summoning, which a summoner doesn't need on top of its own. */
const isSummonTrait = item => /summon/i.test(item.name) || /summon/i.test(item.system?.itemKey ?? "");

/** Types whose plural is the same word: "Summon Undead", not "Summon Undeads". */
const PLURAL_SAME = new Set(["undead", "fey"]);

function summonTraitData({ summon, count, typeLabel, summonType }) {
  return {
    name: `Summon ${PLURAL_SAME.has(summonType) ? typeLabel : `${typeLabel}s`}`,
    type: "feature",
    img: "icons/magic/symbols/runes-star-pentagon-blue.webp",
    system: {
      description: `<p>${count} @UUID[${summon.uuid}]{${summon.name}} appear in unoccupied spaces within 3 Spaces of you. `
        + "They act right after you in the initiative order. Once per combat.</p>"
        + "<p><em>Monster Forge:</em> using this trait adds a <strong>Place Summons</strong> button to its chat card.</p>",
      featureType: "monster",
      itemKey: "mf_summoner_summon",
      usable: true,
      actionType: "other",
      costs: { resources: { ap: 2 }, charges: { subtract: 0 } },
      monsterTrait: { creatureTypes: {}, creatureRoles: {}, traitValue: SUMMON_COST, traitType: "utility", impact: 0 },
      effectsConfig: { toggleItem: true }
    },
    flags: { [MODULE_ID]: { summon: { actorUuid: summon.uuid, count } } }
  };
}

/**
 * Library traits that summon monsters, by item key. A monster that gets one has a summon monster made for it.
 * count may depend on the level; roles are what the summon is built as.
 */
const LIBRARY_SUMMONS = {
  mf_summon_imps: { type: "fiend", label: "Lesser Fiend", count: () => 2, roles: ["striker", "brute"] }
};

/** True for a trait from the library that summons monsters (see LIBRARY_SUMMONS). */
export const isLibrarySummon = item => Boolean(LIBRARY_SUMMONS[item?.system?.itemKey]);

/** True for any trait the Place Summons button works with. */
export const isSummonItem = item => Boolean(item?.getFlag(MODULE_ID, "summon")) || isLibrarySummon(item);

const pickRole = roles => roles[Math.floor(Math.random() * roles.length)];

/** A Minion summon monster, two levels below its summoner. */
async function buildSummonMonster({ name, type, roles, level, tier, folder, summonerName }) {
  const summon = await buildMonster({
    name, type, role: pickRole(roles), level: Math.max(0, level - 2), size: "medium", tier, rank: "minion", folder,
    exclude: isSummonTrait
  });
  await summon.update({ "prototypeToken.actorLink": false, [`flags.${MODULE_ID}.summonOf`]: summonerName });
  return summon;
}

/**
 * Makes sure a library summon trait (Summon Lesser Fiends) on a monster has its summon monster, made in the monster's
 * folder, and returns it.
 * @returns {Promise<Actor|null>}
 */
export async function ensureSummon(actor, item) {
  const info = item.getFlag(MODULE_ID, "summon");
  const existing = info && await fromUuid(info.actorUuid);
  if ( existing ) return existing;
  const spec = LIBRARY_SUMMONS[item.system.itemKey];
  if ( !spec ) return null;
  const level = actor.system.details.level ?? 0;
  const summon = await buildSummonMonster({
    name: `${actor.name}'s ${spec.label}`, type: spec.type, roles: spec.roles, level,
    tier: actor.system.scaling?.tier ?? "medium", folder: actor.folder, summonerName: actor.name
  });
  const count = spec.count(level);
  await item.update({
    [`flags.${MODULE_ID}.summon`]: { actorUuid: summon.uuid, count },
    "system.description": `${item.system.description ?? ""}<p>Summons: ${count} @UUID[${summon.uuid}]{${summon.name}}. `
      + "<em>Monster Forge:</em> using this trait adds a <strong>Place Summons</strong> button to its chat card.</p>"
  });
  return summon;
}

/**
 * Plans a summoner (see planMonster): a Leader with a Summon trait. The summon monster itself is made by createSummoner.
 * @param {object} o  as for planMonster, plus
 * @param {string} [o.summonType]  creature type of the summons (default: the summoner's)
 */
export async function planSummoner(o) {
  const D = CONFIG.DC20RPG.DROPDOWN_DATA;
  const summonType = o.summonType || o.type;
  const typeLabel = game.i18n.localize(D.creatureTypes[summonType]);
  const count = summonCount(o.level);
  // A stand-in Summon trait for the plan (it costs the same); the real one links to the summon monster.
  const placeholder = summonTraitData({ summon: { uuid: "", name: `${o.name}'s ${typeLabel}` }, count, typeLabel, summonType });
  const plan = await planMonster({ ...o, role: "leader", extraTraits: [placeholder], exclude: isSummonTrait });
  plan.summoner = { summonType, typeLabel, count };
  return plan;
}

/** Makes a planned summoner and its summon monster, in a folder named after it. */
export async function createSummoner(plan) {
  const o = plan.o;
  const { summonType, typeLabel, count } = plan.summoner;
  const folder = o.folder ?? await Folder.implementation.create({ name: o.name, type: "Actor" });
  const summon = await buildSummonMonster({
    name: `${o.name}'s ${typeLabel}`, type: summonType, roles: SUMMON_ROLES, level: o.level, tier: o.tier, folder,
    summonerName: o.name
  });
  plan.o = { ...o, folder };
  plan.extra = [summonTraitData({ summon, count, typeLabel, summonType })];
  const summoner = await createMonster(plan);
  await summoner.setFlag(MODULE_ID, "summoner", true);
  return { summoner, summon };
}

/**
 * @param {object} o  as for buildMonster, plus
 * @param {string} [o.summonType]  creature type of the summons (default: the summoner's)
 * @returns {Promise<{summoner: Actor, summon: Actor}>}
 */
export async function buildSummoner(o) {
  return createSummoner(await planSummoner(o));
}

/** Places a summoner's summons next to its token, and into the combat right after it. */
export async function placeSummons(summonerToken, item) {
  if ( isLibrarySummon(item) ) await ensureSummon(item.parent, item);
  const info = item.getFlag(MODULE_ID, "summon");
  const summon = info && await fromUuid(info.actorUuid);
  if ( !summon ) return ui.notifications.error("The summon monster for this trait is missing.");
  if ( !summonerToken?.object ) return ui.notifications.warn(`Put ${item.parent.name} on the current scene first.`);
  const token = summonerToken.object;
  const size = canvas.grid.size;
  const spots = freeSpaces({
    cx: Math.round(token.document.x / size), cy: Math.round(token.document.y / size),
    w: Math.max(1, Math.round(token.document.width)), h: Math.max(1, Math.round(token.document.height)),
    range: 3, needed: info.count, from: token.center
  });
  if ( spots.length < info.count ) ui.notifications.warn(`Only room for ${spots.length} of ${info.count} summons.`);
  if ( !spots.length ) return;

  const docs = [];
  for ( const spot of spots ) {
    const td = await summon.getTokenDocument({ ...spot, disposition: summonerToken.disposition, hidden: summonerToken.hidden });
    docs.push(td.toObject());
  }
  const created = await canvas.scene.createEmbeddedDocuments("Token", docs);

  const combat = game.combats.find(c => c.scene?.id === canvas.scene.id && c.combatants.some(x => x.tokenId === summonerToken.id));
  if ( combat ) {
    const leader = combat.combatants.find(x => x.tokenId === summonerToken.id);
    const combatants = await combat.createEmbeddedDocuments("Combatant",
      created.map(t => ({ tokenId: t.id, sceneId: canvas.scene.id, actorId: t.actorId, hidden: t.hidden })));
    // Right after the summoner: just under its initiative, in the order they were placed.
    if ( leader?.initiative != null ) {
      await combat.updateEmbeddedDocuments("Combatant",
        combatants.map((c, i) => ({ _id: c.id, initiative: leader.initiative - ((i + 1) / 100) })));
    }
  }
  ui.notifications.info(`${created.length} ${summon.name} summoned.`);
  return created;
}

/** Adds a Place Summons button to the chat card of a summon trait, for GMs. */
export function addPlaceSummonsButton(message, html) {
  if ( !game.user.isGM ) return;
  const itemId = message.flags?.dc20rpg?.itemId ?? message.system?.itemId;
  if ( !itemId ) return;
  const speaker = message.speaker ?? {};
  const scene = game.scenes.get(speaker.scene);
  const tokenDoc = scene?.tokens.get(speaker.token) ?? null;
  const actor = tokenDoc?.actor ?? game.actors.get(speaker.actor);
  const item = actor?.items.get(itemId);
  if ( !isSummonItem(item) ) return;
  const root = html instanceof HTMLElement ? html : html[0];
  if ( !root || root.querySelector(".dc20mf-place-summons") ) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "dc20mf-place-summons";
  button.innerHTML = `<i class="fa-solid fa-hat-wizard"></i> Place Summons`;
  button.addEventListener("click", async () => {
    // A linked actor's token is found on the scene being viewed; an unlinked one through the speaker's token.
    const t = tokenDoc?.parent?.id === canvas.scene?.id ? tokenDoc
      : canvas.scene?.tokens.find(x => x.actorId === actor.id) ?? null;
    button.disabled = true;
    const created = await placeSummons(t, item);
    if ( !created?.length ) button.disabled = false;
  });
  (root.querySelector(".message-content") ?? root).append(button);
}
