// What a card says on its face as it stands now: the words of its rules (mechanics/course/words.ts `faceWords`), with the
// numbers it will do. 2026-12-23, as asked: a card says what it does in words, the first thing it does the largest, and a
// number that will differ now is the one shown.

import type { CourseCardData, CourseTuning } from "../mechanics/types.ts";
import type { FaceWords } from "../mechanics/course/words.ts";
import { digFace, faceWords } from "../mechanics/course/words.ts";
import { kindNamed } from "../mechanics/course/who.ts";
import type { Struck } from "../mechanics/course/forecast.ts";
import { byStruck } from "../mechanics/course/forecast.ts";
import type { LaidCounts } from "./table.tsx";
import { COUNTED_HITS, withRise } from "./table.tsx";

/** A card as it stands: at `tier`, of the metal `own`, with what Wren's Rise and her keepsakes add to a hit. Of a laid card, what it counts, the hits it deals and the Guard it gives in the Work as laid. */
export type Stands = {
  readonly name: string;
  readonly data: CourseCardData;
  readonly tier: number;
  readonly t: CourseTuning;
  readonly own: number;
  readonly rise: number;
  readonly counted: LaidCounts | undefined;
  readonly dealt: readonly Struck[] | undefined;
  readonly guards: readonly number[] | undefined;
  /** The ore it digs there; 0 for a card that digs none, and for one not laid. */
  readonly dug: number;
  /** It gives Guard in place of what it does (2026-12-24: laid right of a Hunker Down). */
  readonly covered?: boolean;
};

export function wordsNow(c: Stands): FaceWords {
  // 2026-12-24: what a Drop Your Guard makes a hit of the Guard this card gives, apart from hits of its own.
  const guard = c.guards?.reduce((a, b) => a + b, 0) ?? 0, turnedGuard = (c.dealt ?? []).filter((d) => d.guard === true);
  const guards = turnedGuard.length > 0 ? `Hit ${hitsSay(turnedGuard)}` : `Guard ${guard}`;
  if (c.covered === true) return { first: guards, rest: ["It does not activate."] };
  if (turnedGuard.length > 0) {
    const own = wordsNow({ ...c, dealt: c.dealt!.filter((d) => d.guard !== true), guards: [] });
    return own.first.startsWith("Guard ") ? turned(own, guards) : { ...own, rest: own.rest.map((x) => x.replace(/^Guard \d+/, guards).replace(/\bguard \d+/, guards.toLowerCase())) };
  }
  const data = c.rise === 0 ? c.data : { ...c.data, ops: c.data.ops.map((op) => withRise(op, c.rise)) };
  // A card that digs instead of hitting says that alone, and the hit of a time that finds the seam empty after it. Regression (a stranger, 2026-12-23): a Pick laid on the ore still said "Hit 5".
  if (c.dug > 0 && data.digs !== undefined) {
    const dig = digFace(c.name, data, c.dug, c.tier, c.t, c.own);
    return c.dealt === undefined || c.dealt.length === 0 ? dig : { ...dig, rest: [`Hit ${hitsSay(c.dealt)}.`, ...dig.rest] };
  }
  const said = standing(data, c), { first } = said;
  // A Digging Cairn takes no more than the ore has left (seen on a desk, 2026-12-28: "Dig 4", and 1 came).
  if (c.dealt !== undefined && first.startsWith("Dig ")) return turned(said, `Dig ${c.dug}`);
  // Laid, a hit is what the Work as laid deals: 0 for one that lands on nobody (Throw Ore with too little ore).
  if (c.dealt !== undefined && (first.startsWith("Hit ") || (first === "" && c.dealt.length > 0))) {
    const all = strikesOf(c.dealt), goes = new Set(c.dealt.map((d) => d.fire)).size;
    if (alike(all) && goes === 1 && all.length === timesSaid(said.rest)) return turned(said, `Hit ${all[0]!}`);
    // Where its words say another number of hits than land, the number says them all: a Hammer that goes twice is "Hit 5\u00d74", and
    // on what is left of a piece "Hit 14", and not twice that.
    const now = turned(said, `Hit ${hitsSay(c.dealt)}`);
    return { ...now, rest: now.rest.map((x) => x.replace(TIMES, (_, comma: string) => (comma === "" ? "" : "."))).filter((x) => x !== "") };
  }
  // None of the kind its first thing names is there (Ambush with nobody new, Dazzle in the dark).
  const kind = data.ops[0] === undefined ? null : kindNamed(data.ops[0]);
  if (kind !== null && c.counted?.[kind] === 0) return { ...said, first: first.replace(/\d+/, "0") };
  return first.startsWith("Guard ") && guard > 0 ? turned(said, `Guard ${guard}`) : said;
}

