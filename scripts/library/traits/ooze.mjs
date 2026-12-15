/** Ooze traits: slimes, jellies and puddings. All rules text is written for this module. */
const T = ["ooze"];

export default [
  {
    key: "mf_acid_pseudopod", name: "Acid Pseudopod", img: "icons/magic/acid/projectile-faceted-glob.webp",
    kind: "pdAttack", cost: 1, types: T, roles: ["brute", "soldier", "striker"], ap: 1,
    attack: { range: "melee", reach: 1, vs: "pd", type: "corrosion" },
    text: "<p>Melee Martial Attack vs PD</p><p>@lookup(sdmg) Corrosion</p>"
  },
  {
    key: "mf_engulf", name: "Engulf", img: "icons/commodities/materials/slime-thick-green.webp",
    kind: "offense", cost: 3, types: T, roles: ["brute", "defender"], ap: 2,
    save: { key: "agi", status: "restrained" },
    text: "<p>You move into the space of a creature your size or smaller. It makes an Agility Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> It is engulfed: Restrained, can't breathe, and takes @lookup(sdmg) Corrosion damage at the start of each of your turns. "
      + "It can escape with a Might Check against your Save DC (1 AP).</p></li></ul>"
  },
  {
    key: "mf_split", name: "Split", img: "icons/commodities/materials/slime-green.webp",
    kind: "utility", cost: 2, types: T, roles: ["brute", "soldier"], reaction: true,
    text: "<p><strong>Reaction:</strong> When you take Slashing or Lightning damage and have at least 10 HP left, "
      + "you split into two oozes, each with half your current HP and one size smaller.</p>"
  },
  {
    key: "mf_corrosive_body", name: "Corrosive Body", img: "icons/magic/acid/dissolve-bone-ribs-skull.webp",
    kind: "defense", cost: 2, types: T, roles: ["defender", "brute"],
    text: "<p>A non-magical weapon that hits you takes a permanent -1 penalty to its damage (it is destroyed at -3). "
      + "A creature that touches you takes Corrosion damage equal to your level.</p>"
  },
  {
    key: "mf_amorphous_body", name: "Amorphous Body", img: "icons/commodities/materials/slime-purple.webp",
    kind: "movement", cost: 1, types: T, roles: "all",
    text: "<p>You can squeeze through any gap at least 1 inch wide, and you have a Climb Speed equal to your Speed.</p>"
  },
  {
    key: "mf_blind_hunter", name: "Blind Hunter", img: "icons/commodities/materials/slime-white.webp",
    kind: "senses", cost: 1, types: T, roles: "all",
    text: "<p>You have Blindsight out to 6 Spaces and can't be Blinded, but you can't see beyond that range.</p>"
  },
  {
    key: "mf_shapeless", name: "Shapeless", img: "icons/commodities/materials/slime-brown.webp",
    kind: "checkSave", cost: 1, types: T, roles: "all",
    text: "<p>You can't be knocked Prone, Grappled is automatically escaped at the start of your turn, and Critical Hits against you deal normal damage.</p>"
  },
  {
    key: "mf_sluggish", name: "Sluggish", img: "icons/commodities/materials/slime-red.webp",
    kind: "statistics", cost: -1, types: T, roles: "all",
    effects: [{ name: "Sluggish", changes: [{ key: "system.movement.ground.bonus", value: -2 }] }],
    text: "<p>Your Speed is reduced by 2 Spaces. (This trait gives back 1 trait point.)</p>"
  }
];
