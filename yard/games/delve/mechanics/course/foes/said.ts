// What the foes do and will do to something of Wren's, in words: what stands on her blocks now, and what the turn's signs
// (`FoeSign`) come to. The page has each where its mark is pointed at (client/signs.tsx), and the text has them in the
// course's lines (tells.ts), for text has nothing to point at. How a mark is drawn is the page's alone.

import { KING } from "../../../content/act3/foes.ts";
import type { FoeSign } from "../../types.ts";
import type { CourseView } from "../words.ts";
import type { Called } from "./called.ts";
import { signText } from "./words.ts";

/**
 * What a foe is doing to the course already, before a card is laid (`CourseView.foes`): the lamp's light on a block, a
 * Crawler over one, a pick laid in one, a Hound's head over one, a shield over a run of them, a stone left on one, the one
 * a rock with ore in it faces, the one a Great Digger has cracked, the one The King's staff has, the one a Hall Miner stands
 * on, and the two in the shadow of The King's house, or, while it lies, the one it kicks and the two of its next step.
 *
 * As asked, 2026-12-24, after a stranger who asked what a boulder with no number on block 3 would do to her: "A block on which
 * nothing happens this turn wears no sign this turn." So the block a rock will roll down wears its mark in the turn it
 * rolls (one with ore in it has the ore marked on that block in the others: felled from there, it is hers), a lamp whose spear is up lights none, and a block the staff broke open has its rim while a blow comes up there
 * (`Slab`). What is drawn there all the same is a foe's own body or thing, or what a card laid there now would meet.
 */
export type Now = "staffed" | "trodden" | "lit" | "hangs" | "laid-pick" | "digs-under" | "waits" | "covers" | "lies" | "faces" | "cracked" | "shaded" | "foot-next" | "gassed";
/** The kinds that are told: what a foe is doing now, and what it will do. */
export type SignKind = FoeSign["kind"] | Now;
/** One mark on something of hers: a foe's own sign, or what it is doing already. `away`: on a light the page does not show yet, one a foe still has. */
export type Sign = Omit<FoeSign, "kind"> & { readonly kind: SignKind; readonly away?: true };

/** What each foe with a place on the course is doing there, by its key. */
const NOW: { readonly [ask: string]: Now | undefined } = { watch: "lit", crawler: "hangs", household: "laid-pick", hound: "waits", bearer: "covers", pebble: "faces", delver: "cracked", delver2: "cracked", hallminer: "trodden", stowe: "staffed", kinghouse: "shaded" };

/** What the foes are doing to the course now, off their state and the blocks as the page has them. */
export const signsNow = (course: Pick<CourseView, "foes"> & { readonly blocks: readonly Pick<CourseView["blocks"][number], "at" | "stone">[] }): readonly Sign[] => [
  // A stone is the course's own: it outlasts the foe that left it, so it names none.
  ...course.blocks.flatMap((b): readonly Sign[] => (b.stone === true ? [{ foe: NOBODY, kind: "lies", on: { block: b.at } }] : [])),
  ...course.foes.flatMap((f): readonly Sign[] => {
    if (f.gas !== undefined) return f.gas.map((block) => ({ foe: f.uid, kind: "gassed", on: { block } }));
    const kind = f.ask === undefined ? undefined : NOW[f.ask];
    if (kind === undefined) return [];
    if (kind === "laid-pick" && typeof f.mines === "number" && f.at !== undefined) return [{ foe: f.uid, kind: "digs-under", on: { block: f.at } }];
    if (kind === "shaded") {
      // Both its feet before a step, the one that kicks while it lies; and then where it steps after that, with a number of its own.
      const now = [f.at, f.next].flatMap((block): readonly Sign[] => (block === undefined ? [] : [{ foe: f.uid, kind, on: { block } }])), n = f.feetFor ?? f.n;
      return [...now, ...(f.feet ?? []).map((block): Sign => ({ foe: f.uid, kind: "foot-next", on: { block }, ...(n === undefined ? {} : { n }) }))];
    }
    if (kind === "covers") return f.from === undefined || f.to === undefined ? [] : [{ foe: f.uid, kind, on: { block: f.from, to: f.to } }];
    return f.at === undefined || (kind === "lit" && f.up === true) || (kind === "faces" && (f.n ?? 0) === 0) ? [] : [{ foe: f.uid, kind, on: { block: f.at }, ...(f.n === undefined || kind === "staffed" ? {} : { n: f.n }) }];
  }),
];
const NOBODY = -1;

