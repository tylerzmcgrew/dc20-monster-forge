import { MODULE_ID } from "../constants.mjs";
import { buildMonster } from "./build-monster.mjs";
import { placeTokens } from "../placement.mjs";

const { DialogV2 } = foundry.applications.api;
const esc = s => foundry.utils.escapeHTML(String(s ?? ""));

/**
 * Encounter builder, following DC20's encounter rules (Monster Starter Pack in the DC20 system's rules compendium):
 *  - the Encounter Budget is the party's total level, which makes a Medium encounter;
 *  - total monster levels for each difficulty: Easy budget - average PC level, Hard + 1x, Very Hard + 2x, Deadly + 4x;
 *  - an Epic monster counts as 2 monsters of its level, a Legendary one as 4, a Minion as half;
 *  - monsters stay within 4 levels of the party.
 * DC20 gives no level for a level 0 monster, so one counts as half a level here.
 */
export const DIFFICULTY = { easy: -1, medium: 0, hard: 1, veryHard: 2, deadly: 4 };
const DIFFICULTY_LABELS = { easy: "Easy", medium: "Medium", hard: "Hard", veryHard: "Very Hard", deadly: "Deadly" };
const RANK_WEIGHT = { minion: 0.5, normal: 1, epic: 2, legendary: 4 };
const STYLES = { group: "Mixed group", boss: "Boss and followers", horde: "Leader and a horde of minions" };
const MAIN_ROLES = ["brute", "soldier", "striker", "defender"];

export const encounterBudget = (partySize, level, difficulty) => (partySize * level) + (DIFFICULTY[difficulty] * level);
export const monsterCost = (level, rank) => Math.max(level, 0.5) * RANK_WEIGHT[rank];

const pickOne = list => list[Math.floor(Math.random() * list.length)];
const shuffle = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

/**
 * Works out which monsters to use, without making any.
 * @param {object} o
 * @param {number} o.partySize, o.level   number of PCs and their average level
 * @param {string} o.difficulty            key of DIFFICULTY
 * @param {string} o.style                 key of STYLES
 * @param {string} o.type                  a creature type, "one" (one random type) or "mixed" (random for each kind)
 * @returns {{target: number, used: number, groups: {type, role, level, rank, count}[]}}
 */
