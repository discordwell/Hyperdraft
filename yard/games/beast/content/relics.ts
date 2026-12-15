// The probe pack's relics (T4 unit pack, round 2): the fifteen trophies of synthesis 3.1, 3.2, 6 and 8.4, with their
// names and words. Their passives are empty: the modules read each by its id (keys.ts `trophyId`) at named points, the
// dare the two on the risk (types.ts `DARE_TROPHIES`) and the cage every other, Crowd Pleaser's Hype among them (13.3).
//
// Core renders a relic's words from its `says` where the pack writes it (core content.ts `RelicDef.says`; ask
// T4-relic-words). A trophy's numbers are the pack's tuning's (`CAGE_TUNING`, `DARE_TUNING`), so its words say what the
// module does with them.
//
// Rarity is this seat's draft (A3 sets the game's): what lifts a limit of the cage and Mixed Bag rare or uncommon, a
// route's feeder and the Stunt Mat common. No trophy is a boss's: the probe has one act, and its boss ends the run.
// Nan's three things (8.4; LN125) are the run's first choice (content/index.ts `firstChoice`), and stand in the pool
// beside the rest.

import type { RelicDef, RelicRarity } from "../../../packages/core/src/index.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { TROPHY_KEYS } from "../mechanics/types.ts";
import { CAGE_TUNING, popperRule } from "../mechanics/cage/tuning.ts";
import { trophyId } from "./keys.ts";

/** A trophy's name, its words as a player reads them, and its rarity. */
export type Trophy = { readonly name: string; readonly says: string; readonly rarity: Exclude<RelicRarity, "boss" | "fence"> };

const t = CAGE_TUNING;
/** A sentence's first letter raised. */
const cap = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);
/** A number of health, said as a card says it. */
const health = (n: number): string => `${n} health`;

export const TROPHIES: Readonly<Record<TrophyKey, Trophy>> = {
  // 3.1, 8.4: change which maker is best.
  indoor: { name: "Indoor Voice", says: "Cards of Loud 1 make no noise.", rarity: "uncommon" },
  // T5 r9 (looker-rules finding 3; LN139, LN297): on the first loud card of any size it lifted the starter's own Surprise!
  // every turn for no place; it now lifts the first big card, which a deck drafts.
  bullhorn: { name: "The Bullhorn", says: `Your first card of Loud ${t.bigLoud} or more each turn is Loud ${t.bullhorn} more.`, rarity: "uncommon" },
  // 8.4: lift a limit of the cage, keeping a price (L21).
  earplugs: { name: "Earplugs", says: "Your noise never reaches what is in the cage.", rarity: "rare" },
  padlock: { name: "The Old Padlock", says: "The first door you shut each fight takes only the bars it needs.", rarity: "uncommon" },
  spare_key: { name: "Spare Key", says: `Holding the door costs ${health(t.spareKey)} for each bar short.`, rarity: "uncommon" },
  padded: { name: "The Padded Cage", says: "The first burst each fight leaves nothing Cornered.", rarity: "uncommon" },
  // 3.1, 8.4: change which maker is best.
  // T5 r6: its Fright waits for his next card, so no turn's end raises Fright (Fright's sentence; promise 3).
  chalk: { name: "The Stick of Chalk", says: `When a door shuts on two or more, your next card also gives every loose thing ${t.chalk} Fright.`, rarity: "common" },
  // T5 r8 (looker-rules finding 1; LN139, LN297): at the first loud card of any size it drew a card every turn from the
  // starter's own Surprise!; it now reads the Volume's big cards.
  popper: { name: "Party Popper", says: `${cap(popperRule(t))}.`, rarity: "common" },
  // 3.2, 8.4: the Show.
  biscuit: { name: "The Biscuit Tin", says: `Start each fight with ${t.tin} Hype.`, rarity: "common" },
  ring_light: { name: "Ring Light", says: `Each time a door shuts, Hype +${t.ringLight}.`, rarity: "common" },
  confetti: { name: "Confetti Cannon", says: "The Big Reveal and Cool Down spend half your Hype, not all of it.", rarity: "uncommon" },
  // 6, 8.4: the risk (B1.4).
  pleaser: { name: "Crowd Pleaser", says: `Each dare you take gives Hype +${t.pleaser}.`, rarity: "uncommon" },
  stunt_mat: { name: "Stunt Mat", says: "The first forfeit each fight costs nothing.", rarity: "common" },
  double: { name: "Double or Nothing", says: "A dare you win pays twice.", rarity: "uncommon" },
  // 8.4: what pays for variety (L28).
  mixed_bag: { name: "Mixed Bag", says: "A cell of two classes or more pays double.", rarity: "rare" },
};

/** The relic a trophy makes: `beast_<key>`, its name, rarity and words (core `RelicDef.says`), no passives. */
export const relicDefOf = (k: TrophyKey): RelicDef => ({ id: trophyId(k), name: TROPHIES[k].name, rarity: TROPHIES[k].rarity, passives: { triggers: [], statics: [] }, says: TROPHIES[k].says });

/** The fifteen, in types.ts's order. */
export const RELICS: readonly RelicDef[] = TROPHY_KEYS.map(relicDefOf);

/** Nan's three things (8.4; LN125): the Show's, the Volume's and the cage's, the run's first choice. */
export const NAN_THREE: readonly TrophyKey[] = ["biscuit", "popper", "padlock"];
