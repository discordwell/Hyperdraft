// How a story lies on its pages: one, or two. What leads to the big moment is small, and the big moment is the largest
// picture there is: the first page ends with it, and what came of it is on the next one. Each scene says how much room it
// would like; the rows are then drawn out or pressed together until a page is full.

import { type Box, PAGE, type Page, type Panel, type Point } from "../page.ts";
import { caption, panelOf } from "./direct.ts";
import type { Scene, Told } from "./story.ts";

const M = 48, GAP = 18, W = PAGE.w - 2 * M, H = PAGE.h - 2 * M;
/** `strip`: all of the width, low; `half`: beside another; `third`: one of the beats on the way down; `wide`: all of the width; `large`: the largest. And how high it would like to be. */
type Room = { readonly is: "strip" | "half" | "third" | "wide" | "large"; readonly high: number; /** Beside another: how much of the width it wants. */ readonly share?: number };
const ROOM: Readonly<Record<Scene["s"], Room>> = {
  opens: { is: "strip", high: 196 }, joins: { is: "half", high: 372, share: 0.44 }, before: { is: "half", high: 372, share: 0.44 }, meets: { is: "half", high: 372, share: 0.55 }, holds: { is: "half", high: 372, share: 0.45 },
  near: { is: "wide", high: 330 }, worst: { is: "half", high: 344, share: 0.5 }, spared: { is: "half", high: 420, share: 0.6 }, beat: { is: "third", high: 300 }, lowest: { is: "large", high: 582 }, blow: { is: "large", high: 582 }, earns: { is: "wide", high: 430 }, breaks: { is: "wide", high: 410 }, cabin: { is: "half", high: 372, share: 0.58 }, cell: { is: "half", high: 372, share: 0.42 },
  rests: { is: "strip", high: 186 }, boss: { is: "wide", high: 482 }, easy: { is: "third", high: 300 }, sum: { is: "wide", high: 500, share: 0.64 }, thrown: { is: "half", high: 330 }, waits: { is: "half", high: 330, share: 0.36 },
};
const roomOf = (x: Scene): Room => (x.s === "easy" && x.with !== undefined ? { is: "third", high: 360 } : (x.s === "earns" || x.s === "boss") && x.small === true ? { is: "half", high: 344, share: 0.52 } : x.s === "earns" && x.meets !== undefined ? { is: "wide", high: 390 } : ROOM[x.s]);
type Row = { readonly scenes: readonly Scene[]; readonly high: number };

/** Scenes side by side: the beats in one row, two halves in the next; a half that is left alone has the whole width, and is lower. */
function rowsOf(scenes: readonly Scene[]): readonly Row[] {
  const rows: Row[] = [];
  for (let i = 0; i < scenes.length; i++) {
    const x = scenes[i]!, room = roomOf(x);
    if (room.is === "third") { const all = [x]; while (scenes[i + 1]?.s === x.s && all.length < 3) all.push(scenes[++i]!); /* one beat alone stands beside what comes before it, if that is alone too */ rows.push({ scenes: all, high: all.length === 1 && x.s === "beat" ? 260 : Math.max(...all.map((q) => roomOf(q).high)) }); continue; }
    const next = scenes[i + 1];
    if (room.is === "half" && next !== undefined && (roomOf(next).is === "half" || (next.s === "beat" && scenes[i + 2]?.s !== "beat"))) { rows.push({ scenes: [x, next], high: Math.max(room.high, roomOf(next).is === "half" ? roomOf(next).high : 0) }); i++; continue; }
    rows.push({ scenes: [x], high: room.is === "half" ? Math.min(room.high, x.s === "waits" ? 250 : 340) : room.high });
  }
  return rows;
}
const highOf = (rows: readonly Row[]): number => rows.reduce((n, r) => n + r.high, 0) + GAP * (rows.length - 1);
/** A strip keeps its height longer than a picture does, whichever way the page is pressed. */
function fitted(rows: readonly Row[]): readonly number[] {
  const room = H - GAP * (rows.length - 1), over = room - rows.reduce((n, r) => n + r.high, 0), firm = rows.map((r) => (ROOM[r.scenes[0]!.s].is === "strip" ? 0.35 : ROOM[r.scenes[0]!.s].is === "large" ? (over > 0 ? 1.25 : 0.55) : 1)), all = rows.reduce((n, r, i) => n + r.high * firm[i]!, 0);
  const highs = rows.map((r, i) => Math.round(r.high + (over * r.high * firm[i]!) / all)); highs[highs.length - 1]! += room - highs.reduce((a, b) => a + b, 0); return highs;
}
const LEAN = 30;
function laid(rows: readonly Row[], told: Told, id: string, from: number, cut = false): Page {
  const highs = fitted(rows), panels: Panel[] = []; let y = M, n = from, day: number | undefined;
  rows.forEach(({ scenes }, r) => {
    const h = highs[r]!, wants = scenes.map((s) => roomOf(s).share ?? 1 / scenes.length), all = wants.reduce((a, b) => a + b, 0), wide = W - GAP * (scenes.length - 1);
    // The beats lean, and lean more to one side each act; two beside each other do so now and then.
    const lean = scenes.length < 2 || scenes[0]!.s === "easy" ? 0 : scenes[0]!.s === "beat" ? LEAN : (told.seed + r) % 3 === 0 && scenes.every((s) => !["cabin", "cell", "waits"].includes(s.s)) ? 22 : 0; let x = M;
    scenes.forEach((s, i) => {
      const w = i === scenes.length - 1 ? M + W - x : Math.round((wide * wants[i]!) / all), left = i > 0 && lean > 0, right = i < scenes.length - 1 && lean > 0, box: Box = [left ? x - lean / 2 : x, y, w + (left ? lean / 2 : 0) + (right ? lean / 2 : 0), h], [bx, by, bw, bh] = box;
      const corners: readonly Point[] | undefined = lean === 0 ? undefined : [[left ? bx + lean : bx, by], [bx + bw, by], [right ? bx + bw - lean : bx + bw, by + bh], [bx, by + bh]];
      panels.push(panelOf(s, `${id}-${n}`, box, told, n, corners, cut && r === rows.length - 1 && i === scenes.length - 1, day)); if ("day" in s) day = s.day; n++; x += w + GAP;
    });
    y += h + GAP;
  });
  return { id, comes: "turns", panels };
}

