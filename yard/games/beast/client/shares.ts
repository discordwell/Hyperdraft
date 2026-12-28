import type { Rect } from "../../../packages/shell/src/game.ts";
import type { FigureSize, LayoutInput, Stand } from "./table.tsx";
import { thingFigure } from "./shape.tsx";
import { machineAt } from "./skin/machine.ts";

// How a row's room is shared among its figures: pure, read by the desk's layout (table.tsx) and the phone's
// (phone/fight.tsx) alike.

/**
 * Widths that fill `span`, one for each of `wants`: each its want, with what is left shared evenly, when they all fit;
 * else the kept ones (`keep`: an old thing, packet section 9: "the furniture gives way, never the cage and never an old
 * thing") their whole want, none under `least`, and the rest their want times one measure, none under `least`, when that fits; else the
 * rest `least`, and the kept ones what is left; else the span shared evenly. Regression (the looker-rules, T7 r1
 * p1, 2026-12-11): in the boss's fight of three the Counting Man, "huge, humped and heavy", stood shorter than the Beast.
 */
export function sharesOf(span: number, wants: readonly number[], least: number, keep: readonly boolean[] = []): readonly number[] {
  const n = wants.length;
  if (n === 0) return [];
  if (least * n >= span) return wants.map(() => span / n);
  // A kept thing keeps its whole want, and never less than `least`: a narrow boss drawn under it stood over a line too
  // narrow to read (G2 r1, 2026-12-17: the Director at 1024 by 768, her line 129 px).
  const kept = wants.reduce((a, x, i) => a + (keep[i] === true ? Math.max(least, x) : 0), 0);
  const others = wants.filter((_, i) => keep[i] !== true).length;
  const plain = (k: number) => wants.map((x, i) => (keep[i] === true ? Math.max(least, x) : Math.max(least, x * k)));
  // Where a kept one's want and the least of the rest are more than there is, the kept one gives way from there on, so
  // nobody's place jumps as a window is drawn narrower (2026-12-24: 44 px in one step of 20, once SCP-173 was a man's height).
  const last = (k: number) => wants.map((x, i) => (keep[i] === true ? Math.max(least, x * k) : least));
  const tight = keep.some((x) => x) && others > 0 && plain(1).reduce((a, b) => a + b, 0) > span;
  const at = !tight ? (k: number) => wants.map((x) => Math.max(least, x * k)) : kept + least * others <= span ? plain : last;
  const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  let k = 1;
  if (sum(at(1)) > span) {
    let lo = 0;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + k) / 2;
      if (sum(at(mid)) > span) k = mid;
      else lo = mid;
    }
    k = lo;
  }
  const xs = at(k);
  const extra = (span - sum(xs)) / n;
  return xs.map((x) => x + extra);
}

/**
 * How much sooner than it could a row ends so that nobody in it is drawn past the picture's edge, all of them closing up
 * alike. `past`: how far the furthest of them is over that edge in a row so much shorter.
 */
export function closesUp(past: (by: number) => number): number {
  let by = 0;
  for (let n = 0; n < 12; n++) {
    const over = past(by);
    if (over < 0.25) break;
    by += over;
  }
  return by;
}

/** Where a thing of SCP-3125's room stands (table.tsx `sizeOf`): the portal behind the row, the terminal before it, SCP-3125 alone. */
const placed = (i: LayoutInput, place: "front" | "back"): number | undefined => i.roster.find((uid) => i.sizes.get(uid)?.place === place);

/**
 * How much of the room's side the row of the things he fights has, and how many stand in it at the most, so the floor
 * under them never moves while the fight goes on: five limbs come in SCP-3125's room (BRIEF 5.72, 2026-12-21), beside
 * its terminal; SCP-3125 and the Doorman Unlocked have the row to themselves and whom he lets in, all fight
 * long (2026-12-23: with one let in, his first cell went from the side to the middle); every other room's row is its whole roster.
 */
