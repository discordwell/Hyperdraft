// Each scene of a story as a panel: where the camera stands, what is in the picture, and what the ship says over it. The state
// it shows is the one that was: these wounds, these hands, on these things. Places are in dots of her picture (`shot.ts`).

import { book, tongue } from "../../../content/game.ts";
import { WHOLE } from "../../../rules/siege.ts";
import { ROOM_SEEN, type RoomId, SEES, WAITS } from "../../../story/comic/saga.ts";
import { peopleOf } from "../../peoples.ts";
import { WAITING } from "../chapter/waits.ts";
import { broadOf, isLow, isUpright, slimFirst, stands } from "../chapter/figures.ts";
import { boxOf, lay, shaken } from "../draw.ts";
import type { Balloon, Box, Lay, Panel, Picture, Point } from "../page.ts";
import { figureOf, ofOthers, printOf } from "./events.ts";
import type { Turn, Who } from "./log.ts";
import { aShip, gang, nameOf, theShip, upper } from "./names.ts";
import { type Hand, type Shot, type Sky, type Thing, coarse, lies, nameOfShot, numbered, shapeOf, shotOf } from "./shot.ts";
import type { Scene, Told } from "./story.ts";

/** A caption in a corner of its panel. */
type At = "tl" | "tr" | "bl" | "br";
/** Where the words of a picture may stand, one after another, so that they lie on no face, on nothing that breaks and on nothing that waits; `one`: where a single one does; how much of the width they may have (from 1 on: a band along the edge, 1.8 for eight tenths), and of the height, each of them. */
export type Places = { readonly at: readonly At[]; readonly one?: At; readonly wide?: number | readonly number[]; /** The most that one of them may have of its height, and all of them together. */ readonly high?: number; readonly all?: number; /** So far from the right edge: on a small phone the button for the sound lies on that corner of a picture that fills it. */ readonly clear?: number };
const wideOf = (wide: Places["wide"], i: number): number | undefined => (typeof wide === "number" || wide === undefined ? wide : (wide[i] ?? wide.at(-1)));
export function caption(text: string, [x, y, w, h]: Box, at: At, slant: readonly [number, number] = [0, 0], narrow = 1): Balloon {
  let it: Balloon = { who: "", kind: "tell", text, at: [0, 0], wide: Math.min(narrow > 1 ? 880 : w > 860 ? 560 : 430, (narrow > 1 ? narrow - 1 : narrow) * w, w - 60 - Math.abs(slant[0]) - Math.abs(slant[1])) }, [, , bw, bh] = boxOf(lay(it));
  if (bw > w - 26) { it = { ...it, wide: w - 56, size: 0.85 }; [, , bw, bh] = boxOf(lay(it)); }
  return { ...it, at: [at[1] === "l" ? x + 13 + slant[0] + bw / 2 : x + w - 13 - slant[1] - bw / 2, at[0] === "t" ? y + 13 + bh / 2 : y + h - 13 - bh / 2] };
}
/** Where something is cut into the lower right corner nothing is said there: it goes to the left. */
const beside = (it: Places): Places => ({ ...it, at: it.at.map((q) => (q === "br" ? "bl" : q)), ...(it.one === "br" ? { one: "bl" as const } : {}), wide: typeof it.wide === "object" ? it.wide.map((n) => Math.min(0.58, n)) : it.wide === undefined ? 0.58 : it.wide > 1 ? it.wide : Math.min(0.58, it.wide) });
const placed = (say: readonly string[], box: Box, { at, one, wide, clear = 0 }: Places, lean: readonly [number, number]): readonly Balloon[] => say.map((text, i) => caption(text, box, say.length === 1 ? (one ?? at[0]!) : (at[i] ?? at.at(-1)!), [lean[0], lean[1] + clear], wideOf(wide, i)));
/** How much too large these words are for their picture: 0 where they have room, clear of each other. In shares of its height. */
function tooLarge(say: readonly string[], box: Box, places: Places, lean: readonly [number, number]): number {
  if (say.length === 0) return 0; if (say.length > Math.max(1, places.at.length)) return 2;
  const all = placed(say, box, places, lean).map((b) => boxOf(lay(b))), h = box[3], high = all.reduce((n, b) => n + b[3], 0) / h, one = Math.max(...all.map((b) => b[3])) / h, most = places.high ?? 0.5;
  const out = all.reduce((n, b) => n + Math.max(0, box[1] - b[1], b[1] + b[3] - box[1] - h, box[0] - b[0], b[0] + b[2] - box[0] - box[2]) / h, 0);
  const meet = all.some((a, i) => all.slice(i + 1).some((b) => a[0] < b[0] + b[2] + 8 && b[0] < a[0] + a[2] + 8 && a[1] < b[1] + b[3] + 14 && b[1] < a[1] + a[3] + 14));
  return Math.max(0, one - most) + Math.max(0, high - (all.length > 1 ? (places.all ?? Math.max(0.66, most)) : most)) + 2 * out + (meet ? 0.4 : 0);
}

// ---------------------------------------------------------------------------
// Pictures.

/** Where her bays are cut, 0 at her bow. */
const RIBS = [1077, 898.9, 720.9, 542.9, 364.9] as const, CUT = 291;
/** Which picture stands for a ship that has none of its own on a page. */
const FACE: Readonly<Record<string, string>> = { station: "everythingInItsPlace", chain: "capstan", cable: "properDistance" };
const faceOf = (kind: string): string => FACE[kind] ?? kind;
const isCourt = (kind: string): boolean => peopleOf(faceOf(kind)) === "court" || ["everythingInItsPlace", "station", "appeal", "sentence"].includes(kind);
const whose = (kind: string): "melk" | "bitaxi" | "court" => (isCourt(kind) ? "court" : (peopleOf(faceOf(kind)) ?? "melk"));
/** How long a ship is beside her, whose length is 1736. */
function longOf(kind: string): number { const k = faceOf(kind), rank = book.groups[k]?.rank, high = shapeOf(k)?.high ?? 0.6; const base = rank === "boss" ? 1450 : isCourt(k) ? 1100 : rank === "hard" ? 780 : 560; return high > 1.5 ? (base * 1.05) / high : high > 0.95 ? base * 0.72 : high < 0.3 ? base * 1.25 : base; }
/** So long, or of one that stands upright so high. */
const largest = (kind: string, long: number): number => { const high = shapeOf(faceOf(kind))?.high ?? 0.6; return high > 1.5 ? (long * 1.05) / high : long; };
const turned = ([x, y]: Point, deg: number): Point => { const a = (deg * Math.PI) / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
/** The ship so that what it strikes with is at this place. */
function strikes(kind: string, at: Point, long: number, turn: number, dark = false): Thing {
  const k = faceOf(kind), s = shapeOf(k), [bx, by] = turned(s === null ? [-0.4, 0.2] : [s.bow[0] * long, s.bow[1] * long], turn);
  return { t: "ship", kind: k, at: [at[0] - bx, at[1] - by], long, turn, as: "strikes", ...(dark ? { dark: true } : {}) };
}
/** Of these the two halves are painted. */
const HALVES: ReadonlySet<string> = new Set(["talok"]);
const BIG: ReadonlySet<string> = new Set(["greatArm"]);
const sizeOf = (card: string): number => (BIG.has(card) ? 210 : card === "palm" || card === "pinkie" ? 118 : 138);
const partOf = (card: string): string => (card === "palm" ? "plain-hold" : card);
const near = (x: number, but: ReadonlySet<number>): number => { const free = RIBS.filter((r) => !but.has(r)), all = free.length > 0 ? free : [...RIBS]; return all.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)); };

