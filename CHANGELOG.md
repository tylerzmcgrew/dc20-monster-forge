# Changelog

## 0.2.1 (2026-12-26)
- **Fixed:** new monsters (generated, from the encounter builder, summoners and their summons) start at full HP instead of 6. Rescale moves current HP along with the maximum, keeping any damage the monster has taken.

## 0.2.0 (2026-12-15)
- **Preview** in Generate Monster (on by default): see the monster's stats, trait points and traits before it is made; reroll any trait, lock the ones you like and reroll the rest, then Create. **Back** returns to the form.
- **Place on scene** in Generate Monster, the preview and the encounter builder: tokens go in the middle of the current view, without stacking.
- **Leftover trait points are spent.** Monsters get about one trait per 2.5 points (3 to 10), leaning to bigger traits when points are plentiful, and anything left buys DC20's priced stat changes (HP, PD, AD, resistances, damage reduction, darkvision, Speed, damage), each with a limit and weighted by role. They are listed in the notes. Before, a level 20 monster left about 36 of its 46 points unused.
- **Every monster gets a PD attack**, even a level 0 Defender, which DC20 gives no trait points.
- **Encounter builder** (Encounter button in the Actors sidebar): DC20's Encounter Budget, difficulties, Epic/Legendary/Minion weights and the 4-level limit; mixed group, boss and horde styles; shows the plan with Shuffle before building, then makes the monsters in a folder and whispers a summary.
- **Rescale** (NPC sheet title bar): moves a monster to another level: HP and damage by DC20's own scaling, PD, AD and attributes by DC20's tables, traits dropped or added to fit the new points, boosts bought again, and a summoner's summon count and summon monster rescaled with it.
- **Reroll Traits:** lock traits and **Reroll unlocked** for the rest.
- **Summon Lesser Fiends** now makes its own Minion fiend and gets the Place Summons button (older monsters get the fiend when the button is first pressed).
- **Magic Item Forge:** reroll one property; **Give to** a character; **Treasure** roll (magic items, Healing Potions, coin); an option to use properties that ask a question, which also lets Random make Spell Scrolls, Potions and Bombs. Spell Potion, Spell Scroll and Spell Bomb now only go on a Potion, Scroll or the new Bomb base. "Spell Scroll" is no longer named "Scroll of Spell Scroll".
- **Trait packs** setting: leave any compendium of monster traits out of the picker.

## 0.1.0 (2026-12-15)
First release.

- **Magic Item Forge** (Items sidebar, GMs): roll a random magic item or build one property by property, following DC20's magic item rules (at most 3 properties, one version of each, one 0-Power and one Artifact property at most, consumable properties only on consumables, properties only on the items they fit), within a Magic Power limit of half the PC's level. Random fills in the builder so a rolled item can be changed. Items are made with DC20's own infusion code and saved in a Magic Items folder; their effects only work while the item is equipped (and attuned, if needed). Uses the magic properties of the DC20 Magic Pack or any other installed module.
- **Summoner** (a choice in Generate Monster's Role list): builds a DC20 Leader with a Summon trait, plus its own summon monster, a Minion 2 levels lower of the same creature type or one you pick, both in a folder named after the summoner. Summon calls 2 summons, plus 1 more every 5 levels. When it is used, its chat card gets a **Place Summons** button that puts the tokens in free spaces within 3 Spaces of the summoner (never through walls) and, in combat, right after it in the initiative order.
- **Reroll Traits** (button in the title bar of every NPC sheet, GMs): lists the monster's traits with their kind, cost and how well they fit, and swaps any one for another that fits the type and role. An attack is only swapped for an attack, the new trait keeps the old one's place, and it never costs more than the old trait plus the points left. Works on any DC20 monster with a type and role, not only generated ones.
- **Generate Monster** (Actors sidebar, GMs): pick a name, creature type, role, level, size, difficulty, rank, an optional image and notes, and get a finished DC20 monster. Its stats are built exactly the way DC20's own Monster Creator builds them, and its traits are picked to fit both the type and the role (most fit both, some fit the type, a few generic ones fill in), within DC20's trait points, always with a PD attack. It picks from every installed monster trait, so the Monster Collection's traits are used too if you have it.
- **Monster Forge Traits** compendium: 124 monster traits written for this module, 8 to 10 for each of DC20's 14 creature types plus 8 that suit any type, each tagged with the roles it fits. Attacks deal DC20's scaled monster damage and ask for their saves; passive traits change PD, AD or Speed. DC20's own Monster Creator picks from them with Random Traits.