export function rowRoom(i: LayoutInput): { readonly share: number; readonly most: number; readonly last: "script" | "part" | "alone" | null } {
  const alone = (uid: number) => i.sizes.get(uid)?.place === "alone";
  const front = placed(i, "front") !== undefined;
  // SCP-3125's part, in its room: Ruth's desk stands there already (table.tsx `DESK`), and the floor is where it is for the limbs.
  if (front && i.roster.some((uid) => alone(uid) && i.stands.get(uid) !== "shut")) return { share: 0.8, most: 5, last: "part" };
  if (front || placed(i, "back") !== undefined) return { share: 0.8, most: 5, last: "script" };
  if (i.roster.some(alone)) return { share: 1, most: 1, last: "alone" };
  return { share: 1, most: i.roster.length, last: null };
}

/** The back rank of the limbs: how tall it is drawn, of the front one, and how far up the floor it stands, in the front one's heights. */
const BACK_RANK = { tall: 0.84, lift: 0.3 } as const;
/** How many places' floor one in front takes: what is left between two of them shows who stands behind. */
const FRONT_WIDE = 1.6;
/** A limb's place: whether it is in the back rank, where its plate's share of the floor begins and how wide it is, its figure's middle, how far up the floor its feet are, and how tall it is drawn. */
export type Place = { readonly back: boolean; readonly start: number; readonly share: number; readonly x: number; readonly lift: number; readonly height: number };

/**
 * The limbs of SCP-3125 close in on him together, for every one of them that is loose hits (2026-12-24): in two
 * ranks, the first, third and fifth to come in front, the second and fourth a step behind in the gaps, so that five of
 * them stand twice as large as they would side by side. In the order they came, from the left, as the cards say it ("on
 * its right"). Each keeps its place all fight, whoever else goes into the cage.
 */
export function inRanks(i: LayoutInput, row: readonly number[], o: { readonly from: number; readonly to: number; readonly tall: number; readonly under: number }): ReadonlyMap<number, Place> {
  const came = comers(i);
  const share = (o.to - o.from) / Math.max(places(i), came.length);
  const wide = 2 * Math.max(0.3, ...row.map((uid) => i.sizes.get(uid)?.reach ?? 0));
  // The signs of the back rank stay under the cells, which hang over the floor's far end.
  const front = Math.min(o.tall, (FRONT_WIDE * share) / wide, o.under / Math.max(1, BACK_RANK.lift + BACK_RANK.tall));
  return new Map(row.map((uid) => {
    const k = came.indexOf(uid), back = k % 2 === 1;
    const start = o.from + k * share, height = (back ? BACK_RANK.tall : 1) * front, half = (wide * height) / 2;
    // The outer two stand a little inward of their plates, clear of the cage and of Ruth's desk.
    const x = Math.max(o.from + half, Math.min(o.to - half, start + share / 2));
    return [uid, { back, start, share, x, lift: back ? BACK_RANK.lift * front : 0, height }];
  }));
}

/** The limbs in the order they came, those shut away by now among them, so nobody's place is another's later: all that came after Ruth's desk but the gap they hang from. */
const comers = (i: LayoutInput): readonly number[] => {
  const desk = placed(i, "front"), gap = placed(i, "back");
  return desk === undefined ? [] : i.roster.slice(i.roster.indexOf(desk) + 1).filter((uid) => uid !== gap);
};

/** The things of a fight with the front rank over the back one, to the pointer and on the 2D stage too. */
export const backFirst = <T extends { readonly back?: boolean }>(things: T[]): T[] => things.sort((a, b) => Number(b.back === true) - Number(a.back === true));

/** How many places they have: five come, one a turn. On a phone the gap and four of them share the room the five have after. */
const places = (i: LayoutInput): number => (placed(i, "back") !== undefined && i.box.form === "phone" ? 4 : 5);

// After the Doorman, each earlier cell is still on stage. Give them one bank, with members of a cell adjacent,
// so the row can belong to the current fight. The desk and phone pass the space between the cage and the far
// edge, below the captions. The portal sits upstage and the computer keeps a clear corner at the apron.
/** Where the gap is on the desk, as a share of the room's side: before the hole in the wall, short of the cells. */
const GAP_AT = 0.385;

