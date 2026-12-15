/** Giant traits: huge humanoid brutes and their shamans. All rules text is written for this module. */
const T = ["giant"];

export default [
  {
    key: "mf_greatclub", name: "Greatclub", img: "icons/weapons/clubs/club-heavy-barbed-brown.webp",
    kind: "pdAttack", cost: 1, types: T, roles: ["brute", "soldier", "defender"], ap: 1,
    attack: { range: "melee", reach: 2, vs: "pd", type: "bludgeoning" },
    text: "<p>Melee Martial Attack vs PD (Reach 2 Spaces)</p><p>@lookup(sdmg) Bludgeoning</p>"
  },
  {
    key: "mf_rock_throw", name: "Rock Throw", img: "icons/magic/earth/projectile-boulder-yellow.webp",
    kind: "pdAttack", cost: 2, types: T, roles: ["brute", "striker", "soldier"], ap: 2,
    attack: { range: "ranged", distance: 20, vs: "pd", type: "bludgeoning", damage: "@sdmg + @sdmg" },
    save: { key: "mig", status: "prone" },
    text: "<p>Ranged Martial Attack vs PD (Range 20 Spaces)</p><p>Twice @lookup(sdmg) Bludgeoning</p>"
      + "<p><strong>Hit:</strong> The target makes a Might Save. <strong>Failure:</strong> it falls Prone.</p>"
  },
  {
    key: "mf_stomp", name: "Stomp", img: "icons/magic/earth/barrier-stone-explosion-debris.webp",
    kind: "adAttack", cost: 2, types: T, roles: ["brute", "defender"], ap: 2,
    attack: { range: "area", vs: "ad", type: "bludgeoning", area: { shape: "sphere", size: 1 } },
    save: { key: "agi", status: "prone" },
    text: "<p>Martial Attack vs AD against each creature within 1 Space of you.</p><p>@lookup(sdmg) Bludgeoning</p>"
      + "<p><strong>Hit:</strong> The target makes an Agility Save. <strong>Failure:</strong> it falls Prone.</p>"
  },
  {
    key: "mf_grab_and_squeeze", name: "Grab and Squeeze", img: "icons/magic/unholy/hand-grasping-green.webp",
    kind: "offense", cost: 2, types: T, roles: ["brute", "soldier"], ap: 1,
    save: { key: "mig", status: "grappled" },
    text: "<p>A creature at least one size smaller than you within 2 Spaces makes a Might Save.</p>"
      + "<ul><li><p><strong>Failure:</strong> The target is Grappled by you and takes @lookup(sdmg) Bludgeoning damage at the start of each of your turns until it escapes.</p></li></ul>"
  },
  {
    key: "mf_mighty_frame", name: "Mighty Frame", img: "icons/equipment/chest/breastplate-banded-steel.webp",
    kind: "statistics", cost: 2, types: T, roles: ["brute", "defender"],
    text: "<p>You count as one size larger for grappling, shoving and carrying, and have ADV on Might Saves against being moved or knocked Prone.</p>"
  },
  {
    key: "mf_giant_stride", name: "Giant Stride", img: "icons/equipment/feet/boots-armored-red.webp",
    kind: "movement", cost: 1, types: T, roles: "all",
    effects: [{ name: "Giant Stride", changes: [{ key: "system.movement.ground.bonus", value: 2 }] }],
    text: "<p>Your Speed increases by 2 Spaces, and you can step over obstacles up to 1 Space tall.</p>"
  },
  {
    key: "mf_war_chant", name: "War Chant", img: "icons/skills/trades/music-singing-voice-blue.webp",
    kind: "offense", cost: 2, types: T, roles: ["leader"], ap: 1,
    text: "<p>Until the start of your next turn, you and your allies within 5 Spaces deal +1 damage with Attacks.</p>"
  },
  {
    key: "mf_storm_call", name: "Storm Call", img: "icons/magic/lightning/bolt-strike-blue.webp",
    kind: "adAttack", cost: 2, types: T, roles: ["tactician", "leader", "striker"], ap: 2,
    attack: { range: "area", distance: 15, vs: "ad", check: "spell", type: "lightning", area: { shape: "cylinder", size: 1 } },
    text: "<p>Spell Attack vs AD against each creature in a 1 Space wide pillar of lightning within 15 Spaces.</p><p>@lookup(sdmg) Lightning</p>"
  }
];