/** Narrower than this, a picture has no room for another in it: then what waits stands beside it. */
const BROAD = 800;
/** What waits is cut into the last picture, at its lower right, where that is broad enough; and nothing is said under it. */
function cutIn(page: Page, waits: Scene | null, told: Told): Page {
  const under = page.panels.at(-1); if (waits === null || under === undefined || under.box[2] < BROAD) return page;
  const [x, y, w, h] = under.box, iw = Math.round(Math.min(370, w * 0.36)), ih = Math.round(Math.min(300, h * 0.52)), box: Box = [x + w - iw - 22, y + h - ih - 22, iw, ih];
  const says = (under.says ?? []).map((b) => (b.at[0] > x + w / 2 && b.at[1] > y + h / 2 ? caption(b.text, under.box, "bl") : b));
  return { ...page, panels: [...page.panels.slice(0, -1), { ...under, says }, { ...panelOf(waits, `${page.id}-waits`, box, told, 40), inset: 10 }] };
}
/** What is left out first, where a page would have more on it than it can hold. */
const SPARE: readonly Scene["s"][] = ["rests", "holds", "near", "cell", "before"];
function thinned(scenes: readonly Scene[], most = 1.16): readonly Scene[] { let all = scenes; for (const s of SPARE) if (highOf(rowsOf(all)) > H * most) all = all.filter((x) => x.s !== s); return all; }

/** The pages of an act that was told. */
export function pagesOf(given: Told): readonly Page[] {
  const waits = given.scenes.at(-1)?.s === "waits" ? given.scenes.at(-1)! : null, told: Told = { ...given, scenes: waits === null ? given.scenes : given.scenes.slice(0, -1) }, pages = laidOut(told, waits), last = pages.at(-1)!;
  return [...pages.slice(0, -1), cutIn(last, waits, told)];
}
/** Where little came after the worst of it, that is told small, and all of it is one page. */
const SHORT = 900, small = (rows: readonly Scene[]): readonly Row[] => rowsOf(rows).flatMap((r): Row[] => (r.scenes.length === 1 && ["breaks", "earns"].includes(r.scenes[0]!.s) ? [{ ...r, high: 330 }] : [r]));
function paired(scenes: readonly Scene[]): readonly Row[] { const [a, b, ...more] = scenes; return a !== undefined && b !== undefined && more.length === 0 ? [{ scenes: [a, b], high: 360 }] : small(scenes); }
function laidOut(told: Told, waits: Scene | null): readonly Page[] {
  const cut = waits !== null, full = (rows: readonly Row[]): readonly Row[] => beside(rows, waits);
  const at = told.scenes.findIndex((s) => s.s === "lowest" || s.s === "blow"), id = `act${told.act}`, whole = rowsOf(told.scenes);
  // All of it on one page, where it finds room there without being pressed.
  if (at < 0 || highOf(whole) <= H * 1.1) return highOf(whole) <= H * 1.22 ? [laid(full(whole), told, id, 0, cut)] : split(full(whole)).map((rows, i, all) => laid(rows, told, i === 0 ? id : `${id}${"abc"[i]}`, all.slice(0, i).reduce((n, r) => n + r.reduce((m, q) => m + q.scenes.length, 0), 0), cut && i === all.length - 1));
  const first = rowsOf(thinned(told.scenes.slice(0, at + 1))), after = told.scenes.slice(at + 1), then = rowsOf(thinned(after));
  if (then.length === 0) return [laid(full(first), told, id, 0, cut)];
  if (highOf(then) < SHORT) { const all = [...rowsOf(thinned(told.scenes.slice(0, at + 1), 1)), ...paired(after)]; return [laid(full(all), told, id, 0, cut)]; }
  return [laid(first, told, id, 0), laid(full(then), told, `${id}b`, at + 1, cut)];
}
/** What waits stands beside the last ones, where those are two halves, and beside the captain in his chair: cut into that picture it left him half a head. */
const beside = (rows: readonly Row[], waits: Scene | null): readonly Row[] => { const last = rows.at(-1); return waits === null || last === undefined || (last.scenes.length < 2 && last.scenes[0]!.s !== "sum") ? rows : [...rows.slice(0, -1), { ...last, high: last.scenes[0]!.s === "sum" ? 400 : Math.max(last.high, 340), scenes: [...last.scenes, waits] }]; };
/** In two halves, as even as the rows allow. */
function split(rows: readonly Row[]): readonly (readonly Row[])[] {
  const cut = rows.map((_, i) => i).slice(1).reduce((a, b) => (Math.abs(highOf(rows.slice(0, b)) - highOf(rows.slice(b))) < Math.abs(highOf(rows.slice(0, a)) - highOf(rows.slice(a))) ? b : a), 1);
  return rows.length < 2 ? [rows] : [rows.slice(0, cut), rows.slice(cut)];
}