/** The Doorman's furnace (furnace.tsx): as tall as the Beast, and so wide for its height. */
const FURNACE_WIDE = 0.78;
/** Whether it is the Doorman beside his furnace, whose sign that carries. */
export const atFurnace = (furnace: Rect | null, size: FigureSize): boolean => furnace !== null && size.place === "alone";
/**
 * Whether it is the Doorman Unlocked with somebody in his `row`, or beside his furnace. He is drawn as large as alone, and whoever
 * he lets in stands before him (2026-12-26). Regression (looked at that day): held to his plate's share of the row, he
 * was the smallest of three at 1024 by 768, half as tall as the two he had called.
 */
export const behindThem = (row: readonly number[], furnace: Rect | null, size: FigureSize): boolean => size.place === "alone" && (furnace !== null || row.length > 1);
/** Where he stands then, `half` of him to each side: over his plate at `x`, but clear of the cage, whose room ends at `from`. His arms go behind the furnace's open door. */
export const standsBehind = (x: number, half: number, from: number, furnace: Rect | null): number => (furnace !== null ? x : Math.max(x, from + half));

export function lastRoom(i: LayoutInput, left: number, right: number, top: number, ground: number, heroH: number, lineShare: number, tap = 0, stage: Rect | null = null) {
  const spots = new Map<number, Stand>();
  const place = (uid: number, x: number, y: number, height: number) => {
    spots.set(uid, { id: thingFigure(uid), feet: { x, y }, height, intent: { x, y: y - height } });
  };
  const { last } = rowRoom(i);
  // It stands between the cage and the Doorman, who has the row from there on.
  const furnace: Rect | null = i.furnace !== true ? null : { x: Math.round(left), y: Math.round(ground - heroH), w: Math.round(heroH * FURNACE_WIDE), h: Math.round(heroH) };
  if (last === null) return { row: i.roster, from: left, to: right, spots, cell: 0, ceiling: top, furnace, gapAt: undefined };
  const portal = placed(i, "back"), terminal = placed(i, "front"), part = last === "part", script = part || last === "script";
  const w = right - left, h = ground - top;
  const width = (uid: number) => 2 * Math.max(.3, i.sizes.get(uid)?.reach ?? .5);
  const row = i.roster.filter(uid => uid !== terminal && uid !== portal && i.stands.get(uid) !== "shut");
  // The limbs' room is kept from the first one on (a tap for each on a phone), so the desk and the gap stand still.
  const stood = script ? Math.max(places(i), row.length) : row.length;
  const tear = portal === undefined ? 0 : tap;
  // Share the spare width with the tear on phones, keeping it taller than the seated figure.
  const gap = w * .025;
  const spare = w - gap - stood * lineShare;
  const share = tap && portal !== undefined && terminal !== undefined ? width(terminal) / (width(terminal) + width(portal) * 1.1) : 1;
  const placeWidth = Math.max(w * .16, Math.min(w * (tap ? .35 : .3), spare - tear, spare * share));
  // The computer is in the room's picture, and stands where that has it.
  const machine = terminal === undefined || stage === null ? null : machineAt(stage);
  const desk = terminal === undefined ? 0 : machine?.height ?? Math.min(Math.max(48, heroH * i.sizes.get(terminal)!.scale), placeWidth / width(terminal), h * .58);
  const edge = machine === null ? right - (terminal === undefined ? 0 : width(terminal) * desk + gap) : Math.min(right, machine.x - (width(terminal!) * desk) / 2);
  if (terminal !== undefined) place(terminal, machine?.x ?? right - desk * width(terminal) / 2, machine?.y ?? ground, desk);
  const margin = portal === undefined ? 0 : Math.min(.25 * w, Math.max(tear, edge - left - stood * lineShare));
  if (portal !== undefined) {
    // They come out of it: over the wall behind their middle, and on a phone past the last of them, a clear tap beside its sign.
    const room = tap ? margin : w * .29;
    const tall = Math.min(heroH, h * (margin ? .74 : .59), room / width(portal));
    place(portal, tap ? edge - room / 2 : left + GAP_AT * w, top + tall, tall);
  }
  const shut = i.roster.filter(uid => i.stands.get(uid) === "shut");
  const past = [...new Set([...(i.cells ?? []).flat().filter(uid => shut.includes(uid)), ...shut])];
  // On the shortest phones put the cells just behind the desk, clear of the attack chips.
  const short = h < 145;
  const celled = (uid: number) => Math.max(.9, width(uid) + .15);
  // On a phone the lines keep a finger's width first, in two rows where they are a crowd; the cells share what is left.
  const beside = tap ? lineShare - tap : w * .02;
  const most = tap ? w - Math.ceil(row.length / 2) * lineShare : w;
  const bank = !script ? Math.min(most, Math.max(past.length * tap, Math.min(w * .34, past.reduce((sum, uid) => sum + celled(uid), 0) * h * .23))) : short && terminal !== undefined ? right - edge : w * .54;
  // They hang where they will for the rest of the fight from his first step into the room, a place kept for its part
  // (2026-12-23): they stood small on the floor until it was shut in, and were all under the ceiling in the same moment.
  const slot = bank / Math.max(1, past.length + (part ? 1 : 0));
  const back = !script ? ground : short ? ground - desk - .035 * h : top + Math.min(h * .35, (h - 110) * .65);
  past.forEach((uid, k) => {
    const height = Math.min(h * .23, (back - top) * .84, slot / celled(uid));
    place(uid, right - bank + (k + .5) * slot, back, height);
  });
  const from = furnace === null ? left : furnace.x + furnace.w + gap;
  // The part is as tall as the room, so it stands beside the cells and not under them.
  const to = part && !short ? right - bank : script || !past.length ? edge - (tap ? margin : 0) : right - bank - beside;
  return { row, from, to, spots, cell: slot, ceiling: script && !part && !short ? back + h * .02 : top, furnace, gapAt: !script || part ? undefined : portal === undefined ? { x: tap ? edge - 32 : left + GAP_AT * w, y: top } : spots.get(portal)!.intent };
}

