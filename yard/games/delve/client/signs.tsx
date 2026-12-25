// What the foes will do to something of Wren's, drawn on that thing from the start of her turn (the foes' round,
// 2026-12-22; the design's shared rule 1): a stone's outline on an empty block, the lamp on a block and the spear over
// the card laid there, a line under the longest unbroken stretch with its number, a hand on a card, a light or a block.
// One set of marks for every foe: the kind picks the mark and its number is the number that will happen. The marks come
// from the turn played on a copy with the row as laid (`FoeSign`), so they move as the cards move, and nothing here works
// one out. A thing wears one mark at most, its worst; its hover (a phone's hold) says each of them in words.

import type { CSSProperties, ReactNode } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { type TipProps, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { at as place } from "../../../packages/shell/src/ui/place.ts";
import { gasNow, menOn } from "./foe-looks.ts";
import { SLIDES } from "./foe-things.tsx";
import type { Listed } from "./phone/hand.tsx";
import type { CourseView, DelveObs, GlyphName, Model } from "./shape.tsx";
import { INK } from "./skin.tsx";
import { KING } from "../content/act3/index.ts";
import { signText } from "../mechanics/course/foes/words.ts";
import { SPLITS } from "../mechanics/course/foes/stone.ts";
import type { FoeSign } from "../mechanics/types.ts";
import type { CourseBox } from "./table.tsx";
import { blockAt, cellAt, foeNameIn, foesDid, foeNamed, labelOf, pageObs, rosterOf } from "./table.tsx";
import { enamel } from "./enamel.ts";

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
type Now = "staffed" | "trodden" | "lit" | "hangs" | "laid-pick" | "digs-under" | "waits" | "covers" | "lies" | "faces" | "cracked" | "shaded" | "foot-next" | "gassed";
/** The kinds the page draws: what a foe is doing now, and what it will do. */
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

const sameThing = (a: Sign["on"], b: Sign["on"]): boolean => JSON.stringify(a) === JSON.stringify(b);
/** What a foe is doing that its own sign says with its number: the pick laid in a block, once the Work will fire it. */
const SAID_BY: { readonly [K in Now]?: FoeSign["kind"] } = { "laid-pick": "pick", "digs-under": "pick", waits: "bite", lit: "spear", lies: "breaks", faces: "rolls", cracked: "bursts", staffed: "heaves", shaded: "stomps" };
/** Whether `x` says `s` too: a card spent on a stone says that the stone breaks, but not what a step of the Mason's would have struck for. */
const saidBy = (s: Sign, x: Sign): boolean => (s.kind === "cracked" && x.kind === "erupts" && x.foe === s.foe) || (x.kind === SAID_BY[s.kind as Now] && (x.foe === s.foe || s.foe === NOBODY)) || (s.kind === "breaks" && s.n === undefined && x.kind === "breaks" && "block" in s.on && "card" in x.on) || (s.kind === "staffed" && x.kind === "holds" && x.foe === s.foe) || (s.kind === "shaded" && x.kind === "kicks" && x.foe === s.foe);
/** Whether `x` says `s` of the same thing. A rock rolls down the block it faces, whatever of hers it rolls into there. */
const saidThere = (s: Sign, x: Sign): boolean => saidBy(s, x) && (s.kind === "faces" || sameThing(x.on, s.on));

/**
 * Each mark once: a foe that stops three hits of one card stops that card, and a number said again is the last one said.
 * A blow is kept each time it lands, as each one costs her health (2026-12-22).
 */
export function each(signs: readonly Sign[]): readonly Sign[] {
  const out: Sign[] = [];
  for (const s of signs) {
    const i = lookOf(s).blow === true ? -1 : out.findIndex((x) => x.foe === s.foe && x.kind === s.kind && sameThing(x.on, s.on));
    if (i < 0) out.push(s);
    else out[i] = s;
  }
  return out.filter((s) => !out.some((x) => saidThere(s, x)));
}

/** The sign that a thing of a foe's has gone to another place: the lamp's light, and the shade with the shield. */
const MOVES_BY: { readonly [K in Now]?: FoeSign["kind"] } = { lit: "lamp", covers: "turns", staffed: "sets" };
/** What a foe is doing there once `done` has happened: a lamp's light and a shield's shade go with it, and a pick, a bite and a stone are gone once they have struck or broken. */
const nowAfter = (course: Parameters<typeof signsNow>[0], done: readonly FoeSign[]): readonly Sign[] =>
  signsNow({ blocks: course.blocks, foes: course.foes.filter((f) => f.ask !== "hallminer").map(({ up, ...f }) => ({ ...f, ...(f.gas === undefined ? {} : { gas: gasNow(f, done) }), ...(up === undefined || done.some((d) => d.kind === "lamp" && d.foe === f.uid) ? {} : { up }) })) }).flatMap((s) => {
    if (done.some((d) => (s.kind !== "lit" && saidThere(s, d)) || (s.kind === "covers" && d.kind === "lowers" && d.foe === s.foe))) return [];
    const by = MOVES_BY[s.kind as Now];
    const moved = by === undefined ? undefined : done.findLast((d) => d.kind === by && d.foe === s.foe);
    return [moved === undefined ? s : { ...s, on: moved.on }];
    // The Hall Miners as they stand now: one who has stepped down in the Work stands there from then on.
  }).concat([...menOn(course, done)].flatMap(([foe, m]) => (m.gone ? [] : [{ foe, kind: "trodden", on: { block: m.block } }])));

/**
 * The marks of the turn the page shows, with the row as laid on it (a card held over a place counts as laid there). While
 * that turn is replayed, those still to come: each goes as its thing happens (`foesDid`; 2026-12-22, the
 * Miner's number stood on his block after the pick had struck).
 */
export function signsOf(m: Pick<Model, "obs" | "shown" | "view">): readonly Sign[] {
  const o = pageObs(m);
  if (o === null || o.turn === null) return [];
  const done = foesDid(m).length;
  const { signs } = o.turn.after;
  return each([...nowAfter(o.turn.course, signs.slice(0, done)), ...awayOf(signs.slice(done).filter((s, i, left) => s.kind !== "steps" || staysOn(s, left.slice(i + 1))), thingsOn(o))]);
}

/** Whether a Hall Miner who steps onto a block costs her anything there: one felled before the Work comes to it does not, and is no mark (2026-12-23, as asked: "said before the press: which blocks each notch of this Work will cost her"). */
const staysOn = (s: FoeSign, then: readonly FoeSign[]): boolean => {
  const falls = then.findIndex((x) => x.foe === s.foe && x.kind === "topples");
  return falls < 0 || then.slice(0, falls).some((x) => x.foe === s.foe && x.kind === "stops");
};

/** The cards laid and the things that stand on the page, by uid. */
const thingsOn = (o: DelveObs): ReadonlySet<number> =>
  new Set([...o.row.map((l) => l.uid), ...(o.turn?.course.blocks.flatMap((b) => (b.stands === null ? [] : [b.stands.uid])) ?? []), ...(o.turn?.course.beside.map((b) => b.uid) ?? [])]);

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

/** The names in a sign's words, by uid, as the page writes them: a foe's, and a card's or a light's. */
export type Names = { readonly foe: (uid: number) => string; readonly thing: (uid: number) => string };

export function namesOn(m: Pick<Model, "obs" | "shown">): Names {
  const foes = rosterOf(m);
  const o = pageObs(m);
  return {
    foe: (uid) => {
      const e = foes.find((x) => (x.uid as unknown as number) === uid);
      // One that comes in during the Work as laid is in no roster yet.
      return e !== undefined ? foeNameIn(m, e) : (foeNamed(o?.turn?.after.came.find((x) => x.uid === uid)?.enemy ?? "") ?? "A foe");
    },
    thing: (uid) => (o === null || o === undefined ? null : labelOf(o.inner, uid)) ?? "this card",
  };
}

/**
 * How each kind is drawn. `ground`: on the block itself, under what lies there, a pick or a Hound by its own picture
 * alone (foe-things.tsx). `tag`: a glyph and its number on the thing. `range`: along the blocks from `block` to `to`.
 * `seam`: on the seam's own chip (`SeamTaken`).
 * `rank`: which mark a thing with two wears, the highest. `good`: it is to her gain, so its tag is in her own green,
 * never the foes' rose. `blow`: each one lands by itself, so a thing two land on shows both.
 * As asked, 2026-12-24: "What hurts her THIS turn is the only thing in the colour of harm. Everything that comes later, sleeps,
 * waits or belongs to a rule is quiet: no filled red, no filled tile." `later`: it comes next turn, so its tag is broken all
 * round and in the plate's ink; `quiet`: it takes nothing of hers, so its tag is the plate's own.
 *
 * A number in rose is health Wren loses, and nothing else (as asked, 2026-12-24, of a stranger who read a red 6 on her own
 * card as harm: "red is what hurts the player, in every game"). A blow says what of it she loses, and one her Guard or a
 * wall takes whole wears no mark (`metWhole`); any other number of a foe's stands on iron (`enamelOf`).
 */
type SignLook = { readonly as: "ground" | "tag" | "range" | "seam"; readonly glyph: GlyphName; readonly title: string; readonly rank: number; readonly good?: true; readonly blow?: true; readonly later?: true; readonly quiet?: true };
export const SIGN: { readonly [K in SignKind]: SignLook } = {
  takes: { as: "tag", glyph: "claim", title: "Will be taken", rank: 90 },
  eats: { as: "tag", glyph: "eats-light", title: "Will be eaten", rank: 90 },
  // On its block alone: a card spent on the stone wears `SPENT`.
  breaks: { as: "ground", glyph: "boulder", title: "The stone breaks", rank: 26 },
  stops: { as: "tag", glyph: "stopped", title: "Stopped", rank: 70 },
  // The card does it no harm, and takes a ring of its shell with it: the number is what its blow loses.
  ring: { as: "tag", glyph: "ring-broken", title: "Breaks a ring", rank: 70, good: true },
  sticks: { as: "tag", glyph: "stuck", title: "Sticks", rank: 68 },
  splits: { as: "tag", glyph: "halves", title: "Breaks apart", rank: 69, good: true },
  throws: { as: "tag", glyph: "thrown", title: "Thrown down", rank: 66 },
  gnaws: { as: "tag", glyph: "thrown", title: "Brought down", rank: 66 },
  // The pick's number stands on the block: this says why the wall there is no help.
  past: { as: "tag", glyph: "broken", title: "Dug under", rank: 41 },
  bursts: { as: "ground", glyph: "broken", title: "Breaks open", rank: 28 },
  // 2026-12-23, as asked, on the King's Digger: "his 28 on it with the arc of a blow past walls".
  erupts: { as: "ground", glyph: "reach", title: "Comes up here", rank: 62 },
  // The King's staff (2026-12-23): its number has a place of its own at the block's foot (`Slab`), so no other mark of the thing there hides it.
  heaves: { as: "ground", glyph: "broken", title: "His blow comes up here", rank: 89 },
  holds: { as: "ground", glyph: "broken", title: "Holds his blow", rank: 65, good: true },
  staffed: { as: "ground", glyph: "broken", title: "Broken open by his staff", rank: 28 },
  // The Adder (2026-12-24): what is left of the piece over a block stands on that piece (adder.tsx).
  piece: { as: "ground", glyph: "health", title: "The piece over it", rank: 3, good: true },
  // The King's house (2026-12-24): what a foot strikes for has a place of its own at the block's foot (`Foot`), beside what stands there.
  stomps: { as: "ground", glyph: "foot", title: "A foot comes down here", rank: 88 },
  kicks: { as: "ground", glyph: "foot", title: "It kicks here", rank: 88 },
  shaded: { as: "ground", glyph: "foot", title: "Under a foot", rank: 28 },
  // While it lies (2026-12-24, as asked: "the same foot's shadow as an outline only, with its number").
  "foot-next": { as: "ground", glyph: "foot", title: "The next step comes down here", rank: 27, later: true },
  // On what holds the foot, which her green on its number says, and on him.
  trips: { as: "ground", glyph: "foot", title: "A wall holds the foot", rank: 87, good: true },
  falls: { as: "tag", glyph: "topples", title: "It falls over", rank: 87, good: true },
  // Of him alone, so it is on no block and no card.
  stands: { as: "ground", glyph: "got-up", title: "Then it gets up", rank: 3 },
  sheds: { as: "ground", glyph: "wall", title: "A piece of it falls here", rank: 46, good: true },
  sets: { as: "ground", glyph: "broken", title: "His staff breaks this open next", rank: 8 },
  cracked: { as: "ground", glyph: "broken", title: "Under this block", rank: 28 },
  // On the card laid there: a Cairn on that block has one Work, and only this says so in time.
  cracks: { as: "tag", glyph: "broken", title: "Breaks open next", rank: 27, later: true },
  pick: { as: "tag", glyph: "foe-pick", title: "Pick", rank: 60, blow: true },
  rolls: { as: "tag", glyph: "rolls", title: "Rolls here", rank: 57, blow: true },
  // 2026-12-23: his step is trodden unless a card lies on it.
  treads: { as: "tag", glyph: "boulder", title: "Treads here", rank: 57, blow: true },
  bite: { as: "tag", glyph: "bitten", title: "Bite", rank: 59, blow: true },
  // The Den Mother's alone, which no wall meets: a wolf's stands beside his blow (table.tsx `withSnaps`).
  snaps: { as: "tag", glyph: "snap-past", title: "Snaps back", rank: 58, blow: true },
  spear: { as: "tag", glyph: "spear", title: "Spear", rank: 58, blow: true },
  // The Climber off the Shell-Beast's back (2026-12-24), on the card that fells that: his own rule's sign, for he was not hit first.
  jumps: { as: "tag", glyph: "must-hit", title: "Jumps at you", rank: 89, blow: true },
  cap: { as: "tag", glyph: "coil", title: "No further", rank: 50 },
  pushes: { as: "tag", glyph: "pushed", title: "Pushed", rank: 40 },
  calls: { as: "tag", glyph: "arrive", title: "Calls", rank: 40, quiet: true },
  raises: { as: "tag", glyph: "got-up", title: "Got up", rank: 40, quiet: true },
  turns: { as: "range", glyph: "stopped", title: "The shield goes here", rank: 30, later: true },
  lowers: { as: "range", glyph: "loosed", title: "The shield comes down", rank: 30, good: true },
  rounds: { as: "tag", glyph: "turned", title: "Goes to the back", rank: 30, quiet: true },
  comes: { as: "ground", glyph: "crawler", title: "Comes here next", rank: 20 },
  nears: { as: "ground", glyph: "bitten", title: "Comes here next", rank: 20 },
  digs: { as: "seam", glyph: "ore", title: "Digs your ore", rank: 9 },
  loosens: { as: "seam", glyph: "ore", title: "Shakes ore loose", rank: 9, good: true },
  shakes: { as: "tag", glyph: "sack", title: "Light falls out", rank: 10, good: true },
  hands: { as: "tag", glyph: "carried", title: "Will carry it off", rank: 42 },
  gives: { as: "tag", glyph: "loosed", title: "Yours again", rank: 12, good: true },
  stone: { as: "ground", glyph: "boulder", title: "Stone", rank: 45 },
  frost: { as: "ground", glyph: "frozen", title: "Will freeze", rank: 44 },
  "laid-pick": { as: "ground", glyph: "foe-pick", title: "Pick", rank: 25 },
  "digs-under": { as: "ground", glyph: "foe-pick", title: "Pick", rank: 25 },
  waits: { as: "ground", glyph: "bitten", title: "Waits", rank: 24 },
  faces: { as: "tag", glyph: "ore", title: "Faces this block", rank: 23, quiet: true },
  hangs: { as: "ground", glyph: "crawler", title: "Hangs here", rank: 22 },
  lamp: { as: "ground", glyph: "lit", title: "Lit next turn", rank: 4 },
  lit: { as: "ground", glyph: "lit", title: "In the lamplight", rank: 5 },
  // The Gas Toad's gas is drawn over its blocks, and the blast's two numbers stand by what they take from (gas.tsx).
  gassed: { as: "ground", glyph: "gas", title: "In the gas", rank: 6 },
  spreads: { as: "ground", glyph: "gas", title: "Gas comes here next", rank: 5 },
  burns: { as: "ground", glyph: "gas", title: "Burnt clean", rank: 7, good: true },
  sparks: { as: "ground", glyph: "blast", title: "Sets off the gas", rank: 79 },
  looms: { as: "ground", glyph: "blast", title: "Goes off next turn", rank: 40 },
  blows: { as: "ground", glyph: "blast", title: "Goes off by itself", rank: 41 },
  trodden: { as: "ground", glyph: "stopped", title: "A man stands here", rank: 60 },
  steps: { as: "ground", glyph: "stopped", title: "A man steps here", rank: 61 },
  covers: { as: "range", glyph: "stopped", title: "Under the shield", rank: 60 },
  lies: { as: "ground", glyph: "boulder", title: "A stone", rank: 26 },
  stretch: { as: "range", glyph: "bolt", title: "Shock", rank: 55, blow: true },
  // 2026-12-23, a rock of Bluesilver: on the card that has it, or on the rock where the Work loses it.
  opens: { as: "tag", glyph: "ore", title: "Its ore is yours", rank: 42, good: true, blow: true },
  crumbles: { as: "tag", glyph: "ore", title: "Its ore is lost", rank: 43 },
  // On the card that wakes him: what his Claw gains for good.
  wakes: { as: "tag", glyph: "wakes", title: "Wakes him", rank: 64 },
  // In his rule's place under his feet, with the count this Work makes of it (rule-signs.ts `ruleSoon`).
  stirs: { as: "tag", glyph: "noise", title: "Hears your noise", rank: 62, quiet: true },
  // After his blow: beside it over his head (table.tsx `dozesHead`), and under his feet where the dark hides that.
  beds: { as: "tag", glyph: "asleep", title: "Then digs in", rank: 40, quiet: true },
  // His turns over his back say it.
  up: { as: "ground", glyph: "got-up", title: "Up again", rank: 3 },
  // His head says before the press that he comes and for how much; the block is as it was.
  tunnels: { as: "ground", glyph: "reach", title: "Comes up here", rank: 2 },
  // On the King, a number for each Miner this Work fells.
  topples: { as: "tag", glyph: "topples", title: "Falls onto him", rank: 43, good: true, blow: true },
  // The King in gold (2026-12-24): what the card takes off his number. The number he has then is on his breastplate (gold.tsx), and what is hung on him is seen there.
  chips: { as: "tag", glyph: "gold-off", title: "Off his number", rank: 70, good: true, blow: true },
  // The part of its hit that is lost at a notch, struck through (2026-12-24, as asked).
  closes: { as: "tag", glyph: "gold-on", title: "He closes", rank: 50 },
  // The Geode (2026-12-24, as asked: a hit on the shut stone "shows its harm struck through in rose, as everywhere, and beside
  // it the ore it knocks out"; what that ore takes of its health is counted on its bar), and the card that has the last ore out: "she sees WHERE in her row it opens".
  knocks: { as: "tag", glyph: "ore-out", title: "Knocks ore out", rank: 70, good: true, blow: true },
  empties: { as: "tag", glyph: "stone-open", title: "It opens here", rank: 72, good: true },
  fills: { as: "ground", glyph: "ore", title: "It is full again", rank: 12 },
  patched: { as: "ground", glyph: "gold-on", title: "His plates are back", rank: 12 },
  // What he will strike with next turn, over his head in the turn before (2026-12-24, as asked: "as long as it stands on the page a turn before").
  gilds: { as: "tag", glyph: "gold-on", title: "His number next turn", rank: 11, later: true },
};

/** A card that breaks a stone and does nothing else. */
const SPENT: SignLook = { as: "tag", glyph: "boulder", title: "Spent on the stone", rank: 80 };
/** A step of the Mason's that a card breaks before he can tread it. */
const SPARED: SignLook = { as: "ground", glyph: "boulder", title: "The step breaks", rank: 57, good: true };
/** A card that sticks, as the stone shows it: one more of the three it dies of, and no harm to her there. */
const NEARER: SignLook = { as: "tag", glyph: "halves", title: "Cards stick in it", rank: 68, quiet: true };
const spared = (s: Sign): boolean => s.kind === "breaks" && "block" in s.on && s.n !== undefined;
/** How a sign is drawn: by its kind, and `breaks` by whether it is the card that is spent or a step of the Mason's. */
const lookOf = (s: Sign): SignLook => (s.kind === "sticks" && "foe" in s.on ? NEARER : s.kind !== "breaks" ? SIGN[s.kind] : "card" in s.on ? SPENT : spared(s) ? SPARED : SIGN.breaks);

/** The glyph a sign wears. */
export const signGlyph = (s: Sign): GlyphName => lookOf(s).glyph;

/** Worst first: by kind, and of two of a kind the larger number. */
export const worstFirst = (a: Sign, b: Sign): number => lookOf(b).rank - lookOf(a).rank || (b.n ?? 0) - (a.n ?? 0);

/** The signs by what they stand on. */
export type SignsOn = {
  readonly block: ReadonlyMap<number, readonly Sign[]>;
  readonly card: ReadonlyMap<number, readonly Sign[]>;
  readonly light: ReadonlyMap<number, readonly Sign[]>;
  readonly foe: ReadonlyMap<number, readonly Sign[]>;
  /** Those that run along several blocks. */
  readonly range: readonly Sign[];
};

/**
 * What is said once for all of it, by what each counts for: a foe's calls, so that a horn's number is always a count (as
 * asked, 2026-12-23), and what the hits of one card take off the King's number.
 */
const COUNTED: { readonly [K in SignKind]?: (s: Sign) => number } = { calls: () => 1, chips: (s) => s.off ?? 0, closes: (s) => s.n ?? 0, knocks: (s) => s.n ?? 1 };
const counted = (signs: readonly Sign[]): readonly Sign[] =>
  signs.flatMap((s, i) => {
    const count = COUNTED[s.kind];
    if (count === undefined) return [s];
    const same = (x: Sign) => x.kind === s.kind && x.foe === s.foe && sameThing(x.on, s.on);
    return signs.findIndex(same) === i ? [{ ...s, n: signs.filter(same).reduce((sum, x) => sum + count(x), 0) }] : [];
  });

/**
 * The card that breaks a Risen Stone apart wears that, in her green, and not that it sticks. Regression (a test player, 2026-12-24):
 * "the third card is the best press of the fight: it must look like that". It read "Hit 0" under the rose sign of a lost card.
 */
const splitting = (signs: readonly Sign[]): readonly Sign[] => {
  const split = new Set(signs.flatMap((s) => (s.kind === "splits" ? [s.foe] : [])));
  return split.size === 0 ? signs : signs.map((s) => (s.kind === "sticks" && split.has(s.foe) ? { ...s, kind: "splits" } : s));
};

export function signsOn(signs: readonly Sign[]): SignsOn {
  const maps = { block: new Map<number, Sign[]>(), card: new Map<number, Sign[]>(), light: new Map<number, Sign[]>(), foe: new Map<number, Sign[]>() };
  const range: Sign[] = [];
  const put = (m: Map<number, Sign[]>, k: number, s: Sign) => m.set(k, [...(m.get(k) ?? []), s].sort(worstFirst));
  for (const s of counted(splitting(signs))) {
    if (lookOf(s).as === "range") range.push(s);
    else if ("block" in s.on) {
      put(maps.block, s.on.block, s);
    }
    else if ("card" in s.on) put(maps.card, s.on.card, s);
    else if ("light" in s.on) {
      put(maps.light, s.on.light, s);
      if (s.away === true) put(maps.foe, s.foe, s);
    }
    else put(maps.foe, s.on.foe, s);
  }
  return { ...maps, range };
}

/** The blocks a sign runs over, first to last. */
export const spanOf = (s: Sign): readonly [number, number] | null => ("block" in s.on ? [s.on.block, s.on.to ?? s.on.block] : null);

/** All that will happen to `width` blocks from `at` and to the card or thing on them (`uid`), worst first, each said once. */
export function signsAt(on: SignsOn, at: number, uid: number | null, width = 1): readonly Sign[] {
  const under = Array.from({ length: width }, (_, i) => on.block.get(at + i) ?? []).flat();
  const along = on.range.filter((s) => {
    const span = spanOf(s);
    return span !== null && span[0] < at + width && at <= span[1];
  });
  // A light on a block, laid this turn or part of what stands there, wears its sign there; one beside the course has its own place.
  const all = [...(uid === null ? [] : [...(on.card.get(uid) ?? []), ...(on.light.get(uid) ?? [])]), ...under, ...along].sort(worstFirst);
  return all.filter((s) => !all.some((x) => saidBy(s, x)));
}

/** What of a blow Wren loses, past her Guard and her walls: the forecast says it (`FoeSign.takes`), or the sign's own number is that. */
const lostBy = (s: Sign): number | undefined => s.takes ?? s.n;
/** Whether a blow takes nothing from her. */
export const metWhole = (s: Sign): boolean => lookOf(s).blow === true && lookOf(s).good !== true && lostBy(s) === 0;

/** The mark a thing wears: its worst that is drawn as a tag. */
export const tagOf = (on: readonly Sign[] | undefined): Sign | null => on?.find((s) => lookOf(s).as === "tag" && !metWhole(s)) ?? null;

// ---- the words ----

/** What a stone on a block does. */
export const STONE_LINE = "Any card can be laid here to break it. One that digs still activates. Any other does nothing.";
/** What a foe is doing there already, which the log has no line for; what it will do is said in the log's own words (`signText`). */
const NOW_WORDS: { readonly [K in Now]: (foe: string) => string } = {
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
  "foot-next": (foe) => `${foe}'s house lies on the ground this turn. Once it is up, a foot of it comes down on this block.`,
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
  closes: (foe, n) => `${foe} closes at a notch: ${n} of it is lost.`,
};
const isNow = (kind: SignKind): kind is Now => kind in NOW_WORDS;
/** What she can do about it, after the log's line. */
const ANSWER: { readonly [K in SignKind]?: string } = { bursts: " It does so after your Work, so a card you lay here activates first.", erupts: " It does so in your Work, right after this block activates, and only the Guard you have by then meets it.", stomps: " Only what stands here and your Guard meet it. If a wall here holds it, the house falls over.", heaves: ` What stands here holds off ${KING.held}, a wall as much as it has health if that is more.` };

/** A thing's signs in words, worst first, as its hover and a phone's hold list them: a title, its number, and the line the log will say. */
export const signsListed = (signs: readonly Sign[] = [], names: Names): readonly Listed[] =>
  signs.map((s) => ({
    glyph: lookOf(s).glyph,
    title: lookOf(s).title,
    line: (s.away === true ? AWAY_WORDS[s.kind]?.(names.foe(s.foe)) : COUNT_WORDS[s.kind]?.(names.foe(s.foe), s.n ?? 1, s.off ?? 0)) ?? (isNow(s.kind) ? NOW_WORDS[s.kind](names.foe(s.foe)) : signText({ ...s, kind: s.kind }, names.foe(s.foe), names.thing, names.foe)) + (ANSWER[s.kind] ?? ""),
    ...(s.n === undefined || zeroed(s) ? {} : { n: s.n }),
  }));

// ---- the drawings ----

/** The sizes of a tag: a finger's form is smaller, never under a phone's number. */
const TAG = { desk: { h: 38, glyph: 30, px: 28, pad: 7 }, phone: { h: 21, glyph: 17, px: 17, pad: 3 } } as const;

/** How much of its size a sign's tag is drawn at in a row whose chips are at `u`, its number no smaller than `least`; and how wide it stands. */
export const tagScale = (phone: boolean, u: number, least: number): number => Math.max((26 * u) / TAG[phone ? "phone" : "desk"].h, least / TAG[phone ? "phone" : "desk"].px);
export function tagWidth(sign: Sign, phone: boolean, k: number, says?: string): number {
  const t = TAG[phone ? "phone" : "desk"], n = says ?? numberOf(sign);
  return (phone ? 3 : 4) + k * Math.max(t.h, 2 * t.pad + t.glyph + (n === null ? 0 : 3 + String(n).length * 0.62 * t.px));
}

/** A card that does nothing, by a foe or a stone: its mark is a 0. */
const zeroed = (s: Sign): boolean => s.kind === "stops" || s.kind === "breaks";
/** The number a mark shows: the sign's own, what a blow loses by it, or that 0. */
const numberOf = (s: Sign): number | string | null => (zeroed(s) ? 0 : s.n === undefined ? null : s.kind === "ring" || s.kind === "crumbles" || s.kind === "chips" || s.kind === "knocks" ? `−${s.n}` : s.kind === "opens" || s.kind === "wakes" ? `+${s.n}` : lostBy(s)!);
/** The other marks whose number comes off her health, drawn on their block and not as a blow's tag. */
const HER_LOSS: ReadonlySet<SignKind> = new Set<SignKind>(["erupts", "heaves", "stomps", "kicks", "sparks", "looms", "blows"]);
/** What a mark is fired in: her green for her gain, iron for what takes nothing of hers (`quiet`), the foes' rose for a blow and for what has no number, iron for any other number. */
const enamelOf = (s: Sign, n: number | string | null): CSSProperties => enamel(lookOf(s).good === true ? "moss" : lookOf(s).quiet === true ? "iron" : n === null || lookOf(s).blow === true || HER_LOSS.has(s.kind) ? "rose" : "iron");
/** What a thing's mark shows where several blows of its kind land on it, two Hounds' bites on one wide card or two Eels' shock along one stretch: "2×16", as a foe's head writes it, or "16 + 18". */
export function blowsOf(sign: Sign, on: readonly Sign[]): string | undefined {
  const ns = lookOf(sign).blow === true ? on.flatMap((s) => (s.kind === sign.kind && s.n !== undefined && !metWhole(s) ? [lostBy(s)!] : [])) : [];
  if (ns.length < 2) return undefined;
  return ns.every((n) => n === ns[0]) ? `${ns.length}×${ns[0]}` : ns.join(" + ");
}

/** The ore the foes will dig out of the seam this turn, on its face's block `last`; below 0 what they will shake loose into it. */
export const seamTaken = (on: SignsOn, last: number): number => (on.block.get(last) ?? []).reduce((n, s) => n + (s.kind === "digs" ? (s.n ?? 0) : s.kind === "loosens" ? -(s.n ?? 0) : 0), 0);

/** How wide `SeamTaken` stands. */
export const SEAM_TAKEN_W = 28;

/** What the foes will take of the seam, beside the seam's own chip and a plain count as that is: "−2". As asked, 2026-12-24: it is no harm to her, so it is not in harm's colour. What one will shake loose into it, in her green: "+4". */
export const SeamTaken = (props: { readonly n: number }) =>
  props.n === 0 ? null : (
    <span data-sign={props.n > 0 ? "digs" : "loosens"} data-sign-n={Math.abs(props.n)} aria-hidden="true" className="display" style={{ display: "inline-flex", flexShrink: 0, alignItems: "center", justifyContent: "center", boxSizing: "border-box", width: SEAM_TAKEN_W, height: 20, ...enamel(props.n > 0 ? "iron" : "moss"), fontSize: 16, lineHeight: 1, pointerEvents: "none" }}>
      {props.n > 0 ? "−" : "+"}
      {Math.abs(props.n)}
    </span>
  );

/** The tag of what does not come this turn. */
const NOT_YET: CSSProperties = { background: "var(--plate)", color: "var(--on-plate)", border: `var(--rim) dashed ${INK.slate}`, borderRadius: "var(--rim)" };

/** One mark: its glyph and its number, dark on the foes' rose (her green where it is to her gain, the plate's own where it costs her nothing now), whole in a row of marks wider than its block. It takes no press: the thing under it says its words, but for one with a `tip` (`FootTag`). */
export function SignTag(props: { readonly sign: Sign; readonly tip?: TipProps | undefined; readonly n?: string | undefined; readonly phone: boolean; readonly k?: number; readonly style?: CSSProperties; /** Its number is struck out: that will not happen. */ readonly struck?: boolean }) {
  const { sign } = props;
  const s = lookOf(sign);
  const n = props.n ?? numberOf(sign);
  const t = TAG[props.phone ? "phone" : "desk"];
  const k = props.k ?? 1;
  return (
    <span data-sign={sign.kind} data-sign-n={n ?? undefined} {...props.tip} aria-hidden="true" className="display" style={{ display: "inline-flex", flexShrink: 0, alignItems: "center", justifyContent: "center", gap: 3 * k, boxSizing: "border-box", height: t.h * k, minWidth: t.h * k, padding: `0 ${t.pad * k}px`, fontSize: t.px * k, lineHeight: 1, whiteSpace: "nowrap", ...(s.later === true ? NOT_YET : enamelOf(sign, n)), pointerEvents: props.tip === undefined ? "none" : "auto", ...(s.glyph === "noise" ? ({ "--noise-ink": "currentColor" } as CSSProperties) : {}), ...props.style }}>
      <Glyph name={s.glyph} size={t.glyph * k} />
      {n !== null && <span style={props.struck === true || sign.kind === "closes" ? { textDecoration: "line-through", textDecorationThickness: Math.max(2, 3.5 * k) } : undefined}>{n}</span>}
    </span>
  );
}

/**
 * A mark that hangs off its block's foot, where what lies under it is the ground or a hand card: it says its own words, to
 * a pointer and to a finger (as asked, 2026-12-23: "each mark its own words, desk and phone"). `says` null while a card is
 * held, whose press goes through it to the block.
 */
function FootTag(props: Omit<Parameters<typeof SignTag>[0], "tip"> & { readonly says: readonly Listed[] | null }) {
  const { says, ...tag } = props;
  const tip = useTip({ title: says?.[0]?.title ?? "", line: [...new Set(says?.map((x) => x.line))].join("\n") }, { focusable: false });
  return <SignTag {...tag} tip={says === null ? undefined : tip} />;
}
/** The words of a mark at a block's foot, or null while they are held back. */
type Says = (signs: readonly Sign[]) => readonly Listed[] | null;

const svg = (w: number, h: number, body: string): string => `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="display:block;overflow:visible">${body}</svg>`;
const Svg = (props: { readonly html: string; readonly r: Rect; readonly name: string; readonly style?: CSSProperties }) => <span data-sign-ground={props.name} aria-hidden="true" style={{ ...place(props.r), pointerEvents: "none", ...props.style }} dangerouslySetInnerHTML={{ __html: props.html }} />;

/** Lamplight on a block: a beam down on it, and its edge aglow so it shows round a card laid there. `next` is where it stands after the foes' turn, faint. */
function Lamplight(props: { readonly cell: Rect; readonly next: boolean; readonly phone: boolean }) {
  const { cell, next } = props;
  // On a phone the ore's chip and the marks stand right over the block, so the beam starts at its edge.
  const up = props.phone ? 0 : 22;
  const glow = props.phone ? 7 : 16;
  return (
    <span data-sign-ground={next ? "lamp-next" : "lamp"} aria-hidden="true" style={{ ...place(cell), pointerEvents: "none", borderRadius: 6, ...(next ? { outline: `2px dashed ${INK.flame}`, outlineOffset: -1, opacity: 0.6 } : { boxShadow: `0 0 0 ${props.phone ? 2 : 4}px ${INK.flame}, 0 0 ${glow}px ${glow / 2}px ${INK.amber}` }) }}>
      <span style={{ position: "absolute", left: 0, right: 0, top: -up, bottom: 0, background: `linear-gradient(${INK.moon}, ${INK.flame})`, opacity: next ? 0.22 : 0.62, clipPath: "polygon(34% 0, 66% 0, 100% 100%, 0 100%)" }} />
    </span>
  );
}

/** A boulder's outline, in a box 100 by 100. */
const BOULDER = "M8 96L4 58L18 26L46 8L76 14L95 44L97 96Z";

/** The Mason's step: one cut stone on another (skin/foe-things.ts `step`). */
const STEP = "M2 96V52H26V8H98V96Z";

/** Where a stone will land: its outline over the block, dashed, with nothing in it yet. */
const FallingStone = (props: { readonly face: Rect; readonly shape: string }) => (
  <Svg name="stone" r={props.face} html={svg(100, 100, `<path d="${props.shape}" fill="${INK.coal}" fill-opacity="0.34" stroke="${INK.coal}" stroke-width="6.5" stroke-linejoin="round"/><path d="${props.shape}" fill="none" stroke="${INK.rose}" stroke-width="4" stroke-dasharray="11 7" stroke-linejoin="round"/>`)} />
);

/**
 * Rime creeping in from a cell's edges, a ragged frame round what lies there: shards of uneven depth, `deep` at most, half
 * of that along the top, where a card's name is, so it covers no word and no number.
 */
export function rimePath(w: number, h: number, deep: number): string {
  // Each shard's depth and its place along the edge, uneven and the same every time.
  const shard = (i: number): number => [0.95, 0.4, 0.7, 0.3, 1, 0.55, 0.35, 0.8][i % 8]!;
  const pts: string[] = [];
  let i = 0;
  const edge = (len: number, k: number, at: (along: number, d: number) => readonly [number, number]) => {
    const n = Math.max(3, Math.round(len / (deep * 1.15)));
    for (let j = 0; j < n; j++, i++) {
      pts.push(at((j / n) * len, deep * k * 0.18).join(" "));
      pts.push(at(((j + 0.35 + 0.3 * shard(i + 3)) / n) * len, deep * k * shard(i)).join(" "));
    }
  };
  edge(w, 0.5, (x, d) => [x, d]);
  edge(h, 1, (y, d) => [w - d, y]);
  edge(w, 1, (x, d) => [w - x, h - d]);
  edge(h, 1, (y, d) => [d, h - y]);
  return `M0 0H${w}V${h}H0ZM${pts.join("L")}Z`;
}

const Rime = (props: { readonly cell: Rect; readonly phone: boolean }) => {
  const { cell } = props;
  const out = props.phone ? 2 : 6;
  const w = cell.w + 2 * out;
  const h = cell.h + 2 * out;
  const d = rimePath(w, h, props.phone ? 9 : 20);
  // Its own shade under it, so the ice is read on a pale card.
  return <Svg name="frost" r={{ x: cell.x - out, y: cell.y - out, w, h }} style={{ zIndex: 3 }} html={svg(w, h, `<path d="${d}" fill="${INK.azure}" fill-rule="evenodd" transform="translate(0 ${props.phone ? 1 : 2})"/><path d="${d}" fill="${INK.ice}" fill-rule="evenodd"/><rect x="1" y="1" width="${w - 2}" height="${h - 2}" fill="none" stroke="${INK.rime}" stroke-width="${props.phone ? 1.5 : 3}"/>`)} />;
};

/** The box a mark along several blocks takes: from its first cell to its last. */
function spanBox(sign: Sign, course: CourseBox): Rect | null {
  const span = spanOf(sign);
  if (span === null) return null;
  const a = cellAt(course, span[0]);
  const b = cellAt(course, span[1]);
  return { x: a.x, y: a.y, w: b.x + b.w - a.x, h: a.h };
}

/** What is on the blocks themselves, under the cards: the lamp's light and where it goes next, and stones about to land. One that lies there is the course's (foe-things.tsx). */
export function SignGround(props: { readonly on: SignsOn; readonly course: CourseBox; readonly full: ReadonlySet<number>; /** The stones are the Mason's steps. */ readonly cut: boolean; readonly phone: boolean }): ReactNode {
  const out: ReactNode[] = [];
  for (const s of props.on.range) {
    // The shade under a shield lies behind the cards, so their numbers stay as clear as ever.
    const r = s.kind === "covers" ? spanBox(s, props.course) : null;
    if (r !== null) out.push(<span key={`shade-${s.foe}`} data-sign-ground="covers" aria-hidden="true" style={{ ...place(r), background: `linear-gradient(${INK.granite}, ${INK.coal})`, opacity: 0.45, pointerEvents: "none", transition: SLIDES }} />);
  }
  for (const [at, signs] of props.on.block)
    for (const s of signs) {
      if (s.kind === "lit" || s.kind === "lamp") out.push(<Lamplight key={`${s.kind}-${s.foe}`} cell={cellAt(props.course, at)} next={s.kind === "lamp"} phone={props.phone} />);
      // A block that something lies on wears that thing's own mark (the push that makes the room), and its hover says the stone.
      if (s.kind === "stone" && !props.full.has(at)) out.push(<FallingStone key={`stone-${at}`} face={blockAt(props.course, at)} shape={props.cut ? STEP : BOULDER} />);
    }
  return out;
}

/** A phone's hand stands close under the course: a line's number there lies over the top edge of a hand card, not under it. A course that slides (`slides`) is cut at its foot, so its number stands higher. */
export const OVER_HAND = "calc(var(--z-live) + 1)";
/**
 * How far under a block's foot a number there hangs, of its own height: on a phone no further than where the names of the
 * hand's cards begin (2026-12-24, seen at 844x390 and 667x331: a Lake Eel's "20" lay on "Drystone Wall").
 */
const hangs = (phone: boolean, slides: boolean): number => (slides ? .2 : phone ? .42 : .62);

/** The half of her course a shield goes to, or comes down from: a dashed rim round its blocks, over the cards' edges, with the turn's arrow. The shield itself is foe-things.tsx's. */
function Turning(props: { readonly sign: Sign; readonly says: Says; readonly course: CourseBox; readonly phone: boolean; readonly slides: boolean }) {
  const r = spanBox(props.sign, props.course);
  if (r === null) return null;
  const [over, rim, round] = props.phone ? [3, 1.8, 9] : [9, 3.6, 22];
  return (
    <span data-sign-range={props.sign.kind} aria-hidden="true" style={{ position: "absolute", left: r.x - over, top: r.y - over, width: r.w + 2 * over, height: r.h + 2 * over, boxSizing: "border-box", border: `${rim}px dashed ${lookOf(props.sign).good === true ? INK.moss : INK.slate}`, borderRadius: `${round}px ${round}px ${round * 2}px ${round * 2}px`, zIndex: props.phone ? OVER_HAND : 3, pointerEvents: "none" }}>
      <FootTag sign={props.sign} says={props.says([props.sign])} phone={props.phone} k={props.phone ? 0.9 : 0.74} style={{ position: "absolute", left: "50%", bottom: 0, transform: `translate(-50%, ${props.slides ? 10 : props.phone ? 42 : 60}%)` }} />
    </span>
  );
}

/** What lies along several blocks: the longest unbroken stretch, a heavy line at its foot with its number, and each foe's where two run it (`blowsOf`). */
function Stretch(props: { readonly signs: readonly Sign[]; readonly says: Says; readonly course: CourseBox; readonly phone: boolean; readonly slides: boolean }) {
  // Where her Guard takes it all the line has no number and is not red.
  const lands = props.signs.find((s) => !metWhole(s)), sign = lands ?? props.signs[0]!, r = spanBox(sign, props.course);
  if (r === null) return null;
  const foot = r.y + r.h + (props.phone ? -1 : 4);
  const line = props.phone ? 3 : 6;
  const up = props.phone ? 6 : 12;
  const edge = `${line}px solid ${lands === undefined ? INK.stone : INK.rose}`;
  return (
    <span data-sign-range="stretch" aria-hidden="true" style={{ position: "absolute", left: r.x, top: foot - up, width: r.w, height: up + line, boxSizing: "border-box", borderBottom: edge, borderLeft: edge, borderRight: edge, borderRadius: "0 0 6px 6px", filter: `drop-shadow(0 0 0 ${INK.coal}) drop-shadow(0 1px 0 ${INK.coal})`, zIndex: props.phone ? OVER_HAND : 3, pointerEvents: "none" }}>
      {lands !== undefined && <FootTag sign={sign} n={blowsOf(sign, props.signs)} says={props.says(props.signs)} phone={props.phone} k={props.phone ? 0.95 : 0.74} style={{ position: "absolute", left: "50%", bottom: -line, transform: `translate(-50%, ${props.slides ? 25 : props.phone ? 42 : 34}%)` }} />}
    </span>
  );
}

/**
 * The block The King's staff has cracked, aglow all round whatever lies on it, with what his blow takes through it at its
 * foot (2026-12-23, as asked: "Before the press the page says what it will cost NOW: the number on the slab, struck out the
 * moment something of hers lies on it"; "with a card that stands picked up, the marked block shows that it would hold").
 */
function Slab(props: { readonly sign: Sign; readonly says: Says; readonly picked: Picked; readonly course: CourseBox; readonly phone: boolean; readonly slides: boolean }) {
  const { sign, phone } = props;
  if (!("block" in sign.on)) return null;
  // Nothing holds a digger's blow, and no light of the King's comes up with it (2026-12-23, as asked: "The block's own number says what would be lost there").
  const held = sign.kind === "holds", dug = sign.kind === "bursts" || sign.kind === "erupts";
  // What the card picked up would leave of it for her: 0 for one that would hold it all (2026-12-23).
  const left = dug || props.picked === null || props.picked === "other" ? null : props.picked.left, safe = held || left === 0;
  // Under a card picked up the hand's own card stands a little higher, so the number is within the block then.
  const down = props.picked !== null ? -8 : hangs(phone, props.slides) * 100;
  const [rim, glow] = phone ? [2, 8] : [4, 18], ink = safe ? INK.moss : INK.rose;
  return (
    <span data-slab={dug ? "dug" : held ? "holds" : safe ? "would" : left !== null ? "less" : "open"} data-over={sign.on.block} aria-hidden="true" style={{ ...place(cellAt(props.course, sign.on.block)), boxSizing: "border-box", borderRadius: 6, boxShadow: dug ? `0 0 0 ${rim}px ${ink}` : `0 0 0 ${rim}px ${ink}, 0 0 ${glow}px ${glow / 2}px ${INK.amber}`, ...(left !== null && !held ? { outline: `${rim}px dashed ${INK.coal}` } : {}), zIndex: phone ? OVER_HAND : 3, pointerEvents: "none" }}>
      {sign.n !== undefined && lostBy(sign) !== 0 && <FootTag sign={safe ? { ...sign, kind: "holds" } : left === null ? sign : { ...sign, n: left }} says={props.says([sign])} struck={safe} phone={phone} k={phone ? 0.95 : 0.8} style={{ position: "absolute", left: "50%", bottom: 0, transform: `translate(-50%, ${down}%)` }} />}
    </span>
  );
}
/** The dark a foot throws on a block, down from above; none on a card, whose words are read there. */
const SHADE = `linear-gradient(${INK.coal}, transparent 78%)`;
/**
 * A block in the shadow of The King's house (2026-12-24), with what the foot strikes for at its foot, struck out in her
 * green where a wall there holds it. The number stands over a card held there, as a step's does (`Spared`). While the house
 * lies, the block it kicks has the same in full, and the two of its next step as an outline only (2026-12-24, as asked),
 * broken as all is that is not yet. On a short course one block may be both: what comes first is what it shows.
 */
function Foot(props: { readonly at: number; readonly signs: readonly Sign[]; readonly says: Says; readonly thing: Bearer | undefined; readonly held: boolean; readonly course: CourseBox; readonly phone: boolean; readonly slides: boolean }) {
  const { signs, phone } = props, now = signs.find((s) => s.kind === "stomps" || s.kind === "kicks"), next = now !== undefined || signs.some((s) => s.kind === "shaded") ? undefined : signs.find((s) => s.kind === "foot-next"), falls = now ?? next, holds = signs.some((s) => s.kind === "trips"), cell = place(cellAt(props.course, props.at));
  // Over a thing that stands it lies under that thing's marks (course.tsx `Built`): how much of a wall is left there is what she reads.
  const laid = props.thing !== undefined && !props.thing.stands;
  return (
    <>
      <span data-foot={next !== undefined ? "next" : holds ? "held" : "falls"} data-over={props.at} aria-hidden="true" style={{ ...cell, boxSizing: "border-box", borderRadius: 6, ...(laid || next !== undefined ? {} : { background: SHADE }), ...(next !== undefined ? { outline: `${phone ? 2 : 4}px dashed ${INK.coal}` } : { boxShadow: `0 0 0 ${phone ? 2 : 4}px ${holds ? INK.moss : INK.coal}` }), ...(props.thing?.stands === true ? {} : { zIndex: 3 }), pointerEvents: "none" }} />
      {falls !== undefined && (
        <span aria-hidden="true" style={{ ...cell, zIndex: props.held ? "calc(var(--z-flight) + 1)" : phone ? OVER_HAND : 3, pointerEvents: "none" }}>
          <FootTag sign={holds ? { ...falls, kind: "trips" } : falls} says={props.says(signs.filter((s) => s.kind === (holds ? "trips" : falls.kind)))} struck={holds} phone={phone} k={phone ? 0.95 : 0.8} style={{ position: "absolute", left: "50%", bottom: 0, transform: `translate(-50%, ${hangs(phone, props.slides) * 100}%)` }} />
        </span>
      )}
    </>
  );
}

/**
 * A step of the Mason's with a card of hers over it: what he would have trodden it for, struck out in her green, at the
 * foot of the block as a slab's is, over the card in her hand while it is held there (2026-12-23, as asked: "It must be SEEN on turn three that a card on
 * a step breaks it: the step's sign, what it does to him or to the blow"). A desk's card in the air covers the block's foot,
 * and the sign its words, so there the card wears it (`sparedBy`, 2026-12-24).
 */
const Spared = (props: { readonly at: number; readonly sign: Sign; readonly says: Says; readonly course: CourseBox; readonly phone: boolean; readonly slides: boolean }) => (
  <span data-spared={props.at} aria-hidden="true" style={{ ...place(cellAt(props.course, props.at)), zIndex: "calc(var(--z-flight) + 1)", pointerEvents: "none" }}>
    <FootTag sign={props.sign} says={props.says([props.sign])} n={String(props.sign.n)} struck phone={props.phone} k={props.phone ? 0.95 : 0.8} style={{ position: "absolute", left: "50%", bottom: 0, transform: `translate(-50%, ${hangs(props.phone, props.slides) * 100}%)` }} />
  </span>
);

/** The steps of the Mason's that a card breaks on the blocks it lies on. */
export const sparedBy = (on: SignsOn, b: Bearer): readonly Sign[] => signsAt(on, b.at, b.uid, b.width).filter(spared);

/** The card picked up out of her hand: what it would leave of The King's blow for her on the block it comes up through, "other" for one that holds none of it; null with none. */
export type Picked = { readonly left: number } | "other" | null;
/** What comes up through a block, The King's blow or a Great Digger: a rim round it and the blow's number at its foot. */
const ON_SLAB: ReadonlySet<SignKind> = new Set<SignKind>(["heaves", "holds", "bursts", "erupts"]);

/** What a foot of The King's house does on a block. */
const ON_FOOT: ReadonlySet<SignKind> = new Set<SignKind>(["shaded", "stomps", "kicks", "trips", "foot-next"]);

/** A thing the course holds that may wear a mark: its uid, its first block, its width, and whether it stands there already. `ore`: the seam's count stands at its foot's right. */
export type Bearer = { readonly uid: number; readonly at: number; readonly width: number; readonly stands: boolean; readonly ore?: true; /** What a foe stops of it is struck through on it (course.tsx `stoppedOn`). */ readonly struck?: true };
/** What the stroke on it says. */
const STRUCK: ReadonlySet<SignKind> = new Set<SignKind>(["sticks", "stops", "breaks"]);
/** The one mark a thing wears, its own and those of the blocks it lies on, the worst of them; null for none. */
export type Worn = { readonly sign: Sign; readonly n: string | undefined };
export function wornBy(on: SignsOn, b: Bearer, /** It is held in the air, where the stroke alone is not enough: it wears what stops it, but for the stone it breaks, which is hers to win. */ air = false): Worn | null {
  const signs = signsAt(on, b.at, b.uid, b.width).filter((s) => b.struck !== true || !STRUCK.has(s.kind) || (air && s.kind !== "breaks"));
  const sign = tagOf(signs);
  return sign === null ? null : { sign, n: sign.kind === "splits" ? `${SPLITS}/${SPLITS}` : blowsOf(sign, signs) };
}
/** What comes up at her from under a wall, a mark for each (2026-12-23: the block said the Miner's 18 and not the 28 of the Hound that goes in after him). */
export const wornUnder = (on: SignsOn, b: Bearer): readonly Sign[] => signsAt(on, b.at, b.uid, b.width).filter((s) => (s.kind === "pick" || s.kind === "bite") && !metWhole(s));
/** How wide a phone's mark stands at scale 1. */
export function wornWidth(w: Worn): number {
  const n = w.n ?? numberOf(w.sign);
  const t = TAG.phone;
  return Math.max(t.h, 2 * (1.5 + t.pad) + t.glyph + (n === null ? 0 : 3 + String(n).length * 0.62 * t.px));
}

/** How far down a laid card its mark stands, as a share of its height: under its name, over its numbers. */
export const LAID_BAND = 0.26;

/**
 * Where a thing's mark stands. On a laid card it takes the band of the card's own picture, between its name and its
 * numbers; on a thing that stands, its foot, below its chips; on a bare block its middle. On a phone a laid card's
 * foot, and over a thing that stands, whose chips fill it, the row above; where that row has marks of its own, the mark
 * is one of them (course.tsx).
 */
export function tagBox(cell: Rect, on: "laid" | "stands" | "bare", phone: boolean): Rect {
  const h = phone ? TAG.phone.h : TAG.desk.h * Math.min(1, cell.h / 152);
  const mid = (y: number): Rect => ({ x: cell.x, y: Math.round(y), w: cell.w, h });
  if (phone) return on === "laid" ? mid(cell.y + cell.h - h - 1) : on === "stands" ? mid(cell.y - h + 2) : mid(cell.y + (cell.h - h) / 2);
  return on === "laid" ? mid(cell.y + cell.h * LAID_BAND) : on === "stands" ? mid(cell.y + cell.h - h - 10) : mid(cell.y + cell.h - cell.w / 2 - h / 2);
}

/** Where the marks of a hole under a wall stand: at the foot of its cell, under the hole. A course that slides is cut there. */
const underBox = (cell: Rect, phone: boolean, slides: boolean): Rect => {
  const h = phone ? TAG.phone.h : TAG.desk.h * Math.min(1, cell.h / 152);
  return { x: cell.x, y: Math.round(cell.y + cell.h - h * (slides ? 1 : phone ? .55 : .9)), w: cell.w, h };
};

/** The room the seam's count takes at the foot of a thing that stands on its face, on the desk. */
const ORE_ROOM = 38;

/** The part of a block's width left of a man who stands on it. */
const BESIDE_MAN = .56;
const manAt = (on: SignsOn, b: Bearer): boolean => b.width === 1 && on.block.get(b.at)?.some((s) => s.kind === "trodden" || s.kind === "steps") === true;

/** The marks over the course: one a thing, one a bare block, the frost round the blocks it takes, and the line under a stretch. */
export function SignMarks(props: { readonly on: SignsOn; readonly names: Names; readonly course: CourseBox; readonly bearers: readonly Bearer[]; readonly phone: boolean; readonly slides?: boolean; /** The card held in the air, which wears its mark itself (course.tsx `HeldMark`). */ readonly air?: number | null; /** The things whose mark stands in the row of marks over them. */ readonly inRow?: ReadonlySet<number>; /** The blocks a foe comes up from under the wall of (foe-things.tsx `holesIn`). */ readonly holes?: ReadonlySet<number>; readonly picked?: Picked }): ReactNode {
  const { on, course, phone } = props;
  const slides = props.slides === true;
  const says: Says = (signs) => ((props.picked ?? null) === null ? signsListed(signs, props.names) : null);
  const k = phone ? 1 : Math.min(1, course.cell / 152);
  // Two Lake Eels run the same stretch: one line, with the number of each.
  const runs = new Map<string, readonly Sign[]>();
  for (const s of on.range) if (s.kind === "stretch") runs.set(String(spanOf(s)), [...(runs.get(String(spanOf(s))) ?? []), s]);
  const under = new Map<number, Bearer>();
  for (const b of props.bearers) for (let i = 0; i < b.width; i++) under.set(b.at + i, b);
  const tags: { readonly key: string; readonly sign: Sign; readonly n?: string | undefined; readonly r: Rect }[] = [];
  const holes = props.bearers.filter((b) => b.stands && props.holes?.has(b.at) === true);
  for (const b of props.bearers) {
    if (holes.includes(b) || b.uid === props.air) continue;
    const worn = props.inRow?.has(b.uid) === true ? null : wornBy(on, b);
    const whole = cellAt(course, b.at, b.width);
    // On a phone the 0 of a card spent on a step stands clear above what she is spared.
    // With a card picked up the number of what comes up through the block stands within it, so on the desk the mark of what stands there goes above that (2026-12-23: the Great Digger's blow lay under the mark of the wall he throws down).
    const over = !phone && b.stands && props.picked != null && signsAt(on, b.at, b.uid, b.width).some((s) => ON_SLAB.has(s.kind) && s.n !== undefined);
    const cell = over ? { ...whole, h: whole.h - TAG.desk.h * .8 * 1.08 + 6 } : phone && signsAt(on, b.at, b.uid, b.width).some(spared) ? { ...whole, h: whole.h + 1 - TAG.phone.h * .95 * (1 - hangs(phone, slides)) } : whole;
    if (worn !== null) tags.push({ key: `on-${b.uid}`, ...worn, r: tagBox(b.ore === true && !phone ? { ...cell, w: cell.w - ORE_ROOM } : !phone && manAt(on, b) ? { ...cell, w: cell.w * BESIDE_MAN } : cell, b.stands ? "stands" : "laid", phone) });
  }
  for (const [at, signs] of on.block) {
    const sign = under.has(at) ? null : tagOf(signs);
    if (sign !== null) tags.push({ key: `block-${at}`, sign, n: blowsOf(sign, signs), r: tagBox(cellAt(course, at), "bare", phone) });
  }
  /** What The King's staff does on a block, one mark a block: what comes up at her, before what something there holds of it. */
  const onSlab = (signs: readonly Sign[]): readonly Sign[] => {
    const his = signs.filter((s) => ON_SLAB.has(s.kind));
    return his.some((s) => s.kind === "heaves") ? his.filter((s) => s.kind !== "holds") : his;
  };
  return (
    <>
      {/* A thing that stands under a shield, or where a man of the King's stands or will step (2026-12-23, as asked: "what lies there plainly stilled"), under the stroke a laid card wears itself. */}
      {props.bearers.filter((b) => b.stands && b.struck === true).map((b) => {
        const cell = cellAt(course, b.at, b.width), h = Math.min(cell.w, cell.h);
        return <span key={`stopped-${b.uid}`} data-stands-stopped={b.uid} aria-hidden="true" style={{ ...place({ ...cell, y: cell.y + cell.h - h, h }), overflow: "hidden", zIndex: 3, pointerEvents: "none" }} />;
      })}
      {[...on.block].filter(([, signs]) => signs.some((s) => s.kind === "frost")).map(([at]) => (
        <Rime key={`frost-${at}`} cell={cellAt(course, at)} phone={phone} />
      ))}
      {[...on.block].flatMap(([at, signs]) => onSlab(signs).map((s) => <Slab key={`slab-${at}-${s.foe}`} sign={s} says={says} picked={props.picked ?? null} course={course} phone={phone} slides={slides} />))}
      {[...on.block].filter(([, signs]) => signs.some((s) => ON_FOOT.has(s.kind))).map(([at, signs]) => <Foot key={`foot-${at}`} at={at} signs={signs} says={says} thing={under.get(at)} held={props.picked != null} course={course} phone={phone} slides={slides} />)}
      {[...on.block].flatMap(([at, signs]) => (!phone && props.air != null && under.get(at)?.uid === props.air ? [] : signs.filter(spared)).map((s) => <Spared key={`spared-${at}`} at={at} sign={s} says={says} course={course} phone={phone} slides={slides} />))}
      {[...runs].map(([key, signs]) => <Stretch key={`stretch-${key}`} signs={signs} says={says} course={course} phone={phone} slides={slides} />)}
      {on.range.map((s) => (s.kind === "turns" || s.kind === "lowers" ? <Turning key={`${s.kind}-${s.foe}`} sign={s} says={says} course={course} phone={phone} slides={slides} /> : null))}
      {holes.map((b) => (
        <span key={`hole-${b.uid}`} style={{ ...place(underBox(cellAt(course, b.at, b.width), phone, slides)), display: "flex", justifyContent: "center", alignItems: "center", gap: phone ? 1 : 3 * k, zIndex: phone ? OVER_HAND : 4, pointerEvents: "none" }}>
          {wornUnder(on, b).map((s, i) => <FootTag key={i} sign={s} says={says([s])} phone={phone} k={phone ? 0.95 : k} />)}
        </span>
      ))}
      {tags.map((t) => (
        <span key={t.key} style={{ ...place(t.r), display: "grid", placeItems: "center", zIndex: 4, pointerEvents: "none" }}>
          <SignTag sign={t.sign} n={t.n} phone={phone} k={k} />
        </span>
      ))}
    </>
  );
}
