// The sign of each part of a foe's move, by its glyph's name (glyphs.tsx draws them): the fight's chips (table.tsx) and
// the wiki's (wiki/index.ts) are read off the same tables.

import type { PartyId } from "../bible/story.ts";
import { FOES } from "../content/keys.ts";
import type { GlyphName } from "./shape.tsx";

/** A foe's party (content/keys.ts `FOES`), or null for a foe the pack does not key. */
export function partyOf(enemy: string): PartyId | null {
  return (FOES as Readonly<Record<string, { readonly party: PartyId }>>)[enemy]?.party ?? null;
}

/**
 * A hit's glyph by what the party hits with: the Levy's bayonet, a jaw, a broom, a bell; the Unbending's hammer; else a
 * burst. Each is titled "Hit" (glyphs.tsx): a chip's tooltip is headed by its glyph's title, and a plain
 * Rifle Butt headed "Takes coin", a Grab "Bite" (T7 r1 p1 fixer, 2026-12-15; the first-timer's found 4). A loot's hit
 * has a coin under the blade: a sack with the number on it read as coin she would get.
 */
const WANT: Readonly<Partial<Record<PartyId, GlyphName>>> = { conscripts: "bayonet", brutes: "jaw", keepers: "broom_hit", nuns: "bell_hit", knights: "hammer" };
export const hitGlyphOf = (flags: readonly string[], party: PartyId | null): GlyphName => (flags.includes("cue") ? "cue" : flags.includes("loot") ? "bayonet_coin" : ((party === null ? undefined : WANT[party]) ?? "burst"));

/**
 * A foe's word to the line or the debt (an intent's `mech` part) as its glyph: every word the modules let a foe say
 * (types.ts `LINE_FOE_EVS`, `DEBT_FOE_EVS`) has one. T7 r5 p1 (looker-rules 2): the Huntsman's Cast the Net, the pack's
 * `net`, drew the unknown glyph with no number, since `net` was keyed `mark`; the Bought's `mark` is the mark on her next
 * landing, the glyph her own chip wears.
 */
export const MECH_GLYPH: Readonly<Record<string, GlyphName>> = {
  polish: "broom",
  heave: "heave",
  rope: "roped",
  grab: "grabbed",
  whistle: "whistle",
  net: "net",
  mark: "marked",
  fee: "fee",
  sand: "sand",
  eat: "floor",
  seize: "wheel",
  penance: "bell",
  load: "strongbox",
  squeeze: "grabbed",
  push: "debt",
  sign: "sign",
  // T7 r2 (looker-rules 3): the Pay Wagon's call, new at T5 r4, drew the unknown glyph between the arrival and the hit.
  wages: "wages",
  heckle: "heckled",
  frame: "framed",
  aim: "aim",
  collect: "collect",
  lift: "shorthanded",
  pocket: "hook",
};
/** The words whose number a player reads on the chip: how much, how many tricks, the points the net waits for. The rest are a glyph alone. */
export const MECH_NUMBERED: ReadonlySet<string> = new Set(["polish", "heave", "net", "fee", "sand", "penance", "load", "squeeze", "wages", "aim"]);
