/** Fiend traits: demons and devils. All rules text is written for this module. */
const T = ["fiend"];

export default [
  {
    key: "mf_hellfire_claw", name: "Hellfire Claw", img: "icons/magic/unholy/hand-claw-fire-blue.webp",
    kind: "pdAttack", cost: 1, types: T, roles: ["brute", "striker", "soldier"], ap: 1,
    attack: { range: "melee", reach: 1, vs: "pd", type: "fire" },
    text: "<p>Melee Martial Attack vs PD</p><p>@lookup(sdmg) Fire</p>"
  },
  {
    key: "mf_infernal_bolt", name: "Infernal Bolt", img: "icons/magic/unholy/projectile-flame-white-purple.webp",
    kind: "adAttack", cost: 1, types: T, roles: ["striker", "tactician"], ap: 1,
    attack: { range: "ranged", distance: 15, vs: "ad", check: "spell", type: "umbral" },
    text: "<p>Ranged Spell Attack vs AD (Range 15 Spaces)</p><p>@lookup(sdmg) Umbral</p>"
  },
  {
    key: "mf_brimstone_burst", name: "Brimstone Burst", img: "icons/creatures/unholy/demon-fire-horned-winged-roar.webp",
    kind: "adAttack", cost: 2, types: T, roles: ["brute", "tactician"], ap: 2,
    attack: { range: "area", vs: "ad", check: "spell", type: "fire", area: { shape: "sphere", size: 2 } },
    save: { key: "phy", status: "burning" },
    text: "<p>Spell Attack vs AD against each creature in a 2 Space Sphere centered on you.</p><p>@lookup(sdmg) Fire</p>"
      + "<p><strong>Hit:</strong> The target makes a Physical Save. <strong>Failure:</strong> it starts Burning.</p>"
  },
  {
    key: "mf_dark_bargain", name: "Dark Bargain", img: "icons/sundries/scrolls/scroll-bound-sealed-gold-red.webp",
    kind: "utility", cost: 2, types: T, roles: ["leader", "tactician"], ap: 1,
    text: "<p>An enemy within 5 Spaces that can hear you is offered a bargain: they gain ADV on their next Attack, "
      + "but you gain ADV on your next Attack against them. They choose whether to accept.</p>"
  },
  {
    key: "mf_fiendish_resistance", name: "Fiendish Resistance", img: "icons/creatures/unholy/demon-horned-black-yellow.webp",
    kind: "damageMitigation", cost: 2, types: T, roles: "all",
    text: "<p>You have Resistance (1) to Fire and Umbral damage.</p>"
  },
  {
    key: "mf_tormentor", name: "Tormentor", img: "icons/creatures/unholy/demon-horned-winged-laughing.webp",
    kind: "offense", cost: 1, types: T, roles: ["striker", "brute"],
    text: "<p>Your Attacks deal +1 damage against creatures that are Frightened, Bleeding or Burning.</p>"
  },
  {
    key: "mf_summon_imps", name: "Summon Lesser Fiends", img: "icons/creatures/unholy/demons-horned-glowing-pink.webp",
    kind: "utility", cost: 3, types: T, roles: ["leader"], ap: 2,
    text: "<p>2 lesser fiends (Minions of your level minus 2, at least 0) appear in unoccupied spaces within 3 Spaces of you. "
      + "They act right after you in the initiative order. Once per combat.</p>"
  },
  {
    key: "mf_devils_sight", name: "Devil's Sight", img: "icons/magic/perception/shadow-stealth-eyes-purple.webp",
    kind: "senses", cost: 1, types: T, roles: "all",
    text: "<p>You see normally in darkness, including magical darkness, out to 12 Spaces.</p>"
  }
];
