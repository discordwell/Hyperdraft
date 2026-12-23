// A foe's move on its page as the fight draws it: the same signs (client/foe-signs.ts), and for the glossary's key what
// each one means. A sign's name is the client's (client/glyphs.tsx); a hit's says whose it is, since six of them are hits.

import type { ChipFamily, HitGlyph, MechChips } from "../../../packages/wiki/src/intents.ts";
import type { PackWikiData } from "../../../packages/wiki/src/pack.ts";
import type { PartyId } from "../bible/story.ts";
import { parties } from "../bible/story.ts";
import { MECH_GLYPH, MECH_NUMBERED, hitGlyphOf, partyOf } from "../client/foe-signs.ts";

export const hitGlyph: HitGlyph = (flags, foe) => hitGlyphOf(flags, foe === undefined ? null : partyOf(foe));

/** A word that helps the foe, not one that costs her. */
const ITS_OWN: ReadonlySet<string> = new Set(["wages"]);
const family = (ev: string): ChipFamily => (ITS_OWN.has(ev) ? "self" : "harm");
export const mechChips: MechChips = (op) => [{ glyph: MECH_GLYPH[op.ev] ?? "unknown", n: MECH_NUMBERED.has(op.ev) && typeof op.n === "number" ? String(op.n) : "", family: family(op.ev) }];

export const partGlyphs: NonNullable<PackWikiData["partGlyphs"]> = { hit: "burst", block: "armour", heal: "mend", arrives: "arrive", call: "arrive", flees: "flee", junk: "junk", card: "sign", grows: "grows" };

const HIT = "Damage to you, less your Block.";
const hits: NonNullable<PackWikiData["glyphs"]> = Object.fromEntries(
  (Object.keys(parties) as PartyId[]).flatMap((p) => {
    const g = hitGlyphOf([], p);
    return g === "burst" ? [] : [[g, { title: `Hit: ${parties[p].name}`, line: HIT }] as const];
  }),
);

export const glyphs: NonNullable<PackWikiData["glyphs"]> = {
  ...hits,
  burst: { line: HIT },
  bayonet_coin: { line: "Damage to you. What gets past your Block is taken from your coin too." },
  cue: { line: "Damage to you, doubled if you ride." },
  armour: { line: "Block for itself, or for the foe beside it." },
  mend: { line: "Health back." },
  arrive: { line: "More foes come in. Each waits a turn before it acts." },
  flee: { line: "It leaves the fight." },
  grows: { line: "How much more the hit beside it is each round." },
  whistle: { line: "You can't ride next turn." },
  bell: { line: "Damage for each trick you played this turn." },
  wheel: { line: "It takes the top trick of your discard pile. Beat it to get the trick back." },
  broom: { line: "If you ride, it takes your last trick." },
  roped: { line: "You can't play grinds next turn." },
  strongbox: { line: "It takes your coin, and hits harder for what it holds." },
  wages: { line: "It loses this much of its own health for each foe it calls." },
  grabbed: { line: "It holds you: you can land on nobody else, and riding on costs you to tear loose." },
  marked: { line: "Your next landing is a fifth smaller." },
  fee: { line: "Coin you pay if you ride." },
  net: { line: "Ride with this many points or more and you lose 1 Grip." },
  aim: { line: "A hit that misses if you take this much of its health first." },
  floor: { line: "It takes away the spot's bonus for the rest of the fight." },
  shorthanded: { line: "It takes a card: next turn you draw this many fewer, but never none." },
  heckled: { line: "Next turn a trick of the same kind as the one before it scores nothing." },
  framed: { line: "If you ride, your best trick scores only when you land on this foe." },
  sign: { line: "It puts a card in your hand." },
  sand: { line: "Your next landing deals this much less." },
  collect: { line: "It takes the Block you have left, and wears it." },
  hook: { line: "If you ride, it takes one of your tricks." },
};
