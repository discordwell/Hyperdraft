// What is said on the two pages of the arrival, and in which form of it: by the containers she unloads and by the lights
// after that. Nobody scolds her. With nothing aboard and a black city it is as good a page as with a full rack, only
// quieter and funnier.

import { swarmersAt } from "../../rules/siege.ts";

export type Cargo = "lot" | "little" | "none";
export const cargoOf = (n: number): Cargo => (n >= 6 ? "lot" : n >= 1 ? "little" : "none");
/** The six bands of the lights, from 40 lit to 40 black (-40). `level`: too few either way for a single Swarmer. */
export type Band = "bright" | "lit" | "few" | "level" | "dark" | "black";
export const bandOf = (lights: number): Band => (lights > 20 ? "bright" : lights >= 10 ? "lit" : swarmersAt(lights) > 0 ? "few" : swarmersAt(lights) === 0 ? "level" : lights >= -9 ? "dark" : "black");

export const ARRIVED = {
  asks: "What did you bring us?",
  // What the lights are, and what she brings for them, is the owner's (2026-12-27): they are "the strength of the human resistance", she delivers "a bunch of weapons", "all right, go throw off your oppressors now, we'll prevent you from being orbital bombarded".
city: { lit: "The siege has ordered Viviston dark. Every light is a district that still fights. With all forty lit, the city is free.", none: "The siege has ordered Viviston dark. A light is a district that still fights. Forty of them would free the city. We saw none." },
  brings: { lot: "Guns. One for everybody.", little: "Guns. There were more when we left.", none: "Just us." },
  /* "You throw them out": which of the two was to do what, and to whom, could not be told (a player, 2026-12-28). */ bargain: "Take your streets back. We'll keep the bombs off you.",
  lunch: "That'll do. Have you eaten?",
  rage: "That's Jennifer. Give her a minute.",
  stands: {
    bright: "More than half the city's ours. Now they all want to come up and help you.", lit: "That's enough to start with. We'll get the rest back ourselves.", few: "A few districts still have light. They're the stubborn ones.",
    level: "Hardly a light on, and hardly a Melk in the streets. So it's between you and them.", dark: "There are Melk in the harbor. They'll jump on you, so keep a hand free.", black: "They've got the streets. We've got the keys.", armed: "They've got the streets. We've got the keys, and now we've got guns.",
  },
  // That the empty containers stay aboard is the owner's (2026-12-26): "Jennifer says to keep the empty containers".
  keep: {
    bright: "Keep the empty containers. We'll fill them again when this is over.", lit: "Keep the empty containers. They still stop a ram.", few: "Keep the empty containers. You'll want something to throw.",
    level: "Keep the empty containers. You'll want something to throw.", dark: "Keep the empty containers. You need them more than we do.", black: "Keep the empty containers. You need them more than we do.",
  },
  nothing: "Nothing left to hide behind? Use one of theirs.",
  seen: "They've seen you.", good: "Good.",
  absolute: "This is Absolute. We will break the ship first, and then the city.",
  appeal: "This is Appeal. Some ships you know have complaints against you. They will be heard one at a time.",
  talok: { with: "I told them to wait. You people always unload first.", without: "I told them you'd come. You people come even with nothing." },
} as const;
export const WHO_ARRIVES = { brock: "Brock Johnson", she: "The ship", jennifer: "Jennifer Holdstal", lookout: "The lookout", court: "From the ship above", talok: "Talok" } as const;
