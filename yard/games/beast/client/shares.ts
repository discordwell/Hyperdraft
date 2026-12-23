import type { LayoutInput, Stand } from "./table.tsx";
import { thingFigure } from "./shape.tsx";

// How a row's room is shared among its figures: pure, read by the desk's layout (table.tsx) and the phone's
// (phone/fight.tsx) alike.

/**
 * Widths that fill `span`, one for each of `wants`: each its want, with what is left shared evenly, when they all fit;
 * else the kept ones (`keep`: an old thing, packet section 9: "the furniture gives way, never the cage and never an old
 * thing") their whole want, none under `least`, and the rest their want times one measure, none under `least`, when that fits; else each its
 * want times one measure for all, none under `least`; else the span shared evenly. Regression (the looker-rules, T7 r1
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
  const at = keep.some((x) => x) && others > 0 && kept + least * others <= span && plain(1).reduce((a, b) => a + b, 0) > span ? plain : (k: number) => wants.map((x) => Math.max(least, x * k));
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

/** Where a thing of SCP-3125's room stands (table.tsx `sizeOf`): the portal behind the row, the terminal before it, the boss's part and the open door alone. */
const placed = (i: LayoutInput, place: "front" | "back"): number | undefined => i.roster.find((uid) => i.sizes.get(uid)?.place === place);

/**
 * How much of the room's side the row of the things he fights has, and how many stand in it at the most, so the floor
 * under them never moves while the fight goes on: five spiders come in SCP-3125's room (BRIEF 5.72, 2026-12-21), beside
 * its terminal; its part, the open door and the Doorman Unlocked have the row to themselves and whom he lets in, all fight
 * long (2026-12-23: with one let in, his first cell went from the side to the middle); every other room's row is its whole roster.
 */
export function rowRoom(i: LayoutInput): { readonly share: number; readonly most: number; readonly last: "script" | "alone" | null } {
  if (placed(i, "front") !== undefined || placed(i, "back") !== undefined) return { share: 0.8, most: 5, last: "script" };
  const alone = i.roster.some((uid) => i.sizes.get(uid)?.place === "alone");
  return alone ? { share: 1, most: 1, last: "alone" } : { share: 1, most: i.roster.length, last: null };
}

// After the Doorman, each earlier cell is still on stage. Give them one bank, with members of a cell adjacent,
// so the row can belong to the current fight. The desk and phone pass the space between the cage and the far
// edge, below the captions. The portal sits upstage and the computer keeps a clear corner at the apron.
export function lastRoom(i: LayoutInput, left: number, right: number, top: number, ground: number, heroH: number, lineShare: number, tap = 0) {
  const spots = new Map<number, Stand>();
  const place = (uid: number, x: number, y: number, height: number) => {
    spots.set(uid, { id: thingFigure(uid), feet: { x, y }, height, intent: { x, y: y - height } });
  };
  const { last } = rowRoom(i);
  if (last === null) return { row: i.roster, from: left, to: right, spots, ceiling: top };
  const portal = placed(i, "back"), terminal = placed(i, "front"), script = last === "script";
  const w = right - left, h = ground - top;
  const width = (uid: number) => 2 * Math.max(.3, i.sizes.get(uid)?.reach ?? .5);
  const row = i.roster.filter(uid => uid !== terminal && uid !== portal && i.stands.get(uid) !== "shut");
  // At four and five spiders, make room for each Fright bar (a tap on a phone) before sizing the desk.
  const tear = portal === undefined ? 0 : tap;
  // Share the spare width with the tear on phones, keeping it taller than the seated figure.
  const gap = w * .025;
  const spare = w - gap - row.length * lineShare;
  const share = tap && portal !== undefined && terminal !== undefined ? width(terminal) / (width(terminal) + width(portal) * 1.1) : 1;
  const placeWidth = Math.max(w * .16, Math.min(w * .35, spare - tear, spare * share));
  const desk = terminal === undefined ? 0 : Math.min(Math.max(48, heroH * i.sizes.get(terminal)!.scale), placeWidth / width(terminal), h * .58);
  const edge = right - (terminal === undefined ? 0 : width(terminal) * desk + gap);
  if (terminal !== undefined) place(terminal, right - desk * width(terminal) / 2, ground, desk);
  const margin = portal === undefined ? 0 : Math.min(.25 * w, Math.max(tear, edge - left - row.length * lineShare));
  if (portal !== undefined) {
    // Even with four spiders, leave the portal a clear tap beside the first spider's intent.
    const room = tap ? margin : w * .29;
    const tall = Math.min(heroH, h * (margin ? .74 : .59), room / width(portal));
    place(portal, left + Math.min(room / 2, tall * width(portal) / 2 + .025 * w), top + tall, tall);
  }
  const shut = i.roster.filter(uid => i.stands.get(uid) === "shut");
  const past = [...new Set([...(i.cells ?? []).flat().filter(uid => shut.includes(uid)), ...shut])];
  // On the shortest phones put the cells just behind the desk, clear of the attack chips.
  const short = h < 145;
  const celled = (uid: number) => Math.max(.9, width(uid) + .15);
  const bank = !script ? Math.min(w * .34, past.reduce((sum, uid) => sum + celled(uid), 0) * h * .23) : short && terminal !== undefined ? right - edge : w * .54;
  const slot = bank / Math.max(1, past.length);
  const back = !script ? ground : short ? ground - desk - .035 * h : top + Math.min(h * .35, (h - 110) * .65);
  past.forEach((uid, k) => {
    const height = Math.min(h * .23, (back - top) * .84, slot / celled(uid));
    place(uid, right - bank + (k + .5) * slot, back, height);
  });
  const from = left + margin;
  const to = script || !past.length ? edge : right - bank - w * .02;
  return { row, from, to, spots, ceiling: script && past.length && !short ? back + h * .02 : top };
}

