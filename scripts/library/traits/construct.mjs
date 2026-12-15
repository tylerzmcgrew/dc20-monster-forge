/** Construct traits: golems, automatons and animated objects. All rules text is written for this module. */
const T = ["construct"];

export default [
  {
    key: "mf_piston_fist", name: "Piston Fist", img: "icons/commodities/tech/cog-gear-crank-steel.webp",
    kind: "pdAttack", cost: 1, types: T, roles: ["brute", "soldier", "defender"], ap: 1,
    attack: { range: "melee", reach: 1, vs: "pd", type: "bludgeoning" },
    text: "<p>Melee Martial Attack vs PD</p><p>@lookup(sdmg) Bludgeoning</p>"
  },
  {
    key: "mf_slam_and_hurl", name: "Slam and Hurl", img: "icons/creatures/magical/construct-golem-stone-blue.webp",
    kind: "pdAttack", cost: 2, types: T, roles: ["brute"], ap: 2,
    attack: { range: "melee", reach: 1, vs: "pd", type: "bludgeoning", damage: "@sdmg + @sdmg" },
    save: { key: "mig", status: "prone" },
    text: "<p>Melee Martial Attack vs PD</p><p>Twice @lookup(sdmg) Bludgeoning</p>"
      + "<p><strong>Hit:</strong> The target makes a Might Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target is thrown 2 Spaces away from you and falls Prone.</p></li></ul>"
  },
  {
    key: "mf_arcane_cannon", name: "Arcane Cannon", img: "icons/magic/lightning/orb-ball-blue.webp",
    kind: "adAttack", cost: 2, types: T, roles: ["striker", "tactician"], ap: 2,
    attack: { range: "area", distance: 10, vs: "ad", check: "spell", type: "lightning", area: { shape: "sphere", size: 2 } },
    text: "<p>Spell Attack vs AD against each creature in a 2 Space Sphere within 10 Spaces.</p><p>@lookup(sdmg) Lightning</p>"
  },
  {
    key: "mf_iron_body", name: "Iron Body", img: "icons/creatures/magical/construct-golem-robot-blue.webp",
    kind: "damageMitigation", cost: 2, types: T, roles: ["defender", "brute"],
    text: "<p>You have Resistance (1) to Bludgeoning, Piercing and Slashing damage from non-magical Attacks.</p>"
  },
  {
    key: "mf_mindless_machine", name: "Mindless Machine", img: "icons/commodities/tech/cog-gear-steel-glass.webp",
    kind: "checkSave", cost: 1, types: T, roles: "all",
    text: "<p>You can't be Charmed, Frightened or Intimidated, and you automatically succeed on Mental Saves made to resist mind-altering effects.</p>"
  },
  {
    key: "mf_guardian_protocol", name: "Guardian Protocol", img: "icons/equipment/shield/heater-steel-boss-red.webp",
    kind: "defense", cost: 2, types: T, roles: ["defender"], reaction: true, ap: 1,
    text: "<p><strong>Reaction:</strong> When a creature you were made to protect is targeted by an Attack within 2 Spaces of you, "
      + "you move up to 2 Spaces to a space next to it and become the target instead.</p>"
  },
  {
    key: "mf_overclock", name: "Overclock", img: "icons/commodities/tech/gear-wheels-double-steel.webp",
    kind: "offense", cost: 2, types: T, roles: ["striker", "brute", "soldier"], ap: 1,
    text: "<p>Until the end of your turn, your Attacks deal +1 damage. At the end of your turn, you take damage equal to your level.</p>"
  },
  {
    key: "mf_slow_and_steady", name: "Slow and Steady", img: "icons/commodities/tech/cog-gear-wheel-gold.webp",
    kind: "statistics", cost: -1, types: T, roles: ["brute", "defender"],
    effects: [{ name: "Slow and Steady", changes: [{ key: "system.movement.ground.bonus", value: -1 }] }],
    text: "<p>Your Speed is reduced by 1 Space. (This trait gives back 1 trait point.)</p>"
  }
];
