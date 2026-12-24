// The sign of each part of a foe's move, by its glyph's name (glyphs.tsx draws them): the fight's chips (table.tsx) and
// the wiki's (wiki/index.ts) are read off the same tables.

import type { PartyId } from "../bible/story.ts";
import { FOES } from "../content/keys.ts";
import type { GlyphName } from "./shape.tsx";

/** A foe's party (content/keys.ts `FOES`), or null for a foe the pack does not key. */
export function partyOf(enemy: string): PartyId | null {
  return (FOES as Readonly<Record<string, { readonly party: PartyId }>>)[enemy]?.party ?? null;
}

/** A hit is one splash whoever makes it; one that takes coin too, or lands twice if she rides, has that in its corner. */
export const hitGlyphOf = (flags: readonly string[]): GlyphName => (flags.includes("cue") ? "cue" : flags.includes("loot") ? "hit_coin" : "hit");

/**
 * A foe's word to the line or the debt (an intent's `mech` part) as its glyph: every word the modules let a foe say
 * (types.ts `LINE_FOE_EVS`, `DEBT_FOE_EVS`) has one. T7 r5 p1 (looker-rules 2): the Huntsman's Cast the Net, the pack's
 * `net`, drew the unknown glyph with no number, since `net` was keyed `mark`; the Bought's `mark` is the mark on her next
 * landing, the glyph her own chip wears.
 */
export const MECH_GLYPH: Readonly<Record<string, GlyphName>> = {
  polish: "seized",
  heave: "heave",
  rope: "roped",
  grab: "grabbed",
  whistle: "whistle",
  net: "net",
  mark: "marked",
  fee: "fee",
  sand: "sand",
  eat: "cleared",
  seize: "kept",
  penance: "penance",
  squeeze: "grabbed",
  push: "debt",
  sign: "sign",
  heckle: "heckled",
  frame: "framed",
  aim: "aim",
  collect: "collect",
  lift: "shorthanded",
  pocket: "seized",
};
/** The signs of a hit (`hitGlyphOf`): over him it is the splash. */
export const HITS: ReadonlySet<string> = new Set<GlyphName>(["hit", "hit_coin", "cue"]);
/** A trick taken only if she rides: the sign of a ride stands behind it, over his head (does.tsx) and in the wiki. */
export const IF_SHE_RIDES: ReadonlySet<string> = new Set<GlyphName>(["seized"]);
/** The words whose number a player reads on the chip: how much, how many tricks, the points the net waits for. The rest are a glyph alone. */
export const MECH_NUMBERED: ReadonlySet<string> = new Set(["polish", "heave", "net", "fee", "sand", "penance", "squeeze", "aim"]);