export const sameThing = (a: Sign["on"], b: Sign["on"]): boolean => JSON.stringify(a) === JSON.stringify(b);
/** What a foe is doing that its own sign says with its number: the pick laid in a block, once the Work will fire it. */
const SAID_BY: { readonly [K in Now]?: FoeSign["kind"] } = { "laid-pick": "pick", "digs-under": "pick", waits: "bite", lit: "spear", lies: "breaks", faces: "rolls", cracked: "bursts", staffed: "heaves", shaded: "stomps" };
/** Whether `x` says `s` too: a card spent on a stone says that the stone breaks, but not what a step of the Mason's would have struck for. */
export const saidBy = (s: Sign, x: Sign): boolean => (s.kind === "faces" && (x.kind === "opens" || x.kind === "crumbles") && x.foe === s.foe) || (s.kind === "cracked" && x.kind === "erupts" && x.foe === s.foe) || (x.kind === SAID_BY[s.kind as Now] && (x.foe === s.foe || s.foe === NOBODY)) || (s.kind === "breaks" && s.n === undefined && x.kind === "breaks" && "block" in s.on && "card" in x.on) || (s.kind === "staffed" && x.kind === "holds" && x.foe === s.foe) || (s.kind === "shaded" && x.kind === "kicks" && x.foe === s.foe);
/** Whether `x` says `s` of the same thing. A rock rolls down the block it faces, whatever of hers it rolls into there. */
export const saidThere = (s: Sign, x: Sign): boolean => saidBy(s, x) && (s.kind === "faces" || sameThing(x.on, s.on));

/**
 * The kinds told each time they happen, as each does something of its own: a blow costs her health again (2026-12-22), and a
 * lode that goes twice takes its number off the King's twice. Regression (2026-12-25): the text had a list of its own without
 * the last four, and said 24 of a card that took 45 off.
 */
export const LANDS: ReadonlySet<SignKind> = new Set<SignKind>(["pick", "rolls", "treads", "bite", "snaps", "spear", "jumps", "stretch", "opens", "topples", "chips", "knocks", "answers"]);

/** Each mark once: a foe that stops three hits of one card stops that card, and a number said again is the last one said. One that `LANDS` is kept each time. */
function each(signs: readonly Sign[]): readonly Sign[] {
  const out: Sign[] = [];
  for (const s of signs) {
    const i = LANDS.has(s.kind) ? -1 : out.findIndex((x) => x.foe === s.foe && x.kind === s.kind && sameThing(x.on, s.on));
    if (i < 0) out.push(s);
    else out[i] = s;
  }
  return out.filter((s) => !out.some((x) => saidThere(s, x)));
}

/** Whether a Hall Miner who steps onto a block costs her anything there: one felled before the Work comes to it does not, and is no mark (2026-12-23, as asked: "said before the press: which blocks each notch of this Work will cost her"). */
const staysOn = (s: FoeSign, then: readonly FoeSign[]): boolean => {
  const falls = then.findIndex((x) => x.foe === s.foe && x.kind === "topples");
  return falls < 0 || then.slice(0, falls).some((x) => x.foe === s.foe && x.kind === "stops");
};

