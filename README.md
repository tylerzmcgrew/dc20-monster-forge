# DC20 Monster Forge

**In development** · Foundry VTT V13 / V14 · DC20 system **0.10.7.1**

A Foundry VTT module for the **DC20 RPG** system (`dc20rpg`) that builds on DC20's own Monster Creator. DC20 already works out a monster's HP, damage and defenses from its level, tier, rank and role; this module adds what that leaves to you.

## Planned features

- **Magic items:** a random magic item generator and a builder where you pick the properties.

Stats come from the DC20 system's own monster tables, so they match the rules. Every ability and all art in this module are written or made for it.

## Generate Monster

GMs get a **Generate Monster** button in the Actors sidebar. Choose a name, creature type, role, level (0 to 20), size, difficulty, rank, and optionally an image and notes, then press **Generate**.

- **Stats:** built the same way DC20's own Monster Creator builds them: HP, PD, AD, damage, Speed, senses, resistances and the role and type changes all come from the DC20 system's tables.
- **Traits:** picked to fit both the creature type and the role, within DC20's trait points (4 + 2 x level, minus what the role and type changes cost). Most fit both, some fit only the type, a few generic ones fill in, and every monster gets a PD attack. Traits come from every installed compendium, so DC20's Monster Collection is used too if you have it.

The monster opens when it is done. Edit it like any DC20 monster, or open it in DC20's Monster Creator to adjust it.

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
