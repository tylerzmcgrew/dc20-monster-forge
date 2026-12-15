/** Plant traits: walking trees, vine horrors and fungus. All rules text is written for this module. */
const T = ["plant"];

export default [
  {
    key: "mf_vine_lash", name: "Vine Lash", img: "icons/magic/nature/root-vine-entangled-hand.webp",
    kind: "pdAttack", cost: 2, types: T, roles: ["soldier", "tactician", "defender"], ap: 1,
    attack: { range: "melee", reach: 3, vs: "pd", type: "slashing" },
    save: { key: "mig", status: "grappled" },
    text: "<p>Melee Martial Attack vs PD (Reach 3 Spaces)</p><p>@lookup(sdmg) Slashing</p>"
      + "<p><strong>Hit:</strong> The target makes a Might Save. <strong>Failure:</strong> it is Grappled by you and pulled 2 Spaces toward you.</p>"
  },
  {
    key: "mf_crushing_branch", name: "Crushing Branch", img: "icons/commodities/wood/log-rough-brown.webp",
    kind: "pdAttack", cost: 1, types: T, roles: ["brute", "soldier", "defender"], ap: 1,
    attack: { range: "melee", reach: 2, vs: "pd", type: "bludgeoning" },
    text: "<p>Melee Martial Attack vs PD (Reach 2 Spaces)</p><p>@lookup(sdmg) Bludgeoning</p>"
  },
  {
    key: "mf_spore_cloud", name: "Spore Cloud", img: "icons/magic/air/fog-gas-smoke-dense-green.webp",
    kind: "adAttack", cost: 2, types: T, roles: ["tactician", "striker"], ap: 2,
    attack: { range: "area", vs: "ad", check: "spell", type: "poison", area: { shape: "sphere", size: 2 } },
    save: { key: "phy", status: "poisoned" },
    text: "<p>Spell Attack vs AD against each creature in a 2 Space Sphere centered on you.</p><p>@lookup(sdmg) Poison</p>"
      + "<p><strong>Hit:</strong> The target makes a Physical Save. <strong>Failure:</strong> it is Poisoned until the end of its next turn.</p>"
  },
  {
    key: "mf_entangling_roots", name: "Entangling Roots", img: "icons/magic/nature/root-vines-entwined-leaves.webp",
    kind: "offense", cost: 2, types: T, roles: ["tactician", "defender"], ap: 1,
    text: "<p>The ground in a 2 Space Sphere within 10 Spaces becomes Difficult Terrain until the end of the encounter. "
      + "A creature that starts its turn there makes an Agility Save or is Immobilized until the end of its turn.</p>"
  },
  {
    key: "mf_bark_skin", name: "Bark Skin", img: "icons/commodities/wood/bark-beige.webp",
    kind: "damageMitigation", cost: 2, types: T, roles: ["defender", "brute"],
    text: "<p>You have Resistance (1) to Bludgeoning and Piercing damage, and Vulnerability (1) to Fire damage.</p>"
  },
  {
    key: "mf_false_appearance_plant", name: "Still as a Tree", img: "icons/magic/nature/tree-elm-roots-brown.webp",
    kind: "checkSave", cost: 1, types: T, roles: ["striker", "tactician", "defender"],
    text: "<p>While you don't move, you are indistinguishable from an ordinary tree, bush or patch of fungus.</p>"
  },
  {
    key: "mf_photosynthesis", name: "Sun-Fed", img: "icons/magic/nature/leaf-glow-maple-green.webp",
    kind: "damageMitigation", cost: 1, types: T, roles: "all",
    text: "<p>While in sunlight, you regain 1 HP at the start of each of your turns.</p>"
  },
  {
    key: "mf_rooted", name: "Rooted", img: "icons/magic/nature/root-vine-beanstalk-moon.webp",
    kind: "statistics", cost: -1, types: T, roles: ["defender", "brute"],
    effects: [{ name: "Rooted", changes: [{ key: "system.movement.ground.bonus", value: -3 }] }],
    text: "<p>Your Speed is reduced by 3 Spaces, but you can't be moved against your will or knocked Prone. (This trait gives back 1 trait point.)</p>"
  }
];