/**
 * The share of the open cage's box its bars stand in, from the left: its gate stands open in the rest (skin/cage.ts
 * `openCage`). What is in the cage stands between the bars. Regression (a fresh player, 2026-12-23): the huddle was laid
 * across the whole box, so with a guard in it Law's Left Hand stood behind the open gate, outside.
 */
export const CAGE_BODY = 0.8;
/**
 * How much further off the cage stands, in his heights, in the room where SCP-2317 comes to stand in it: a hand's breadth,
 * and it stands there all fight (asked for so, 2026-12-24). Regression (the first picture of it): the hand he holds out
 * lay over the eye it watches him with.
 */
export const HAND_ON = 0.16;

/** How far a cell round one thing alone reaches either side of it (table.tsx `cellBox`), by how far the thing does, in its heights. */
export const cellReach = (reach: number): number => Math.max(0.4, Math.min(0.7, Math.max(0.3, reach) + 0.05));

/** How far two things in the cage overlap, as a share of the narrower one's drawing: they huddle. */
export const HUDDLE = 0.35;
/** How far they overlap at the most, in a cage too narrow for them, before any of them is drawn smaller. */
const CRUSH = 0.45;
/** Two pairs in one line of the cage stand this far apart, and the one left over has room for another of its own width by this share of it (A Cell for Two). */
const PAIR_GAP = 0.3;
export const SEAT = 0.65;

/** The one in the cage that hangs in the gap of its open door (`LayoutInput.gap`), or null. One that pairs off stands with its pair. */
const inGap = (i: Pick<LayoutInput, "stands" | "pairs" | "gap">): number | null =>
  i.pairs === undefined && i.gap !== undefined && i.stands.get(i.gap) === "cage" ? i.gap : null;

/** Where it hangs: off the floor at the free edge of the gate, which stands open in the last fifth of the cage and covers what is behind it. */
export function gapStand(i: Pick<LayoutInput, "stands" | "pairs" | "gap">, cage: Rect, tall: (uid: number) => number): { readonly uid: number; readonly stand: Stand } | null {
  const uid = inGap(i);
  if (uid === null) return null;
  const x = cage.x + cage.w;
  return { uid, stand: { id: thingFigure(uid), feet: { x, y: cage.y + cage.h * 0.76 }, height: Math.min(tall(uid), cage.h * 0.62), intent: { x, y: cage.y - 6 } } };
}

