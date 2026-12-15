/** Fey traits: tricksters and courtiers of the wild realms. All rules text is written for this module. */
const T = ["fey"];

export default [
  {
    key: "mf_thorned_rapier", name: "Thorned Rapier", img: "icons/magic/nature/vines-thorned-glow-green.webp",
    kind: "pdAttack", cost: 1, types: T, roles: ["striker", "soldier"], ap: 1,
    attack: { range: "melee", reach: 1, vs: "pd", type: "piercing" },
    text: "<p>Melee Martial Attack vs PD</p><p>@lookup(sdmg) Piercing</p>"
  },
  {
    key: "mf_beguiling_glance", name: "Beguiling Glance", img: "icons/magic/control/hypnosis-mesmerism-swirl.webp",
    kind: "offense", cost: 2, types: T, roles: ["tactician", "leader"], ap: 1,
    save: { key: "cha", status: "charmed" },
    text: "<p>A creature within 5 Spaces that can see you makes a Charisma Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target is Charmed by you until the end of its next turn.</p></li></ul>"
  },
  {
    key: "mf_sleep_pollen", name: "Sleep Pollen", img: "icons/magic/control/sleep-bubble-purple.webp",
    kind: "adAttack", cost: 2, types: T, roles: ["tactician"], ap: 2,
    attack: { range: "area", distance: 10, vs: "ad", check: "spell", type: "poison", area: { shape: "sphere", size: 2 } },
    save: { key: "phy", status: "dazed" },
    text: "<p>Spell Attack vs AD against each creature in a 2 Space Sphere within 10 Spaces.</p><p>@lookup(sdmg) Poison</p>"
      + "<p><strong>Hit:</strong> The target makes a Physical Save. <strong>Failure:</strong> it is Dazed until the end of its next turn.</p>"
  },
  {
    key: "mf_fey_step", name: "Fey Step", img: "icons/creatures/magical/fae-fairy-winged-glowing-green.webp",
    kind: "movement", cost: 2, types: T, roles: ["striker", "tactician", "soldier"], ap: 1,
    text: "<p>You teleport up to 6 Spaces to a space you can see. Once per round.</p>"
  },
  {
    key: "mf_glamour", name: "Glamour", img: "icons/magic/control/silhouette-hold-change-blue.webp",
    kind: "utility", cost: 1, types: T, roles: "all",
    text: "<p>You can make yourself look like any creature of your size. A creature that touches you or studies you "
      + "(Insight Check against your Save DC) sees through it.</p>"
  },
  {
    key: "mf_iron_bane", name: "Bane of Iron", img: "icons/commodities/metal/ingot-iron.webp",
    kind: "statistics", cost: -1, types: T, roles: "all",
    text: "<p>You have Vulnerability (1) to damage from cold iron weapons. (This trait gives back 1 trait point.)</p>"
  },
  {
    key: "mf_mischief", name: "Mischief", img: "icons/magic/control/debuff-energy-hold-teal-blue.webp",
    kind: "offense", cost: 1, types: T, roles: ["striker", "tactician"], reaction: true, ap: 1,
    text: "<p><strong>Reaction:</strong> When a creature within 5 Spaces misses an Attack, you make it Hindered until the end of its next turn.</p>"
  },
  {
    key: "mf_wild_resilience", name: "Wild Resilience", img: "icons/magic/nature/leaf-flower-wreath-glow-green-blue.webp",
    kind: "checkSave", cost: 1, types: T, roles: "all",
    text: "<p>You have ADV on Saves against being Charmed, and magic can't put you to sleep.</p>"
  }
];