export function planEncounter({ partySize, level, difficulty, style, type }) {
  const L = Math.clamp(level, 1, 20);
  // A lone PC on Easy has a budget of 0 by the formula; give it at least one Minion of its level.
  const target = Math.max(encounterBudget(partySize, L, difficulty), L / 2);
  const types = Object.keys(CONFIG.DC20RPG.DROPDOWN_DATA.creatureTypes);
  const oneType = type === "one" || type === "mixed" ? pickOne(types) : type;
  const typeFor = () => type === "mixed" ? pickOne(types) : oneType;
  const minLevel = Math.max(0, L - 4), maxLevel = Math.min(20, L + 4);
  const groups = [];
  let left = target;
  const add = (role, lvl, rank, count = 1) => {
    if ( count <= 0 ) return;
    const same = groups.find(g => g.role === role && g.level === lvl && g.rank === rank);
    if ( same ) same.count += count;
    else groups.push({ type: typeFor(), role, level: lvl, rank, count });
    left -= monsterCost(lvl, rank) * count;
  };
  const minions = (lvl, cap) => Math.min(cap, Math.floor(left / monsterCost(lvl, "minion")));
  // Whatever is left after the main monsters: one lower-level monster if it is within 4 levels, else minions.
  const remainder = role => {
    const lvl = Math.floor(left);
    if ( lvl >= Math.max(1, minLevel) ) add(role, Math.min(lvl, maxLevel), "normal");
    else add(role, L, "minion", minions(L, 10));
  };

  if ( style === "boss" ) {
    // The boss: Legendary if the budget allows one near the party's level, else Epic, else a higher-level monster.
    let boss = null;
    for ( const rank of ["legendary", "epic"] ) {
      for ( let lvl = Math.min(L + 2, maxLevel); lvl >= Math.max(0, L - 1) && !boss; lvl-- ) {
        if ( monsterCost(lvl, rank) <= left ) boss = { rank, lvl };
      }
      if ( boss ) break;
    }
    // Too small a budget for that: one monster as strong as it allows, or minions when even that is too far below the party.
    if ( !boss && Math.floor(left) >= minLevel ) boss = { rank: "normal", lvl: Math.min(Math.floor(left), maxLevel) };
    if ( boss ) add(pickOne(["brute", "soldier", "leader"]), boss.lvl, boss.rank);
    else add(pickOne(MAIN_ROLES), L, "minion", Math.max(1, minions(L, 8)));
    const followers = pickOne(MAIN_ROLES);
    if ( left >= L * 2 ) add(followers, L, "minion", minions(L, 8));
    while ( left >= L && groups.reduce((s, g) => s + g.count, 0) < 12 ) add(followers === "brute" ? "soldier" : "brute", L, "normal");
    if ( left > 0 ) remainder(followers);
  }
  else if ( style === "horde" ) {
    if ( left >= L * 2 ) add(pickOne(["leader", "tactician"]), L, "normal");
    add(pickOne(MAIN_ROLES), L, "minion", minions(L, 20));
    if ( left >= 1 ) remainder("soldier");
  }
  else {
    const roles = shuffle(MAIN_ROLES).slice(0, 2);
    if ( partySize >= 3 && left >= L * 3 && Math.random() < 0.7 ) add(pickOne(["leader", "tactician"]), L, "normal");
    let i = 0;
    while ( left >= L && groups.reduce((s, g) => s + g.count, 0) < 12 ) add(roles[i++ % roles.length], L, "normal");
    if ( left > 0 ) remainder(roles[0]);
  }
  const used = target - left;
  return { target, used, groups };
}

const L10n = (labels, key) => game.i18n.localize(labels[key] ?? key);
const groupName = g => {
  const D = CONFIG.DC20RPG.DROPDOWN_DATA;
  const rank = g.rank === "normal" ? "" : ` (${L10n(D.monsterRanks, g.rank)})`;
  return `${L10n(D.creatureTypes, g.type)} ${L10n(D.creatureRoles, g.role)}${rank}`;
};
const describe = g => `${g.count} x ${groupName(g)}, level ${g.level}`;

/**
 * Makes the monsters of a plan in one folder, places them if asked, and whispers a summary to the GM.
 * @returns {Promise<{folder: Folder, actors: Actor[]}>}
 */
export async function buildEncounter(plan, { partySize, level, difficulty, tier, place = false }) {
  const folder = await Folder.implementation.create({
    name: `Encounter: ${DIFFICULTY_LABELS[difficulty]} for ${partySize} x level ${level}`, type: "Actor"
  });
  const built = [];
  for ( const g of plan.groups ) {
    const actor = await buildMonster({ name: groupName(g), type: g.type, role: g.role, level: g.level, size: "medium",
      tier, rank: g.rank, folder });
    await actor.update({ "prototypeToken.actorLink": false });
    built.push({ actor, count: g.count });
  }
  if ( place ) await placeTokens(built);
  await ChatMessage.implementation.create({
    content: `<h3>${esc(folder.name)}</h3><p>Encounter Budget ${plan.target}, monsters use ${plan.used}.</p><ul>`
      + built.map(({ actor, count }) => `<li>${count} x @UUID[${actor.uuid}]{${esc(actor.name)}}, level ${actor.system.details.level}</li>`).join("")
      + "</ul>",
    whisper: ChatMessage.implementation.getWhisperRecipients("GM").map(u => u.id),
    speaker: { alias: "Monster Forge" }
  });
  return { folder, actors: built.map(b => b.actor) };
}

function options(labels, selected) {
  return Object.entries(labels)
    .map(([k, v]) => `<option value="${esc(k)}" ${k === selected ? "selected" : ""}>${esc(game.i18n.localize(v))}</option>`)
    .join("");
}

