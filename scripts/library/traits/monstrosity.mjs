/** Monstrosity traits: unnatural predators. All rules text is written for this module. */
const T = ["monstrosity"];

export default [
  {
    key: "mf_venom_stinger", name: "Venom Stinger", img: "icons/creatures/abilities/stinger-poison-scorpion-brown.webp",
    kind: "pdAttack", cost: 2, types: T, roles: ["striker", "soldier", "brute"], ap: 1,
    attack: { range: "melee", reach: 2, vs: "pd", type: "piercing" },
    save: { key: "phy", status: "poisoned" },
    text: "<p>Melee Martial Attack vs PD (Reach 2 Spaces)</p><p>@lookup(sdmg) Piercing</p>"
      + "<p><strong>Hit:</strong> The target makes a Physical Save. <strong>Failure:</strong> it is Poisoned for 1 minute (it repeats the Save at the end of each of its turns).</p>"
  },
  {
    key: "mf_web_spit", name: "Web Spit", img: "icons/commodities/materials/slime-white.webp",
    kind: "adAttack", cost: 2, types: T, roles: ["tactician", "soldier"], ap: 1,
    attack: { range: "ranged", distance: 8, vs: "ad", damage: null },
    save: { key: "agi", status: "restrained" },
    text: "<p>Ranged Martial Attack vs AD (Range 8 Spaces)</p>"
      + "<p><strong>Hit:</strong> The target makes an Agility Save. <strong>Failure:</strong> it is Restrained by sticky webbing "
      + "until it or an ally spends 1 AP on a successful Might Check (DC equal to your Save DC) to break free.</p>"
  },
  {
    key: "mf_multiattack", name: "Flurry of Limbs", img: "icons/creatures/abilities/bear-roar-bite-brown.webp",
    kind: "offense", cost: 3, types: T, roles: ["brute", "striker"], ap: 2,
    text: "<p>You make two 1 AP Attacks against the same or different targets. The second Attack doesn't take the Multiple Check Penalty.</p>"
  },
  {
    key: "mf_ambush_predator", name: "Ambush Predator", img: "icons/creatures/abilities/cougar-pounce-stalk-black.webp",
    kind: "offense", cost: 1, types: T, roles: ["striker", "tactician"],
    text: "<p>You have ADV on Attacks against creatures that haven't acted yet in the first round of combat.</p>"
  },
  {
    key: "mf_chameleon_skin", name: "Chameleon Skin", img: "icons/creatures/reptiles/chameleon-camouflage-green-brown.webp",
    kind: "checkSave", cost: 1, types: T, roles: ["striker", "tactician"],
    text: "<p>You have ADV on Stealth Checks, and you can Hide while only Partially Concealed.</p>"
  },
  {
    key: "mf_regeneration", name: "Regeneration", img: "icons/magic/life/heart-cross-strong-flame-green.webp",
    kind: "damageMitigation", cost: 3, types: T, roles: ["brute", "defender"],
    text: "<p>At the start of each of your turns you regain HP equal to your level (at least 1), unless you took Fire or Corrosion damage since your last turn.</p>"
  },
  {
    key: "mf_spider_climb", name: "Spider Climb", img: "icons/creatures/invertebrates/spider-web-black.webp",
    kind: "movement", cost: 1, types: T, roles: "all",
    text: "<p>You have a Climb Speed equal to your Speed and can climb across ceilings without a Check.</p>"
  },
  {
    key: "mf_tremor_hunter", name: "Tremor Hunter", img: "icons/magic/earth/projectile-spiked-stone-boulder-green.webp",
    kind: "senses", cost: 2, types: T, roles: "all",
    text: "<p>You have Tremorsense out to 6 Spaces: you know where every creature touching the ground within range is.</p>"
  }
];
