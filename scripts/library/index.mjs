import any from "./traits/any.mjs";
import humanoid from "./traits/humanoid.mjs";
import undead from "./traits/undead.mjs";

/** Every trait entry in the library. */
export const TRAITS = [...any, ...humanoid, ...undead];