/** The encounter builder: a form, then the plan with Build and Shuffle. */
export async function openEncounterDialog() {
  const D = CONFIG.DC20RPG.DROPDOWN_DATA;
  const last = { partySize: 4, level: 3, difficulty: "medium", style: "group", type: "one", tier: "medium", place: false,
    ...(game.settings.get(MODULE_ID, "lastEncounter") ?? {}) };
  const form = await DialogV2.prompt({
    window: { title: "Build Encounter", icon: "fa-solid fa-people-group" },
    position: { width: 420 },
    content: `<div class="dc20mf-form">
      <div class="form-group"><label>Number of PCs</label><input type="number" name="partySize" min="1" max="10" value="${last.partySize}"></div>
      <div class="form-group"><label>Average PC level</label><input type="number" name="level" min="1" max="20" value="${last.level}"></div>
      <div class="form-group"><label>Difficulty</label><select name="difficulty">${options(DIFFICULTY_LABELS, last.difficulty)}</select></div>
      <div class="form-group"><label>Style</label><select name="style">${options(STYLES, last.style)}</select></div>
      <div class="form-group"><label>Creature type</label><select name="type">
        <option value="one" ${last.type === "one" ? "selected" : ""}>Random (one type)</option>
        <option value="mixed" ${last.type === "mixed" ? "selected" : ""}>Random (mixed)</option>
        ${options(D.creatureTypes, last.type)}</select></div>
      <div class="form-group"><label>Monster damage</label><select name="tier">${options(D.monsterTiers, last.tier)}</select></div>
      <div class="form-group"><label>Place on scene</label><input type="checkbox" name="place" ${last.place ? "checked" : ""}></div>
      <p class="hint">DC20's Encounter Budget: the party's total level makes a Medium encounter. Epic monsters count double,
        Legendary four times, Minions half. You see the monsters before anything is made.</p>
    </div>`,
    ok: { label: "Plan", icon: "fa-solid fa-dice", callback: (event, button) => new foundry.applications.ux.FormDataExtended(button.form).object },
    rejectClose: false
  });
  if ( !form ) return null;
  const o = {
    partySize: Math.clamp(parseInt(form.partySize) || 1, 1, 10), level: Math.clamp(parseInt(form.level) || 1, 1, 20),
    difficulty: form.difficulty, style: form.style, type: form.type, tier: form.tier, place: Boolean(form.place)
  };
  await game.settings.set(MODULE_ID, "lastEncounter", o);

  for ( ;; ) {
    const plan = planEncounter(o);
    const choice = await DialogV2.wait({
      window: { title: "Build Encounter", icon: "fa-solid fa-people-group" },
      position: { width: 420 },
      content: `<p><strong>${DIFFICULTY_LABELS[o.difficulty]}</strong> for ${o.partySize} PCs of level ${o.level}:
        Encounter Budget ${plan.target}, these monsters use ${plan.used}.</p>
        <ul>${plan.groups.map(g => `<li>${esc(describe(g))}</li>`).join("")}</ul>
        <p class="hint">Each kind is one monster in the Actors sidebar; tokens of it are separate.</p>`,
      buttons: [
        { action: "build", label: "Build", icon: "fa-solid fa-hammer", default: true },
        { action: "shuffle", label: "Shuffle", icon: "fa-solid fa-shuffle" },
        { action: "cancel", label: "Cancel" }
      ],
      rejectClose: false
    });
    if ( choice === "shuffle" ) continue;
    if ( choice !== "build" ) return null;
    const notice = ui.notifications.info("Building the encounter...", { permanent: true });
    try {
      return await buildEncounter(plan, o);
    }
    catch(err) {
      console.error(`${MODULE_ID} |`, err);
      ui.notifications.error(`Could not build the encounter: ${err.message}`);
      return null;
    }
    finally {
      ui.notifications.remove?.(notice);
    }
  }
}