/** A card's words with its counts as they stand, or as printed where they come to the printed number, or to none for a card that opens on no number. */
function standing(data: CourseCardData, { name, tier, t, own, counted, rise }: Stands): FaceWords {
  const printed = faceWords(name, data, tier, t, own);
  const now = counted === undefined ? printed : faceWords(name, data, tier, t, own, { ...counted, rise });
  // A hit by a count has what is added to each hit once, however high it counts, so its rule can't hold it ("5 per light").
  if (now === printed && rise > 0 && data.ops.some((op) => COUNTED_HITS.has(op.op)) && !data.ops.some((op) => op.op === "hit")) return { ...printed, rest: [...printed.rest, `Each hit does ${rise} more.`] };
  return now.first === printed.first || (printed.first === "" && /\b0\b/.test(now.first)) ? printed : now;
}

/** What goes on from a printed number to say what it comes to ("6 more if the next card digs", "per foe", "each turn"). */
const MORE = /^(?:then|plus|per|for each|each turn|\d+ more)\b/;

/** A face whose first thing comes to another number than is printed: a rule that goes on from the printed one keeps it, "Guard 12" over "6, 6 more if the next card digs". */
function turned({ first: printed, rest }: FaceWords, first: string): FaceWords {
  const [open = "", ...more] = rest, n = /\d+/.exec(printed)?.[0];
  // Every Weak Spot's printed thing is a share of what its rule names: "Hit 14" over "half the health the front foe has lost".
  if (first !== printed && open.startsWith("the ")) return { first, rest: [`${printed.replace(/^Hit /, "")} ${open}`, ...more] };
  // "Hit 6" that was "Guard 6" (Drop Your Guard) goes on as it did.
  return { first, rest: n === undefined || first.endsWith(` ${n}`) || !MORE.test(open) ? rest : [`${n}${/^(?:then|\d)/.test(open) ? "," : ""} ${open}`, ...more] };
}

const sum = (all: readonly Struck[]): number => all.reduce((a, b) => a + b.amount, 0);
const alike = (ns: readonly number[]): boolean => ns.every((n) => n === ns[0]);
/** Of some hits, those on the foe, or the piece of one, that takes the most of them. */
const mostOf = (dealt: readonly Struck[]): readonly Struck[] => byStruck(dealt).reduce((a, b) => (sum(b) > sum(a) ? b : a), []);

/** How often a card's words say it hits ("twice.", "every foe, twice."); a rule that counts on something ("twice with one Cairn") says it of no hit. */
const TIMES = /(^|, )(?:twice|(\d+) times)\.$/;
export const timesSaid = (rest: readonly string[]): number => rest.reduce((n, x) => ((m) => (m === null ? n : Number(m[2] ?? 2)))(TIMES.exec(x)), 1);

/**
 * What each strike of these hits comes to, in order, all its goes together: on the foe, or the piece of one, that takes the most of
 * them, and of a strike at one foe that found another, on that one. Regressions: 2026-12-24, by mouse, a Mattock said "Hit 50\u00d72" by
 * Elbow Grease, whose three hits felled one foe with two and went on to the next; 2026-12-25, a Hammer that goes twice said
 * "5\u00d72" of four hits, and "Hit 45 twice" of 45 and then 25 on the next foe.
 */
function strikesOf(dealt: readonly Struck[]): readonly number[] {
  const most = new Set(mostOf(dealt)), by = new Map<string, Struck[]>();
  for (const d of dealt) ((key) => by.set(key, [...(by.get(key) ?? []), d]))(`${d.fire}:${d.strike}`);
  return [...by.values()].flatMap((all) => ((his) => (his.length > 0 ? [sum(his)] : all[0]!.all === true ? [] : [sum(mostOf(all))]))(all.filter((d) => most.has(d))));
}

/** Hits by themselves: "12", "5\u00d73", what they come to where they differ, and "0" for none. */
export function hitsSay(dealt: readonly Struck[]): string {
  const all = strikesOf(dealt), n = all[0] ?? 0;
  return all.length > 1 && alike(all) ? `${n}\u00d7${all.length}` : `${all.reduce((a, b) => a + b, 0)}`;
}

/** Hits that differ, one by one, for the words behind the number they come to: "45 and then 25"; empty for hits alike. */
export function hitsInTurn(dealt: readonly Struck[]): string {
  const all = strikesOf(dealt);
  return alike(all) ? "" : `${all.slice(0, -1).join(", ")} and then ${all.at(-1)!}`;
}
