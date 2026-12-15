/** Celestial traits: radiant servants of higher powers. All rules text is written for this module. */
const T = ["celestial"];

export default [
  {
    key: "mf_radiant_blade", name: "Radiant Blade", img: "icons/magic/light/projectile-beam-yellow.webp",
    kind: "pdAttack", cost: 1, types: T, roles: ["soldier", "striker", "defender"], ap: 1,
    attack: { range: "melee", reach: 1, vs: "pd", type: "radiant" },
    text: "<p>Melee Martial Attack vs PD</p><p>@lookup(sdmg) Radiant</p>"
  },
  {
    key: "mf_searing_light", name: "Searing Light", img: "icons/magic/light/beam-rays-yellow.webp",
    kind: "adAttack", cost: 2, types: T, roles: ["striker", "tactician"], ap: 1,
    attack: { range: "ranged", distance: 15, vs: "ad", check: "spell", type: "radiant" },
    save: { key: "phy", status: "blinded" },
    text: "<p>Ranged Spell Attack vs AD (Range 15 Spaces)</p><p>@lookup(sdmg) Radiant</p>"
      + "<p><strong>Hit:</strong> The target makes a Physical Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target is Blinded until the end of its next turn.</p></li></ul>"
  },
  {
    key: "mf_healing_touch", name: "Healing Touch", img: "icons/magic/life/cross-worn-green.webp",
    kind: "utility", cost: 2, types: T, roles: ["leader", "defender"], ap: 1,
    text: "<p>You touch a creature within 1 Space. It regains HP equal to twice your level (at least 2).</p>"
      + "<p>You can use this twice, and regain all uses when you finish a Long Rest.</p>"
  },
  {
    key: "mf_divine_ward", name: "Divine Ward", img: "icons/magic/holy/barrier-shield-winged-blue.webp",
    kind: "defense", cost: 2, types: T, roles: ["defender", "leader"], reaction: true, ap: 1,
    text: "<p><strong>Reaction:</strong> When a creature within 3 Spaces of you is hit by an Attack, "
      + "the damage it takes is reduced by your level (at least 1).</p>"
  },
  {
    key: "mf_aura_of_courage", name: "Aura of Courage", img: "icons/magic/holy/prayer-hands-glowing-yellow.webp",
    kind: "defense", cost: 1, types: T, roles: ["leader", "defender"],
    text: "<p>You and your allies within 2 Spaces of you can't be Frightened while you are conscious.</p>"
  },
  {
    key: "mf_truesight_eyes", name: "Eyes of Truth", img: "icons/equipment/finger/ring-eye-gold-red.webp",
    kind: "senses", cost: 2, types: T, roles: "all",
    text: "<p>You see through illusions and invisibility within 10 Spaces, and can tell when a creature you can see lies to you.</p>"
  },
  {
    key: "mf_wings_of_light", name: "Wings of Light", img: "icons/magic/holy/angel-winged-humanoid-blue.webp",
    kind: "movement", cost: 2, types: T, roles: ["striker", "soldier", "leader"],
    text: "<p>You have a Fly Speed equal to your Speed.</p>"
  },
  {
    key: "mf_smite_the_wicked", name: "Smite the Wicked", img: "icons/magic/holy/projectiles-blades-salvo-yellow.webp",
    kind: "offense", cost: 1, types: T, roles: ["striker", "brute", "soldier"],
    text: "<p>Your Attacks deal +1 Radiant damage to Fiends and Undead.</p>"
  }
];