/** The least the cage stands beside the Beast; and lower all fight while one is on the board that has a part of it out over the top in there (skin/reach.ts `CAST_LIES`). */
const CAGE_LEAST = 0.5;
export const cageLeast = (roster: readonly number[], size: (uid: number) => Pick<FigureSize, "lies">): number => Math.min(CAGE_LEAST, ...roster.map((uid) => size(uid).lies?.least ?? CAGE_LEAST));

/** The things in the cage in the order they stand, the measure they are all shrunk by, and how far from the cage's inside the middle of each is: one huddle in board order. `room`: the width between the bars. `wide`: a thing's own width. */
export function cagedSpots(i: Pick<LayoutInput, "roster" | "stands" | "pairs" | "gap">, room: number, wide: (uid: number) => number): { readonly inCage: readonly number[]; readonly fit: number; readonly x: ReadonlyMap<number, number> } {
  const outer = inGap(i);
  const inCage = i.roster.filter((uid) => i.stands.get(uid) === "cage" && uid !== outer);
  const laid = (overlap: number): { readonly x: ReadonlyMap<number, number>; readonly at: number } => {
    const x = new Map<number, number>();
    let at = 0;
    inCage.forEach((uid, n) => {
      if (n > 0) at -= overlap * Math.min(wide(uid), wide(inCage[n - 1]!));
      x.set(uid, at + wide(uid) / 2);
      at += wide(uid);
    });
    return { x, at };
  };
  const loose = laid(HUDDLE).at;
  const tight = laid(CRUSH).at;
  // The width falls evenly as they close up, so the overlap that just fits is read off the two.
  const { x, at } = laid(loose <= room ? HUDDLE : tight >= room ? CRUSH : HUDDLE + ((CRUSH - HUDDLE) * (loose - room)) / (loose - tight));
  const fit = at <= room ? 1 : room / at;
  return { inCage, fit, x: new Map([...x].map(([uid, m]) => [uid, (room - at * fit) / 2 + m * fit])) };
}

/** How far up the floor each line in the cage stands from the one before it, in their own heights. */
const BEHIND_UP = 0.33;

/** How far a thing in the cage lies to either side of its place, in its heights: as far as its body there (skin/reach.ts `CAST_LIES`), else as its box (`half`) at the least; one as tall in there as out of it takes its box's width too, but `alone`. */
export const halfIn = (of: { readonly reach: number; readonly lies?: { readonly reach: number; readonly whole?: true } }, half: number, alone: boolean): number => (of.lies !== undefined && (of.lies.whole !== true || alone) ? of.lies.reach : Math.max(half, of.lies?.reach ?? of.reach));

/**
 * How high the cage's bars go round a thing in there, in its heights, `up` the floor from the first line: round all of it, but for
 * one with a part of it out over the top, whose own line's body they end at, until the door that wins the fight has `shut` it in whole.
 */
export const barsRound = (of: { readonly lies?: { readonly low: number; readonly whole?: true }; readonly heaps?: number }, up: number, shut: boolean): number => (of.lies === undefined || (shut && of.lies.whole === true) ? 1 + up : of.lies.low + (of.heaps === undefined ? up : 0));

/** How small a crowd in one line may get before it stands in more; how many lines at most; how much of a line is seen over the one before it; and how much larger than the tightest line another may be. */
const CROWD = { least: 0.72, lines: 3, over: 0.58, larger: 1.5 } as const;
type Caged = { readonly uid: number; readonly fit: number; readonly x: number; readonly up: number; /** Its line, the foremost 0. */ readonly line: number };

/**
 * Everybody in the cage as `cagedSpots` stands them, those drawn first at the front of the list. More of SCP-3199's than
 * stand side by side in there (`heaps`) stand in lines behind one another, each `up` the floor from the one before it, as
 * many in each, and one more in those at the front (2026-12-24): eight in one line were a quarter as tall as the cage.
 * A crowd of any other kinds stands as in a full lift (`crowded`), and so do those that pair off, two by two (`coupled`).
 */