/** Her hands as they were on her wounds and on a ship that is over her there: each comes up out of the bay nearest to where it is wanted. */
function atWork(t: Turn, ship: { readonly at: Point; readonly r: Point } | null, kind: string): readonly Hand[] {
  const ids = new Set(t.foes.filter((f) => f[1] === kind || faceOf(f[1]) === faceOf(kind)).map((f) => f[0])), used = new Set<number>(), out: Hand[] = [], on = t.hands.filter(([, x]) => x !== null && ids.has(x)).sort((a, b) => sizeOf(b[0]) - sizeOf(a[0])).slice(0, 4), wounds = t.hands.filter(([, x]) => x !== null && /^w\d$/.test(x)).slice(0, 5);
  const count = new Map<string, number>();
  for (const [card, x] of wounds) {
    const rib = Number(x!.slice(1)), wx = RIBS[rib]!, nth = count.get(x!) ?? 0, side = (nth % 2 === 0) === (rib < 4) ? 1 : -1; count.set(x!, nth + 1);
    const root = near(wx + side * 150, used); used.add(root); const from = side > 0 ? Math.max(root, wx + 20) : Math.min(root, wx - 20);
    out.push({ part: partOf(card), from: [from, 210], bend: [wx + side * (112 + 26 * nth), 20 - 34 * nth], to: [wx + side * (52 + 12 * nth), 178 + 14 * nth], turn: side > 0 ? 112 : 68, size: sizeOf(card) * 0.96, ...(side > 0 ? {} : { flip: true }) });
  }
  if (ship !== null) on.forEach(([card], i) => {
    const a = ([14, 66, 118, 164][i] ?? 14) * (Math.PI / 180), size = sizeOf(card) * 0.88, palm: Point = [ship.at[0] + Math.cos(a) * ship.r[0], ship.at[1] + Math.sin(a) * ship.r[1]], turn = (a * 180) / Math.PI + 180 + (i === 0 ? 8 : 0), b = (turn * Math.PI) / 180, to: Point = [palm[0] - Math.cos(b) * size * 0.95, palm[1] - Math.sin(b) * size * 0.95], root = near(to[0] + 120, used); used.add(root);
    const mid: Point = [(root + to[0]) / 2 + (to[0] < root ? 120 : -60), Math.min(20, (to[1] + 210) / 2 - 40)];
    out.push({ part: partOf(card), from: [root, 210], bend: mid, to, turn, size });
  });
  // The large ones lie behind the small ones, and nothing is hidden twice.
  return out.sort((a, b) => b.size - a.size);
}
type Make = { readonly of: string | Picture; readonly sees: string; /** Where its words stand; none: it has none. */ readonly says?: Places };
/** Somebody in a door: they stand to the right, whole, and the words have the left. `door`: how far down the sill is, and where its middle is. */
/** A door that is higher than wide has no room beside a face: there the words stand at their feet, and they in the middle. */
const slimDoor = ({ w, h, cut }: How): boolean => cut !== true && w < 420 && h > 1.05 * w;
/** Whoever comes through a door has a face, and the words stand at their feet. */
const atFeet = (how: How, id: string): Places => (how.cut === true ? { at: ["tl"], wide: 0.36 } : { at: [/* over the head of whoever is low (Oksana had them on her face, 2026-12-27) */ isLow(id) ? "tl" : "bl"], ...(slimDoor(how) ? {} : { wide: 0.66 }), high: 0.36 });
function inDoor(of: "cell" | "hatch", id: string, how: How): Picture {
  const { w, h, cut } = how;
  const [mid, sill, tall] = of === "cell" ? [0.56, 0.81, 0.52] : [0.5, 0.8, 0.46], shape = 1.25, seen = Math.min(1, 1.12 * tall + 0.12), rw = Math.min(1, (seen * (w / h)) / shape), rh = (rw * shape) / (w / h), y = Math.max(0, Math.min(1 - rh, sill + 0.07 * Math.min(1, rh / 0.6) - rh)), x = Math.max(0, Math.min(1 - rw, mid - (cut === true ? 0.46 : slimDoor(how) ? 0.52 : 0.68) * rw));
  return { of, shows: [x, y, rw, rh], lays: [stands(id, [mid, sill], Math.min(tall, rh * 0.78)).lay] };
}
type How = { /** How many captions stand in it. */ readonly n: number; /** How high the first of them is, where it has all of the width. */ readonly top?: number; readonly w: number; readonly h: number; readonly act: number; readonly seed: number; /** What waits will be cut into its lower right corner. */ readonly cut?: true; };
const shot = ({ w, h }: How, s: Omit<Shot, "w" | "h">): string => nameOfShot({ w: Math.round(w), h: Math.round(h), ...s });
const skyOf = (act: number): Sky => (`act${Math.max(1, Math.min(3, act))}` as Sky);
const her = (o: Omit<Extract<Thing, { t: "her" }>, "t"> = {}): Thing => ({ t: "her", ...o });
/** The container that is told of: the last that was thrown at that ship, or the one before it, in its own colour. A run that an older build wrote down does not say which, and then it is one of those that were aboard. */
const crateIn = (x: { readonly crates?: readonly number[] | undefined; readonly turn?: Turn | null }, before = 0): number => { const no = x.crates?.at(-1 - before); return no !== undefined ? numbered(no) : (x.turn?.boxes.at(before) ?? 1 + 2 * before); };
/** So that this many dots of the scene are seen from side to side, or from top to bottom, whichever asks for less. */
const fits = ({ w, h }: How, wide: number, high: number): number => Math.min(w / wide, h / high);
const covers = ({ w, h }: How, wide: number, high: number): number => Math.max(w / wide, h / high);

