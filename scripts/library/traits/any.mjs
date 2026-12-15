/** Traits that suit any creature type, picked by role. All rules text is written for this module. */
export default [
  {
    key: "mf_crushing_blow", name: "Crushing Blow", img: "icons/skills/melee/strike-hammer-destructive-orange.webp",
    kind: "pdAttack", cost: 2, types: "all", roles: ["brute"], ap: 2,
    attack: { range: "melee", reach: 1, vs: "pd", type: "bludgeoning", damage: "@sdmg + @sdmg" },
    text: "<p>Melee Martial Attack vs PD</p><p>Twice @lookup(sdmg) Bludgeoning</p>"
      + "<p>A slow, heavy swing that hits twice as hard as a normal Attack.</p>"
  },
  {
    key: "mf_sweeping_strike", name: "Sweeping Strike", img: "icons/skills/melee/strike-sword-slashing-red.webp",
    kind: "adAttack", cost: 2, types: "all", roles: ["brute", "soldier"], ap: 2,
    attack: { range: "area", vs: "ad", type: "slashing", area: { shape: "arc", size: 1 } },
    text: "<p>Martial Attack vs AD against each creature in a 1 Space Arc in front of you.</p><p>@lookup(sdmg) Slashing</p>"
  },
  {
    key: "mf_pinning_shot", name: "Pinning Shot", img: "icons/skills/ranged/arrow-strike-glowing-teal.webp",
    kind: "pdAttack", cost: 2, types: "all", roles: ["striker", "tactician"], ap: 1,
    attack: { range: "ranged", distance: 10, vs: "pd", type: "piercing" },
    save: { key: "agi", status: "immobilized" },
    text: "<p>Ranged Martial Attack vs PD (Range 10 Spaces)</p><p>@lookup(sdmg) Piercing</p>"
      + "<p><strong>Hit:</strong> The target makes an Agility Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target is Immobilized until the end of its next turn.</p></li></ul>"
  },
  {
    key: "mf_taunting_challenge", name: "Challenge", img: "icons/skills/social/intimidation-impressing.webp",
    kind: "defense", cost: 1, types: "all", roles: ["defender"], ap: 1,
    save: { key: "cha", status: "taunted" },
    text: "<p>A creature within 5 Spaces that can see or hear you makes a Charisma Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target is Taunted by you until the end of its next turn.</p></li></ul>"
  },
  {
    key: "mf_exploit_opening", name: "Exploit Opening", img: "icons/skills/melee/strike-dagger-blood-red.webp",
    kind: "offense", cost: 1, types: "all", roles: ["striker"],
    text: "<p>Your Attacks deal +1 damage against creatures that are Prone, Restrained, Stunned or that can't see you.</p>"
  },
  {
    key: "mf_coordinated_assault", name: "Coordinated Assault", img: "icons/skills/social/wave-halt-stop.webp",
    kind: "offense", cost: 2, types: "all", roles: ["tactician", "leader"], ap: 1,
    text: "<p>Choose a creature you can see within 10 Spaces. Until the start of your next turn, "
      + "the next Attack each of your allies makes against it has ADV.</p>"
  },
  {
    key: "mf_thick_hide", name: "Thick Hide", img: "icons/magic/defensive/armor-stone-skin.webp",
    kind: "defense", cost: 2, types: "all", roles: ["brute", "defender"],
    effects: [{ name: "Thick Hide", changes: [{ key: "system.defences.precision.bonuses.always", value: 1 }] }],
    text: "<p>You have +1 PD.</p>"
  },
  {
    key: "mf_quick_footed", name: "Quick-Footed", img: "icons/skills/movement/figure-running-gray.webp",
    kind: "movement", cost: 1, types: "all", roles: ["striker", "soldier", "tactician"],
    effects: [{ name: "Quick-Footed", changes: [{ key: "system.movement.ground.bonus", value: 1 }] }],
    text: "<p>Your Speed increases by 1 Space.</p>"
  }
];
