/**
 * The mundane items a magic item can be made from: DC20's own weapons, armor, shields and spell foci (from the system's
 * Inventory compendium), plus worn items and consumables made here, which the system doesn't have as base items.
 */

const WORN = [
  { key: "ring", name: "Ring", slot: "Finger", img: "icons/equipment/finger/ring-ball-gold.webp" },
  { key: "gloves", name: "Gloves", slot: "Hands", img: "icons/equipment/hand/glove-armored-leather-worn-brown.webp" },
  { key: "boots", name: "Boots", slot: "Feet", img: "icons/equipment/feet/boots-collared-leather-blue.webp" },
  { key: "belt", name: "Belt", slot: "Waist", img: "icons/equipment/waist/belt-armored-steel.webp" },
  { key: "robe", name: "Robe", slot: "Body", img: "icons/equipment/chest/robe-collared-blue.webp" },
  { key: "cloak", name: "Cloak", slot: "Shoulders", img: "icons/equipment/back/cloak-brown-collared-fur-white-tied.webp" },
  { key: "amulet", name: "Amulet", slot: "Neck", img: "icons/equipment/neck/amulet-carved-stone-eye.webp" },
  { key: "circlet", name: "Circlet", slot: "Head", img: "icons/equipment/head/crown-gold-blue.webp" }
];

const CONSUMABLES = [
  { key: "potion", name: "Potion", consumableType: "potion", img: "icons/consumables/potions/bottle-bulb-corked-glowing-red.webp" },
  { key: "scroll", name: "Scroll", consumableType: "scroll", img: "icons/sundries/scrolls/scroll-bound-blue-brown.webp" },
  { key: "bomb", name: "Bomb", consumableType: "bomb", img: "icons/weapons/thrown/bomb-fuse-black.webp" }
];

export const BASE_GROUPS = {
  weapon: "Weapons", armor: "Armor", shield: "Shields", spellFocus: "Spell Foci", worn: "Worn Items", consumable: "Consumables"
};

let baseCache = null;

/**
 * @returns {Promise<{id: string, group: string, label: string, data: object}[]>} every base item; `data` is plain item data
 */
export async function allBaseItems() {
  if ( baseCache ) return baseCache;
  const D = CONFIG.DC20RPG.DROPDOWN_DATA;
  const list = [];
  const pack = game.packs.get("dc20rpg.inventory");
  for ( const doc of (await pack?.getDocuments()) ?? [] ) {
    const sys = doc.system;
    let group = null, label = doc.name;
    if ( doc.type === "weapon" ) group = "weapon";
    else if ( doc.type === "spellFocus" ) group = "spellFocus";
    else if ( doc.type === "equipment" && ["light", "heavy"].includes(sys.equipmentType) ) {
      group = "armor";
      // DC20 names its armor by its property ("Deflecting"), once as light and once as heavy armor.
      label = `${D.equipmentTypes[sys.equipmentType]} (${doc.name})`;
    }
    else if ( doc.type === "equipment" && ["lshield", "hshield"].includes(sys.equipmentType) ) group = "shield";
    if ( !group ) continue;
    const data = doc.toObject();
    data._stats = { ...(data._stats ?? {}), compendiumSource: doc.uuid };
    if ( group === "armor" ) data.name = `${doc.name} ${D.equipmentTypes[sys.equipmentType]}`;
    list.push({ id: doc.uuid, group, label, data });
  }
  for ( const w of WORN ) {
    list.push({ id: `worn.${w.key}`, group: "worn", label: `${w.name} (${w.slot})`, data: {
      name: w.name, type: "equipment", img: w.img,
      system: { equipmentType: w.key === "robe" ? "clothing" : "trinket", description: `<p>Worn: ${w.slot} slot.</p>` }
    } });
  }
  for ( const c of CONSUMABLES ) {
    list.push({ id: `consumable.${c.key}`, group: "consumable", label: c.name, data: {
      name: c.name, type: "consumable", img: c.img, system: { consumableType: c.consumableType }
    } });
  }
  baseCache = list.sort((a, b) => a.label.localeCompare(b.label));
  return baseCache;
}
