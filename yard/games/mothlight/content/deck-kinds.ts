// Mothlight's six kinds of deck. A card's own file is its first kind; `ALSO` names the cards that feed a second.

import type { CardDef, DeckKind } from "../../../packages/core/src/index.ts";
import { cardKey } from "./cards/kit.ts";
import { ashCards } from "./cards/ash.ts";
import { brineCards } from "./cards/brine.ts";
import { glowCards } from "./cards/glow.ts";
import { guardCards } from "./cards/guard.ts";
import { tideCards } from "./cards/tide.ts";
import { wingCards } from "./cards/wing.ts";

type Kind = { readonly id: string; readonly name: string; readonly own: readonly CardDef[]; readonly also: readonly string[] };

const KINDS: readonly Kind[] = [
  // Flame, and energy held back: what gives either, and what hits many times with it.
  { id: "wick", name: "the Wick", own: glowCards, also: ["tiller", "kiln", "tonight", "full", "swarm", "echo", "mirror"] },
  // Block that hits back: whatever makes a lot of it at once.
  { id: "wall", name: "the Wall", own: guardCards, also: ["mist", "keeper", "anchor", "mooring", "shoals", "cinder", "foam", "launch"] },
  // Cards burned: a card that exhausts itself feeds the pile too.
  { id: "ash", name: "the Ash", own: ashCards, also: ["wisp", "fan", "silk", "flash", "shard"] },
  // Bleeding and the other marks.
  { id: "brine", name: "the Brine", own: brineCards, also: ["char", "sootfall", "fog", "comet", "breakers", "shard"] },
  // What comes next turn.
  { id: "tide", name: "the Tide", own: tideCards, also: ["dusk", "vigil", "raft"] },
  // Many plays in a turn: what is free, and what draws.
  { id: "wings", name: "the Wings", own: wingCards, also: ["wisp", "fan", "locket", "sun", "silk", "kindling", "sootfall", "barb", "buoy", "bell", "soundings"] },
];

export const DECK_KINDS: readonly DeckKind[] = KINDS.map(({ id, name, own, also }) => ({ id, name, cards: [...own.map((c) => c.id), ...also.map(cardKey)] }));
