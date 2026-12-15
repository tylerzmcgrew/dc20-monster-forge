/** Beast traits: natural animals. All rules text is written for this module. */
const T = ["beast"];

export default [
  {
    key: "mf_savage_bite", name: "Savage Bite", img: "icons/creatures/abilities/fangs-teeth-bite.webp",
    kind: "pdAttack", cost: 1, types: T, roles: ["brute", "striker", "soldier"], ap: 1,
    attack: { range: "melee", reach: 1, vs: "pd", type: "piercing" },
    text: "<p>Melee Martial Attack vs PD</p><p>@lookup(sdmg) Piercing</p>"
  },
  {
    key: "mf_rending_claws", name: "Rending Claws", img: "icons/creatures/abilities/paw-print-orange.webp",
    kind: "pdAttack", cost: 2, types: T, roles: ["striker", "brute"], ap: 1,
    attack: { range: "melee", reach: 1, vs: "pd", type: "slashing" },
    save: { key: "phy", status: "bleeding" },
    text: "<p>Melee Martial Attack vs PD</p><p>@lookup(sdmg) Slashing</p>"
      + "<p><strong>Hit:</strong> The target makes a Physical Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target starts Bleeding.</p></li></ul>"
  },
  {
    key: "mf_pounce", name: "Pounce", img: "icons/creatures/abilities/cougar-pounce-stalk-black.webp",
    kind: "offense", cost: 2, types: T, roles: ["striker", "brute"],
    text: "<p>If you move at least 3 Spaces straight toward a creature and then hit it with a melee Attack on the same turn, "
      + "it makes a Might Save. <strong>Failure:</strong> it falls Prone.</p>"
  },
  {
    key: "mf_pack_tactics", name: "Pack Tactics", img: "icons/creatures/abilities/wolf-howl-moon-white.webp",
    kind: "offense", cost: 2, types: T, roles: ["soldier", "striker", "leader"],
    text: "<p>You have ADV on Attacks against a creature if at least one of your allies is within 1 Space of it and isn't Incapacitated.</p>"
  },
  {
    key: "mf_keen_senses", name: "Keen Senses", img: "icons/creatures/mammals/wolf-howl-moon-gray.webp",
    kind: "senses", cost: 1, types: T, roles: "all",
    text: "<p>You have ADV on Awareness Checks that rely on smell or hearing, and can track a creature by scent alone.</p>"
  },
  {
    key: "mf_frightening_roar", name: "Frightening Roar", img: "icons/creatures/abilities/lion-roar-yellow.webp",
    kind: "adAttack", cost: 2, types: T, roles: ["brute", "leader", "defender"], ap: 1,
    save: { key: "cha", status: "frightened" },
    text: "<p>Each creature of your choice within 3 Spaces that can hear you makes a Charisma Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target is Frightened of you until the end of its next turn.</p></li></ul>"
  },
  {
    key: "mf_thick_fur", name: "Thick Fur", img: "icons/creatures/abilities/bear-roar-bite-brown.webp",
    kind: "damageMitigation", cost: 1, types: T, roles: ["brute", "defender"],
    text: "<p>You have Resistance (1) to Cold damage.</p>"
  },
  {
    key: "mf_swift_runner", name: "Swift Runner", img: "icons/creatures/mammals/deer-movement-leap-green.webp",
    kind: "movement", cost: 1, types: T, roles: ["striker", "soldier", "tactician"],
    effects: [{ name: "Swift Runner", changes: [{ key: "system.movement.ground.bonus", value: 2 }] }],
    text: "<p>Your Speed increases by 2 Spaces.</p>"
  }
];