/** The things that stand, on the blocks and beside them, by uid. */
export const standsOn = (course: Pick<CourseView, "blocks" | "beside">): readonly number[] => [...course.blocks.flatMap((b) => (b.stands === null ? [] : [b.stands.uid])), ...course.beside.map((b) => b.uid)];

/**
 * The signs with those on a light a foe still has marked `away`, as its head wears them: a light shaken loose was taken
 * again in the same turn, and the page showed only that it fell out (2026-12-22, seen with the Lamp-thief). The card
 * that shakes one loose says so itself, and those that come back as a foe falls are said once.
 */
function awayOf(signs: readonly FoeSign[], here: ReadonlySet<number>): readonly Sign[] {
  const isAway = (s: FoeSign) => "light" in s.on && !here.has(s.on.light);
  const count = (foe: number, kind: FoeSign["kind"]) => signs.filter((s) => s.foe === foe && s.kind === kind).length;
  return signs.flatMap((s, i): readonly Sign[] => {
    if (!isAway(s)) return [s];
    if (s.kind === "gives" && (count(s.foe, "gives") <= count(s.foe, "shakes") || signs.findIndex((x) => x.foe === s.foe && x.kind === "gives" && isAway(x)) !== i)) return [];
    return [{ ...s, away: true }];
  });
}

/** The marks there are, for the page and for the text: what the foes are doing `now`, and what they will do in the turn (`signs`). `here`: the cards laid and the things that stand, by uid. */
export const marksOf = (now: readonly Sign[], signs: readonly FoeSign[], here: ReadonlySet<number>): readonly Sign[] =>
  each([...now, ...awayOf(signs.filter((s, i) => s.kind !== "steps" || staysOn(s, signs.slice(i + 1))), here)]);

/** The names in a sign's words, by uid, as the page writes them: a foe's, and a card's or a light's. */
export type Names = { readonly foe: (uid: number) => string; readonly thing: (uid: number) => string };


/**
 * What is said once for all of it, by what each counts for: a foe's calls, so that a horn's number is always a count (as
 * asked, 2026-12-23), and what the hits of one card take off the King's number.
 */
const COUNTED: { readonly [K in SignKind]?: (s: Sign) => number } = { calls: () => 1, chips: (s) => s.off ?? 0, closes: (s) => s.n ?? 0, knocks: (s) => s.n ?? 1 };
export const counted = (signs: readonly Sign[]): readonly Sign[] =>
  signs.flatMap((s, i) => {
    const count = COUNTED[s.kind];
    if (count === undefined) return [s];
    const same = (x: Sign) => x.kind === s.kind && x.foe === s.foe && sameThing(x.on, s.on);
    return signs.findIndex(same) === i ? [{ ...s, n: signs.filter(same).reduce((sum, x) => sum + count(x), 0) }] : [];
  });

