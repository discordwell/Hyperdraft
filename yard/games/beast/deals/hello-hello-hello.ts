// A stand-in (2026-12-22), until the sponsors being designed are written: his calm card three times, and the arm of fork
// door-price that shuts the way out of a short cage (variants/no-held-door.ts).

import type { DealFile } from "../../../packages/core/src/index.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";

export const HELLO_HELLO_HELLO: DealFile = {
  name: "Hello, Hello, Hello",
  face: "Hello, Everybody! is in your deck three times. You cannot hold the door: a short cage always bursts.",
  sets: { starterDeck: [...STARTER.map(kindId), kindId("hello"), kindId("hello")], "tuning.mech.cage.door": "none" },
};