export function cagedLines(i: Pick<LayoutInput, "roster" | "stands" | "pairs" | "gap" | "front" | "leads">, room: number, wide: (uid: number) => number, heaps: (uid: number) => number | undefined, tall: (uid: number) => number, high: number): readonly Caged[] {
  const caged = i.roster.filter((uid) => i.stands.get(uid) === "cage");
  if (i.leads !== undefined && caged.includes(i.leads)) return led(i.leads, caged, room, tall, high);
  if (i.front !== undefined && caged.length > 1 && caged.includes(i.front)) return behindIt({ ...i, front: i.front }, caged, room, wide, heaps, tall, high);
  if (i.pairs !== undefined) return coupled(i.pairs, caged, room, wide, tall, high);
  const most = Math.min(...caged.map((uid) => heaps(uid) ?? caged.length)), lines = Math.ceil(caged.length / most);
  if (lines === 1 && caged.length > 2) return crowded(i, caged, room, wide, tall, high);
  // Where the line `n` from the back begins.
  const from = (n: number): number => Math.floor((n * caged.length) / lines);
  return Array.from({ length: lines }, (_, k) => lines - 1 - k).flatMap((n) => {
    const { inCage, fit, x } = cagedSpots({ ...i, roster: caged.slice(from(lines - 1 - n), from(lines - n)) }, room, wide);
    return inCage.map((uid) => ({ uid, fit, x: x.get(uid)!, up: n * BEHIND_UP, line: n }));
  });
}

/**
 * Those in the cage with the one who stays there (LAST TO LEAVE THE CAGE, 2026-12-28): it stands in front, at the open side, as
 * large as half the cage lets it or as the others leave it more, and they stand behind it as they would in what is left.
 * Regression (played, 2026-12-28): whoever ran in stood before it, and behind a house it was gone from sight.
 */
function behindIt(i: Pick<LayoutInput, "roster" | "stands" | "pairs" | "gap"> & { readonly front: number }, caged: readonly number[], room: number, wide: (uid: number) => number, heaps: (uid: number) => number | undefined, tall: (uid: number) => number, high: number): readonly Caged[] {
  const { front, ...rest } = i, others = caged.filter((uid) => uid !== front), whole = wide(front);
  const abreast = others.reduce((sum, uid, n) => sum + wide(uid) - (n === 0 ? 0 : HUDDLE * Math.min(wide(uid), wide(others[n - 1]!))), 0);
  const w = Math.min(whole, room, Math.max(room / 2, room - abreast)), own = w * (1 - HUDDLE), left = Math.min(room - own, abreast), from = (room - left - own) / 2;
  const behind = cagedLines({ ...rest, roster: others }, left, wide, heaps, tall, high);
  return [...behind.map((x) => ({ ...x, x: from + x.x, line: x.line + 1 })), { uid: front, fit: w / whole, x: from + left + own - w / 2, up: 0, line: 0 }];
}

/**
 * A crowd in the cage, asked for so (2026-12-25): as in a full lift, the small ones in front, the big ones behind and above
 * them, every face free, and tighter the more there are. In as few lines as leave them `CROWD.least` of their size, else in
 * as many as leave them largest, no higher together than the cage (`high`). Regression (filmed, 2026-12-25): five of five
 * kinds stood in one line, a thumb high at the foot of an empty cage, and nobody could say who was in it.
 */
