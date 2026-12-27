// How a story lies on its pages: one, or two. What leads to the big moment is small, and the big moment is the largest
// picture there is: the first page ends with it, and what came of it is on the next one. Each scene says how much room it
// would like; the rows are then drawn out or pressed together until a page is full.

import { type Box, PAGE, type Page, type Point } from "../page.ts";
import { type Placed, panelOf, tooMuch } from "./direct.ts";
import { type Scene, type Told, atLanding } from "./story.ts";
import { type Memory, NOTHING, compose } from "./voice.ts";

const M = 48, GAP = 18, W = PAGE.w - 2 * M, H = PAGE.h - 2 * M;
/** `strip`: all of the width, low; `half`: beside another; `third`: one of the beats on the way down; `wide`: all of the width; `large`: the largest. And how high it would like to be. */
type Room = { readonly is: "strip" | "half" | "third" | "wide" | "large"; readonly high: number; /** Beside another: how much of the width it wants. */ readonly share?: number };
const ROOM: Readonly<Record<Scene["s"], Room>> = {
  opens: { is: "strip", high: 196 }, joins: { is: "half", high: 372, share: 0.44 }, before: { is: "half", high: 372, share: 0.44 }, meets: { is: "half", high: 372, share: 0.55 }, holds: { is: "half", high: 372, share: 0.45 },
  near: { is: "wide", high: 330 }, worst: { is: "half", high: 372, share: 0.58 }, spared: { is: "half", high: 420, share: 0.6 }, beat: { is: "third", high: 300 }, lowest: { is: "large", high: 582 }, bleeds: { is: "large", high: 582 }, blow: { is: "large", high: 582 }, earns: { is: "wide", high: 430 }, breaks: { is: "wide", high: 410 }, cabin: { is: "half", high: 372, share: 0.58 }, cell: { is: "half", high: 372, share: 0.42 },
  rests: { is: "strip", high: 186 }, boss: { is: "wide", high: 482 }, easy: { is: "third", high: 300 }, sum: { is: "wide", high: 500, share: 0.64 }, thrown: { is: "half", high: 330 }, waits: { is: "half", high: 330, share: 0.36 }, event: { is: "half", high: 350, share: 0.5 }, shone: { is: "half", high: 400, share: 0.55 }, storm: { is: "half", high: 400, share: 0.55 }, allLit: { is: "large", high: 640 },
};
const roomOf = (x: Scene): Room => (x.s === "sum" && x.stays === true ? { is: /* the long passage: in a narrow picture of it whoever stands in the near doors is outside (found 2026-12-27) */ x.room === undefined ? "wide" : "half", high: 330, share: 0.62 } : (x.s === "earns" || x.s === "boss") && x.small === true ? { is: "half", high: 344, share: 0.52 } : x.s === "earns" && x.meets !== undefined ? { is: "wide", high: 390 } : ROOM[x.s]);
type Row = { readonly scenes: readonly Scene[]; readonly high: number; /** Of the width, by scene; left out: as much as each wants. */ readonly shares?: readonly number[] };