/**
 * The share of the open cage's box its bars stand in, from the left: its gate stands open in the rest (art.tsx
 * `openCage`). What is in the cage stands between the bars. Regression (a fresh player, 2026-12-23): the huddle was laid
 * across the whole box, so with a guard in it the Clerk stood behind the open gate, outside.
 */
export const CAGE_BODY = 0.8;

/** How far two things in the cage overlap, as a share of the narrower one's drawing: they huddle. */
export const HUDDLE = 0.35;
/** How far they overlap at the most, in a cage too narrow for them, before any of them is drawn smaller. */
const CRUSH = 0.45;
/** Two pairs in the cage stand this far apart, and the one left over has room for another of its own width by this share of it (A Cell for Two). */
const PAIR_GAP = 0.12;
export const SEAT = 0.4;

/**
 * The things in the cage in the order they stand, the measure they are all shrunk by, and how far from the cage's inside
 * the middle of each is: one huddle in board order, or, where they pair off, each pair a huddle of its own in the order
 * they ran in, the one left over with room beside it. `room`: the width between the bars. `wide`: a thing's own width.
 */
export function cagedSpots(i: Pick<LayoutInput, "roster" | "stands" | "pairs">, room: number, wide: (uid: number) => number): { readonly inCage: readonly number[]; readonly fit: number; readonly x: ReadonlyMap<number, number> } {
  const inside = i.roster.filter((uid) => i.stands.get(uid) === "cage");
  const told = (i.pairs ?? []).map((p) => ({ of: p.of.filter((uid) => inside.includes(uid)), over: p.over === true })).filter((p) => p.of.length > 0);
  const rest = inside.filter((uid) => !told.some((p) => p.of.includes(uid)));
  const groups = [...told, ...(rest.length === 0 ? [] : [{ of: rest, over: false }])];
  const laid = (overlap: number): { readonly x: ReadonlyMap<number, number>; readonly at: number } => {
    const x = new Map<number, number>();
    let at = 0;
    groups.forEach((g, k) => {
      if (k > 0) at += PAIR_GAP * wide(g.of[0]!);
      g.of.forEach((uid, n) => {
        if (n > 0) at -= overlap * Math.min(wide(uid), wide(g.of[n - 1]!));
        x.set(uid, at + wide(uid) / 2);
        at += wide(uid);
      });
      if (g.over) at += SEAT * wide(g.of[0]!);
    });
    return { x, at };
  };
  const loose = laid(HUDDLE).at;
  const tight = laid(CRUSH).at;
  // The width falls evenly as they close up, so the overlap that just fits is read off the two.
  const { x, at } = laid(loose <= room ? HUDDLE : tight >= room ? CRUSH : HUDDLE + ((CRUSH - HUDDLE) * (loose - room)) / (loose - tight));
  const fit = at <= room ? 1 : room / at;
  return { inCage: groups.flatMap((g) => g.of), fit, x: new Map([...x].map(([uid, m]) => [uid, (room - at * fit) / 2 + m * fit])) };
}
