# DC20 Monster Forge

**0.1.0** · Foundry VTT V13 / V14 · DC20 system **0.10.7.1**

A Foundry VTT module for the **DC20 RPG** system (`dc20rpg`) that builds on DC20's own Monster Creator. DC20 already works out a monster's HP, damage and defenses from its level, tier, rank and role; this module adds what that leaves to you.

## Features

- **Generate Monster:** a finished DC20 monster from a name, type, role and level, with traits that fit. Preview it first, and put it on the scene.
- **Encounter builder:** a group of monsters for your party, sized by DC20's Encounter Budget.
- **Reroll Traits:** swap any one trait on a monster for another that fits, or lock the ones you like and reroll the rest.
- **Rescale:** move a monster to another level, traits and summons included.
- **Summoners:** monsters that come with their own summons and place them on the map.
- **Magic Item Forge:** random or hand-built magic items that follow DC20's rules, a treasure roll, and items given straight to a character.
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
- **Traits:** picked to fit both the creature type and the role, within DC20's trait points (4 + 2 x level, minus what the role and type changes cost). Most fit both, some fit only the type, a few generic ones fill in, and every monster gets a PD attack (even a level 0 Defender, which DC20 gives no points). Monsters with more points get more traits, and lean towards the bigger ones.
- **Leftover points:** whatever the traits don't use buys the stat changes DC20's Monster Creator prices: more HP, +1 PD or AD, resistances, damage reduction, darkvision, Speed or more damage. Each has a limit and the role decides which are likelier (a Defender leans to defenses, a Striker to damage and Speed). They are listed in the monster's notes.
- **Preview first** (on by default) shows the monster's HP, PD, AD, Speed, trait points and traits before anything is made. Reroll any trait, lock the ones you like and **Reroll unlocked** for the rest, then **Create**. **Back** returns to the form with your choices.
- **Place on scene** puts the monster's token in the middle of the current view.

The monster opens when it is done. Edit it like any DC20 monster, or open it in DC20's Monster Creator to adjust it.

## Encounter builder

The **Encounter** button next to Generate Monster builds a whole fight. Enter the number of PCs and their average level, a difficulty, a style and a creature type:

- **Budget:** DC20's Encounter Budget from the system's rules: the party's total level is a Medium encounter, Easy takes off one average PC level, Hard adds one, Very Hard two and Deadly four. An Epic monster counts as 2 monsters of its level, a Legendary one as 4 and a Minion as half, and no monster is more than 4 levels from the party.
- **Styles:** a mixed group (often with a Leader or Tactician), a boss (Legendary if the budget allows, else Epic) with followers, or a leader with a horde of minions.
- **Creature type:** one type, one random type, or a random type for each kind of monster.

You see the list and the budget it uses, with **Shuffle** to try again, before anything is made. **Build** makes one monster per kind in a folder, places the tokens if you ticked it, and whispers you a summary.

## Rescale

