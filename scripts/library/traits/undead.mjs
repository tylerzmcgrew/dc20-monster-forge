/** Undead traits. All rules text is written for this module. */
const UNDEAD = ["undead"];

export default [
  {
    key: "mf_grave_chill", name: "Grave Chill", img: "icons/magic/death/hand-undead-skeleton-fire-green.webp",
    kind: "pdAttack", cost: 2, types: UNDEAD, roles: ["brute", "soldier", "striker"], ap: 1,
    attack: { range: "melee", reach: 1, vs: "pd", type: "cold" },
    save: { key: "mig", status: "slowed" },
    text: "<p>Melee Martial Attack vs PD</p><p>@lookup(sdmg) Cold</p>"
      + "<p><strong>Hit:</strong> The target makes a Might Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target is Slowed until the end of its next turn as the cold of the grave sinks into its limbs.</p></li></ul>"
  },
  {
    key: "mf_rattling_volley", name: "Rattling Volley", img: "icons/skills/ranged/arrows-flying-salvo-blue.webp",
    kind: "pdAttack", cost: 1, types: UNDEAD, roles: ["soldier", "striker", "tactician"], ap: 1,
    attack: { range: "ranged", distance: 10, vs: "pd", type: "piercing" },
    text: "<p>Ranged Martial Attack vs PD (Range 10 Spaces)</p><p>@lookup(sdmg) Piercing</p>"
      + "<p>Old bone-tipped arrows that never miss by much.</p>"
  },
  {
    key: "mf_wail_of_the_lost", name: "Wail of the Lost", img: "icons/magic/sonic/scream-wail-shout-teal.webp",
    kind: "adAttack", cost: 2, types: UNDEAD, roles: ["leader", "tactician"], ap: 2,
    attack: { range: "area", vs: "ad", check: "spell", type: "psychic", area: { shape: "sphere", size: 3 } },
    save: { key: "cha", status: "frightened" },
    text: "<p>Spell Attack vs AD against each creature in a 3 Space Sphere centered on you.</p><p>@lookup(sdmg) Psychic</p>"
      + "<p><strong>Hit:</strong> The target makes a Charisma Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target is Frightened of you until the end of its next turn.</p></li></ul>"
  },
  {
    key: "mf_life_drain", name: "Life Drain", img: "icons/magic/unholy/hand-claw-glow-orange.webp",
    kind: "pdAttack", cost: 2, types: UNDEAD, roles: ["brute", "striker"], ap: 1,
    attack: { range: "melee", reach: 1, vs: "pd", check: "spell", type: "umbral" },
    text: "<p>Melee Spell Attack vs PD</p><p>@lookup(sdmg) Umbral</p>"
      + "<p><strong>Hit:</strong> You regain HP equal to half the damage dealt (rounded down).</p>"
  },
  {
    key: "mf_unliving_resilience", name: "Unliving Resilience", img: "icons/magic/death/skull-horned-goat-pentagram-red.webp",
    kind: "damageMitigation", cost: 2, types: UNDEAD, roles: ["brute", "defender"], reaction: true,
    text: "<p><strong>Reaction:</strong> When damage would reduce you to 0 HP and it isn't Radiant damage or a Critical Hit, "
      + "you can make a Physical Save (DC 10 + the damage taken). On a success, you drop to 1 HP instead.</p>"
      + "<p>Once you use this, you can't use it again until you finish a Long Rest.</p>"
  },
  {
    key: "mf_rise_again", name: "Rise Again", img: "icons/magic/death/grave-tombstone-glow-teal.webp",
    kind: "utility", cost: 2, types: UNDEAD, roles: ["brute", "soldier"],
    text: "<p>The first time you drop to 0 HP, roll a d20 at the start of your next turn. On a 11 or higher, "
      + "you stand back up with HP equal to your level + 1 (at least 1) and can act normally.</p>"
      + "<p>Radiant damage that drops you to 0 HP stops this.</p>"
  },
  {
    key: "mf_deathly_stillness", name: "Deathly Stillness", img: "icons/magic/perception/silhouette-stealth-shadow.webp",
    kind: "checkSave", cost: 1, types: UNDEAD, roles: ["striker", "tactician"],
    text: "<p>While you don't move, you are indistinguishable from an ordinary corpse or statue. "
      + "You have ADV on Stealth Checks made to stay hidden while motionless.</p>"
  },
  {
    key: "mf_turn_resistance", name: "Turn Resistance", img: "icons/magic/holy/barrier-shield-winged-blue.webp",
    kind: "checkSave", cost: 1, types: UNDEAD, roles: "all",
    text: "<p>You have ADV on Saves against effects that would make you Frightened or force you to flee, "
      + "including effects that turn undead.</p>"
  },
  {
    key: "mf_command_the_dead", name: "Command the Dead", img: "icons/magic/death/undead-skeleton-rags-fire-green.webp",
    kind: "offense", cost: 2, types: UNDEAD, roles: ["leader"], ap: 1,
    text: "<p>Choose up to 2 other undead allies within 5 Spaces that can hear you. Each can immediately move up to "
      + "half its Speed or make a 1 AP Attack, without spending its own AP.</p>"
      + "<p>You can use this once per round.</p>"
  },
  {
    key: "mf_necrotic_aura", name: "Necrotic Aura", img: "icons/magic/unholy/barrier-shield-glowing-pink.webp",
    kind: "defense", cost: 2, types: UNDEAD, roles: ["defender", "leader"],
    text: "<p>Living creatures that start their turn within 1 Space of you can't regain HP until the start of their next turn.</p>"
  }
];