/** What a stone on a block does. */
export const STONE_LINE = "Any card can be laid here to break it. One that digs still activates. Any other does nothing.";
/** What a foe is doing there already, which the log has no line for; what it will do is said in the log's own words (`signText`). */
const NOW_WORDS: { readonly [K in Now]: (foe: string, n?: number) => string } = {
  lit: (foe) => `A card laid here draws ${foe}'s spear once it has activated.`,
  hangs: (foe) => `${foe} hangs over this block. Only cards under it or hitting every foe can hit it.`,
  "laid-pick": (foe) => `${foe}'s pick lies here, so no card can. It won't strike this turn.`,
  "digs-under": (foe) => `${foe}'s pick lies under this wall. It won't strike this turn.`,
  waits: (foe) => `${foe} waits over this block. It won't bite this turn.`,
  faces: (foe) => `${foe} faces this block. Fell it from here, and the ore in it is yours.`,
  trodden: (foe) => `${foe} stands on this block. Nothing here activates or digs until he is felled.`,
  covers: (foe) => `${foe}'s shield is over this block. Nothing here does anything but dig.`,
  cracked: (foe) => `${foe} is under this block. It won't come up this turn.`,
  staffed: (foe) => `${foe}'s staff has broken this block open. Nothing comes up through it this turn.`,
  shaded: (foe) => `A foot of ${foe}'s house is over this block. It won't come down this turn.`,
  "foot-next": (foe, n) => `${foe}'s house lies on the ground this turn. Once it is up, a foot of it comes down on this block${n === undefined ? "" : ` for ${n}`}.`,
  gassed: (foe) => `${foe}'s gas lies here. The first card that hits or digs in it sets off all of it, and no wall stops that.`,
  lies: () => STONE_LINE,
};
/** Of a light no page shows yet, so the log's name for it would name none she sees. */
const AWAY_WORDS: { readonly [K in SignKind]?: (foe: string) => string } = {
  takes: (foe) => `${foe} takes back the light that falls out.`,
  eats: (foe) => `${foe} eats the light that comes back.`,
  gives: (foe) => `Each light ${foe} has is yours again, lit.`,
};
/** Of what is said once for all of it (`counted`), where the log has a line for each. */
const COUNT_WORDS: { readonly [K in SignKind]?: (foe: string, n: number, off: number) => string | undefined } = {
  calls: (foe, n) => (n > 1 ? `${foe} calls ${n} more in.` : undefined),
  chips: (foe, n) => `Takes ${n} off ${foe}'s number.`,
  knocks: (foe, n, off) => `${foe} is shut, so this only knocks ${n} ore out of it. That takes ${n * off} of its health.`,
  closes: (foe, n) => `${foe} closes at a notch, so ${n} of the hit is lost.`,
};
const isNow = (kind: SignKind): kind is Now => kind in NOW_WORDS;
/** Whether its words leave out what it is on, for the page's note stands there ("A card laid here ..."). */
export const saysHere = (s: Sign): boolean => isNow(s.kind) || (s.kind in COUNT_WORDS && "card" in s.on);
const ANSWER: { readonly [K in SignKind]?: string } = { rolls: " Only what still stands here after your Work stops it.", bursts: " It does so after your Work, so a card you lay here activates first.", erupts: " It does so in your Work, right after this block activates, and only the Guard you have by then meets it.", stomps: " Only what stands here and your Guard meet it. If a wall here holds it, the house falls over.", heaves: ` What stands here holds off ${KING.held} of it. A wall with more health than that holds off as much as it has.` };

/** What she can do about it, after the log's line. */
export const answerTo = (s: Sign): string => (s.turned === true || (s.kind === "rolls" && !("block" in s.on)) ? "" : (ANSWER[s.kind] ?? ""));

/** A sign in words: what it is doing now, or the line the log will say of what it does. */
export const signLine = (s: Sign, names: Names): string =>
  (s.away === true ? AWAY_WORDS[s.kind]?.(names.foe(s.foe)) : COUNT_WORDS[s.kind]?.(names.foe(s.foe), s.n ?? 1, s.off ?? 0)) ?? (isNow(s.kind) ? NOW_WORDS[s.kind](names.foe(s.foe), s.n) : signText({ ...s, kind: s.kind }, names.foe(s.foe), names.thing, names.foe));
/** The same, and what she can do about it. */
export const signSaid = (s: Sign, names: Names): string => signLine(s, names) + answerTo(s);

/** When a wave comes in and with what health. `within`: the turns until it comes with the room not cleared. */
export const WAVE_COMES = {
  wave: ({ He }: Called, hp: number): string => `${He} comes in at the end of this turn, once the foes have acted, with ${hp} health.`,
  // "Next turn" is the last it can wait for: a turn sooner the fight's own tell says so.
  cleared: ({ He }: Called, hp: number, within?: number): string => `${He} comes in once every foe in the room has fallen${within === undefined ? "" : within === 2 ? ", or at the end of the next turn" : `, or within ${within} turns`}, with ${hp} health.`,
} as const;