/** Scenes side by side: the beats in one row, two halves in the next; a half that is left alone has the whole width, and is lower. */
function rowsOf(scenes: readonly Scene[]): readonly Row[] {
  const rows: Row[] = [];
  for (let i = 0; i < scenes.length; i++) {
    const x = scenes[i]!, room = roomOf(x);
    if (room.is === "third") { const all = [x]; while (scenes[i + 1]?.s === x.s && all.length < 3) all.push(scenes[++i]!); /* one beat alone stands beside what comes before it, if that is alone too */ rows.push({ scenes: all, high: all.length === 1 && x.s === "beat" ? 260 : room.high }); continue; }
    const next = scenes[i + 1];
    if (room.is === "half" && next !== undefined && (roomOf(next).is === "half" || (next.s === "beat" && scenes[i + 2]?.s !== "beat"))) { rows.push({ scenes: [x, next], high: Math.max(room.high, roomOf(next).is === "half" ? roomOf(next).high : 0) }); i++; continue; }
    rows.push({ scenes: [x], high: room.is === "half" ? Math.min(room.high, x.s === "waits" ? 250 : 340) : room.high });
  }
  return rows;
}
const highOf = (rows: readonly Row[]): number => rows.reduce((n, r) => n + r.high, 0) + GAP * (rows.length - 1);
const TALL = 1000;
/** A strip keeps its height longer than a picture does, whichever way the page is pressed. */
function fitted(rows: readonly Row[]): readonly number[] {
  const room = H - GAP * (rows.length - 1), over = room - rows.reduce((n, r) => n + r.high, 0), firm = rows.map((r) => (ROOM[r.scenes[0]!.s].is === "strip" ? 0.35 : ROOM[r.scenes[0]!.s].is === "large" ? (over > 0 ? 1.25 : 0.55) : 1)), all = rows.reduce((n, r, i) => n + r.high * firm[i]!, 0);
  const highs = rows.map((r, i) => Math.round(r.high + (over * r.high * firm[i]!) / all)); highs[highs.length - 1]! += room - highs.reduce((a, b) => a + b, 0);
  // Higher than this its words are too small on a phone held across: the rest goes to the others.
  const tall = highs.findIndex((x) => x > TALL); if (tall >= 0 && highs.length > 1) { const more = highs[tall]! - TALL, share = Math.floor(more / (highs.length - 1)); highs.forEach((x, i) => { highs[i] = i === tall ? x - share * (highs.length - 1) : x + share; }); }
  return highs;
}
const LEAN = 30;
/** A page before its words are found. */
type Sheet = { readonly id: string; readonly places: readonly Placed[] };
function laid(rows: readonly Row[], told: Told, id: string, from: number, cut = false): Sheet {
  const highs = fitted(rows), places: Placed[] = []; let y = M, n = from;
  rows.forEach(({ scenes, shares }, r) => {
    const h = highs[r]!, wants = shares ?? scenes.map((s) => roomOf(s).share ?? 1 / scenes.length), all = wants.reduce((a, b) => a + b, 0), wide = W - GAP * (scenes.length - 1);
    // The beats lean, and lean more to one side each act; two beside each other do so now and then.
    const lean = scenes.length < 2 || scenes[0]!.s === "easy" ? 0 : scenes[0]!.s === "beat" ? LEAN : (told.seed + r) % 3 === 0 && scenes.every((s) => !["cabin", "cell", "waits"].includes(s.s)) ? 22 : 0; let x = M;
    scenes.forEach((s, i) => {
      const w = i === scenes.length - 1 ? M + W - x : Math.round((wide * wants[i]!) / all), left = i > 0 && lean > 0, right = i < scenes.length - 1 && lean > 0, box: Box = [left ? x - lean / 2 : x, y, w + (left ? lean / 2 : 0) + (right ? lean / 2 : 0), h], [bx, by, bw, bh] = box;
      const corners: readonly Point[] | undefined = lean === 0 ? undefined : [[left ? bx + lean : bx, by], [bx + bw, by], [right ? bx + bw - lean : bx + bw, by + bh], [bx, by + bh]];
      places.push({ scene: s, id: `${id}-${n}`, box, nth: n, ...(corners === undefined ? {} : { corners }), ...(cut && s.s !== "waits" && r === rows.length - 1 && i === scenes.length - 1 ? { cut: true as const } : {}) }); n++; x += w + GAP;
    });
    y += h + GAP;
  });
  return { id, places };
}

/** Narrower than this, a picture has no room for another in it: then what waits stands beside it. */
const BROAD = 800;
/** What waits is cut into the last picture, at its lower right, where that is broad enough; and nothing is said under it. */
function cutIn(sheet: Sheet, waits: Scene | null): Sheet {
  const under = sheet.places.at(-1); if (waits === null || under === undefined || under.box[2] < BROAD) return sheet;
  const [x, y, w, h] = under.box, iw = Math.round(Math.min(370, w * 0.36)), ih = Math.round(Math.min(300, h * 0.52)); return { ...sheet, places: [...sheet.places.slice(0, -1), { ...under, cut: true }, { scene: waits, id: `${sheet.id}-waits`, box: [x + w - iw - 22, y + h - ih - 22, iw, ih], nth: 40, inset: 10 }] };
}
/** What is left out first, where a page would have more on it than it can hold. */
const SPARE: readonly Scene["s"][] = ["rests", "holds", "before"];
function thinned(scenes: readonly Scene[], most = 1.16): readonly Scene[] { let all = scenes; for (const s of SPARE) if (highOf(rowsOf(all)) > H * most) all = all.filter((x) => x.s !== s); return all; }

