import any from "./traits/any.mjs";
import aberration from "./traits/aberration.mjs";
import beast from "./traits/beast.mjs";
import celestial from "./traits/celestial.mjs";
import construct from "./traits/construct.mjs";
import dragon from "./traits/dragon.mjs";
import elemental from "./traits/elemental.mjs";
import fey from "./traits/fey.mjs";
import fiend from "./traits/fiend.mjs";
import giant from "./traits/giant.mjs";
import humanoid from "./traits/humanoid.mjs";
import monstrosity from "./traits/monstrosity.mjs";
import ooze from "./traits/ooze.mjs";
import plant from "./traits/plant.mjs";
import undead from "./traits/undead.mjs";

/** Every trait entry in the library: traits for any type first, then one file per DC20 creature type. */
export const TRAITS = [
  ...any, ...aberration, ...beast, ...celestial, ...construct, ...dragon, ...elemental, ...fey, ...fiend,
  ...giant, ...humanoid, ...monstrosity, ...ooze, ...plant, ...undead
];
