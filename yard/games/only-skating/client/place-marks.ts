// The pictures of a place's sign, by their glyphs' names (glyphs.tsx draws them), and each in words: the page (spot-sign.tsx),
// the map's stop (grid.tsx) and the wiki (wiki/index.ts) read them off here.

import { KIND_WORD } from "../mechanics/line/say.ts";
import { HALF, LEFT_ALONE, payOf } from "../mechanics/line/spot-verbs.ts";
import type { SpotDoes, SpotFigure, SpotMark, SpotPay, SpotTag } from "../mechanics/types.ts";
import type { GlyphName } from "./shape.tsx";

/** The thing of a place as its glyph (client/skin/spot-things.ts), beside `GLYPHS` as the parties' faces are. */
export type ThingGlyph = `at-${string}`;
export const thingGlyph = (thing: string): ThingGlyph => `at-${thing}`;

/** The same struck out: over one the place's rule passes over (mechanics/line/spot-verbs.ts `NO_PART`). */
export const notThingGlyph = (thing: string): string => `off-${thing}`;

/** Each thing a place's rule can do, by its one picture, and that picture in words. */
export const DOES: { readonly [K in SpotDoes]: { readonly glyph: GlyphName | ThingGlyph; readonly says: string } } = {
  spares: { glyph: "spares", says: "doesn't hit you" },
  strikes: { glyph: "strikes", says: "hits them" },
  points: { glyph: "line", says: "that kind's points" },
  costs: { glyph: "health", says: "costs you health" },
  hits: { glyph: "hit", says: "hits you" },
  over: { glyph: "over", says: "the fight is over" },
  nobody: { glyph: "nobody", says: "nobody else comes in" },
  comes: { glyph: "arrive", says: "one more comes in" },
  out: { glyph: "flee", says: "out of the fight" },
  takes: { glyph: "seized", says: "takes a trick of yours" },
  keeps: { glyph: "kept", says: "has your trick till he falls" },
  forbids: { glyph: "no-trick", says: "not here" },
  harder: { glyph: "hit", says: "hits you harder" },
  heavier: { glyph: "heavier", says: "heavier, the one that hit you" },
  lighter: { glyph: "lighter", says: "lighter, the other one" },
  grows: { glyph: "grows", says: "more next turn" },
  up: { glyph: "gets_up", says: "gets up again" },
  plate: { glyph: "plate", says: "health for the Pay Wagon" },
  gate: { glyph: "boss", says: "health for whoever waits at the gate" },
  coin: { glyph: "fee", says: "of your coin" },
  short: { glyph: "shorthanded", says: "off your next hand" },
  // What she keeps goes under the glass case.
  stays: { glyph: thingGlyph("case") as GlyphName, says: "in your hand" },
  nets: { glyph: "net-spin", says: "next turn his net hangs here" },
};
/** A trick that is not to be done is shown by its kind where the rule has one, and so is one a net goes over. */
export const markGlyph = (m: SpotMark): GlyphName | ThingGlyph => (m.does === "forbids" && m.kind !== undefined ? `no-${m.kind}` : m.does === "nets" && m.kind !== undefined ? `net-${m.kind}` : DOES[m.does].glyph);
/** What a mark means as it is read after its number. */
const COUNTED: { readonly [K in SpotDoes]?: string } = { strikes: "damage to them", costs: "of your health", hits: "damage to you, which Block stops", harder: "on his hit", heavier: "on the hammer that hit you", lighter: "on the other hammer", grows: LEFT_ALONE };
/** With a 0 beside it the trick may be done, and scores nothing. */
export const markSays = (m: SpotMark): string => (m.does === "strikes" && m.n === HALF ? (m.rides === true ? "of your line hits him as you ride on" : "of your landing, on them") : m.does === "forbids" && m.n === "0" ? `${m.kind === undefined ? "the trick" : `a ${KIND_WORD[m.kind].one}`} scores nothing` : m.does === "forbids" && m.kind !== undefined ? `no ${KIND_WORD[m.kind].one}` : ((m.n === undefined ? undefined : COUNTED[m.does]) ?? DOES[m.does].says));

/** A pay as its pictures and its number: on the place's sign, on the map's stop, and as it goes where it goes. */
export function payMark(p: SpotPay): { readonly glyphs: readonly GlyphName[]; readonly n: string } {
  switch (p.pays) {
    case "coin":
      return { glyphs: ["gold"], n: `${p.n}` };
    case "card":
      return { glyphs: ["deck"], n: "+1" };
    case "rare":
      return { glyphs: ["prize"], n: "+1" };
    case "fixed":
      return { glyphs: ["deck", "upgrade"], n: "" };
    case "fix":
      return { glyphs: ["upgrade"], n: "" };
    case "throw":
      return { glyphs: ["deck"], n: "\u22121" };
    case "double":
      return { glyphs: ["deck"], n: "×2" };
    case "part":
      return { glyphs: ["relic"], n: "+1" };
    case "most":
      return { glyphs: ["health"], n: `+${p.n}` };
    // One more part to pick from at the next hard fight.
    case "tip":
      return { glyphs: ["elite", "relic"], n: "+1" };
    // As the line has a trick: its kind's sign, and the points.
    case "better":
      return { glyphs: [p.kind ?? "deck"], n: `+${p.n}` };
    case "here":
      return { glyphs: p.mark === undefined ? [] : [p.mark], n: "" };
  }
}

/** One picture of a sign, with its number, and what it means. `pays`: it is one of those it pays. */
export type SignRow = { readonly glyphs: readonly (GlyphName | ThingGlyph)[]; readonly n: string; readonly says: string; readonly pays: boolean; /** What it means as a sentence of its own, number and all. */ readonly whole?: string };
/** A tag's kinds in words: "spins or grinds". */
const tagKinds = (t: SpotTag): string => t.kinds.map((k) => KIND_WORD[k].many).join(" or ");
/** What each picture on a sign means, in the order it stands there: its prices, what the rule does, then what it pays. */
export const signRows = (figure: SpotFigure, pays: readonly SpotPay[]): readonly SignRow[] => [
  ...(figure.tags ?? []).map((t) => ({ glyphs: [...t.kinds, markGlyph(t.mark)], n: t.mark.n ?? "", says: `${markSays(t.mark)}, for each: mostly ${tagKinds(t)}`, pays: false, whole: t.says })),
  // The sentence over it has the price; what that leaves out is said here.
  ...(figure.priced === undefined ? [] : [{ glyphs: ["health" as const], n: `\u2212${figure.priced.costs}`, says: figure.priced.says, pays: false, whole: figure.priced.says }]),
  ...figure.marks.map((m) => ({ glyphs: [markGlyph(m)], n: m.n === undefined || m.n === "0" ? "" : m.n, says: markSays(m), pays: false })),
  // What the men who go home take off the boss is on the sign itself, with its number, and so is who leaves (by thumb: said three times, 2026-12-25; twice, 2026-12-28).
  ...pays.filter((p) => !(p.pays === "here" && figure.marks.some((m) => m.does === "gate" || m.does === "out"))).map((p) => ({ glyphs: payMark(p).glyphs, n: "", says: `It pays ${payOf(p).words}`, pays: true })),
];