/** Where every scene of an act stands: its pages, with the scene of each picture. */
export function sheetsOf(given: Told): readonly Sheet[] {
  if (given.crown !== undefined) { const [first, then] = given.landed === true ? [null, given] : atLanding(given, given.crown); return [...(first === null ? [] : sheetsOf(first)), crowned(then)]; }
  const waits = given.scenes.at(-1)?.s === "waits" ? given.scenes.at(-1)! : null, told: Told = { ...given, scenes: waits === null ? given.scenes : given.scenes.slice(0, -1) };
  if (given.shape === "stroll" && told.scenes.length > 0) return strolled(told, waits);
  const pages = laidOut(told, waits); return [...pages.slice(0, -1), cutIn(pages.at(-1)!, waits)];
}
/** The last battle of a run that was won has a page to itself: its pictures in pairs, and how it ended is the largest of them. */
function crowned(told: Told): Sheet {
  const all = told.scenes, rows: Row[] = [], bled = all.at(-1)?.s === "bleeds" && all.length > 2, till = all.length - (bled ? 2 : 1);
  for (let i = 0; i < till; i += 2) rows.push(i + 1 < till ? { scenes: [all[i]!, all[i + 1]!], high: 400 } : { scenes: [all[i]!], high: 380 });
  if (bled) rows.push({ scenes: [all[till]!], high: 540 });
  return laid([...rows, { scenes: all.slice(-1), high: Math.max(540, H - highOf(rows) - GAP) }], told, `act${told.act}x`, 0);
}
/** An act with its words: found once, by what else has been said, and kept with it, so that it is the same when it is read again. */
export function narrated(told: Told, memory: Memory = NOTHING): Told {
  const places = sheetsOf(told).flatMap((x) => x.places), { words, said } = compose(told, places.map((q) => q.scene), (i, say) => tooMuch(places[i]!, told, say), memory);
  return { ...told, words: Object.fromEntries(places.map((q, i) => [q.id, words[i]!])), lines: said };
}
/** It has its words. Those of an act told on the evening of 2026-12-26 can hold "-undefined drops": they are found again. */
const worded = ({ words }: Told): boolean => words !== undefined && !Object.values(words).flat().some((t) => t.includes("undefined"));
/** Several acts of one run, one after another: what was said in one is not said again in the next. `heard`: in other runs. */
export function inTurn(acts: readonly Told[], heard: ReadonlySet<string> = NOTHING.heard): readonly Told[] {
  const said = new Set<string>(); return acts.map((act) => { const told = worded(act) ? act : narrated(act, { said, heard }); for (const id of told.lines ?? []) said.add(id); return told; });
}
/** The pages of an act that was told. One whose words were never found, or were found for other pictures than this build makes of it, has them found now. */
export function pagesOf(given: Told, memory: Memory = NOTHING): readonly Page[] {
  const sheets = sheetsOf(given), has = worded(given) && sheets.every((x) => x.places.every((q) => given.words![q.id] !== undefined)), words = has ? given.words! : narrated(given, memory).words!;
  return sheets.map(({ id, places }) => ({ id, comes: "turns", panels: places.map((q) => panelOf(q, given, words[q.id] ?? [])) }));
}
/**
 * An easy act: its pictures lie as its days ran, a small one beside a large one, two or three side by side, or one across, and
 * each has as much of the page as it weighs. Every way to break them into rows is tried. What cost her most weighs most.
 */