/** The captain at his ease. A low panel begins just above the heads of his spare bodies, and has all of him in it. */
const calm = ({ w, h }: How): Picture => { const high = 1672 / 941 / (w / h); return { of: "cabin-calm", ...(high >= 0.94 ? {} : { shows: [0, Math.min(0.13, Math.max(0.07, 0.8 - high)), 1, high] as const }) }; };
/** What comes out of an open lid of Absolute: a square beam with a blunt head. */
function ram([x0, y0]: Point, [x1, y1]: Point, wide: number): readonly Thing[] {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, [ux, uy] = [(x1 - x0) / l, (y1 - y0) / l], at = (along: number, side: number): Point => [x0 + ux * along - uy * side, y0 + uy * along + ux * side], quad = (a: number, b: number, s: number, t: number): readonly Point[] => [at(a, s), at(b, s), at(b, t), at(a, t)], w = wide / 2, head = l - 1.15 * wide;
  const field = (points: readonly Point[], fill: string, line = true): Thing => ({ t: "field", points, fill, ...(line ? { line: true as const } : {}) });
  return [field(quad(0, head, -w, w), "#efece2"), field(quad(0, head, 0.35 * w, w), "#c5c8c4", false), field(quad(head - 0.5 * wide, head, -1.15 * w, 1.15 * w), "#a9aeac"), field(quad(head, l, -1.45 * w, 1.45 * w), "#efece2"), field(quad(head, l, 0.5 * w, 1.45 * w), "#c5c8c4", false)];
}
/** The end of the last battle, seen from far off: the city along the foot of the picture, she over it, small, with her hands up, and over her, as wide as there is sky, the ship; its words have the two corners at the top. */
function lastly(how: How, kind: string): { readonly k: number; readonly over: number; readonly ship: (as: "whole" | "left" | "right") => Thing; readonly she: (t: { readonly boxes: readonly number[] } | null, by: Who | null, broke?: boolean, held?: readonly string[], hands?: readonly string[]) => Thing; readonly city: (lights: number) => Thing } {
  const k = Math.max(how.w / 2900, how.h / 1800), foot = how.h / k / 2, high = shapeOf(kind)?.high ?? 0.3, long = high > 0.6 ? 2000 : Math.min(2500, 620 / high), low = foot - (high > 0.6 ? 1010 : 960), y = low - (high * long) / 2, halves = HALVES.has(kind);
  return {
    k, over: low,
    ship: (as) => { if (as === "whole") return { t: "ship", kind, at: [0, y], long }; const side = as === "left" ? -1 : 1; return { t: "ship", kind, at: halves ? [side * 0.3 * long, y + (side < 0 ? 130 : 60)] : [side * 0.09 * long, y + (side < 0 ? 50 : -30)], long, turn: side * (halves ? 14 : 6), as: halves ? (side < 0 ? "bow" : "stern") : as }; },
    // Up there are all her hands, with what was in them; those that had hold of it are at it, the others stay lower ("my Great Arm never touched the flagship"; one player, 2026-12-27. Five plain arms and no part of hers; another, 2026-12-28).
    she: (t, by, broke = false, held = [], hands = undefined) => {
      const its = by?.startsWith("c:") === true ? by.slice(2) : null, all = hands !== undefined && hands.length > 0 ? hands.slice(0, 8) : [...new Set([...held, ...(its === null ? [] : [its])]), "palm", "palm", "palm", "palm", "palm"].slice(0, 5), rest = [...all], own = its === null ? -1 : rest.indexOf(its); if (own >= 0) rest.splice(own, 1);
      // Whatever ended it is in the middle.
      const mid = Math.floor((all.length - 1) / 2), row = own < 0 ? rest : [...rest.slice(0, mid), its!, ...rest.slice(mid)], less = Math.min(1, 6 / row.length), left = [...held];
      const arms = row.map((part, i): Hand => { const u = row.length === 1 ? 0 : (2 * i) / (row.length - 1) - 1, x = 720.9 + 356 * u, first = i === mid && own >= 0, had = first || left.includes(part); if (!first && had) left.splice(left.indexOf(part), 1); const size = first ? 210 : Math.max(had ? 150 : 122, 0.92 * sizeOf(part)) * less; return { part: partOf(part), from: [x, 210], bend: [x + (broke ? 150 : 90) * u + (first ? 60 : 0), 20], to: [x + (broke ? 330 : 190) * u, first ? -230 : had ? -200 - 25 * (i % 2) : -70 - 45 * (i % 2)], turn: -90 + (broke ? 26 : 14) * u, size }; });
      return her({ at: [-868 * 0.62, foot - 860], k: 0.62, boxes: t?.boxes ?? [], lid: 1, looks: [-0.3, -1], arms: arms.toSorted((a, b) => b.size - a.size) });
    },
    city: (lights) => ({ t: "city", lights, at: [0, foot + 70], wide: 2680 }),
  };
}
/** Both of them, where there is room for two beside each other; else nobody. */
const pairIn = (people: readonly string[], { w, h }: How): readonly string[] => (people.length < 2 || people.slice(0, 2).reduce((n, id) => n + broadOf(id), 0) * 0.56 + 0.08 > w / h ? [] : people.slice(0, 2));
/** Rooms of hers in which people meet, each painted without anybody: how far to the right the middle of its free floor is. */
const ROOMS: Readonly<Record<RoomId, number>> = { mess: 0.76, "arm-root": 0.77, "window-seats": 0.7, roof: 0.68, tanks: 0.66 };
const PAINTED = 1672 / 941, /** Of a caption: nearly all of the width, also in a wide picture. */ ALL_WIDE = 1.95;
/** One of these rooms, with as many people in it as it has room for, three at the most; `whole`: all of them, closer together. Their faces are under the words, or beside them where the picture is broad. */
function roomOf(room: RoomId, people: readonly string[], { w, h, n: says, top = 100 }: How, whole = false): { readonly of: Picture; readonly says: Places } {
  const shape = w / h, broad = shape > 2.1, wide = Math.min(1, shape / PAINTED), high = Math.min(1, PAINTED / shape), mid = Math.min(ROOMS[room], 1 - 0.02 - (broad ? 0.2 : 0)), /* no taller than there is room under the words (their third line reached down to Lucian's eyes; found 2026-12-27) */ under = (30 + top) / h, tall = broad ? Math.min(0.56, 0.86 * high) : Math.max(0.36, Math.min(says > 1 ? 0.54 : 0.57, 0.95 - (1 - high) - under * high));
  // Each has as much room as they are broad, and as many are there as fit beside each other.
  const broadly = (id: string): number => (tall * broadOf(id)) / PAINTED + 0.045, room_ = broad ? 0.52 : 0.97 * wide, sumOf = (ids: readonly string[]): number => ids.reduce((n, id) => n + broadly(id), 0), all = people.slice(0, 3); while (!whole && all.length > 1 && sumOf(all) > room_) all.pop();
  const close = Math.min(1, room_ / sumOf(all)), need = (id: string): number => broadly(id) * close, sum = sumOf(all) * close, x = Math.max(0, Math.min(1 - wide, mid - wide / 2)), y = Math.max(0, 1 - high), from = Math.max(x, Math.min(x + wide - sum, mid - sum / 2)), at = (i: number): number => from + all.slice(0, i).reduce((n, id) => n + need(id), 0) + need(all[i]!) / 2;
  return { of: { of: `room-${room}`, ...(wide > 0.98 && high > 0.98 ? {} : { shows: [x, y, wide, high] as const }), lays: all.map((id, i) => ({ id, i, /* between the words above and those below */ back: isLow(id) && says > 1 && !broad })).toSorted((a, b) => Number(b.back) - Number(a.back)).map(({ id, i, back }) => stands(id, [at(i), back ? 0.8 : i % 2 === 0 ? 0.95 : 0.975], tall, PAINTED).lay) }, says: broad ? { at: ["tl", "bl"], wide: 0.42, high: 0.62, all: 0.92 } : { at: ["tl", "bl"], one: "tl", wide: ALL_WIDE, high: 0.36, all: 0.66 } };
}
/** The painting of an event, as a print that lies on the picture of the room in which it is talked over; beside it, where there is room for them, two of the crew. */
function printed([file, pw, ph]: readonly [string, number, number], room: RoomId, people: readonly string[], how: How): { readonly of: Picture; readonly says: Places } {
  const { w, h, top = 100 } = how, base = roomOf(room, [], how, true), [x, y, wide, high] = base.of.shows ?? [0, 0, 1, 1], broad = w / h > 2.1, crew = w / h > 1.45 && !broad ? pairIn(people, { ...how, w: 0.5 * w }) : [];
  const free = broad ? { x: 0.45 * w, y: 20, w: 0.53 * w, h: h - 40 } : { x: 24, y: 13 + top + 16, w: (crew.length > 0 ? 0.56 : 1) * w - 48, h: h - top - 53 }, edge = 1.06, k = Math.min(free.w / (pw * edge), free.h / (ph * edge)) * 0.96, turn = (how.seed % 2 === 0 ? 1 : -1) * (1.2 + (how.seed % 3) * 0.5);
  const lay: Lay = { put: `print:${file}`, at: [x + ((free.x + free.w / 2) / w) * wide, y + ((free.y + free.h / 2) / h) * high], w: ((pw * k * edge) / w) * wide, turn };
  return { ...base, of: { ...base.of, lays: [...crew.map((id, i) => stands(id, [x + (0.7 + 0.19 * i) * wide, y + (i === 0 ? 0.95 : 0.975) * high], 0.56 * high, PAINTED).lay), lay] }, says: { ...base.says, ...(broad ? { wide: 0.42 } : {}) } };
}
/** Hardly broader than high: what stands beside the words in others is under them there. */
const slimOf = ({ w, h }: How): boolean => w < 1.25 * h;
/** What happened at some signals is a thing of hands and ships, and has a picture of its own; else it is talked over in a room of hers. */
function eventOf(signal: string, how: How): Omit<Shot, "w" | "h" | "sky"> | null {
  const { seed } = how, dead = signal.startsWith("before"), box = (at: Point, size: number, turn = 0): Thing => ({ t: "box", n: seed % 6, at, size, turn }), hand = (part: string, from: Point, bend: Point, to: Point, turn: number, size: number): Thing => ({ t: "hand", part, from, bend, to, turn, size });
  // Whoever the words are about is a cut-out of the game's in the clear line: laid out in units of the page, below the words.
  const { w, h } = how, top = Math.min(0.5 * h, (how.top ?? 90) + 24) - h / 2, room = h / 2 - top, piece = (name: string, at: Point, wide: number, turn = 0, flip = false): Thing => ({ t: "piece", name, at, wide, turn, ...(flip ? { flip: true as const } : {}) }), whole = (things: readonly Thing[]): Omit<Shot, "w" | "h" | "sky"> => ({ at: [0, 0], k: 1, things });
  if (signal === "afloat") { const slim = w < 1.3 * room, hand_ = Math.min(1.24 * room, (slim ? 0.8 : 0.92) * w), x = -w / 2 + Math.max(0.3 * hand_, 0.26 * w), y = h / 2 + 12 - hand_ / 2, tip: Point = [x + 0.449 * hand_, y - 0.271 * hand_], high = 0.6 * hand_, left = w / 2 - tip[0], over = y - 0.36 * hand_ - top; /* his ship: beside him, or in a narrow picture over the hand */ return whole([slim ? piece("corvette-broken", [0.04 * w, top + 0.5 * over], Math.min(0.8 * w, 2.1 * over), 8) : piece("corvette-broken", [tip[0] + 0.56 * left, top + 0.3 * room], Math.min(0.94 * left, 0.9 * room), 12), piece("fight-finger", [x, y], hand_), piece("pilot-holds", [tip[0] - 0.02 * hand_, tip[1] + 0.46 * high], (high * 236) / 612)]); }
  if (signal === "twoIntoOne") { const high = Math.min(1.02 * room, 1.04 * w); return whole([hand("plain-hold", [-0.62 * w, 0.62 * h], [-0.42 * w, 0.4 * h], [-0.3 * w, 0.5 * h - 0.4 * room], -58, 0.24 * room), hand("plain-hold", [0.62 * w, 0.62 * h], [0.42 * w, 0.4 * h], [0.3 * w, 0.5 * h - 0.4 * room], -122, 0.24 * room), piece("army-surgeon", [0, h / 2 - 0.5 * high], (high * 1000) / 1102)]); }
  if (signal === "hisPiece") { const wide = Math.min(1.24 * room, 0.8 * w); return whole([her({ at: [-w / 2 - 1736 * 0.62 + 0.34 * w, h / 2 - 0.62 * 400], k: 0.62, lid: 1, looks: [1, -0.3] }), piece("captain-beaten", [w / 2 - 0.56 * wide, h / 2 - 0.36 * wide], wide)]); }
  if (signal === "blanketBack") { const high = Math.min(1.02 * room, 1.1 * w); return whole([piece("who-sentry", [0.06 * w, h / 2 - 0.47 * high], (high * 1152) / 1366)]); }
  if (signal === "calf") { const wide = Math.min(1.3 * room, 0.72 * w); return whole([her({ at: [-868 * 1.05, h / 2 - 0.3 * room], k: 1.05, lid: 0.8, looks: [0.3, -1] }), piece("calf", [0.08 * w, top + 0.4 * room], wide)]); }
  if (signal === "nest") { const wide = Math.min(1.7 * room, 0.86 * w); return whole([piece("nest-ship", [0.05 * w, top + 0.44 * room], wide), hand("plain-hold", [-0.5 * w, 0.72 * h], [-0.24 * w, 0.62 * h], [-0.08 * w, top + 0.86 * room], -72, 0.2 * room)]); }
  if (signal === "fairExchange") { const wide = Math.min(2.6 * room, 1.02 * w); return whole([piece("exchange", [0.03 * w, top + 0.3 * room], wide), her({ at: [-0.46 * wide, h / 2 - 0.46 * room], k: (0.96 * wide) / 1736, lid: 1, looks: [0.2, -1] })]); }
  if (signal === "wantsOff") { const wide = Math.min(1.36 * room, 0.9 * w); return whole([piece("pod", [0, top + 0.5 * room], wide)]); }
  if (signal === "gangs") return { at: [0, -130], k: covers(how, 1250, 800), turn: -3, things: [{ t: "ship", kind: "limpet", at: [320, 40], long: 600, turn: -10, as: "strikes" }, { t: "ship", kind: "grinder", at: [-330, 110], long: 600, turn: 170 }, { t: "bits", at: [0, 60], n: 14, far: 360, of: "melk", size: 50, seed }] };
  if (signal === "stuck") return { at: [0, -140], k: covers(how, 1300, 830), turn: 3, things: [{ t: "ship", kind: "picket", at: [330, 60], long: 700, turn: 6, as: "strikes" }, { t: "ship", kind: "oyster", at: [-230, 70], long: 560, turn: -5 }, { t: "bits", at: [60, 60], n: 8, far: 240, of: "court", size: 44, seed }] };
  if (signal === "dummy") return { at: [1050, -330], k: covers(how, 3300, 2120), turn: -2, things: [her({ at: [560, -540], k: 0.9, turn: 9, shut: true, lid: 0.35, looks: [0, 1] }), her({ at: [60, 200], lid: 1, looks: [0.4, -1], boxes: [] })] };
  if (dead) return { at: [860, -330], k: covers(how, 2400, 1540), turn: 4, things: [her({ shut: true, lid: 0, wounds: [12, 0, 18, 9, 0], turn: -4 }), hand("plain-hold", [2100, -560], [1760, -330], [1360, -60], 146, 170)] };
  if (signal === "sprout") return { ...(slimOf(how) ? { at: [170, -190] as const, k: covers(how, 520, 960) } : { at: [-150, 0] as const, k: covers(how, 1050, 700) }), things: [hand("plain-hold", [170, 160], [250, 10], [190, -140], -96, 105), box([170, 210], 260)] };
  if (["thief", "rentedArm", "armBack"].includes(signal)) return { at: [60, -170], k: covers(how, 1150, 780), turn: signal === "thief" ? -4 : 4, things: [box([230, 40], 250, 6), ...(signal === "thief" ? [box([-90, 130], 170, -11)] : []), hand("plain-hold", [-560, 460], [-330, 170], [10, 50], -6, 160)] };
  if (signal.startsWith("trial")) return { ...(slimOf(how) ? { at: [190, -190] as const, k: covers(how, 560, 940) } : { at: [-190, -40] as const, k: covers(how, 1150, 740) }), things: [hand("plain-hold", [180, 640], [230, 330], [180, 90], -92, 190)] };
  if (signal === "bet") return { at: [40, -190], k: covers(how, 1200, 790), turn: -3, things: [{ t: "ship", kind: "picket", at: [180, 60], long: 680, turn: -8 }, hand("plain-hold", [-600, 560], [-330, 260], [-60, 130], -24, 165)] };
  return null;
}
export function make(x: Scene, how: How): Make {
  const { w, h, act, seed } = how, sky = skyOf(act), way = seed % 2 === 0 ? 1 : -1;
  switch (x.s) {
    case "opens": return { of: shot(how, { sky: skyOf(x.act), at: [w > 2.4 * h ? 560 + (seed % 5) * 70 : 868, 262], k: fits(how, 2500, 640 + (seed % 3) * 60), turn: ((seed % 7) - 3) * 0.7, things: [her({ boxes: x.at, lid: 0.6, looks: [1, 0] })] }), says: { at: ["tl"], wide: 0.42, high: 0.8 }, sees: SEES.opens };
    case "worst": {
      const kind = faceOf(x.by[0]?.[0] ?? "picket"), t = x.turn, /* Where it was a wound that bled, and hands lay on it, that is what is told: how large it was, and how little came. */ torn = t.open.indexOf(Math.max(...t.open)), on = t.hands.filter(([, q]) => q === `w${torn}`), held = on.length > 0 && t.hits.length === 0 && x.n < t.open[torn]! && t.open.every((n, i) => n === 0 || i === torn), rib = held ? torn : t.hits.find(([k]) => k === x.by[0]?.[0])?.[1] ?? Math.max(0, t.open.indexOf(Math.max(...t.open))), wx = RIBS[rib]!, court = isCourt(kind), wounds = t.open.map((n, i) => Math.max(n, t.cut[i] ?? 0)), bled = wounds.some((n) => n > 0), long = Math.min(860, Math.max(620, longOf(kind)));
      const ship: Thing = court ? { t: "ship", kind, at: [wx + 40, 150 - ((shapeOf(kind)?.high ?? 0.5) * largest(kind, 1100)) / 2], long: largest(kind, 1100), turn: 0 } : strikes(kind, [wx - 14, 128], long, -20);
      return { of: shot(how, { sky, at: [wx + 40, 96], k: covers(how, 860, 560), turn: 4 * way, things: [her({ wounds, boxes: t.boxes, lid: 1, looks: [wx < 1000 ? -1 : -0.5, -0.4], ...(held ? { arms: atWork({ ...t, hands: on }, { at: [wx, -200], r: [200, 100] }, kind) } : {}) }), ship, { t: "bits", at: [wx + 20, 110], n: 9, far: 230, of: "hers", size: 40, seed, way: [0.4, -0.3] }, ...(bled ? [{ t: "blood", at: [wx + 20, 300], n: 6, far: 190, size: 14, seed: seed + 3, way: [0.8, 0.3] } as Thing] : [])] }), says: { at: ["tl", "br"] }, sees: SEES.worst.replace("{Foe}", upper(x.by.map(([k]) => aShip(k)).join(" and "))) };
    }
    case "spared": {
      // What was to come is there, and so is what kept it off her: nothing of her is broken, and nothing flies but what was held in the way.
      const kind = faceOf(x.kind), wx = RIBS[2]!, court = isCourt(kind), long = court ? largest(kind, 1100) : Math.min(900, Math.max(660, longOf(kind))), by = x.by, /* the Muster is many hulls and one ship */ whole = x.foes.filter((k, i, all) => !["hard", "boss"].includes(book.groups[k]?.rank ?? "") || all.indexOf(k) === i), foes = new Set(whole).size > 2 ? `${aShip(x.kind)} and the others` : gang(whole.length === 0 ? [x.kind] : whole);
      const ship: readonly Thing[] = by === "broke" ? [{ t: "ship", kind, at: [wx - 270, -110], long, turn: -24, as: "bow" }, { t: "ship", kind, at: [wx + 330, -150], long, turn: 20, as: "stern" }, { t: "bits", at: [wx + 20, -140], n: 10, far: 300, of: whose(kind), size: 44, seed }] : [court ? { t: "ship", kind, at: [wx + 40, -40 - ((shapeOf(kind)?.high ?? 0.5) * 1100) / 2], long: 1100, turn: 0 } : strikes(kind, [wx + 26, -36], long, -20)];
      // The ship that was held in the way is one that a hand had hold of.
      const shield = x.turn.foes.find((q) => q[1] !== x.kind && x.turn.hands.some(([, on]) => on === q[0]))?.[1] ?? x.turn.foes.find((q) => x.turn.hands.some(([, on]) => on === q[0]))?.[1] ?? x.kind;
      const hand = (part: string, to: Point, size: number): Thing => ({ t: "hand", part, from: [wx - 330, 420], bend: [wx - 330, 150], to, turn: -36, size }), did = by === "broke" && x.broke?.[0].startsWith("c:") === true ? x.broke[0] : null;
      const held: readonly Thing[] = by === "box" || by === "ship" ? [by === "box" ? { t: "box", n: seed % 6, at: [wx + 10, 14], size: 150, turn: -14 } : { t: "ship", kind: faceOf(shield), at: [wx + 20, 40], long: 380, turn: -8 }, hand("plain-fist", [wx - 90, 60], 130), { t: "bits", at: [wx + 10, -30], n: 7, far: 170, of: whose(kind), size: 34, seed }]
        // The hand that broke it stands between the two halves, and covers neither.
        : did !== null ? [{ t: "hand", part: partOf(did.slice(2)), from: [wx + 60, 460], bend: [wx - 30, 250], to: [wx + 24, 40], turn: -84, size: Math.min(170, sizeOf(did.slice(2))) }] : by !== null && by.startsWith("c:") ? [hand(partOf(by.slice(2)), [wx - 60, -40], 1.1 * sizeOf(by.slice(2)))] : by !== null && by.startsWith("p:") ? [{ t: "person", id: by.slice(2), at: [wx - 130, 160], high: 330 }] : [];
      // In a low picture across the page it is seen from further off, or there would be an arm and no ship.
      return { of: shot(how, { sky, at: [wx + 70, -30], k: Math.min(covers(how, 900, 600), h / 470), turn: -3 * way, things: [her({ boxes: x.turn.boxes, wounds: x.turn.open, lid: 1, looks: [-0.8, -0.6] }), ...ship, ...held] }), says: { /* whoever turned it stands at the left, and has a face */ at: by !== null && by.startsWith("p:") ? ["tr", "br"] : ["tl", "br"], wide: by !== null && by.startsWith("p:") ? 0.6 : 1.86, high: 0.4, all: 0.58 }, sees: SEES.spared.replace("{Foe}", upper(foes)) };
    }
    case "joins": {
      const id = x.who.slice(2), sees = SEES.joins.replace("{who}", nameOf(x.who));
      if (x.who.startsWith("p:")) {
        const cell = x.from === "hard" || x.from === "boss";
        return { of: inDoor(cell ? "cell" : "hatch", id, how), says: atFeet(how, id), sees };
      }
      return { of: shot(how, { sky: skyOf(x.act), at: [0, -20], k: fits(how, 760, 560), things: [...(x.of === undefined ? [] : [{ t: "ship", kind: faceOf(x.of), at: [250, -190], long: 760, turn: 16, as: "stern" } as Thing, { t: "bits", at: [130, -60], n: 9, far: 330, of: whose(x.of), size: 54, seed } as Thing]), { t: "hand", part: id, from: [-470, 330], bend: [-330, 130], to: [-170, 60], turn: -14, size: 220 }] }), says: { at: ["tl"], wide: 0.94 }, sees };
    }
    case "meets": {
      const kind = faceOf(x.kind), others = x.foes.filter((f) => f[1] !== x.kind).map((f) => faceOf(f[1])).slice(0, 3), sole = new Set(x.foes.map((f) => f[1])).size <= 1 && x.foes.length <= 1 || book.groups[x.group]?.rank !== "fight", foe = !sole ? "" : book.groups[x.group]?.rank === "fight" ? aShip(x.kind) : theShip(x.group), foes = gang(x.foes.map((f) => f[1]));
      const sees = SEES.meets.replace("{Foe}", upper(sole ? foe : foes)), great = longOf(kind) > 1000;
      // A great one is seen from outside first: she is small under it. Any other comes at her from close by.
      if (great) { const high = shapeOf(kind)?.high ?? 0.5, long = isCourt(kind) ? largest(kind, 3300) : 2300, k = fits(how, isCourt(kind) ? 2900 : 2500, 620 + high * long * 0.9); return { of: shot(how, { sky, at: [868 + 60 * way, 250 - (high * long) / 2 + 40], k, turn: isCourt(kind) ? 0 : -3 * way, things: [{ t: "ship", kind, at: [isCourt(kind) ? 868 : 1000, -90 - (high * long) / 2], long, turn: isCourt(kind) ? 0 : -4 }, her({ boxes: x.boxes, lid: 1, looks: [0, -1] })] }), says: { at: ["tl"] }, sees }; }
      const long = longOf(kind), at: Point = [1010, -130];
      return { of: shot(how, { sky, at: [1150, 60], k: covers(how, 1000, 560), turn: -5, things: [...others.map((k, i): Thing => ({ t: "ship", kind: k, at: [[1520, -96], [1330, -230], [1700, -210]][i] as unknown as Point, long: longOf(k) * [0.62, 0.5, 0.42][i]!, turn: -10 })), her({ boxes: x.boxes, lid: 1, looks: [-0.6, -1] }), { t: "ship", kind, at, long, turn: -14 }] }), says: { at: ["bl"] }, sees };
    }
    case "before": { const k = covers(how, 760, 480); return { of: shot(how, { sky, at: [760, 210], k, turn: 5, things: [her({ wounds: [0, Math.min(16, x.n * 0.7), 0, 0, 0] }), strikes(x.kind, [900, 200], longOf(x.kind), -16), { t: "bits", at: [900, 150], n: 8, far: 240, of: "hers", size: 40, seed }] }), says: { at: ["tl"] }, sees: SEES.before.replace("{Foe}", upper(aShip(x.kind))) }; }
    case "near": { const t = x.turn, wounds = t.cut, k = fits(how, 1900, 700) * 1.12; return { of: shot(how, { sky: "hot", at: [868, 170], k, turn: 7 * way, things: [her({ wounds, boxes: t.boxes, lid: 0.45, looks: [-0.5, 0.4] }), ...wounds.flatMap((n, rib): Thing[] => (n < 4 ? [] : [{ t: "blood", at: [RIBS[rib]! + 20, CUT + 60], n: 5, far: 200, size: 13, seed: seed + rib, way: [0.4, 0.5] }]))] }), says: { at: ["tl", "br"] }, sees: SEES.beat.replace("{Foe}", upper(theShip(x.kind))) }; }
    case "holds": {
      const ids = new Set(x.turn.foes.filter((f) => f[1] === x.kind).map((f) => f[0])), on = x.turn.hands.filter(([, o]) => o !== null && ids.has(o)).map(([c]) => c).slice(0, 5), kind = faceOf(x.kind), long = Math.min(900, Math.max(largest(kind, 700), longOf(kind))), high = Math.min(300, ((shapeOf(kind)?.high ?? 0.6) * long) / 2), n = on.length;
      const hands = on.map((card, i): Thing => { const u = n === 1 ? 0.1 : -1 + (2 * i) / (n - 1), x0 = u * 330, a = -90 - u * 26, b = (a * Math.PI) / 180, size = sizeOf(card) * 1.08, to: Point = [x0 - Math.cos(b) * size * 0.7, high * 0.2 - Math.sin(b) * size * 0.95 + Math.abs(u) * 20]; return { t: "hand", part: partOf(card), from: [x0 * 1.7, 640], bend: [x0 * 1.35 + (u < 0 ? -40 : 40), to[1] + 170], to, turn: a, size, ...(u > 0 ? { flip: true } : {}) }; });
      return { of: shot(how, { sky, at: [0, 60], k: covers(how, 860, 560), turn: 3 * way, things: [{ t: "ship", kind, at: [0, -20], long, turn: -10 }, ...hands.toSorted((a, b) => (b as Hand).size - (a as Hand).size)] }), says: { at: ["tl"] }, sees: SEES.holds.replace("{foe}", theShip(x.kind)) };
    }
    case "beat": {
      const t = x.turn, mine = t.hits.filter(([k]) => k === x.kind), hit = [...(mine.length > 0 ? mine : t.hits)].sort((a, b) => b[2] - a[2])[0], deepest = t.cut.indexOf(Math.max(...t.cut)), rib = hit?.[1] ?? (t.cut[deepest]! > 0 ? deepest : 1), blunt = hit?.[3] === 1, wx = RIBS[rib]!, step = x.of - x.nth, k = covers(how, [0, 330, 450, 590][Math.min(3, step)]!, [0, 260, 330, 440][Math.min(3, step)]!) * (x.of === 1 ? 0.62 : 1), turn = [-15, -9, -4][Math.min(2, step - 1)]! * way, long = Math.min(900, longOf(x.kind) * 1.05);
      // Absolute stands over her with its lids up, and what strikes comes out of one of them; the next blow comes out of another, from the other side and seen from nearer ("the last two pictures speak of a shutter and a ram, and show two empty bays", a player, 2026-12-27). The words are under it.
      if (faceOf(x.kind) === "everythingInItsPlace") {
        const near = step === 1 && x.of > 1, side = x.nth % 2 === 0 ? 1 : -1, long = near ? 2500 : 2000, high = 0.194 * long, foot = 70, lid: Point = [wx + side * 64, foot - 0.455 * high], k = Math.min(covers(how, near ? 470 : 660, near ? 430 : 520), h / (near ? 400 : 480));
        return { of: shot(how, { sky: near ? "hot" : "warm", at: [wx + 22 * side, near ? 106 : 94], k, turn: 5 * side, things: [{ t: "ship", kind: "everythingInItsPlace", at: [lid[0] + (near ? side : 0) * 0.106 * long, foot - high / 2], long, as: "open" }, her({ wounds: t.cut, boxes: t.boxes }), ...ram(lid, [wx, near ? 138 : 150], 54), { t: "bits", at: [wx + 6, 146], n: 8, far: 190, of: "hers", size: 36, seed: seed + x.nth, way: [0.4 * side, -0.3] }] }), says: { at: ["bl"], high: 0.5 }, sees: SEES.beat.replace("{Foe}", upper(theShip(faceOf(x.kind)))) };
      }
      const ship = isCourt(x.kind) ? { t: "ship", kind: faceOf(x.kind), at: [wx + 40, 178 - ((shapeOf(faceOf(x.kind))?.high ?? 0.5) * largest(x.kind, 1100)) / 2], long: largest(x.kind, 1100), turn: 0 } as Thing : strikes(x.kind, [wx - 18, 150], long, -16 - 6 * (x.of - step));
      // In a low panel that has the whole width the camera stands higher: what strikes her has to be in the picture.
      const low = w / h > 3; return { of: shot(how, { sky: step === 1 && x.of > 1 ? "hot" : x.of - x.nth === 2 || x.of === 1 ? "warm" : sky, at: [wx + 55, low ? 150 : 232], k, turn, things: [her({ wounds: t.cut, boxes: t.boxes }), ship, { t: "bits", at: [wx + 30, blunt ? 120 : 160], n: 7 + 2 * x.nth, far: 210, of: "hers", size: 40, seed: seed + x.nth, way: [0.4, -0.3] }, ...(blunt ? [] : [{ t: "blood", at: [wx + 20, 300], n: 5 + 2 * x.nth, far: 210, size: 14 + x.nth, seed: seed + 7 + x.nth, way: [0.8, 0.3] } as Thing])] }), says: { at: ["tl"], high: 0.56 }, sees: SEES.beat.replace("{Foe}", upper(theShip(x.kind))) };
    }
    case "bleeds": {
      // Nothing strikes her any more: she lies there alone among what is left of them, and it runs on.
      const t = x.turn, sum = t.open.reduce((a, b) => a + b, 0), mid = sum === 0 ? 2 : t.open.reduce((a, b, i) => a + b * i, 0) / sum, sx = RIBS[Math.round(mid)] ?? 868, wide = w / h > 1.35;
      return { of: shot(how, { sky: t.blood > 0.3 * t.max ? "hot" : "red", at: [wide ? 868 : Math.max(620, Math.min(1080, sx)), 150], k: wide ? fits(how, 1790, 900) * 1.04 : covers(how, 1050, 1000), turn: -9 * way, things: [{ t: "bits", at: [sx, -190], n: 16, far: 760, of: whose(faceOf(x.kind)), size: 58, seed }, her({ wounds: t.open, boxes: t.boxes, lid: 0.4, looks: [sx < 1000 ? -1 : 0, 0.3], arms: atWork(t, null, "") }), ...[...t.open.entries()].filter(([, n]) => n > 0).map(([rib, n], i): Thing => ({ t: "blood", at: [RIBS[rib]! + 20, CUT + 60], n: Math.min(13, 4 + Math.round(n / 2)), far: 260 + n * 9, size: 13 + Math.min(9, n / 2), seed: seed + 20 + i, way: [i % 2 === 0 ? 0.5 : -0.4, 0.55] }))] }), says: { at: ["tl", "br"], one: way > 0 ? "br" : "bl" }, sees: SEES.bleeds };
    }
    case "lowest": case "blow": {
      const t = x.turn, wounds = x.s === "blow" ? t.open : t.cut, kind = faceOf(x.kind), court = isCourt(kind), long = court ? largest(kind, 1500) : Math.min(980, Math.max(780, longOf(kind))), high = (shapeOf(kind)?.high ?? 0.6) * long, sum = wounds.reduce((a, b) => a + b, 0), mid = sum === 0 ? 1.6 : wounds.reduce((a, b, i) => a + b * i, 0) / sum, sx = court ? 800 : mid > 1.8 ? 610 : 1010, at: Point = [sx, court ? 176 - high / 2 : -40 - high * 0.34];
      const took = x.s === "blow" && x.took === true, ship: Thing = { t: "ship", kind, at, long, turn: court ? 0 : -18, as: "strikes" }, /* she had broken it: it lies over her in two halves */ halves: readonly Thing[] = [{ t: "ship", kind, at: [at[0] - 0.4 * long, at[1] - 40], long, turn: -26, as: "bow" }, { t: "ship", kind, at: [at[0] + 0.42 * long, at[1] - 110], long, turn: 18, as: "stern" }], arms = atWork(t, { at, r: [long * 0.3, high * 0.34] }, x.kind), worst = [...wounds.entries()].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const close = !court && seed % 3 === 1 && sx > 900, wide = w / h > 1.35, k = close ? covers(how, 1330, 720) : wide ? fits(how, 1790, 960) * 1.04 : covers(how, 1050, 1050), look: Point = [at[0] - 1360, at[1] - 333];
      // The red sky belongs to the worst of all. Where she had a third of her blood left, it is only hot.
      return { of: shot(how, { sky: x.s === "lowest" && t.blood > 0.3 * t.max ? "hot" : "red", at: [close ? 1060 : wide ? 860 : Math.max(620, Math.min(1080, sx + 150)), court ? 170 : close ? 140 : 110], k, ...(seed % 5 === 2 ? { mirror: true } : {}), turn: -10 * (court ? 0.5 : 1) * way, things: [{ t: "bits", at: [sx, 0], n: 14, far: 620, of: "hers", size: 42, seed, way: [0, -0.1] }, ...(took ? halves : court ? [] : [ship]), her({ wounds, boxes: t.boxes, lid: x.s === "blow" ? 0.25 : 0.5, looks: [look[0] / 900, look[1] / 700], arms: took ? [] : arms }), ...(court && !took ? [ship] : []), ...worst.map(([rib, n], i): Thing => ({ t: "blood", at: [RIBS[rib]! + 20, CUT + 60], n: Math.min(13, 4 + Math.round(n / 2)), far: 260 + n * 13, size: 13 + Math.min(9, n / 2), seed: seed + 20 + i, way: [i % 2 === 0 ? 0.5 : -0.4, 0.55] }))] }), says: { at: ["tl", way > 0 ? "br" : "bl"], one: way > 0 ? "br" : "bl" }, sees: SEES.lowest.replace("{foe}", theShip(x.kind)) };
    }
    case "earns": {
      const kind = faceOf(x.kind), id = x.who.slice(2), long = Math.min(1250, Math.max(largest(kind, 900), longOf(kind)));
      const sees = SEES.earns.replace("{who}", nameOf(x.who)).replace("{foe}", theShip(x.kind));
      // Somebody aboard has a face when they do it: they stand close to us, at the left, and beyond them is what they do it to.
      if (x.who.startsWith("p:")) {
        const k = covers(how, 760, 400), wide = w / k, high = h / k, at: Point = [900, 60], floor = at[1] + high / 2, tall = Math.min(0.9 * high, 0.62 * wide);
        return { of: shot(how, { sky: "warm", at, k, things: [her({ boxes: x.turn?.boxes ?? [], wounds: x.turn?.open ?? [], lid: 0.9, looks: [-0.4, -1] }), { t: "ship", kind, at: [at[0] + wide * 0.17, at[1] + 24 - 0.42 * (shapeOf(kind)?.high ?? 0.6) * largest(kind, 0.62 * wide) - /* a flat one would lie under the words */ ((shapeOf(kind)?.high ?? 0.6) < 0.35 ? 0.14 * high : 0)], long: largest(kind, 0.62 * wide), turn: -9, as: "strikes" }, { t: "bits", at: [at[0] + wide * 0.12, at[1] - 20], n: 16, far: wide * 0.36, of: whose(kind), size: wide * 0.05, seed }, { t: "person", id, at: [at[0] - wide * 0.27, floor + tall * 0.1], high: tall * 1.06 }] }), says: { at: ["tr", "br"], one: "br", wide: 0.56 }, sees };
      }
      // What was thrown is on its way into it.
      if (x.threw !== undefined) {
        const what = x.threw, thing: Thing = what === "box" ? { t: "box", n: crateIn(x), at: [-150, 90], size: 230, turn: 20 } : what === "missile" ? { t: "shells", from: [-620, 420], wide: 60, to: [-90, 60], narrow: 40, n: 1, size: 190, seed } : { t: "ship", kind: what === "wreck" ? "picket" : faceOf(what), at: [-190, 90], long: 520, turn: 24, as: what === "wreck" ? "stern" : "bow" };
        return { of: shot(how, { sky: "warm", at: [0, 0], k: covers(how, 1500, 640), turn: -6 * way, things: [{ t: "ship", kind, at: [230, -60], long, turn: -8 }, { t: "goes", from: [-800, 480], to: [-260, 150], wide: 130, n: 5 }, { t: "bits", at: [20, 20], n: 24, far: 640, of: whose(kind), size: 62, seed }, thing] }), says: { at: ["tl", "br"], wide: 0.6 }, sees };
      }
      const others = (x.turn?.hands ?? []).filter(([c, o]) => c !== id && o !== null && o.startsWith("f")).slice(0, 1).map(([c]): Thing => ({ t: "hand", part: partOf(c), from: [640, 600], bend: [780, 330], to: [540, 130], turn: -160, size: sizeOf(c) * 1.15 }));
      return { of: shot(how, { sky: "warm", at: [0, 0], k: covers(how, 1500, 640), turn: -6 * way, things: [{ t: "ship", kind, at: [110, -20], long, turn: -8, ...(x.turned === true ? { as: "strikes" as const } : {}) }, { t: "bits", at: [80, 30], n: 24, far: 720, of: whose(kind), size: 62, seed }, ...others, { t: "hand", part: id, from: [-600, 560], bend: [-440, 340], to: [-230, 140], turn: -38, size: 250 }] }), says: { at: ["tl", "br"], wide: 0.6 }, sees };
    }
    case "shone": {
      // The city below, as far as it was lit by then, and over it her belly and her arms, that go up out of the picture to what she holds. The words lie under the city; where the picture is low, beside her.
      const broad = w > 2 * h, k = broad ? covers(how, 2700, 1000) : covers(how, 1500, 1000), top = -h / k / 2, x0 = broad ? -330 : -760, posts = [0, 2, 4].map((i): Hand => ({ part: "plain-hold", from: [RIBS[i]!, 210], bend: [RIBS[i]! + (i === 4 ? -90 : 70), -60], to: [RIBS[i]! + (i === 4 ? -30 : 20), -330], turn: -84, size: 138 }));
      return { of: shot(how, { sky: "dawn", at: [0, 0], k, things: [{ t: "city", lights: x.lit, at: [0, broad ? -top + 60 : 240], wide: broad ? 2350 : 1560 }, her({ at: [x0, top - (broad ? 130 : 165)], k: 0.88, turn: 1.5, boxes: x.turn?.boxes ?? [], lid: 1, looks: [0, 1], arms: posts })] }), says: broad ? { at: ["tl"], wide: 0.29, high: 0.6 } : { at: ["bl"], high: 0.42, wide: 0.9 }, sees: SEES.shone.replace("{foe}", theShip(faceOf(x.kind))) };
    }
    case "event": {
      const signal = x.id.split(".")[0]!, own = eventOf(signal, how);
      if (own !== null) return { of: shot(how, { sky: signal.startsWith("before") ? "night" : signal.startsWith("trial") ? "pale" : sky, ...own }), says: { at: ["tl"], ...((signal === "sprout" || signal.startsWith("trial")) && !slimOf(how) ? { wide: 0.56, high: 0.8 } : { wide: 0.86, high: 0.42 }) }, sees: SEES.event };
      const print = printOf(x.id), who = figureOf(x.id); if (print !== undefined) return { ...printed(print, x.room, x.people, how), sees: `${ROOM_SEEN[x.room]} A print of what is told lies on it.` };
      // Whoever is told of stands there; else two of the crew talk it over: one alone would be taken for them.
      const others = who === undefined && x.who === undefined && ofOthers(x.id); return { ...roomOf(x.room, who !== undefined ? [who] : others ? pairIn(x.people, how) : x.people, how, others), sees: ROOM_SEEN[x.room] };
    }
    case "storm": {
      // Under the ship that hangs over them the districts fire, all that have risen: their shells are on the way up, and the first have struck.
      const kind = faceOf(x.kind), k = covers(how, 1900, 1330), top = -h / k / 2, high = shapeOf(kind)?.high ?? 0.3, long = high > 0.6 ? 1500 : 1700, low = top + (high > 0.6 ? 400 : 430), foot = top + 990;
      return { of: shot(how, { sky: "dawn", at: [0, 0], k, things: [{ t: "city", lights: x.lit, at: [0, foot], wide: 1700 }, { t: "ship", kind, at: [0, low - (high * long) / 2], long }, { t: "bits", at: [0, low - 30], n: 18, far: 700, of: whose(kind), size: 54, seed, way: [0, 0.12] }, { t: "shells", from: [0, foot - 330], wide: 1500, to: [0, low - 40], narrow: 1050, n: 11, size: 72, seed }] }), says: { at: ["bl"], high: 0.42, wide: 0.9 }, sees: SEES.storm.replace("{foe}", theShip(kind)) };
    }
    case "allLit": {
      // All forty quarters, she over them with her hands up, and over her the ship that has nothing left to do: whole.
      const { k, ship, she, city } = lastly(how, faceOf(x.kind));
      return { of: shot(how, { sky: "dawn", at: [0, 0], k, things: [city(40), ship("whole"), she(x.turn, null, false, (x.turn?.hands ?? []).flatMap(([card, on]) => (on !== null && x.turn!.foes.some(([id, kind]) => id === on && kind === x.kind) ? [card] : [])), x.turn?.hands.map(([card]) => card))] }), says: { at: ["tl", "tr"], wide: 0.44, high: 0.3, all: 0.7, clear: 66 }, sees: SEES.allLit.replace("{Foe}", upper(theShip(faceOf(x.kind)))) };
    }
    case "breaks": {
      if (x.crown !== undefined) {
        const { k, over, ship, she, city } = lastly(how, faceOf(x.kind)); return { of: shot(how, { sky: "dawn", at: [0, 0], k, things: [/* with the flagship every district has its light again, as on the page of the victory before this (two players, 2026-12-28) */ city(WHOLE), { t: "bits", at: [0, over - 200], n: 30, far: 1250, of: whose(faceOf(x.kind)), size: 74, seed }, ...(x.by === "storm" ? [{ t: "shells", from: [0, over + 700], wide: 2300, to: [0, over - 60], narrow: 1500, n: 16, size: 76, seed } as Thing] : []), ship("left"), ship("right"), she({ boxes: x.crown.boxes }, x.by, true, x.crown.held, x.crown.hands)] }), says: { at: ["tl", "tr"], wide: 0.44, high: 0.3, all: 0.7, clear: 66 }, sees: SEES.breaks.replace("{Foe}", upper(theShip(faceOf(x.kind)))) };
      }
      const kind = faceOf(x.kind), long = Math.min(1500, Math.max(largest(kind, 1050), longOf(kind)));
      const by: readonly Thing[] = x.by === "box" ? [{ t: "goes", from: [-760, 420], to: [-140, 90], wide: 110, n: 5 }, { t: "box", n: crateIn(x), at: [-20, 30], size: 190, turn: 22 }] : x.by === null || x.by === "ship" || x.by === "storm" || x.by.startsWith("p:") ? [] : [{ t: "hand", part: x.by === "c:palm" ? "plain-fist" : x.by.slice(2), from: [320, 640], bend: [170, 420], to: [70, 210], turn: -104, size: 290 }];
      return { of: shot(how, { sky, /* the hand is seen whole: it comes from below, and under a caption at the top it stands lower */ at: [0, by.some((x) => x.t === "hand") && how.n === 2 ? -55 : 10], k: covers(how, 1700, 660), things: [{ t: "bits", at: [0, 0], n: 26, far: 800, of: whose(kind), size: 72, seed }, { t: "ship", kind, at: [-0.44 * long, 70], long, turn: -22, as: "bow" }, { t: "ship", kind, at: [0.46 * long, -80], long, turn: 16, as: "stern" }, ...by] }), says: { at: ["tl", "br"], ...(by.some((x) => x.t === "hand") ? { one: "bl" as const } : {}), wide: 1.8 }, sees: SEES.breaks.replace("{Foe}", upper(theShip(x.kind))) };
    }
    // In a narrow panel it is the chair that is seen, with what sits in it whole.
    case "cabin": return { of: x.how === "tossed" ? { of: "cabin-tossed", ...((share) => (share > 0.86 ? {} : { shows: [0.07, 0, share, 1] as const }))((w / h) * (941 / 1672)) } : calm(how), sees: SEES[x.how], says: { at: ["tl"], one: x.how === "calm" ? "bl" : "tl" } };
    case "cell": { const id = x.who.slice(2); return { of: inDoor("cell", id, how), says: atFeet(how, id), sees: SEES.cell.replace("{who}", nameOf(x.who)) }; }
    case "rests": return { of: shot(how, { sky: "night", at: [700, 262], k: fits(how, 2500, 700), things: [her({ shut: true, lid: 0 })] }), says: { at: ["tl"], wide: 0.46, high: 0.8 }, sees: SEES.rests };
    case "boss": {
      const kind = faceOf(x.group in book.foes ? x.group : x.kind), long = isCourt(kind) ? largest(kind, 2100) : 1560, high = (shapeOf(kind)?.high ?? 0.5) * long, by = x.box === true ? "box" : x.by, k = covers(how, 1900, Math.min(820, Math.max(560, high)));
      const done: readonly Thing[] = by === "box" ? [{ t: "goes", from: [-900, 330], to: [-350, 130], wide: 90, n: 4 }, { t: "goes", from: [-900, 60], to: [-420, -110], wide: 90, n: 4 }, { t: "box", n: crateIn(x), at: [-250, 95], size: 190, turn: 24 }, ...(x.boxes > 1 ? [{ t: "box", n: crateIn(x, 1), at: [-330, -140], size: 190, turn: -16 } as Thing] : [])] : by === null || by === "ship" || by.startsWith("p:") ? [{ t: "hand", part: "plain-hold", from: [-900, 620], bend: [-640, 400], to: [-450, 220], turn: -36, size: 230 }] : [{ t: "hand", part: partOf(by.slice(2)), from: [-900, 640], bend: [-620, 410], to: [-430, 210], turn: -36, size: 290 }];
      return { of: shot(how, { sky, at: [0, 20], k, turn: -7 * way, things: [{ t: "ship", kind, at: [320, -30], long, turn: isCourt(kind) ? 0 : 2, as: "strikes" }, ...done, { t: "bits", at: [-180, 0], n: 16, far: 430, of: whose(kind), size: 60, seed, way: [-0.35, 0] }] }), says: { at: ["tl", "br"], wide: 0.6 }, sees: SEES.boss.replace("{Foe}", upper(theShip(kind))) };
    }
    case "easy": {
      const rider = (at: Point, high: number): readonly Thing[] => (x.with === undefined ? [] : [{ t: "person", id: x.with.who.slice(2), at, high }]);
      // Told another way: she flies on, and what lies behind her gets more and more. The one that is named lies in the clear, right under her; those before it are small already, far behind.
      if (x.way % 2 === 1) {
        const halves = (foe: string, [u, y]: Point, k: number, i: number): Thing[] => { const kind = faceOf(foe), long = Math.min(900, longOf(kind)) * k; return [{ t: "ship", kind, at: [u - 0.25 * long - 50 * k, y], long, turn: -30 + i * 23, as: "bow" }, { t: "ship", kind, at: [u + 0.25 * long + 50 * k, y - 40 * k], long, turn: 24 + i * 31, as: "stern" }, { t: "bits", at: [u, y], n: 5, far: 260 * k, of: whose(kind), size: 46 * k, seed: seed + i }]; };
        return { of: shot(how, { sky, at: [760, 130], k: fits(how, 1500, 1500), turn: -5, things: [...x.trail.slice(0, -1).toReversed().flatMap((foe, i) => halves(foe, [230 - 60 * i, 40 + 170 * i], 0.42, i + 1)), ...halves(x.worst, [800, 250], 1.1, 0), her({ at: [330, -420 - 30 * x.nth], k: 0.72, shut: true, lid: [0.6, 0.35, 0.12][x.nth] ?? 0.4, looks: [1, 0.1] })] }), says: { at: ["bl"], high: 0.44 }, sees: SEES.easy.replace("{Foe}", upper(theShip(faceOf(x.worst)))) };
      }
      // Three times the same picture, and each time another ship goes by in two halves: only her eye changes.
      const kind = faceOf(x.worst), long = Math.min(620, longOf(kind)), lid = (x.of === 1 ? [0.5] : x.of === 2 ? [0.95, 0.14] : [0.95, 0.5, 0.14])[x.nth] ?? 0.5, k = fits(how, 760, 760), up = x.with === undefined ? 0 : 130, broad = w > 1.55 * h, stood = x.with !== undefined && !broad;
      return { of: shot(how, { sky, /* whoever stands on her back has a face there: the words go under her, and she stands so much higher */ at: [broad ? 1210 : 1370, stood ? Math.max(14, -400 + h / k / 2) : broad && x.with !== undefined ? -50 : 14], k, things: [{ t: "ship", kind, at: [1190, -96 - 12 * x.nth - up], long, turn: -30 + 46 * x.nth, as: "bow" }, { t: "ship", kind, at: [1548, -128 + 18 * x.nth - up], long, turn: 26 + 32 * x.nth, as: "stern" }, { t: "bits", at: [1370, -90 - up], n: 9, far: 300, of: whose(kind), size: 38, seed: seed + x.nth }, her({ boxes: x.boxes, lid, looks: lid > 0.4 ? [0, -1] : [0, 0.4] }), ...rider([1480, 92], 260)] }), says: { at: [stood ? "bl" : "tl"], high: x.with === undefined ? 0.5 : 0.4, ...(broad ? { wide: 0.44 } : {}) }, sees: SEES.easy.replace("{Foe}", upper(theShip(kind))) };
    }
    case "sum": {
      if (x.room !== undefined) { const it = roomOf(x.room, /* those whom the words are about; else whoever is aboard, the last to come first */ x.guests !== undefined ? x.guests.map((g) => g.slice(2)) : [...new Set([...(x.seen === undefined ? [] : [x.seen.slice(2)]), ...x.people.toReversed()])].slice(0, 2), how, true); return { ...it, sees: ROOM_SEEN[x.room] }; }
      // The second time it is those who are aboard: each in a door of the long passage.
      if (x.way % 2 === 1 && x.people.length > 0) { const doors: readonly (readonly [Point, number])[] = [[[0.115, 0.95], 0.6], [[0.885, 0.95], 0.6], [[0.25, 0.82], 0.42], [[0.75, 0.82], 0.42], /* the broadest of all behind the slimmer of the two before them: Ulla held her cards over Norm's eyes */ [[0.665, 0.73], 0.29], [[0.335, 0.73], 0.29]]; return { of: { of: "passage-lit", lays: slimFirst([...new Set([...(x.guests ?? []).map((g) => g.slice(2)), ...x.people.filter(isUpright)])].slice(0, 6)).map((id, i) => stands(id, doors[i]![0], doors[i]![1]).lay).toReversed() }, /* whoever stands in the near doors reaches up to the top, and every face is in the upper half: the words are below */ says: { at: ["bl", "br"], wide: how.n === 1 ? 1.94 : 0.47, high: how.n === 1 ? 0.32 : 0.42 }, sees: "The long passage in her, doors on both sides, and somebody in every door." }; }
      // In a low picture the faces of those who stand there are in its lower third, on the right: the words keep to the left of them.
      const low = (x.guests ?? x.seen) !== undefined && 1672 / 941 / (w / h) < 0.75;
      return x.way % 2 === 1 ? { of: "whole-asleep", says: { at: ["tl", "br"], one: "br" }, sees: SEES.rests } : { of: { ...calm(how), ...(x.guests === undefined && x.seen === undefined ? {} : { lays: (x.guests ?? [x.seen!]).map((g, i, all) => stands(g.slice(2), [Math.min(0.635 + 0.13 * i, 0.42 + Math.min(1, ((w / h) * 941) / 1672) / 2 - 0.09 * (all.length - 1 - i)), 0.93 + 0.03 * i], 0.56, 1672 / 941).lay) }) }, says: low ? { at: ["tl", "bl"], one: "tl", wide: [0.56, 0.36], high: 0.46 } : { at: ["tl", w < 800 ? "bl" : "br"], one: w < 800 ? "bl" : "br", wide: 0.66, high: 0.33 }, sees: SEES.calm };
    }
    case "thrown": return { of: "bays", says: { at: ["tl"] }, sees: "" };
    case "waits": {
      // Its painted trace, nine plates and one gone, told nobody anything who had not met it: this one stands there itself, far off, above its words and not behind them.
      if (x.id === "glasshouse") return { of: shot(how, { sky: "night", at: [0, 0], k: 1, things: [{ t: "ship", kind: x.id, at: [0, -0.2 * h], long: Math.min(0.56 * h, 0.7 * w), turn: 0 }] }), says: { at: ["bl"], high: 0.45 }, sees: WAITS[x.id]!.sees };
      const is = WAITS[x.id], scene = WAITING[x.id]?.(x.slots), names = Object.fromEntries(Object.entries(x.slots).map(([k, v]) => [k, tongue.name(v)])); return { of: scene === undefined ? "bays" : { of: scene.of, ...(scene.lays === undefined ? {} : { lays: scene.lays }) }, /* the words stand where that is not which they are about: under the hooks, and under the drawing that is circled in red */ says: { at: [["orchard", "talok"].includes(x.id) ? "bl" : "tl"], high: 0.54 }, sees: (is?.sees ?? "").replace(/\{(\w+)\}/g, (_, k: string) => names[k] ?? "") }; }
  }
}

