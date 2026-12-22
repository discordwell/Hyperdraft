// What the fight's page and its stage read off the model (the T7 fight unit, round 1, 2026-12-20): where each part of
// the fight stands in the design box, for the desk form and the phone form (`layoutOf`, shape.tsx `FightLayout`); the
// figures the stage stands (`sceneOf`, by shape.tsx `FIG` ids); each figure's plate, statuses and intent as the shell's
// parts draw them; and the hand as the replay has folded it. One layout for the stage and the page, so a plate always
// stands under its figure.
//
// The layout is the packet's (docs/yard/pelagic/style/packet-lime-mat.md, section 3): the gang on the left of a lit
// pool, Maren nearest and her floor of two rows behind her, the hunt on the right, the fall between the sides; the
// hand flat along the bottom; the sources, the mana, the ink and END TURN at the lower right. On a phone held
// on its side the right column becomes a rail beside the stage and the hand, so every control keeps a finger's size.

import type { CardFaceView, EncounterView, EnemyView, IntentView, Observation, PartView, Statuses } from "../../../packages/core/src/index.ts";
import type { DesignBox, Intent, IntentChip, PlateModel, Point, Rect, StageFigure, StageScene, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import type { HandSlot } from "../../../packages/shell/src/ui/hand.ts";
import { handRow } from "../../../packages/shell/src/ui/hand.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../content/index.ts";
import { STATUS } from "../content/keys.ts";
import { TERM, terms } from "../content/terms.ts";
import { foeOf } from "../mechanics/fall/data.ts";
import type { KinView } from "../mechanics/fall/observe.ts";
import { bodyWord, plateOf } from "../mechanics/fall/observe.ts";
import { EAT_GONE, eatShown } from "../mechanics/fall/words.ts";
import { fitRow, widthAt } from "../skin/theatre.ts";
import { figureOf } from "./art.tsx";
import { BAR_H, barHeight } from "./bar.tsx";
import { BodyNumbers, LifeNumbers, bodyLine, bodySize, creatureChips, kinLine } from "./body.tsx";
import type { Depth, FallView, FightLayout, FollowerView, Model, Standing, StrikeRef } from "./shape.tsx";
import { ART, DEPTH_OF_ACT, FIG, THING, VALUE, mechOf, pageObs } from "./shape.tsx";

// ---- the layout ---------------------------------------------------------------------------------------------------------

/**
 * The parts' sizes by form, in design px. `plate` is each plate's wanted width and `least` the narrowest it is drawn
 * where the floor is crowded (a finger's on a phone); `slot` the most of the stage's width one figure's place takes,
 * so a few figures keep to their side as the packet lays them. `end` is END TURN's shell (L61). On a phone the hand's
 * card is sized by the box's height (`phoneCard`).
 */
const SIZES = {
  desk: { band: 200, left: 100, right: 352, card: { w: 120, h: 170 }, gap: 10, least: 5, plate: { hero: 156, hunter: 164, kin: 116, follower: 92, least: 60 }, slot: { hero: 0.27, hunter: 0.24, kin: 0.11, follower: 0.09 }, plateH: 54, toggle: 56, end: { w: 132, h: 120 }, strip: 40, fall: { w: 92, h: 64 }, lift: 0.17, undo: { w: 100, h: 40 } },
  phone: { band: 112, left: 0, right: 120, card: { w: 84, h: 104 }, gap: 4, least: 3, plate: { hero: 96, hunter: 96, kin: 64, follower: 56, least: PHONE.tap }, slot: { hero: 0.2, hunter: 0.22, kin: 0.12, follower: 0.1 }, plateH: PHONE.tap + 6, toggle: 46, end: { w: 108, h: 64 }, strip: PHONE.tap, fall: { w: 64, h: PHONE.tap }, lift: 0.15, undo: { w: 108, h: PHONE.tap } },
} as const;

/**
 * A hand card's size on a phone, by the box's height: as tall as leaves the stage room for its figures, and wide enough
 * for most names at the title's least size beside the cost's marks (at 80 "Rockfish" was cut on every phone face, the
 * slice's fixer, 2026-12-20). On a phone a card rests as its spine, its cost and its name; its rules are read on its
 * whole face, raised by a tap (fight.tsx `Peek`).
 */
export function phoneCard(h: number): { readonly w: number; readonly h: number } {
  return { w: 110, h: Math.round(Math.min(112, Math.max(96, h * 0.29))) };
}

/**
 * Each letter's width at the title's least size (11 px), in px, as the face draws a name (its display face, bold capitals):
 * the widths a sans-serif bold capital takes, held to the words the slice's fixer measured on the page ("Bosun" and
 * "Moray", 41 px each). One width for every letter (8.4 px, the widest's) read a narrow name as wide as a wide one (the
 * slice's p1 fixer, 2026-12-20). A fanned spine's step is still narrower than a cost and a long name: Rockfish shows no
 * name there, on a phone or a desk (open in the p1 fixer's report).
 */
const LETTER_EM: Readonly<Record<string, number>> = {
  I: 0.3, J: 0.55, F: 0.62, L: 0.6, T: 0.66, E: 0.65, S: 0.67, Z: 0.65, P: 0.7, B: 0.7, R: 0.72, K: 0.72, X: 0.7, Y: 0.68,
  A: 0.72, C: 0.72, V: 0.7, G: 0.77, D: 0.77, H: 0.77, N: 0.78, O: 0.79, Q: 0.79, U: 0.76, M: 0.92, W: 1.0, "'": 0.25, "-": 0.4,
};
/** A word's width at the title's least size, with a twentieth to spare; a letter the table lacks takes the widest's room. */
export function wordWidth(word: string): number {
  return 1.05 * 11 * [...word.toUpperCase()].reduce((a, ch) => a + (LETTER_EM[ch] ?? 0.76), 0);
}
/** A face's edge as the shell's Card pads it: narrower under 136 px (Card.tsx `NARROW_UNDER`). */
const facePad = (w: number): number => (w < 136 ? 5 : 7);

/**
 * How much of a spine to keep its name in sight across (the shell's Card `inSight`): all it shows where its widest word
 * fits there beside the cost at the title's least size, else none, the name left to the peek (the slice's fixer,
 * 2026-12-20: "Rockfish" was cut on fanned spines at 1024 by 768 and on every phone face).
 */
export function nameInSight(title: string, costW: number, inSight: number, w: number): number {
  const widest = Math.max(...title.split(/\s+/).map(wordWidth));
  const room = inSight - facePad(w) - (costW > 0 ? costW + 5 : 0) - 4;
  return widest + 2 <= room ? inSight : 0;
}

/** The figures' heights as shares of the box's height (the tallest stands past half the figure band at every size, L57-figure-size). */
const TALL = { hero: 0.3, follower: 0.17, kin: 0.16, hunter: 0.27, boss: 0.31 } as const;

/**
 * The least of the stage's width Maren's place keeps however many followers crowd her side, in her own heights. The
 * stage fits each figure into the room its neighbours on its ground and the stage's edge leave it (skin/theatre.ts
 * `fitRow`), so a place shrunk for her followers drew her under half the figure band (the slice's fixer, 2026-12-20:
 * 140 px, 18.2% of a 1024x768 screen, screen.figure-size). Kept in her heights, not the stage's width, a wide screen
 * leaves her followers their room.
 */
const KEEP = 1.3;

/** The form a box is laid out for. */
export const formOf = (box: DesignBox): "desk" | "phone" => (box.form === "phone" ? "phone" : "desk");

/** The sizes the layout of a box uses: the cards', the plates', the controls'. */
export function sizesOf(box: DesignBox) {
  const z = SIZES[formOf(box)];
  if (box.form !== "phone") return z;
  const card = phoneCard(box.size.h);
  return { ...z, card, band: card.h + 8 };
}

/** One figure's place along its side: the plate it wants and the least it may be drawn, and the most of the side it takes. */
type Want = { readonly w: number; readonly least: number; readonly slot: number };

/**
 * Places along a side of the stage, from its outer edge inward (`dir` 1 from `from` rightward, -1 from `to` leftward):
 * each figure's slot (its centre) and its plate's width, the plate never wider than its slot leaves (`gap` between
 * plates), so no plate covers another however many stand. Slots take their most while the side has room; past that
 * each shrinks by one share down to its least plate's room; past that too (more figures than a phone's side holds at a
 * finger's width each), all shrink alike.
 */
export function placesAlong(from: number, to: number, wants: readonly Want[], gap: number, dir: 1 | -1): readonly { readonly cx: number; readonly w: number }[] {
  const room = Math.max(0, to - from);
  const most = wants.map((x) => Math.max(x.slot, x.w + gap));
  const least = wants.map((x) => x.least + gap);
  const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  const at = (k: number) => most.map((m, i) => Math.max(least[i]!, m * k));
  let slots: readonly number[];
  if (sum(most) <= room) slots = most;
  else if (sum(least) <= room) {
    // The one share k that fills the side, each slot no smaller than its least: found by halving.
    let lo = 0;
    let hi = 1;
    for (let n = 0; n < 30; n++) {
      const k = (lo + hi) / 2;
      if (sum(at(k)) > room) hi = k;
      else lo = k;
    }
    slots = at(lo);
  } else slots = least.map((x) => (x * room) / sum(least));
  let edge = dir === 1 ? from : to;
  return wants.map((x, i) => {
    const s = slots[i]!;
    const cx = edge + (dir * s) / 2;
    edge += dir * s;
    return { cx: Math.round(cx), w: Math.max(0, Math.floor(Math.min(x.w, s - gap))) };
  });
}

/**
 * Where the fall stands between the two sides, as the room each side wants moves it: the middle at a share of the stage
 * by default, moved toward the side with room to spare when the other's plates do not fit.
 */
function fallCentre(stage: Rect, edge: number, fallW: number, gap: number, left: readonly Want[], right: readonly Want[]): number {
  const need = (ws: readonly Want[], k: "w" | "least") => ws.reduce((a, x) => a + x[k] + gap, 0);
  const from = stage.x + edge;
  const to = stage.x + stage.w - edge;
  let c = stage.x + stage.w * 0.52;
  const lRoom = () => c - fallW / 2 - gap - from;
  const rRoom = () => to - (c + fallW / 2 + gap);
  // First each side's wanted plates, taking only what the other side does not want; then its least, taking what the
  // other side can give past its own least.
  for (const k of ["w", "least"] as const) {
    const short = need(right, k) - rRoom();
    const spare = lRoom() - need(left, k);
    if (short > 0 && spare > 0) c -= Math.min(short, spare);
    const shortL = need(left, k) - lRoom();
    const spareR = rRoom() - need(right, k);
    if (shortL > 0 && spareR > 0) c += Math.min(shortL, spareR);
  }
  return Math.round(c);
}

/**
 * The least width a kin's plate needs on a desk to hold the shell's health row whole (packages/shell/src/ui/plate:
 * the numbers at 22 px, a gap, the bar's least 36 px, the plate's padding): under it the bar ran out of the plate and
 * over the next plate's numbers ("2/2" read "?/2", the slice's p1 fixer, 2026-12-20).
 */
export const KIN_PLATE_NEED = 90;

/**
 * The kin's plates in a crowd on a desk, or null where every kin's slot holds its plate's need on the one line: the far
 * kin (every other one, standing on the far ground) take a line of their own just over the plate line, so each plate on
 * a line has the room of two slots and holds its health row whole. Each plate stays centred under its figure, keeps
 * clear of its neighbours on its line, of the stage's edge and of the fall. The hunt stands over both lines (`layoutOf`
 * lifts its grounds), so no plate covers a figure: on a line under the far kin's feet, the far plates stood over the
 * near squids, which showed only their tails (T7 r2's looker-screen, the first fight's crowd at 1024x768). A phone's
 * stage is too low for a second line, and its plates are a finger's size already.
 */
function crowdedKin(form: "desk" | "phone", stage: Rect, rights: readonly { readonly cx: number; readonly w: number }[], at: { readonly upper: number; readonly plateY: number; readonly plateH: number; readonly gap: number; readonly edge: number; readonly from: number; readonly want: number }): Rect[] | null {
  const kin = rights.slice(1);
  const upper = at.upper;
  if (form !== "desk" || kin.every((r) => r.w >= KIN_PLATE_NEED) || upper < stage.y + stage.h / 2) return null;
  const to = stage.x + stage.w - at.edge;
  // The lines: the hunter and the near kin (odd places) below; the far kin (even places) above.
  const lineOf = (i: number): number => (i === 0 ? 0 : (i - 1) % 2 === 0 ? 1 : 0);
  return kin.map((r, k) => {
    const i = k + 1;
    // A neighbour on the line: the hunter's plate is its own width; two kin share the room between them.
    const same = rights.flatMap((q, j) => (j !== i && lineOf(j) === lineOf(i) ? [{ cx: q.cx, half: j === 0 ? q.w / 2 : null }] : []));
    const bound = (q: { readonly cx: number; readonly half: number | null }, side: 1 | -1): number => (q.half === null ? (q.cx + r.cx) / 2 : q.cx - side * q.half) - side * (at.gap / 2);
    const left = Math.max(at.from, ...same.filter((q) => q.cx < r.cx).map((q) => bound(q, -1)));
    const right = Math.min(to, ...same.filter((q) => q.cx > r.cx).map((q) => bound(q, 1)));
    // Centred under its figure where its room allows, else moved inside its room (the innermost kin's beside the fall).
    const w = Math.max(0, Math.floor(Math.min(at.want, right - left)));
    const x = Math.round(Math.max(left, Math.min(right - w, r.cx - w / 2)));
    return { x, y: lineOf(i) === 1 ? upper : at.plateY, w, h: at.plateH };
  });
}

/**
 * The fight's layout for a box, the fall as it stands and the foes standing, the hunter first then each kin in order
 * (`foesInOrder`). `opts.window` is the part of the box the page stands in (a dressed frame's window); absent, the whole
 * box under the bar, `opts.top` high (the run bar's height, bar.tsx `barHeight`; the plain bar's by default).
 * `opts.boss`: the hunter is a boss, drawn taller.
 *
 * Every plate stands on one line along the stage's foot, each in its figure's slot, so no plate covers another however
 * many stand (the slice's fixer, 2026-12-20; L74, the verifier's crowded fight: six kin and the hunter in two rows of
 * plates, a kin's plate over the hunter's health). Maren and her followers take the left side from its edge inward,
 * each follower in the order of its place and then its row (`FallView.floor`); the hunter and its kin the right side
 * from its edge inward, the kin by their order; the fall between them. A figure stands over its plate, a far one
 * (a follower's row 1, every other kin) a little higher, so the rows keep their depth while the plates keep apart.
 */
export function layoutOf(box: DesignBox, fall: FallView, foes: readonly number[], opts: { readonly window?: Rect; readonly top?: number; readonly boss?: boolean } = {}): FightLayout {
  const form = formOf(box);
  const z = sizesOf(box);
  const { w: W, h: H } = box.size;
  const top = opts.top ?? (form === "phone" ? PHONE.bar : BAR_H);
  const win: Rect = opts.window ?? { x: 0, y: top, w: W, h: H - top };
  const bandTop = win.y + win.h - z.band;
  // On a phone the controls stand in a rail at the right, beside the stage and the hand; on a desk, in the band.
  const stageW = form === "phone" ? win.w - z.right : win.w;
  const stage: Rect = { x: win.x, y: win.y, w: stageW, h: bandTop - win.y };
  const plateY = stage.y + stage.h - z.plateH;
  const near = plateY - 6;
  const far = near - Math.round(stage.h * z.lift);
  const tall = (share: number) => Math.round(H * share);
  const edge = form === "phone" ? 4 : 8;
  const gap = form === "phone" ? 4 : 8;
  const want = (w: number, share: number): Want => ({ w, least: Math.min(w, z.plate.least), slot: Math.round(stage.w * share) });
  // The left side: Maren, then her followers by place and row; the right side: the hunter, then each kin.
  const followers = [...fall.followers].sort((a, b) => a.place - b.place || a.row - b.row);
  const kinUids = foes.slice(1);
  const right = [want(z.plate.hunter, z.slot.hunter), ...kinUids.map(() => want(z.plate.kin, z.slot.kin))];
  const theirs = followers.map(() => want(z.plate.follower, z.slot.follower));
  // Maren keeps her place (`KEEP`) while every other plate's least still fits beside the fall, and what their least
  // leave her past that, so she never takes a finger's plate from another on a phone. It is never more than her place
  // at its most: more, a follower joining sent her outward and the fall and the kin over, and the page rested with
  // their plates unseen (rest.spec, the slice's fixer, 2026-12-20).
  const free = stage.w - 2 * edge - (z.fall.w + 2 * gap) - [...theirs, ...right].reduce((a, x) => a + x.least + gap, 0);
  const hero = want(z.plate.hero, z.slot.hero);
  const left = [{ ...hero, least: Math.max(hero.least, Math.min(Math.round(tall(TALL.hero) * KEEP), hero.slot, free) - gap) }, ...theirs];
  const fallX = fallCentre(stage, edge, z.fall.w, gap, left, right);
  // The plate line keeps the fall's width clear while the plates' least leaves it room; the fall stands over the line,
  // so in a fight past that the plates take its room under it.
  const leastAll = [...left, ...right].reduce((a, x) => a + x.least + gap, 0);
  const half = Math.max(0, Math.min(z.fall.w / 2 + gap, (stage.w - 2 * edge - leastAll) / 2));
  const lefts = placesAlong(stage.x + edge, fallX - half, left, gap, 1);
  const rights = placesAlong(fallX + half, stage.x + stage.w - edge, right, gap, -1);
  const plateAt = (p: { readonly cx: number; readonly w: number }, y = plateY): Rect => ({ x: Math.round(p.cx - p.w / 2), y, w: p.w, h: z.plateH });
  const crowded = crowdedKin(form, stage, rights, { upper: plateY - z.plateH - gap, plateY, plateH: z.plateH, gap, edge, from: fallX + z.fall.w / 2 + gap, want: z.plate.kin });
  const kinPlates = crowded ?? kinUids.map((_, i) => plateAt(rights[i + 1]!));
  // The hunt's grounds: Maren's, or, in a crowd, lifted over the far kin's line of plates.
  const huntNear = crowded === null ? near : plateY - z.plateH - gap - 6;
  const huntFar = huntNear - (near - far);
  // Each follower's figure over its plate, at its row's ground; every place the floor has, a place to stand (an empty
  // one beside Maren, where no follower stands to be drawn).
  const perRow = Math.max(1, Math.ceil(fall.floor / 2));
  const placeW = (slotW: number) => Math.round(Math.min(stage.w * 0.085, Math.max(z.plate.least, slotW)));
  const h = tall(TALL.follower);
  const floorPlates: Record<number, Rect> = {};
  const floor = [0, 1].map((row) =>
    Array.from({ length: perRow }, (_, place) => {
      const i = followers.findIndex((f) => f.row === row && f.place === place);
      const p = i < 0 ? lefts[0]! : lefts[i + 1]!;
      const ground = row === 0 ? near : far;
      const w = placeW(p.w);
      return { x: p.cx - w / 2, y: ground - h, w, h };
    }),
  );
  followers.forEach((f, i) => (floorPlates[f.id] = plateAt(lefts[i + 1]!)));
  const standing = (feet: Point, height: number): Standing => ({ feet, height, w: Math.round(height * 0.6) });
  const kin = kinUids.map((_, i) => standing({ x: rights[i + 1]!.cx, y: i % 2 === 0 ? huntFar : huntNear }, tall(TALL.kin)));
  const right0 = form === "phone" ? { x: win.x + win.w - z.right, y: win.y, w: z.right, h: win.h } : { x: win.x + win.w - z.right, y: bandTop, w: z.right, h: win.y + win.h - bandTop };
  const pad = form === "phone" ? 6 : 12;
  // On a desk UNDO stands at the strip's right end, over END TURN (2026-12-21, the owner's undo), the strip beside it.
  const outcome: Rect = { x: right0.x + pad, y: right0.y + pad, w: right0.w - 2 * pad - (form === "phone" ? 0 : z.undo.w + 8), h: z.strip };
  const endTurn: Rect = { x: right0.x + right0.w - pad - z.end.w, y: right0.y + right0.h - pad - z.end.h, w: z.end.w, h: z.end.h };
  // A desk's column under the outcome: the sources over the mana, the ink, then END TURN's shell. A phone's rail, top to
  // bottom: the outcome, the sources and the mana, the ink, END TURN.
  const ink: Rect =
    form === "phone"
      ? { x: right0.x + pad, y: endTurn.y - pad - z.toggle, w: z.toggle, h: z.toggle }
      : { x: endTurn.x - pad - z.toggle, y: outcome.y + outcome.h + pad, w: z.toggle, h: z.toggle };
  // UNDO where the turn is planned (2026-12-21, the owner's undo): on a desk over END TURN, at the outcome strip's right
  // end, its right edge END TURN's; on a phone in the rail, over the ink, as wide as the rail. A desk's hand keeps its
  // width: at 1024 by 768 a column of its own took the room a hand of three rests whole in.
  const undo: Rect =
    form === "phone"
      ? { x: right0.x + pad, y: ink.y - pad - z.undo.h, w: right0.w - 2 * pad, h: z.undo.h }
      : { x: endTurn.x + endTurn.w - z.undo.w, y: outcome.y, w: z.undo.w, h: z.undo.h };
  const sources: Rect =
    form === "phone"
      ? { x: right0.x + pad, y: outcome.y + outcome.h + pad, w: right0.w - 2 * pad, h: undo.y - pad - (outcome.y + outcome.h + pad) }
      : { x: right0.x + pad, y: outcome.y + outcome.h + pad, w: ink.x - pad - (right0.x + pad), h: right0.y + right0.h - pad - (outcome.y + outcome.h + pad) };
  const handX = win.x + z.left;
  const handW = (form === "phone" ? stage.w : win.w - z.right) - z.left - (form === "phone" ? 8 : 0);
  return {
    stage,
    hero: standing({ x: lefts[0]!.cx, y: near }, tall(TALL.hero)),
    floor,
    hunter: standing({ x: rights[0]!.cx, y: huntNear }, tall(opts.boss === true ? TALL.boss : TALL.hunter)),
    kin,
    plates: { hero: plateAt(lefts[0]!), hunter: plateAt(rights[0]!), kin: kinPlates, floor: floorPlates },
    fall: { x: fallX - z.fall.w / 2, y: Math.round((far + near) / 2) - z.fall.h - 6, w: z.fall.w, h: z.fall.h },
    sources,
    hand: { x: handX + (form === "phone" ? 6 : 0), y: bandTop + (form === "phone" ? 4 : 16), w: handW, h: z.card.h },
    endTurn,
    ink,
    undo,
    outcome,
    bandTop,
  };
}

/**
 * The hand's rule past its cards' size: never side by side smaller (the shell's rule 2), straight to the fan. Rule 2 lays
 * the cards at 80 px down to where they no longer fit, then the fan draws them at full size again, so widening the
 * window past that point shrank seven cards from 118 to 81 px in one step and the resize sweep failed the fight (the
 * slice's integrator, 2026-12-20, B5.13-resize). Fanned at its step, a desk hand keeps each name in sight down to the
 * narrowest box (`NAME_IN_SIGHT`), and a phone's cards are at the least that reads already.
 */
const ROW_RULE = { wholeMost: 0 } as const;

/**
 * The hand's slots for `n` cards inside the layout's hand (the shell's `handRow`: side by side while they fit, else
 * fanned). The row keeps `least` slots, so the cards keep their places as they are played and as the window is
 * resized; a card no card of the hand lies over, or only over its frame and its edge (two `facePad`s), rests whole: a
 * hand of three at 1024x768 rested as three spines 113 px apart, no picture and no rule on any, though nothing hid them
 * (T7 r2's looker-screen). Fewer slots where fewer fit moved every card 64 px as the window crossed that width (the
 * resize sweep).
 */
export function slotsOf(box: DesignBox, l: FightLayout, n: number): readonly HandSlot[] {
  const z = sizesOf(box);
  const laid = handRow(n, l.hand.w, z.card, z.gap, z.least, ROW_RULE);
  const row = laid.map((s, i) => {
    const next = i + 1 < n ? laid[i + 1] : undefined;
    const under = next === undefined ? 0 : s.x + s.w - next.x;
    return s.spine && under <= 2 * facePad(s.w) ? { ...s, spine: false, inSight: s.w } : s;
  });
  // On a phone a fan never shows a finger less than a tap of a card (LN4011): past that the cards keep a tap's step and
  // the hand scrolls along (fight.tsx).
  const step = PHONE.tap + 2;
  if (box.form !== "phone" || row.length < 2 || row[1]!.x - row[0]!.x >= step) return row;
  return row.map((s, i) => ({ ...s, x: i * step, y: 0, w: z.card.w, h: z.card.h, inSight: i < row.length - 1 ? step : z.card.w }));
}

/** Where a figure's intent stands: centred over its head. */
export const intentAt = (feet: Point, height: number): Point => ({ x: feet.x, y: feet.y - height - 6 });

/** A figure's box on the stage, its feet to its head, `w` wide: where a card dropped on it lands, down to its plate. */
export function figureRect(feet: Point, height: number, w: number, plate: Rect): Rect {
  const top = feet.y - height;
  return { x: Math.min(plate.x, feet.x - w / 2), y: top, w: Math.max(plate.w, w), h: plate.y + plate.h - top };
}

// ---- the foes ---------------------------------------------------------------------------------------------------------

/** Whether a foe is a boss (core EnemyDef.role). */
export const isBoss = (e: Pick<EnemyView, "enemy">): boolean => game.content.enemies[e.enemy]?.role === "boss";

/** Whether a foe is the hunt's hunter (its fall data's role), not a kin. */
export const isHunter = (e: Pick<EnemyView, "enemy">): boolean => foeOf(game, e.enemy)?.role === "hunter";

/** The shown strike a guard stands against, by the foe that makes it: the hunter's `h`, else the kin's uid. */
export const strikeOf = (e: Pick<EnemyView, "enemy" | "uid">): StrikeRef => (isHunter(e) ? "h" : (e.uid as number));

/** The foes standing, the hunter first, then each kin in the order the engine lists them. */
export function foesInOrder(enemies: readonly EnemyView[]): readonly EnemyView[] {
  return [...enemies.filter(isHunter), ...enemies.filter((e) => !isHunter(e))];
}

/** The encounter of an observation, or null off a fight. */
export function encounterOf(o: Observation | null): EncounterView | null {
  return o !== null && o.screen.view === "encounter" ? o.screen : null;
}

/** The foes the page draws: the presented observation's, each one the replay still shows standing, the hunter first. */
export function standingFoes(m: Pick<Model, "obs" | "shown" | "view">): readonly EnemyView[] {
  const enc = encounterOf(pageObs(m));
  const v = m.view?.encounter ?? null;
  if (enc === null || v === null) return [];
  return foesInOrder(enc.enemies.filter((e) => v.enemies.some((x) => x.uid === e.uid)));
}

/**
 * The layout of a fight page: the page's fall, its foes as the replay shows them (`foes`), and the order every foe of
 * the page's observation is placed in (`placed`, for `foePlace`). The places are laid for every foe of the observation,
 * not only those shown yet, so a figure stands where it ends while the others arrive (the slice's fixer, 2026-12-20:
 * laid for the foes shown, the hunter moved 9 px as its kin came in at a fight's start, and its plate stood ahead of it,
 * start.spec "nothing pops in").
 */
export function layoutFor(m: Pick<Model, "obs" | "shown" | "view">, box: DesignBox, window?: Rect): { readonly l: FightLayout; readonly fall: FallView; readonly foes: readonly EnemyView[]; readonly placed: readonly EnemyView[]; readonly figures: readonly StageFigure[] } | null {
  const o = pageObs(m);
  const mech = mechOf(o);
  const enc = encounterOf(o);
  if (o === null || mech === null || enc === null) return null;
  const foes = standingFoes(m);
  const placed = foesInOrder(enc.enemies);
  const boss = placed.some((e) => isHunter(e) && isBoss(e));
  const laid = layoutOf(box, mech.fall, placed.map((e) => e.uid as number), { ...(window === undefined ? {} : { window }), top: barHeight(box, o), boss });
  return { ...fitted(laid, mech.fall, placed, backdropOf(o, placed)), fall: mech.fall, foes, placed };
}

/**
 * The most of its hunter's height a kin is drawn, so the hunter that must fall reads as the hunt's leader (T7 r2's
 * looker-screen: fitted to the room the stage's edge leaves it, Pack Squid stood 80 px beside a far kin of 113, and a
 * player aimed at the big one).
 */
export const KIN_UNDER = 0.8;

/** Every figure of a fight at its place, in the stage's own box, as wanted (the layout's heights); a tapped creature of either side lies over (`turned`). */
function figuresOf(l: FightLayout, fall: FallView, placed: readonly EnemyView[]): StageFigure[] {
  const tapped = new Set(fall.kin.filter((k) => k.tapped).map((k) => k.uid));
  const local = (p: Point): Point => ({ x: p.x - l.stage.x, y: p.y - l.stage.y });
  return [
    { id: FIG.hero, art: ART.hero, faces: "right", feet: local(l.hero.feet), height: l.hero.height, weight: "medium", kind: "fighter", dark: false },
    ...fall.followers.map((f): StageFigure => {
      const p = followerPlace(l, f);
      return { id: FIG.follower(f.id), art: figureOf("follower", f.kind), faces: "right", feet: local(p.feet), height: p.height, weight: "small", kind: "fighter", dark: false, turned: f.tapped };
    }),
    ...placed.map((e): StageFigure => {
      const p = foePlace(l, placed, e.uid as number);
      return { id: FIG.foe(e.uid as number), art: figureOf("foe", e.enemy as string), faces: "left", feet: local(p.feet), height: p.height, weight: weightOf(e.enemy as string), kind: "fighter", dark: e.intentHidden === true, turned: tapped.has(e.uid as number) };
    }),
  ];
}

/**
 * The layout with each figure as the stage draws it: fitted into the room the stage's edge and its neighbours on its
 * ground leave it (skin/theatre.ts `fitRow`), each kin no taller than its hunter's `KIN_UNDER`, and as wide as its
 * drawing at that height; and the stage's figures at those sizes. One fit for the stage and the page: the stage fitted
 * the scene again on its own, and the page stood every intent, target and line on the wanted height, a head 120 px
 * over the drawn one (T7 r2's looker-screen: an intent over another foe's head, a squid's tail in its neighbour's
 * target, at 1024x768).
 */
function fitted(l: FightLayout, fall: FallView, placed: readonly EnemyView[], backdrop: string): { readonly l: FightLayout; readonly figures: readonly StageFigure[] } {
  const fit = fitRow({ rect: l.stage, backdrop, figures: figuresOf(l, fall, placed), acting: null, bandTop: l.bandTop }).figures;
  const hunter = placed.find(isHunter);
  const lead = hunter === undefined ? undefined : fit.find((f) => f.id === FIG.foe(hunter.uid as number))?.height;
  const kin = new Set(placed.filter((e) => e !== hunter).map((e) => FIG.foe(e.uid as number) as string));
  const followers = new Set(fall.followers.map((f) => FIG.follower(f.id) as string));
  // Every follower at one height, and every kin at one: the least the fit leaves any of them. A figure alone on the far
  // ground had no neighbour to fit by and stood at its whole height, a 2/2 Rockfish behind the floor 2.5 times a 4/4
  // one in front and over its plate (T7 r2's first-timer 8); so did a far kin beside the near ones.
  const least = (ids: ReadonlySet<string>): number => Math.min(...fit.filter((f) => ids.has(f.id)).map((f) => f.height));
  const kinH = Math.min(least(kin), lead === undefined ? Infinity : lead * KIN_UNDER);
  const followerH = least(followers);
  const figures = fit.map((f) => ({ ...f, height: Math.round(kin.has(f.id) ? kinH : followers.has(f.id) ? followerH : f.height) }));
  const by = new Map(figures.map((f) => [f.id as string, f]));
  const stand = (id: string, s: Standing): Standing => {
    const f = by.get(id);
    return f === undefined ? s : { feet: s.feet, height: f.height, w: Math.round(widthAt(f.art, backdrop, f.height)) };
  };
  const floor = l.floor.map((row, r) =>
    row.map((rect, place) => {
      const f = fall.followers.find((x) => x.row === r && x.place === place);
      const h = f === undefined ? undefined : by.get(FIG.follower(f.id))?.height;
      return h === undefined ? rect : { ...rect, y: rect.y + rect.h - h, h };
    }),
  );
  return {
    l: { ...l, hero: stand(FIG.hero, l.hero), floor, hunter: placed.length === 0 ? l.hunter : stand(FIG.foe(placed[0]!.uid as number), l.hunter), kin: l.kin.map((k, i) => (placed[i + 1] === undefined ? k : stand(FIG.foe(placed[i + 1]!.uid as number), k))) },
    figures,
  };
}

/** Where a foe stands in a layout, by its place among the foes in order. */
export function foePlace(l: FightLayout, foes: readonly EnemyView[], uid: number): Standing {
  const i = foes.findIndex((e) => (e.uid as number) === uid);
  return i <= 0 ? l.hunter : (l.kin[i - 1] ?? l.hunter);
}

/** Where a follower stands: its row and place on the floor. */
export function followerPlace(l: FightLayout, f: Pick<FollowerView, "row" | "place">): { readonly feet: Point; readonly height: number } {
  const r = l.floor[f.row]?.[f.place] ?? l.floor[0]![0]!;
  return { feet: { x: r.x + r.w / 2, y: r.y + r.h }, height: r.h };
}

/** How heavy a foe moves, by its role. */
export function weightOf(enemy: string): Weight {
  const role = game.content.enemies[enemy as keyof typeof game.content.enemies]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

/** A status's line for its tooltip: the game's own note (content statuses), else its name. */
const statusLine = (id: string): string => (game.statuses ?? []).find((d) => d.id === id)?.note ?? (game.statuses ?? []).find((d) => d.id === id)?.name ?? id;

/** The statuses a figure holds, each with its count (`screen.glyphs`): Grown, Dazzled, Grabbed, Inked, Away. */
export function statusChips(s: Statuses): StatusChip[] {
  return (Object.keys(s) as (keyof Statuses)[]).flatMap((k) => {
    const n = s[k];
    if (n === undefined || n <= 0) return [];
    const shown = game.words?.statusCounts?.[k as string];
    return [{ glyph: k as string, n, tip: statusLine(k as string), ...(shown === undefined ? {} : { shown }) }];
  });
}

/** A term's popout sentence (the game's terms, LN2087), by its id: the one place a mark's meaning is said. */
export function termShort(id: string): string {
  const t = terms.terms.find((x) => x.id === id);
  if (t === undefined) throw new Error(`client/table.tsx: the game's terms have no ${id}`);
  return t.short;
}

/**
 * A hit's words on the strike (core AttackOp flags) as the glyphs that mark it, each line its term's own (LN2087): the
 * client's own lines said Through "passes every guard" and Beckon "pulls your biggest follower", where the rules let what
 * the guards do not stop go on and pull the smallest free follower (the slice's p1 fixer, 2026-12-20). A chip with no
 * number is labelled by its glyph's word and then its line (IntentChips `said`).
 */
export const FLAG_GLYPH: Readonly<Record<string, { readonly glyph: string; readonly term: string }>> = {
  through: { glyph: "through", term: TERM.through },
  beckon: { glyph: "beckon", term: TERM.beckon },
  gape: { glyph: "gape", term: TERM.gape },
  atGlow: { glyph: "at-glow", term: TERM.atGlow },
};

/** One part of a foe's intent as chips, each with its own words (a glyph and the engine's number). */
function chipsOf(p: PartView, i: IntentView): IntentChip[] {
  const said = (line: string) => `${i.name}: ${line}.`;
  switch (p.part) {
    case "hit": {
      const strike: IntentChip = { glyph: "strike", n: p.perHit, times: p.hits, tip: said(p.hits > 1 ? `it strikes ${p.hits} times, for ${p.perHit} each` : `it strikes for ${p.perHit}`) };
      const marks = (p.flags ?? []).flatMap((f) => {
        const g = FLAG_GLYPH[f.split(":")[0]!];
        return g === undefined ? [] : [{ glyph: g.glyph, n: null, times: 1, tip: termShort(g.term) }];
      });
      return [strike, ...(p.hits > 1 ? [{ glyph: "twice", n: null, times: 1, tip: p.hits === 2 ? termShort(TERM.twice) : `It strikes ${p.hits} times.` }] : []), ...marks];
    }
    case "mech":
      if (p.ev === "eat") return [{ glyph: "eat", n: p.n, times: 1, tip: `${said(p.text)} ${eatShown("It")} ${EAT_GONE}` }];
      if (p.ev === "grow") return [{ glyph: "grow", n: p.n, times: 1, tip: said(p.text) }];
      // A kin that waits has her followers' own mark for a wait (one mark a thing, LN2088), its line the term's.
      if (p.ev === "wait") return [{ glyph: "wait", n: null, times: 1, tip: termShort(TERM.waitIntent) }];
      return [{ glyph: "hidden", n: null, times: 1, tip: said(p.text) }];
    case "arrives":
    case "call":
      return [{ glyph: "call", n: p.arrivals.reduce((s, a) => s + a.count, 0), times: 1, tip: said(`${p.arrivals.map((a) => `${a.count} ${a.name}`).join(", ")} ${p.arrivals.reduce((s, a) => s + a.count, 0) === 1 ? "joins" : "join"} the hunt`) }];
    case "status":
      return [{ glyph: p.status as string, n: p.stacks, times: 1, tip: said(`${p.stacks} ${p.status as string}${p.on === "you" ? " on you" : p.on === "self" ? " on itself" : " on its side"}`) }];
    default:
      return [{ glyph: "hidden", n: null, times: 1, tip: i.text }];
  }
}

/**
 * A foe's intent as chips over its head (L74: a symbol and a number; its words in a tooltip): a strike's number and
 * its marks (Through, Beckon, Gape, Twice, At glow), an Eat, a Grow, a Wait, a Call. A dark foe's strike while the
 * floor does not glow is the unread stamp (the module's `intentHidden`, promise 24). The facts read the same function.
 */
export function foeIntent(e: EnemyView): Intent | null {
  if (e.intentHidden === true) return { chips: [], unread: true };
  const i = e.intent;
  if (i === null || i.hesitate) return null;
  return { chips: i.parts.flatMap((p) => chipsOf(p, i)), unread: false };
}

/**
 * A foe's plate: a kin's is a creature's, its power and toughness, as a follower's is; the hunter's a player's, its life
 * total with its bar (the owner, 2026-12-21). Its statuses, and its tooltip's line: what it is, whether it can block and
 * whom, and its next move in words. `kin`, the kin as the module shows it (absent for the hunter); `names`, a follower's
 * name by its id.
 */
export function foePlate(e: EnemyView, v: Model["view"], u: number, kin?: KinView, names: (id: number) => string = () => "a follower"): PlateModel {
  const p = v?.encounter?.enemies.find((x) => x.uid === e.uid);
  const hp = p?.hp ?? e.hp;
  const figure = FIG.foe(e.uid as number);
  const next = e.intentHidden === true ? " Its next move is hidden." : e.intent === null ? "" : ` Next: ${e.intent.text}.`;
  // Its page is the foe's (LN2094: the plate is the foe's anchor; a box round it carried the page, which no explanation read).
  const plate = { figure, hp, maxHp: e.maxHp, block: 0, owner: "enemy", intent: foeIntent(e), page: THING.foe(e.enemy as string) } as const;
  const statuses = p?.statuses ?? e.statuses;
  if (kin === undefined) return { ...plate, statuses: statusChips(statuses), tip: `The hunter. Health ${hp} of ${e.maxHp}.${next}`, instead: { drawn: <LifeNumbers figure={figure} hp={hp} u={u} />, said: `health ${hp} of ${e.maxHp}`, bar: true } };
  // Its toughness follows its health as the step plays; what it ate is in its numbers, so its Grown is no mark of its own.
  const n = plateOf(kin.printed, { ...kin.now, toughness: e.maxHp }, Math.max(0, e.maxHp - hp));
  const { [STATUS.grown as keyof Statuses]: _, ...held } = statuses;
  return {
    ...plate,
    statuses: [...creatureChips(kin, "kin"), ...statusChips(held as Statuses)],
    tip: `A kin, ${bodyLine({ ...kin, plate: n, damage: Math.max(0, e.maxHp - hp) })} ${kin.stings ? `It stings: ${termShort(TERM.stings).toLowerCase()} ` : ""}${kinLine(kin, names)}${next}`,
    instead: { drawn: <BodyNumbers n={n} size={bodySize(u)} fields={{ power: VALUE.kinPower(e.uid as number), toughness: valueField.hp(figure) }} />, said: bodyWord(n) },
  };
}

/** Maren's plate: her life total and her statuses (Inked, Away); Pelagic gives her no Block. */
export function heroPlate(o: Observation, enc: EncounterView, v: Model["view"], u: number): PlateModel {
  const hp = v?.hp ?? o.run.hp;
  return { figure: FIG.hero, hp, maxHp: o.run.maxHp, block: 0, owner: "hero", statuses: statusChips(v?.encounter?.statuses ?? enc.statuses), intent: null, tip: `Health ${hp} of ${o.run.maxHp}. The hunt's strikes that pass your guards reach you.`, instead: { drawn: <LifeNumbers figure={FIG.hero} hp={hp} u={u} />, said: `health ${hp} of ${o.run.maxHp}`, bar: true } };
}

// ---- the hand ---------------------------------------------------------------------------------------------------------

/** A card in the hand as the page draws it: its face, its uid, and whether it can be played now. */
export type HandCard = CardFaceView & { readonly uid: number; readonly playable: boolean; readonly why: string | null };

/**
 * The hand and its piles as the replay has folded them (the presented view): a card leaves the hand when its play folds
 * and a drawn card comes in when its draw folds. A card is faced from the newest observation, else the page's, else the
 * deck; it can be played only as the newest observation says. Before the fight's first turn has folded in, nothing is
 * dealt and the piles' counts are not known (null, never 0).
 */
export function presentedHand(m: Pick<Model, "obs" | "shown" | "view">): { readonly hand: readonly HandCard[]; readonly draw: number | null; readonly discard: number | null } | null {
  const page = encounterOf(pageObs(m));
  if (page === null) return null;
  const newest = encounterOf(m.obs);
  const v = m.view?.encounter ?? null;
  const faces = new Map<number, CardFaceView>();
  for (const c of (m.obs ?? m.shown)!.run.deck) faces.set(c.uid as number, c);
  for (const h of page.hand) faces.set(h.uid as number, h);
  for (const h of newest?.hand ?? []) faces.set(h.uid as number, h);
  const now = new Map((newest?.hand ?? []).map((h) => [h.uid as number, h] as const));
  const uids = v === null ? [] : v.hand.map((h) => h.uid as number);
  const hand = uids.flatMap((uid) => {
    const f = faces.get(uid);
    const n = now.get(uid);
    return f === undefined ? [] : [{ ...f, uid, playable: n?.playable ?? false, why: n?.why ?? null }];
  });
  if (v === null || v.turn === 0) return { hand, draw: null, discard: null };
  return { hand, draw: v.unseen.length + v.window.length, discard: v.discard.length };
}

// ---- the stage ----------------------------------------------------------------------------------------------------------

/** The bible's turn on the Bottom: from its map row on, a fight there stands among the whale's ribs (skin/places.ts `bottomPlate`). */
function pastTheTurn(o: Observation): boolean {
  const map = o.run.map;
  const at = map?.at ?? null;
  const row = map?.stops.find((s) => s.id === at)?.row ?? 0;
  const rows = map === undefined ? 0 : Math.max(0, ...map.stops.map((s) => s.row ?? 0));
  return rows > 0 && row >= Math.ceil(rows / 2);
}

/**
 * The fight's backdrop key (shape.tsx `ART.backdrop`): the act's depth, and its place: a boss's own (its figure's key,
 * which the stage and the skin read as a boss's place), the whale's ribs on the Bottom's lower half, else the depth's
 * fight.
 */
export function backdropOf(o: Observation, foes: readonly EnemyView[]): string {
  const depth: Depth = DEPTH_OF_ACT[o.run.act] ?? "blue";
  const hunter = foes.find(isHunter) ?? null;
  if (hunter !== null && isBoss(hunter)) return ART.backdrop(depth, figureOf("foe", hunter.enemy as string));
  return ART.backdrop(depth, depth === "bottom" && pastTheTurn(o) ? "ribs" : "fight");
}

/**
 * What the stage stands on a fight page (Views.stage): Maren, each follower at its place on the floor and each foe the
 * replay still shows, by their shape.tsx `FIG` ids, feet in the stage's own box, sized so the tallest reads at every
 * size (L57-figure-size). Null off a fight.
 */
export function sceneOf(m: Model, box: DesignBox, window?: Rect): StageScene | null {
  const at = layoutFor(m, box, window);
  const o = pageObs(m);
  if (at === null || o === null) return null;
  const { l, foes, placed } = at;
  // The figures as the layout fitted them; of the foes, those the replay shows yet.
  const unshown = new Set(placed.filter((e) => !foes.some((x) => x.uid === e.uid)).map((e) => FIG.foe(e.uid as number) as string));
  const figures = at.figures.filter((f) => !unshown.has(f.id));
  return { rect: l.stage, backdrop: backdropOf(o, foes), figures, acting: null, bandTop: l.bandTop };
}
