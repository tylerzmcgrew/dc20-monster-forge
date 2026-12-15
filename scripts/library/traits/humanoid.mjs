/** Humanoid traits: trained fighters, casters and schemers. All rules text is written for this module. */
const HUMANOID = ["humanoid"];

export default [
  {
    key: "mf_disciplined_strike", name: "Disciplined Strike", img: "icons/weapons/swords/sword-guard-steel-green.webp",
    kind: "pdAttack", cost: 1, types: HUMANOID, roles: ["soldier", "defender", "brute"], ap: 1,
    attack: { range: "melee", reach: 1, vs: "pd", type: "slashing" },
    text: "<p>Melee Martial Attack vs PD</p><p>@lookup(sdmg) Slashing</p>"
      + "<p>A practiced, economical cut from a trained fighter.</p>"
  },
  {
    key: "mf_crossbow_shot", name: "Crossbow Shot", img: "icons/weapons/crossbows/crossbow-simple-brown.webp",
    kind: "pdAttack", cost: 1, types: HUMANOID, roles: ["striker", "soldier", "tactician"], ap: 1,
    attack: { range: "ranged", distance: 15, vs: "pd", type: "piercing" },
    text: "<p>Ranged Martial Attack vs PD (Range 15 Spaces)</p><p>@lookup(sdmg) Piercing</p>"
  },
  {
    key: "mf_shield_bash", name: "Shield Bash", img: "icons/equipment/shield/heater-steel-worn.webp",
    kind: "pdAttack", cost: 2, types: HUMANOID, roles: ["defender", "soldier"], ap: 1,
    attack: { range: "melee", reach: 1, vs: "pd", type: "bludgeoning" },
    save: { key: "mig", status: "prone" },
    text: "<p>Melee Martial Attack vs PD</p><p>@lookup(sdmg) Bludgeoning</p>"
      + "<p><strong>Hit:</strong> The target makes a Might Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target falls Prone.</p></li></ul>"
  },
  {
    key: "mf_firebolt_volley", name: "Firebolt", img: "icons/magic/fire/projectile-fireball-orange-yellow.webp",
    kind: "adAttack", cost: 1, types: HUMANOID, roles: ["striker", "tactician"], ap: 1,
    attack: { range: "ranged", distance: 10, vs: "ad", check: "spell", type: "fire" },
    text: "<p>Ranged Spell Attack vs AD (Range 10 Spaces)</p><p>@lookup(sdmg) Fire</p>"
      + "<p>A trained caster's bread-and-butter spell.</p>"
  },
  {
    key: "mf_rally_the_line", name: "Rally the Line", img: "icons/skills/social/diplomacy-unity-alliance.webp",
    kind: "offense", cost: 2, types: HUMANOID, roles: ["leader"], ap: 1,
    text: "<p>Each ally within 5 Spaces that can see or hear you gains a d4 Help Die they can add to one Attack Check "
      + "or Save before the end of their next turn.</p>"
  },
  {
    key: "mf_hold_the_line", name: "Hold the Line", img: "icons/equipment/shield/kite-wooden-oak-glow.webp",
    kind: "defense", cost: 1, types: HUMANOID, roles: ["defender", "soldier"], reaction: true, ap: 1,
    text: "<p><strong>Reaction:</strong> When an ally within 1 Space of you is targeted by an Attack, "
      + "you grant the ally +2 PD against that Attack.</p>"
  },
  {
    key: "mf_dirty_trick", name: "Dirty Trick", img: "icons/skills/toxins/poison-bottle-corked-fire-green.webp",
    kind: "offense", cost: 2, types: HUMANOID, roles: ["striker", "tactician"], ap: 1,
    save: { key: "agi", status: "blinded" },
    text: "<p>You throw sand, ash or a powder at a creature within 1 Space. The target makes an Agility Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target is Blinded until the end of its next turn.</p></li></ul>"
  },
  {
    key: "mf_called_reinforcements", name: "Call for Help", img: "icons/tools/instruments/horn-white-gray.webp",
    kind: "utility", cost: 2, types: HUMANOID, roles: ["leader", "tactician"], ap: 2,
    text: "<p>You blow a horn or shout for help. At the start of the next round, 1d4 Minions of your level "
      + "arrive at the edge of the area (the GM picks the Minions and where they come from).</p>"
      + "<p>You can use this once per combat.</p>"
  },
  {
    key: "mf_fall_back", name: "Fall Back", img: "icons/skills/movement/feet-winged-boots-brown.webp",
    kind: "movement", cost: 1, types: HUMANOID, roles: ["striker", "tactician", "leader"], ap: 1,
    text: "<p>You move up to your Speed. This movement doesn't provoke Opportunity Attacks.</p>"
  },
  {
    key: "mf_veteran_instincts", name: "Veteran Instincts", img: "icons/skills/melee/maneuver-sword-katana-yellow.webp",
    kind: "checkSave", cost: 1, types: HUMANOID, roles: "all",
    text: "<p>You can't be Surprised, and you have ADV on Awareness Checks made to notice hidden creatures.</p>"
  }
];
