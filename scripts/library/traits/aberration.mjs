/** Aberration traits: alien minds and bodies. All rules text is written for this module. */
const T = ["aberration"];

export default [
  {
    key: "mf_lashing_tentacle", name: "Lashing Tentacle", img: "icons/commodities/biological/tentacle-purple-white.webp",
    kind: "pdAttack", cost: 2, types: T, roles: ["brute", "soldier", "defender"], ap: 1,
    attack: { range: "melee", reach: 2, vs: "pd", type: "bludgeoning" },
    save: { key: "mig", status: "grappled" },
    text: "<p>Melee Martial Attack vs PD (Reach 2 Spaces)</p><p>@lookup(sdmg) Bludgeoning</p>"
      + "<p><strong>Hit:</strong> The target makes a Might Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target is Grappled by you. You can grapple one creature this way at a time.</p></li></ul>"
  },
  {
    key: "mf_mind_spike", name: "Mind Spike", img: "icons/magic/control/hypnosis-mesmerism-eye.webp",
    kind: "adAttack", cost: 1, types: T, roles: ["striker", "tactician"], ap: 1,
    attack: { range: "ranged", distance: 10, vs: "ad", check: "spell", type: "psychic" },
    text: "<p>Ranged Spell Attack vs AD (Range 10 Spaces)</p><p>@lookup(sdmg) Psychic</p>"
  },
  {
    key: "mf_maddening_gaze", name: "Maddening Gaze", img: "icons/environment/creatures/monster-tentacles-eye-purple.webp",
    kind: "offense", cost: 2, types: T, roles: ["tactician", "leader"], ap: 1,
    save: { key: "int", status: "disoriented" },
    text: "<p>A creature within 5 Spaces that can see you makes an Intelligence Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target is Disoriented until the end of its next turn.</p></li></ul>"
  },
  {
    key: "mf_psychic_backlash", name: "Psychic Backlash", img: "icons/magic/control/fear-fright-monster-purple-blue.webp",
    kind: "defense", cost: 1, types: T, roles: ["defender", "tactician"], reaction: true, ap: 1,
    text: "<p><strong>Reaction:</strong> When a creature you can see hits you with an Attack, it takes Psychic damage equal to your level (at least 1).</p>"
  },
  {
    key: "mf_alien_anatomy", name: "Alien Anatomy", img: "icons/commodities/biological/eye-tentacle-green-yellow.webp",
    kind: "damageMitigation", cost: 2, types: T, roles: ["brute", "defender"],
    text: "<p>Your vital organs are nowhere a creature would expect. Critical Hits against you deal normal damage instead.</p>"
  },
  {
    key: "mf_telepathic_link", name: "Telepathic Link", img: "icons/magic/perception/third-eye-blue-red.webp",
    kind: "utility", cost: 1, types: T, roles: "all",
    text: "<p>You can speak telepathically with any creature within 20 Spaces that knows a language. "
      + "Allies you are linked to can't be Surprised while you are conscious.</p>"
  },
  {
    key: "mf_warp_step", name: "Warp Step", img: "icons/magic/movement/portal-vortex-orange.webp",
    kind: "movement", cost: 2, types: T, roles: ["striker", "tactician"], ap: 1,
    text: "<p>You teleport up to 4 Spaces to a space you can see.</p>"
  },
  {
    key: "mf_all_seeing", name: "All-Seeing", img: "icons/magic/perception/eye-ringed-glow-angry-small-red.webp",
    kind: "senses", cost: 1, types: T, roles: "all",
    text: "<p>You can see in every direction at once. You can't be Flanked and have ADV on Awareness Checks that rely on sight.</p>"
  }
];