/** A scene in its place on a page, and the picture of it. */
export type Placed = { readonly scene: Scene; readonly id: string; readonly box: Box; readonly corners?: readonly Point[]; readonly cut?: true; readonly inset?: number; readonly nth: number };
const madeOf = ({ scene, box, cut, nth }: Placed, told: Told, say: readonly string[]): Make => make(scene, { n: say.length, ...(say[0] === undefined ? {} : { top: boxOf(lay(caption(say[0], box, "tl", [0, 0], ALL_WIDE)))[3] }), w: box[2], h: box[3], act: told.act, seed: told.seed + nth * 7, ...(cut === true ? { cut } : {}) });
const leanOf = ({ box, corners }: Placed): readonly [number, number] => (corners === undefined ? [0, 0] : [Math.max(0, corners.at(-1)![0] - box[0], corners[0]![0] - box[0]), Math.max(0, box[0] + box[2] - corners[1]![0], box[0] + box[2] - corners[2]![0])]);
const placesOf = ({ cut }: Placed, { says = { at: ["tl"] } }: Make): Places => (cut === true ? beside(says) : says);
/** Whether these words have room in it: 0, or by how much they are too large. */
export const tooMuch = (q: Placed, told: Told, say: readonly string[]): number => tooLarge(say, q.box, placesOf(q, madeOf(q, told, say)), leanOf(q));
/** A dot of a ship is drawn at most so many units of the page large: from there on its lines are seen to be steps. */
const COARSE = 1.6;
/** How much of it lies under these words or outside the panel, 0 to 1. */
export function hidden(it: Shot, about: Thing, words: readonly Box[]): number {
  const all = lies(it, about); if (all.length === 0) return 0;
  return all.filter(([x, y]) => x < 0 || y < 0 || x > it.w || y > it.h || words.some(([l, t, w, h]) => x > l && x < l + w && y > t && y < t + h)).length / all.length;
}
/**
 * The camera looks past the words: where they lie on what the picture is about it moves aside, and if need be back, until that is seen between them ("our Ram Head put
 * its forehead down", and a caption lay on its forehead; a player, 2026-12-28). `words`: their boxes, from the panel's corner.
 */