const WEIGHS: Partial<Readonly<Record<Scene["s"], readonly [weight: number, least: number]>>> = { easy: [1, 0.25], cell: [1.2, 0.28], event: [1.8, 0.44], joins: [1.4, 0.3], spared: [2.6, 0.5], earns: [2.4, 0.5], boss: [2, 0.45], worst: [3.6, 0.56], sum: [2.2, 0.62], waits: [1.3, 0.38] };
/** The one that is to be the largest: the hardest blow, or the turn on which most was to come, whichever was the rougher. */
const chief = (x: Scene): boolean => ("main" in x && x.main !== undefined ? x.main : x.s === "worst" || (x.s === "earns" && x.took !== undefined));
const weighs = (x: Scene): readonly [number, number] => (chief(x) ? (x.s === "earns" ? [3.4, 0.5] : x.s === "spared" ? [3.6, 0.52] : [3.6, 0.56]) : x.s === "earns" && x.small === true ? [1.5, 0.36] : x.s === "worst" ? [2.2, 0.42] : (WEIGHS[x.s] ?? [1.4, 0.3]));
/** Lower than this a row has no room for its captions; one of small pictures alone can be lower. */
const leastOf = (row: readonly Scene[]): number => (row.every((x) => x.s === "easy") ? 260 : row[0]!.s === "sum" ? 330 : 300);
type Tried = { readonly rows: readonly Row[]; readonly cost: number };
function sharesOf(scenes: readonly Scene[]): readonly number[] | null {
  const least = scenes.map((x) => weighs(x)[1]), room = 1 - least.reduce((a, b) => a + b, 0); if (scenes.length > 1 && room < -0.001) return null;
  // What is left over the least goes to those that weigh more than their least, by how much.
  const all = scenes.reduce((n, x) => n + weighs(x)[0], 0), more = scenes.map((x, i) => Math.max(0, weighs(x)[0] / all - least[i]!)), sum = more.reduce((a, b) => a + b, 0) || 1; return least.map((n, i) => n + (room * more[i]!) / sum);
}
/** The best way to lay these on a page with so much height; `cost`: how far it is from what each picture wants. */
function broken(scenes: readonly Scene[], high: number): Tried | null {
  const tie = scenes.at(-1)?.s === "waits" ? scenes.length - 2 : -1; let best: Tried | null = null;
  for (let way = 0; way < 2 ** Math.max(0, scenes.length - 1); way++) {
    const cut: Scene[][] = [[]]; scenes.forEach((x, i) => { if (i > 0 && (way >> (i - 1)) % 2 === 1) cut.push([]); cut.at(-1)!.push(x); });
    if (cut.some((row) => row.length > 3) || (tie >= 0 && (cut.at(-1)!.length !== 2 || cut.at(-1)![0] !== scenes[tie]))) continue;
    const shares = cut.map(sharesOf); if (shares.some((x) => x === null)) continue;
    const sums = cut.map((row) => row.reduce((n, x) => n + weighs(x)[0], 0)), tall = sums.map((n) => Math.min(4.8, Math.max(2.6, n))), unit = (high - GAP * (cut.length - 1)) / tall.reduce((a, b) => a + b, 0), highs = tall.map((n) => unit * n);
    const areas = cut.flatMap((row, r) => row.map((x, i) => ({ x, area: shares[r]![i]! * highs[r]! }))), top = Math.max(...areas.filter((q) => chief(q.x)).map((q) => q.area), 0), second = Math.max(...areas.filter((q) => !chief(q.x)).map((q) => q.area));
    const cost = cut.reduce((n, row, r) => n + 0.3 * (sums[r]! - 3.8) ** 2 + (row.length === 1 && sums[r]! < 2.2 ? 5 : 0) + (row.length === 3 && row.some(chief) ? 1 : 0) + (highs[r]! < leastOf(row) ? 3 : 0) + Math.max(0, (highs[r]! - (row.some(chief) ? 640 : 520)) / 100) ** 2, 0) + (top > 0 && top < 1.05 * second ? 12 : 0);
    if (best === null || cost < best.cost) best = { cost, rows: cut.map((row, r) => ({ scenes: row, high: highs[r]!, shares: shares[r]! })) };
  }
  return best;
}
const OPENS = 190;
/** One page while no row of it gets low, else two. */
function strolled(told: Told, waits: Scene | null): readonly Sheet[] {
  const opens = told.scenes[0]!.s === "opens" ? told.scenes[0] : undefined, rest = opens === undefined ? told.scenes : told.scenes.slice(1), all = waits === null ? rest : [...rest, waits], id = `act${told.act}`, first: readonly Row[] = opens === undefined ? [] : [{ scenes: [opens], high: OPENS }], top = opens === undefined ? 0 : OPENS + GAP, lay = (rows: readonly Row[], page: string, from: number): Sheet => laid(rows, told, page, from);
  const one = broken(all, H - top); if (one !== null && one.rows.every((r) => r.high >= leastOf(r.scenes))) return [lay([...first, ...one.rows], id, 0)];
  let best: readonly [Tried, Tried, number] | null = null;
  for (let i = 1; i < all.length; i++) { const a = broken(all.slice(0, i), H - top), b = broken(all.slice(i), H); if (a !== null && b !== null && (best === null || a.cost + b.cost < best[0].cost + best[1].cost)) best = [a, b, i]; }
  return best === null ? [lay([...first, ...(one?.rows ?? rowsOf(all))], id, 0)] : [lay([...first, ...best[0].rows], id, 0), lay(best[1].rows, `${id}b`, best[2] + first.length)];
}
/** Where little came after the worst of it, that is told small, and all of it is one page. */
const SHORT = 900, small = (rows: readonly Scene[]): readonly Row[] => rowsOf(rows).flatMap((r): Row[] => (r.scenes.length === 1 && ["breaks", "earns"].includes(r.scenes[0]!.s) ? [{ ...r, high: 330 }] : [r]));
function paired(scenes: readonly Scene[]): readonly Row[] { const [a, b, ...more] = scenes; return a !== undefined && b !== undefined && more.length === 0 ? [{ scenes: [a, b], high: 360 }] : small(scenes); }
/** So much more than a page a page may be pressed from; more than that, and its words lie on one another. */
const PRESSED = 1.2;
const parted = (rows: readonly Row[]): readonly (readonly Row[])[] => (highOf(rows) <= H * PRESSED || rows.length < 2 ? [rows] : split(rows).flatMap(parted));
/** These groups of rows as pages, one or more each. */
function bound(groups: readonly (readonly Row[])[], told: Told, cut: boolean): readonly Sheet[] {
  let from = 0; const all = groups.filter((g) => g.length > 0).flatMap(parted);
  return all.map((rows, i) => { const it = laid(rows, told, `act${told.act}${told.landed === true ? "x" : ""}${i === 0 ? "" : "abcdef"[i]}`, from, cut && i === all.length - 1); from += rows.reduce((n, r) => n + r.scenes.length, 0); return it; });
}
function laidOut(told: Told, waits: Scene | null): readonly Sheet[] {
  const cut = waits !== null, full = (rows: readonly Row[]): readonly Row[] => beside(rows, waits), whole = rowsOf(told.scenes), at = told.scenes.findIndex((s) => ["lowest", "blow", "bleeds"].includes(s.s));
  // All of it on one page, where it finds room there without being pressed.
  if (at < 0 || highOf(whole) <= H * 1.1) return bound([full(whole)], told, cut);
  const first = rowsOf(thinned(told.scenes.slice(0, at + 1))), after = told.scenes.slice(at + 1), then = rowsOf(thinned(after));
  // Where her lowest came after the last ship had broken, all of the fight stands before it: that is more than one page, and the second begins where a row does, with the large one on it.
  if (told.scenes[at]!.s === "bleeds" && highOf(first) > H * 1.1) {
    const rows = [...first, ...rowsOf(thinned(after.filter((s) => s.s !== "rests" || after.length < 4)))], till = rows.reduce((n, _, i) => (highOf(rows.slice(0, i + 1)) <= H * 1.1 && i < first.length - 1 ? i + 1 : n), 1);
    return bound([rows.slice(0, till), full(rows.slice(till))], told, cut);
  }
  // The page ends with the large one, and what came of it is on the next; where that is little, all of it is one page, or, where it has no room there, two that are even.
  if (highOf(then) >= SHORT) return bound([first, full(then)], told, cut);
  return bound([full([...rowsOf(thinned(told.scenes.slice(0, at + 1), 1)), ...paired(after)])], told, cut);
}
/** What waits stands beside the last ones, where those are two halves. */
const beside = (rows: readonly Row[], waits: Scene | null): readonly Row[] => { const last = rows.at(-1); return waits === null || last === undefined || (last.scenes.length < 2 && last.scenes[0]!.s !== "sum") || last.scenes.length > 2 ? rows : [...rows.slice(0, -1), { ...last, high: Math.max(last.high, 340), scenes: [...last.scenes, waits] }]; };
/** In two halves, as even as the rows allow. */
function split(rows: readonly Row[]): readonly (readonly Row[])[] {
  const cut = rows.map((_, i) => i).slice(1).reduce((a, b) => (Math.abs(highOf(rows.slice(0, b)) - highOf(rows.slice(b))) < Math.abs(highOf(rows.slice(0, a)) - highOf(rows.slice(a))) ? b : a), 1);
  return rows.length < 2 ? [rows] : [rows.slice(0, cut), rows.slice(cut)];
}