function crowded(i: Pick<LayoutInput, "stands" | "gap">, caged: readonly number[], room: number, wide: (uid: number) => number, tall: (uid: number) => number, high: number): readonly Caged[] {
  const bySize = [...caged].sort((a, b) => tall(a) - tall(b));
  const ways = Array.from({ length: Math.min(CROWD.lines, caged.length) }, (_, k) => {
    const n = k + 1, ends = Array.from({ length: n + 1 }, (_, r) => Math.ceil((r * caged.length) / n));
    // The front line first.
    const rows = ends.slice(1).map((to, r) => cagedSpots({ stands: i.stands, ...(i.gap === undefined ? {} : { gap: i.gap }), roster: bySize.slice(ends[r]!, to) }, room, wide));
    // A line with room to spare is drawn larger than the tightest one, for the small ones' faces.
    const least = Math.min(1, ...rows.map((r) => r.fit)), fits = rows.map((r) => Math.min(1, r.fit, least * CROWD.larger));
    const heads = rows.map((r, k) => fits[k]! * Math.max(0, ...r.inCage.map(tall)));
    const down = Math.min(1, high / Math.max(1, heads.reduce((sum, h, r) => sum + (r < n - 1 ? CROWD.over : 1) * h, 0)));
    return { rows, heads: heads.map((h) => h * down), fits: fits.map((f) => f * down), fit: least * down };
  });
  const { rows, heads, fits } = ways.find((w) => w.fit >= CROWD.least) ?? ways.reduce((best, w) => (w.fit > best.fit ? w : best));
  let lift = 0;
  const lines = rows.map((r, line) => {
    const up = lift, fit = fits[line]!;
    lift += CROWD.over * heads[line]!;
    // Closed up as they are, and in the middle of the cage.
    return r.inCage.map((uid): Caged => ({ uid, fit, x: room / 2 + ((r.x.get(uid)! - room / 2) * fit) / r.fit, up: up / (tall(uid) * fit), line }));
  });
  return lines.reverse().flat();
}

/**
 * The Doorman in the cage with SCP-2317 (`LayoutInput.leads`), in his own heights: how far his body is to either side of him, the hems of his
 * cloak past it; and in the room's width how far he stands from its middle, so that his face is between two bars and clear of the chains that hang on them.
 * The two he let in: how tall beside him, how far to his sides in the room's width, and how far up behind him.
 */
const LED = { body: 0.42, off: 0.04, rest: 0.62, aside: 0.3, up: 0.2 } as const;
/** How much higher than he is that cage is, in his heights: the locks of the chains hang from its rail, over his hat. */
export const LOCKS_OVER = 1.25;

/**
 * He whose door wins the fight stands in front, as large as the cage holds his body, and whoever came in with him smaller at his shoulders.
 * Regression (a reader of pictures, 2026-12-27): as in every crowd the widest was drawn the smallest. One of the two stood over him as high as the
 * cage, and nobody found the Doorman in there as the last door fell.
 */
function led(lead: number, caged: readonly number[], room: number, tall: (uid: number) => number, high: number): readonly Caged[] {
  const his = Math.min(tall(lead), room / (2 * LED.body), high / LOCKS_OVER), x = room * (0.5 - LED.off);
  const rest = caged.filter((uid) => uid !== lead).map((uid, n): Caged => {
    const height = Math.min(tall(uid), LED.rest * his), row = Math.floor(n / 2);
    return { uid, fit: height / tall(uid), x: x + (n % 2 === 0 ? -1 : 1) * LED.aside * room, up: ((1 + row) * LED.up * his) / height, line: 1 + row };
  });
  return [...rest.reverse(), { uid: lead, fit: his / tall(lead), x, up: 0, line: 0 }];
}

/** How many lines the pairs stand in at the most; how much of somebody is seen over the heads before it at the least, and at the most, where the cage has height to spare, and how far each line climbs at the least, in its heights; how much larger than the tightest line another may be, and the small one of a pair than its big one. */
const COUPLED = { lines: 4, seen: 0.52, spare: 0.26, climbs: 0.2, larger: 1.5 } as const;

/**
 * Those that pair off in the cage (A Cell for Two), as a crowd stands there and as asked for it (2026-12-25): small ones in
 * front, big ones behind and above them, every face free, but two by two: the two of a pair side by side in one line, the
 * taller at the left, and beside the one left over an empty place. In the lines that leave them largest. Regression
 * (looked at 2026-12-25): eight of them stood in one line, a thumb high, and nobody could say whose heart was whose.
 */