Every NPC sheet gets a **Rescale** button in its title bar (GMs only). DC20's own level scaling only updates HP and damage; Rescale also moves PD, AD and the attributes along DC20's tables, then fits the traits to the new trait points: it drops traits when there are too few (never a locked trait or the monster's last PD attack) and picks more when there are extra. Leftover points are spent on stat boosts again. A summoner's summon count goes up or down with it, and its summon monster is rescaled to two levels below. It works on any DC20 scaling monster with a creature type and role.

## Magic Item Forge

GMs get a **Magic Item** button in the Items sidebar. It opens the Magic Item Forge:

- **PC level** sets the **Max Magic Power** to half the level, rounded up, as DC20 advises. You can change it.
- **Random** picks a base item (weapon, armor, shield, spell focus or a worn item such as a ring, cloak or boots) and 1 to 3 magic properties within the limit. Tick **Cursed** or **Artifact** to allow those. It fills in the builder, so you can change anything before making it, and the dice on each property swaps it for another of the same sort that still fits.
- **Properties that ask a question** (such as which spell a scroll holds) are left out of Random unless you tick this. With it ticked, Random can also make consumables: a Spell Scroll, Potion or Bomb. DC20 asks its questions when you press Make item.
- **Build** by picking a base item and adding properties from a searchable list of the ones that fit it. The window shows the Magic Power total and any broken rule, and only lets you make an item that follows DC20's rules:
  - at most 3 properties (Artifact and Cursed ones don't count), and only one version of each (Minor, Moderate and Major count as one);
  - at most one property with 0 Power and at most one Artifact property;
  - consumable properties only on a Potion or Scroll, and weapon, armor, shield and focus properties only on those items.
- **Make item** creates it in a **Magic Items** folder with DC20's own infusion code, so attunement, charges and effects work as DC20 intends. Its effects only work while the item is equipped (and attuned, if it needs it), as DC20's rules say. Pick a character in **Give to** and a copy goes straight into their inventory.
- **Treasure** rolls a hoard for a PC level: any number of magic items within the Magic Power limit, Healing Potions from DC20's own compendium, and coin. They go in a folder of their own and the list is whispered to you. DC20 has no treasure table, so the potions (level 1 at PC levels 1-4, up to level 5) and coin ((level + 1) x 2d6 x 5 gp) are this module's own rough guide.

The magic properties come from the **DC20 Magic Pack** (or any other installed module that has DC20 magic properties); this module ships none of their text. Random leaves out the ones the Magic Pack marks as outdated; the builder offers them with a tag. DC20 has no rule for price or rarity by Magic Power, so the Forge leaves those for the GM.

## Summoners

Pick **Summoner** in the Role list of Generate Monster, and optionally the creature type of its summons (the summoner's own type by default). You get two monsters in a folder named after the summoner:

- **The summoner:** a DC20 Leader (more trait points, less damage) with a **Summon** trait: 2 AP, once per combat, calls 2 summons plus 1 more every 5 levels.
- **Its summon:** a Minion 2 levels lower, built with the same DC20 math and its own traits.

When the summoner uses Summon, the chat card gets a **Place Summons** button (GMs only). It puts the summons in free spaces within 3 Spaces of the summoner's token, never on the far side of a wall, and if the summoner is in combat adds them right after it in the initiative order. The Summon trait can't be rerolled.

The library's **Summon Lesser Fiends** trait works the same way: a monster that gets it has a Minion fiend made for it, and the trait's chat card gets Place Summons. Monsters made with 0.1.0 get their fiend the first time the button is pressed.

## Reroll Traits

Every NPC sheet gets a **Reroll Traits** button in its title bar (GMs only). It lists the monster's traits with their kind, cost and how well they fit, and a **Reroll** button on each swaps that trait for another one that fits the monster's type and role:

- the same kind of trait when there is one, and an attack is always swapped for an attack;
- never more than the old trait's cost plus the monster's unspent trait points;
- the new trait takes the old one's place in the list.

The lock on each trait keeps it, and **Reroll unlocked** replaces every other trait at once (hand-made ones included) and spends any points left on stat boosts. It works on any DC20 monster that has a creature type and role, including ones made by hand or with DC20's own Monster Creator.

## Trait packs

Monster Forge picks traits from every installed compendium of DC20 monster traits, so DC20's Monster Collection is used too if you have it. In **Configure Settings > Monster Forge > Choose trait packs** you can leave any of them out.

## The trait library

The **Monster Forge Traits** compendium holds 124 monster traits in DC20's own trait format: 8 to 10 for each of DC20's 14 creature types (Aberration to Undead) plus 8 that suit any type. Each has a trait-point cost, the roles it fits, and real automation where it can: attacks roll against PD or AD with DC20's scaled monster damage and ask for their saves, and passive traits change PD, AD or Speed.

DC20's own **Monster Creator** uses them too: its trait browser lists them and its **Random Traits** button can pick them.

## Status

Built for DC20 system 0.10.7.1. It will be checked again when DC20 0.11 comes to Foundry.

## License

MIT, see [LICENSE](LICENSE).
