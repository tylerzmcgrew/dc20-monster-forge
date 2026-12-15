/** Dragon traits: dragons, drakes and wyrmlings. All rules text is written for this module. */
const T = ["dragon"];

export default [
  {
    key: "mf_dragon_bite", name: "Dragon Bite", img: "icons/creatures/reptiles/snake-fangs-bite-green.webp",
    kind: "pdAttack", cost: 1, types: T, roles: ["brute", "striker", "soldier"], ap: 1,
    attack: { range: "melee", reach: 2, vs: "pd", type: "piercing" },
    text: "<p>Melee Martial Attack vs PD (Reach 2 Spaces)</p><p>@lookup(sdmg) Piercing</p>"
  },
  {
    key: "mf_fire_breath", name: "Fire Breath", img: "icons/creatures/abilities/dragon-fire-breath-orange.webp",
    kind: "adAttack", cost: 3, types: T, roles: "all", ap: 2,
    attack: { range: "area", vs: "ad", type: "fire", damage: "@sdmg + @sdmg", area: { shape: "cone", size: 4 } },
    text: "<p>Martial Attack vs AD against each creature in a 4 Space Cone.</p><p>Twice @lookup(sdmg) Fire</p>"
      + "<p>After you use this, roll a d6 at the start of each of your turns. On a 5 or 6 you can use it again.</p>"
  },
  {
    key: "mf_frost_breath", name: "Frost Breath", img: "icons/creatures/abilities/dragon-ice-breath-blue.webp",
    kind: "adAttack", cost: 3, types: T, roles: "all", ap: 2,
    attack: { range: "area", vs: "ad", type: "cold", area: { shape: "cone", size: 4 } },
    save: { key: "mig", status: "slowed" },
    text: "<p>Martial Attack vs AD against each creature in a 4 Space Cone.</p><p>@lookup(sdmg) Cold</p>"
      + "<p><strong>Hit:</strong> The target makes a Might Save. <strong>Failure:</strong> it is Slowed until the end of its next turn.</p>"
      + "<p>After you use this, roll a d6 at the start of each of your turns. On a 5 or 6 you can use it again.</p>"
  },
  {
    key: "mf_tail_sweep", name: "Tail Sweep", img: "icons/commodities/biological/tail-scaled-green.webp",
    kind: "adAttack", cost: 2, types: T, roles: ["brute", "defender", "soldier"], ap: 1,
    attack: { range: "area", vs: "ad", type: "bludgeoning", area: { shape: "arc", size: 2 } },
    save: { key: "agi", status: "prone" },
    text: "<p>Martial Attack vs AD against each creature in a 2 Space Arc behind you.</p><p>@lookup(sdmg) Bludgeoning</p>"
      + "<p><strong>Hit:</strong> The target makes an Agility Save. <strong>Failure:</strong> it falls Prone.</p>"
  },
  {
    key: "mf_frightful_presence", name: "Frightful Presence", img: "icons/creatures/abilities/dragon-breath-purple.webp",
    kind: "offense", cost: 2, types: T, roles: ["leader", "brute", "defender"], ap: 1,
    save: { key: "cha", status: "frightened" },
    text: "<p>Each enemy within 5 Spaces that can see you makes a Charisma Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target is Frightened of you for 1 minute (it repeats the Save at the end of each of its turns).</p></li></ul>"
      + "<p>A creature that succeeds can't be affected by your Frightful Presence again for 24 hours.</p>"
  },
  {
    key: "mf_draconic_wings", name: "Draconic Wings", img: "icons/creatures/reptiles/dragon-winged-blue.webp",
    kind: "movement", cost: 2, types: T, roles: "all",
    text: "<p>You have a Fly Speed equal to twice your Speed.</p>"
  },
  {
    key: "mf_scaled_hide", name: "Scaled Hide", img: "icons/equipment/chest/breastplate-metal-scaled-grey.webp",
    kind: "defense", cost: 2, types: T, roles: ["defender", "brute", "soldier"],
    effects: [{ name: "Scaled Hide", changes: [{ key: "system.defences.precision.bonuses.always", value: 1 }, { key: "system.defences.area.bonuses.always", value: 1 }] }],
    text: "<p>You have +1 PD and +1 AD.</p>"
  },
  {
    key: "mf_hoard_sense", name: "Hoard Sense", img: "icons/commodities/currency/coins-assorted-mix-copper-silver-gold.webp",
    kind: "senses", cost: 1, types: T, roles: "all",
    text: "<p>You know the location of every piece of treasure in your lair, and have ADV on Checks to notice thieves and hidden coin.</p>"
  }
];
