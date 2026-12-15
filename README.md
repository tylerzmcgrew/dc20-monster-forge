# DC20 Monster Forge

**0.1.0** · Foundry VTT V13 / V14 · DC20 system **0.10.7.1**

A Foundry VTT module for the **DC20 RPG** system (`dc20rpg`) that builds on DC20's own Monster Creator. DC20 already works out a monster's HP, damage and defenses from its level, tier, rank and role; this module adds what that leaves to you.

## Features

- **Generate Monster:** a finished DC20 monster from a name, type, role and level, with traits that fit.
- **Reroll Traits:** swap any one trait on a monster for another that fits.
- **Summoners:** monsters that come with their own summons and place them on the map.
- **Magic Item Forge:** random or hand-built magic items that follow DC20's rules.
- **Monster Forge Traits:** 124 monster traits written for this module.

Stats come from the DC20 system's own monster tables, so they match the rules. Every ability and all art in this module are written or made for it.

## Install

In Foundry's **Add-on Modules** tab, choose **Install Module** and paste this manifest URL:

```
https://github.com/tylerzmcgrew/dc20-monster-forge/releases/latest/download/module.json
```

Needs the **DC20** system (0.10.7.1). The **DC20 Magic Pack** is recommended for the Magic Item Forge.

## Generate Monster

GMs get a **Generate Monster** button in the Actors sidebar. Choose a name, creature type, role, level (0 to 20), size, difficulty, rank, and optionally an image and notes, then press **Generate**.

- **Stats:** built the same way DC20's own Monster Creator builds them: HP, PD, AD, damage, Speed, senses, resistances and the role and type changes all come from the DC20 system's tables.
- **Traits:** picked to fit both the creature type and the role, within DC20's trait points (4 + 2 x level, minus what the role and type changes cost). Most fit both, some fit only the type, a few generic ones fill in, and every monster gets a PD attack. Traits come from every installed compendium, so DC20's Monster Collection is used too if you have it.

The monster opens when it is done. Edit it like any DC20 monster, or open it in DC20's Monster Creator to adjust it.

## Magic Item Forge

GMs get a **Magic Item** button in the Items sidebar. It opens the Magic Item Forge:

- **PC level** sets the **Max Magic Power** to half the level, rounded up, as DC20 advises. You can change it.
- **Random** picks a base item (weapon, armor, shield, spell focus or a worn item such as a ring, cloak or boots) and 1 to 3 magic properties within the limit. Tick **Cursed** or **Artifact** to allow those. It fills in the builder, so you can change anything before making it.
- **Build** by picking a base item and adding properties from a searchable list of the ones that fit it. The window shows the Magic Power total and any broken rule, and only lets you make an item that follows DC20's rules:
  - at most 3 properties (Artifact and Cursed ones don't count), and only one version of each (Minor, Moderate and Major count as one);
  - at most one property with 0 Power and at most one Artifact property;
  - consumable properties only on a Potion or Scroll, and weapon, armor, shield and focus properties only on those items.
- **Make item** creates it in a **Magic Items** folder with DC20's own infusion code, so attunement, charges and effects work as DC20 intends. Its effects only work while the item is equipped (and attuned, if it needs it), as DC20's rules say.

The magic properties come from the **DC20 Magic Pack** (or any other installed module that has DC20 magic properties); this module ships none of their text. Random leaves out properties that ask a question when applied (such as which damage type or spell) and the ones the Magic Pack marks as outdated; the builder offers them with a tag. DC20 has no rule for price or rarity by Magic Power, so the Forge leaves those for the GM.

## Summoners

Pick **Summoner** in the Role list of Generate Monster, and optionally the creature type of its summons (the summoner's own type by default). You get two monsters in a folder named after the summoner:

- **The summoner:** a DC20 Leader (more trait points, less damage) with a **Summon** trait: 2 AP, once per combat, calls 2 summons plus 1 more every 5 levels.
- **Its summon:** a Minion 2 levels lower, built with the same DC20 math and its own traits.

When the summoner uses Summon, the chat card gets a **Place Summons** button (GMs only). It puts the summons in free spaces within 3 Spaces of the summoner's token, never on the far side of a wall, and if the summoner is in combat adds them right after it in the initiative order. The Summon trait can't be rerolled.

## Reroll Traits

Every NPC sheet gets a **Reroll Traits** button in its title bar (GMs only). It lists the monster's traits with their kind, cost and how well they fit, and a **Reroll** button on each swaps that trait for another one that fits the monster's type and role:

- the same kind of trait when there is one, and an attack is always swapped for an attack;
- never more than the old trait's cost plus the monster's unspent trait points;
- the new trait takes the old one's place in the list.

It works on any DC20 monster that has a creature type and role, including ones made by hand or with DC20's own Monster Creator.

## The trait library

The **Monster Forge Traits** compendium holds 124 monster traits in DC20's own trait format: 8 to 10 for each of DC20's 14 creature types (Aberration to Undead) plus 8 that suit any type. Each has a trait-point cost, the roles it fits, and real automation where it can: attacks roll against PD or AD with DC20's scaled monster damage and ask for their saves, and passive traits change PD, AD or Speed.

DC20's own **Monster Creator** uses them too: its trait browser lists them and its **Random Traits** button can pick them.

## Status

Built for DC20 system 0.10.7.1. It will be checked again when DC20 0.11 comes to Foundry.

## License

MIT, see [LICENSE](LICENSE).
