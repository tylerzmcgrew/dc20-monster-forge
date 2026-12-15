/** Elemental traits: living fire, water, earth and air. All rules text is written for this module. */
const T = ["elemental"];

export default [
  {
    key: "mf_burning_touch", name: "Burning Touch", img: "icons/magic/fire/flame-burning-hand-orange.webp",
    kind: "pdAttack", cost: 2, types: T, roles: ["brute", "striker"], ap: 1,
    attack: { range: "melee", reach: 1, vs: "pd", type: "fire" },
    save: { key: "agi", status: "burning" },
    text: "<p>Melee Martial Attack vs PD</p><p>@lookup(sdmg) Fire</p>"
      + "<p><strong>Hit:</strong> The target makes an Agility Save. <strong>Failure:</strong> it starts Burning.</p>"
  },
  {
    key: "mf_crashing_wave", name: "Crashing Wave", img: "icons/magic/water/wave-water-blue.webp",
    kind: "adAttack", cost: 2, types: T, roles: ["soldier", "tactician", "defender"], ap: 2,
    attack: { range: "area", vs: "ad", check: "spell", type: "bludgeoning", area: { shape: "line", size: 6 } },
    save: { key: "mig", status: "prone" },
    text: "<p>Spell Attack vs AD against each creature in a 6 Space Line.</p><p>@lookup(sdmg) Bludgeoning</p>"
      + "<p><strong>Hit:</strong> The target makes a Might Save. <strong>Failure:</strong> it is pushed 2 Spaces along the Line and falls Prone.</p>"
  },
  {
    key: "mf_hurled_stone", name: "Hurled Stone", img: "icons/magic/earth/projectile-stone-boulder-blue.webp",
    kind: "pdAttack", cost: 1, types: T, roles: ["brute", "striker", "soldier"], ap: 1,
    attack: { range: "ranged", distance: 10, vs: "pd", type: "bludgeoning" },
    text: "<p>Ranged Martial Attack vs PD (Range 10 Spaces)</p><p>@lookup(sdmg) Bludgeoning</p>"
  },
  {
    key: "mf_whirlwind", name: "Whirlwind", img: "icons/magic/air/air-wave-gust-smoke-yellow.webp",
    kind: "adAttack", cost: 2, types: T, roles: ["striker", "tactician"], ap: 2,
    attack: { range: "area", vs: "ad", check: "spell", type: "bludgeoning", area: { shape: "sphere", size: 2 } },
    text: "<p>Spell Attack vs AD against each creature in a 2 Space Sphere centered on you.</p><p>@lookup(sdmg) Bludgeoning</p>"
      + "<p><strong>Hit:</strong> The target is pushed 2 Spaces away from you.</p>"
  },
  {
    key: "mf_elemental_body", name: "Elemental Body", img: "icons/magic/fire/elemental-fire-humanoid.webp",
    kind: "damageMitigation", cost: 2, types: T, roles: "all",
    text: "<p>Pick one: Fire, Cold, Lightning or Poison. You are Immune to that damage type and can't be Poisoned.</p>"
  },
  {
    key: "mf_formless", name: "Formless", img: "icons/magic/air/fog-gas-smoke-swirling-gray.webp",
    kind: "movement", cost: 1, types: T, roles: ["striker", "tactician", "soldier"],
    text: "<p>You can move through other creatures' spaces and through gaps as narrow as 1 inch without squeezing.</p>"
  },
  {
    key: "mf_flare_up", name: "Flare Up", img: "icons/magic/fire/explosion-fireball-large-orange.webp",
    kind: "defense", cost: 1, types: T, roles: ["defender", "brute"], reaction: true, ap: 1,
    text: "<p><strong>Reaction:</strong> When a creature within 1 Space hits you with a melee Attack, it takes damage equal to your level (at least 1) of your element's type.</p>"
  },
  {
    key: "mf_earth_glide", name: "Earth Glide", img: "icons/magic/earth/strike-fist-stone-gray.webp",
    kind: "movement", cost: 2, types: T, roles: ["striker", "tactician"],
    text: "<p>You have a Burrow Speed equal to your Speed and can move through earth and stone without disturbing it.</p>"
  }
];