function coupled(pairs: NonNullable<LayoutInput["pairs"]>, caged: readonly number[], room: number, wide: (uid: number) => number, tall: (uid: number) => number, high: number): readonly Caged[] {
  const told = pairs.map((p) => ({ of: p.of.filter((uid) => caged.includes(uid)), over: p.over === true })).filter((p) => p.of.length > 0);
  const alone = caged.filter((uid) => !told.some((p) => p.of.includes(uid))).map((uid) => ({ of: [uid], over: false }));
  const groups = [...told, ...alone].map((g) => ({ ...g, of: g.of.toSorted((a, b) => tall(b) - tall(a)), most: Math.max(...g.of.map(tall)) })).toSorted((a, b) => a.most - b.most);
  type Line = typeof groups;
  /** One line from the left, `s` of its size and `overlap` closed up. */
  const across = (line: Line, s: number, overlap: number) => {
    const of: { readonly uid: number; readonly fit: number; readonly w: number; readonly at: number }[] = [];
    let end = 0;
    line.forEach((g, k) => {
      g.of.forEach((uid, n) => {
        const fit = Math.min(1, s * Math.min(COUPLED.larger, g.most / tall(uid))), w = wide(uid) * fit, before = of.at(-1);
        if (n > 0) end -= overlap * Math.min(w, before!.w);
        else if (k > 0) end += PAIR_GAP * Math.min(w, before!.w);
        of.push({ uid, fit, w, at: end + w / 2 });
        end += w;
      });
      if (g.over) end += SEAT * of.at(-1)!.w;
    });
    return { of, end };
  };
  /** The lines as they stand, those of the first at the front: each climbs until its faces are over the heads before them. */
  const stood = (lines: readonly Line[], sizes: readonly number[], seen: number = COUPLED.seen) => {
    const all: (Caged & { readonly w: number; readonly h: number; readonly foot: number })[] = [];
    let foot = 0;
    lines.forEach((line, k) => {
      const s = sizes[k]!, apart = across(line, s, 0).end, close = across(line, s, HUDDLE).end;
      const { of, end } = across(line, s, apart <= room ? 0 : Math.min(HUDDLE, (HUDDLE * (apart - room)) / (apart - close)));
      const here = of.map((m) => ({ ...m, x: m.at + (room - end) / 2, h: tall(m.uid) * m.fit }));
      const heads = here.flatMap((m) => all.filter((f) => Math.abs(f.x - m.x) < 0.3 * (f.w + m.w)).map((f) => f.foot + f.h - (1 - seen) * m.h));
      if (k > 0) foot = Math.max(foot + COUPLED.climbs * Math.min(...here.map((m) => m.h)), ...heads);
      for (const m of here) all.push({ uid: m.uid, fit: m.fit, x: m.x, up: foot / m.h, line: k, w: m.w, h: m.h, foot });
    });
    return all;
  };
  const ways = Array.from({ length: Math.min(COUPLED.lines, groups.length) }, (_, n) => {
    const ends = Array.from({ length: n + 2 }, (_, r) => Math.ceil((r * groups.length) / (n + 1)));
    const lines = ends.slice(1).map((to, r) => groups.slice(ends[r]!, to));
    const widest = lines.map((line) => largest((s) => across(line, s, HUDDLE).end <= room));
    const sizes = (s: number): readonly number[] => widest.map((w) => Math.min(w, s, COUPLED.larger * Math.min(s, ...widest)));
    const under = (all: ReturnType<typeof stood>): boolean => all.every((m) => m.foot + m.h <= high);
    const own = sizes(largest((s) => under(stood(lines, sizes(s)))));
    const more = largest((k) => under(stood(lines, own, COUPLED.seen + k * COUPLED.spare)));
    return { all: stood(lines, own, COUPLED.seen + more * COUPLED.spare), least: Math.min(...own) };
  });
  const best = ways.reduce((a, w) => (w.least > 1.02 * a.least ? w : a), ways[0]!);
  return best.all.map(({ uid, fit, x, up, line }) => ({ uid, fit, x, up, line })).toSorted((a, b) => b.line - a.line);
}

/** The largest share of a size at which it still fits. */
function largest(fits: (s: number) => boolean): number {
  if (fits(1)) return 1;
  let [low, over] = [0, 1];
  for (let k = 0; k < 14; k++) {
    const s = (low + over) / 2;
    if (fits(s)) low = s;
    else over = s;
  }
  return low;
}