function looksAt(from: Shot, about: Thing | undefined, words: readonly Box[]): Shot {
  const too = coarse(from) / COARSE, it: Shot = too > 1 ? { ...from, k: from.k / too } : from; if (about === undefined || words.length === 0) return it;
  const moved = (dx: number, dy: number, z: number): Shot => { const k = it.k * z, a = (-(it.turn ?? 0) * Math.PI) / 180, u = (dx * Math.cos(a) - dy * Math.sin(a)) / k, v = (dx * Math.sin(a) + dy * Math.cos(a)) / k; return { ...it, k, at: [Math.round(it.at[0] - (it.mirror === true ? -u : u)), Math.round(it.at[1] - v)] }; };
  let best = it, cost = hidden(it, about, words); if (cost < 0.2) return it;
  for (const z of [1, 0.88, 0.76, 0.66, 0.56, 0.47]) for (const y of [0, 0.08, 0.16, 0.24, 0.32, -0.08, -0.16, -0.24]) for (const x of [0, 0.07, -0.07, 0.14, -0.14, 0.21, -0.21]) { const to = moved(x * it.w, y * it.h, z), much = hidden(to, about, words) + 0.3 * (Math.abs(x) + Math.abs(y)) + 0.45 * (1 - z); if (much < cost - 0.001) { best = to; cost = much; } }
  return best;
}
/** The hand or the ship that this picture is about, in it. */
export function aboutIn(x: Scene, { things }: Shot): Thing | undefined {
  if (x.s === "meets") return things.find((q) => q.t === "ship" && q.kind === faceOf(x.kind));
  const who = x.s === "earns" || x.s === "joins" ? x.who : x.s === "spared" ? (x.by === "broke" ? x.broke?.[0] : x.by) : x.s === "breaks" || x.s === "boss" ? x.by : null, id = who?.startsWith("c:") === true ? who.slice(2) : null; if (id === null) return undefined;
  const parts = id === "palm" ? ["plain-hold", "plain-fist"] : [id]; return things.findLast((q) => q.t === "hand" && parts.includes(q.part));
}
/** The scene as a panel, with its words. */
export function panelOf(q: Placed, told: Told, say: readonly string[]): Panel {
  const it = madeOf(q, told, say), says = placed(say, q.box, placesOf(q, it), leanOf(q)), seen = typeof it.of === "string" ? shotOf(it.of) : null, of = seen === null ? it.of : nameOfShot(looksAt(seen, aboutIn(q.scene, seen), says.map((b) => { const [x, y, w, h] = boxOf(lay(b)); return [x - q.box[0], y - q.box[1], w, h]; })));
  return { id: q.id, box: q.box, ...(q.corners === undefined ? {} : { corners: q.corners }), ...(q.inset === undefined ? {} : { inset: q.inset }), picture: typeof of === "string" ? { of } : of, sees: it.sees, says };
}
export { shaken };
