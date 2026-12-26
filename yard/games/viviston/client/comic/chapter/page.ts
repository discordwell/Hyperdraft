// A chapter's page out of what was told (`Told`): panels in one of several forms, so that no two chapters look alike, each
// with its picture and its balloons. The balloons find their places by themselves: in the order they are read, off the
// faces, near the mouth they come from.

import { ABOARD, BEATS, type Beat, DAY, NAMED, NOT_HIS, type Saying, WAITS } from "../../../story/comic/beats.ts";
import { tongue } from "../../../content/game.ts";
import { boxOf, lay } from "../draw.ts";
import type { Balloon, Box, Page, Panel, Point } from "../page.ts";
import type { Told } from "./ledger.ts";
import { SCENES, type Scene, WAITING } from "./scenes.ts";
import { PIECE } from "../stand/pieces.ts";

const M = 48, GAP = 18, W = 1200 - 2 * M, H = 1600 - 2 * M;
/** A place on the page in twelfths of its width and sixteenths of its height. */
type Cell = readonly [x: number, y: number, w: number, h: number];
const cell = ([x, y, w, h]: Cell): Box => { const l = M + (x * (W + GAP)) / 12, t = M + (y * (H + GAP)) / 16; return [Math.round(l), Math.round(t), Math.round((w * (W + GAP)) / 12 - GAP), Math.round((h * (H + GAP)) / 16 - GAP)]; };
/** The forms of a page by how many beats it tells: where she is, the beats, the boss. What waits is cut into the boss's picture, low and to the right. */
const FORMS: Readonly<Record<number, readonly (readonly Cell[])[]>> = {
  0: [[[0, 0, 12, 4.4], [0, 4.4, 12, 11.6]]],
  1: [[[0, 0, 5, 5], [5, 0, 7, 5], [0, 5, 12, 11]], [[0, 0, 12, 3], [0, 3, 12, 5], [0, 8, 12, 8]]],
  2: [
    [[0, 0, 12, 2.8], [0, 2.8, 6.4, 4.4], [6.4, 2.8, 5.6, 4.4], [0, 7.2, 12, 8.8]],
    [[0, 0, 4.8, 4], [4.8, 0, 7.2, 4], [0, 4, 12, 4.4], [0, 8.4, 12, 7.6]],
  ],
  3: [
    [[0, 0, 12, 2.8], [0, 2.8, 4, 4.4], [4, 2.8, 4, 4.4], [8, 2.8, 4, 4.4], [0, 7.2, 12, 8.8]],
    [[0, 0, 7, 3.4], [7, 0, 5, 3.4], [0, 3.4, 5.4, 4.2], [5.4, 3.4, 6.6, 4.2], [0, 7.6, 12, 8.4]],
    [[0, 0, 4.6, 4], [4.6, 0, 7.4, 4], [0, 4, 6.6, 4], [6.6, 4, 5.4, 4], [0, 8, 12, 8]],
  ],
  4: [
    [[0, 0, 12, 2.4], [0, 2.4, 6.4, 3.7], [6.4, 2.4, 5.6, 3.7], [0, 6.1, 5.4, 3.7], [5.4, 6.1, 6.6, 3.7], [0, 9.8, 12, 6.2]],
    [[0, 0, 6.2, 3.4], [6.2, 0, 5.8, 3.4], [0, 3.4, 4, 4.2], [4, 3.4, 4, 4.2], [8, 3.4, 4, 4.2], [0, 7.6, 12, 8.4]],
    [[0, 0, 12, 2.4], [0, 2.4, 4.6, 4.2], [4.6, 2.4, 7.4, 4.2], [0, 6.6, 7.2, 4], [7.2, 6.6, 4.8, 4], [0, 10.6, 12, 5.4]],
    [[0, 0, 7, 3.4], [7, 0, 5, 3.4], [0, 3.4, 4.6, 4.2], [4.6, 3.4, 3.4, 4.2], [8, 3.4, 4, 4.2], [0, 7.6, 12, 8.4]],
    [[0, 0, 4.4, 4], [4.4, 0, 7.6, 4], [0, 4, 4.8, 4], [4.8, 4, 3.6, 4], [8.4, 4, 3.6, 4], [0, 8, 12, 8]],
  ],
};

/** Where a place in a picture is on the page: the picture fills its panel, and what is too much of it is cut off. */
function spotIn([x, y, w, h]: Box, [px, py]: Point, { size: of = PIECE, top }: Pick<Scene, "size" | "top">): Point { const k = Math.max(w / of.w, h / of.h); return [x + (w - of.w * k) / 2 + px * of.w * k, y + (top === true ? 0 : (h - of.h * k) / 2) + py * of.h * k]; }
/** The picture of a scene in its panel, with what is laid into it. */
function pictureIn([, , w, h]: Box, { of, lays, size = PIECE, top }: Scene): Panel["picture"] { const high = ((h / w) * size.w) / size.h; return { of, ...(lays === undefined ? {} : { lays }), ...(top === true && high < 1 ? { shows: [0, 0, 1, high] as const } : {}) }; }
const meet = (a: Box, b: Box): number => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));

const inside = ([x, y, w, h]: Box, [px, py]: Point): boolean => px > x && px < x + w && py > y && py < y + h;
/** The edge that a voice out of the picture comes in over: the nearest one to its balloon, a little way off. */
function edgeBy([x, y, w, h]: Box, [bx, by, bw, bh]: Box): Point {
  const cx = bx + bw / 2, cy = by + bh / 2, down = y + h - by - bh, left = bx - x, right = x + w - bx - bw;
  if (down < Math.min(left, right) + 30) return [cx + (cx < x + w / 2 ? -1 : 1) * bw * 0.12, y + h - 3];
  return left <= right ? [x + 3, Math.min(y + h - 8, cy + bh * 0.62)] : [x + w - 3, Math.min(y + h - 8, cy + bh * 0.62)];
}
/** Where the tail to a mouth ends: a finger's breadth before the face, on the way there from the balloon. */
function before([mx, my]: Point, [cx, cy]: Point, face: Box | undefined): Point {
  const far = Math.hypot(cx - mx, cy - my), [ux, uy] = far === 0 ? [0, -1] : [(cx - mx) / far, (cy - my) / far];
  // How far it is from the mouth to the edge of the face in that direction.
  const edge = face === undefined ? 0 : Math.min(ux === 0 ? Infinity : ((ux > 0 ? face[0] + face[2] : face[0]) - mx) / ux, uy === 0 ? Infinity : ((uy > 0 ? face[1] + face[3] : face[1]) - my) / uy);
  const off = Math.min(Math.max(16, edge + 5), 46, far * 0.5);
  return [mx + ux * off, my + uy * off];
}
/** A strip shows of the sky the band in which she flies, with what lies below her, and not simply its middle. */
const SKY = 3, FROM: Readonly<Record<number, number>> = { 1: 0.27, 2: 0.23 };
const band = ([, , w, h]: Box, act: number): { readonly shows?: Box } => (w / h <= SKY ? {} : { shows: [0, Math.min(FROM[act] ?? 0.25, 1 - (SKY * h) / w), 1, (SKY * h) / w] });
/** No picture is narrower or lower than this. */
const LEAST = 230;
/** What is said in a panel, laid so that it is read in its order: each balloon after the one before it, off the faces, near its mouth. `taken`: parts of the panel that something else lies on. */
export function placed(box: Box, says: readonly { readonly who: string; readonly text: string; readonly voice: string }[], scene: Scene, taken: readonly Box[] = []): readonly Balloon[] {
  const [x, y, w, h] = box, edge = 13, there = (k: Box): Box => { const [a, b] = spotIn(box, [k[0], k[1]], scene), [c, d] = spotIn(box, [k[0] + k[2], k[1] + k[3]], scene); return [a, b, c - a, d - b]; }, keep = (scene.keep ?? []).map(there), spare = (scene.spare ?? []).map(there);
  // Smaller letters only where the words find no room else: nothing that is said is ever left out.
  for (const size of [1, 0.9, 0.8, 0.7]) for (const strict of [true, false]) {
    const out: Balloon[] = [], on: Box[] = [...taken], told: Box[] = []; let last: Box | null = null, lost = false;
    says.forEach(({ who, text, voice }, i) => {
      if (voice === "tells") { const it: Balloon = { who, text, kind: "tell", at: [0, 0], wide: Math.min(0.8 * w, 420), ...(size === 1 ? {} : { size }) }, [, , bw, bh] = boxOf(lay(it)), bx: Box = [x + 11, y + 11, bw, bh]; out.push({ ...it, at: [bx[0] + bw / 2, bx[1] + bh / 2] }); told.push(bx); last = bx; return; }
      const at = scene.mouths?.[voice as "C"], mouth = at === undefined ? null : spotIn(box, at, scene), rest = says.length - 1 - i;
      let best: { readonly it: Balloon; readonly box: Box; readonly bad: number } | null = null;
      for (const wide of [Math.min(0.62 * w, 420), Math.min(0.46 * w, 300), Math.min(0.36 * w, 230), Math.min(0.28 * w, 180)]) {
        const it: Balloon = { who, text, at: [0, 0], wide, ...(size === 1 ? {} : { size }) }, [, , bw, bh] = boxOf(lay(it));
        if (bw > w - 2 * edge || bh > h - 2 * edge) continue;
        for (let gy = 0; gy <= 14; gy++) for (let gx = 0; gx <= 12; gx++) {
          const bx: Box = [x + edge + ((w - 2 * edge - bw) * gx) / 12, y + edge + ((h - 2 * edge - bh) * gy) / 14, bw, bh], cx = bx[0] + bw / 2, cy = bx[1] + bh / 2;
          // One reads from the left: what comes second and stands further left has to stand clearly lower.
          if (last !== null && !(bx[0] >= last[0] + last[2] - 8 ? bx[1] >= last[1] - 8 : bx[1] >= last[1] + (bx[0] + bw < last[0] + last[2] * 0.4 ? last[3] + 0.14 * h : last[3] * 0.75))) continue;
          if (told.some((b) => meet(bx, b) > 0)) continue;
          const over = on.reduce((n, b) => n + meet(bx, b), 0); if (over > (strict ? 60 : 900)) continue;
          const to: Point = mouth === null ? edgeBy(box, bx) : [Math.max(x + 6, Math.min(x + w - 6, mouth[0])), Math.max(y + 6, Math.min(y + h - 6, mouth[1]))], own = keep.find((k) => inside(k, to)), hides = (keep.reduce((n, b) => n + meet(bx, b), 0) + 0.3 * spare.reduce((n, b) => n + meet(bx, b), 0)) / (bw * bh);
          const through = [0.35, 0.5, 0.65, 0.8].filter((t) => { const p: Point = [cx + (to[0] - cx) * t, cy + (to[1] - cy) * t]; return !inside(bx, p) && keep.some((k) => k !== own && inside(k, p)); }).length;
          const bad = over * 0.2 + hides * 900 + through * 70 + (bx[1] - y) * (rest > 0 ? 0.8 : 0.3) + (bx[0] - x) * (rest > 0 && last === null ? 0.5 : 0) + Math.hypot(cx - to[0], cy - to[1]) * (mouth === null ? 0.1 : 0.4) + (mouth !== null && inside([bx[0] - 6, bx[1] - 6, bw + 12, bh + 12], to) ? 500 : 0);
          if (best === null || bad < best.bad) best = { it: { ...it, at: [cx, cy], to: [mouth === null ? to : before(to, [cx, cy], own)], bend: mouth === null ? 0 : cx < to[0] ? -0.08 : 0.08 }, box: bx, bad };
        }
      }
      if (best === null || (strict && best.bad > 640)) { lost = true; return; }
      out.push(best.it); on.push(best.box); last = best.box;
    });
    if (!lost && out.length === says.length) return out;
  }
  return [];
}

const filled = (text: string, slots: Readonly<Record<string, string | number>>): string => text.replace(/\{(\w+)\}/g, (_, k: string) => String(slots[k] ?? "")).replace(/\b(the|The|a|A|an|An) The /g, "$1 ").replace(/\b(?:the|a|an) (An?) /gi, "$1 ").replace(/\s+/g, " ");
const SMALL = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"] as const;
/** A small number that begins what is said is a word. */
const spoken = (s: string): string => s.replace(/^(\d+)\b/, (n) => SMALL[Number(n)] ?? n);
const upper = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
/** The first thing a panel needs is that every picture on it can be drawn. */
export const drawnFor = (id: string): boolean => SCENES[id as keyof typeof SCENES] !== undefined;

/** How ill a page's panels fit what is in them: words that had to be lettered small, a picture in a panel of the wrong shape. */
const crowded = ({ page, off }: { readonly page: Page; readonly off: number }): number => off * 2.4 + page.panels.reduce((sum, p) => sum + (p.says ?? []).reduce((n, b) => n + (1 - (b.size ?? 1)) * 12, 0), 0);
/** The page in the form that its words fit best; where several do, in the one that this run has. */
export function pageOf(told: Told, lastIsTalok = true): Page {
  const many = FORMS[Math.min(4, told.beats.filter((b) => (BEATS[b.id as keyof typeof BEATS] as Beat | undefined)?.group !== "boss").length)]!.length;
  return Array.from({ length: many }, (_, i) => laidOut({ ...told, form: told.form + i }, lastIsTalok)).reduce((best, it) => (crowded(it) < crowded(best) - 0.5 ? it : best)).page;
}
function laidOut(told: Told, lastIsTalok: boolean): { readonly page: Page; readonly off: number } {
  let off = 0;
  const { act, day, beats, waits } = told, boss = beats.findLast((b) => (BEATS[b.id as keyof typeof BEATS] as Beat | undefined)?.group === "boss"), tells = beats.filter((b) => b !== boss), forms = FORMS[Math.min(4, tells.length)]!, cells = forms[told.form % forms.length]!.map(cell), panels: Panel[] = [], id = `act${act}`;
  const say = (all: readonly Saying[], slots: Readonly<Record<string, string | number>>) => all.map(([voice, text]) => ({ voice, who: voice === "who" ? upper(String(slots["who"] ?? "Somebody")) : NAMED[voice], text: upper(spoken(filled(text, slots))) }));
  const [cx, cy] = cells[0]!, n = told.boxes, brings = n === undefined ? "" : ` ${n === 0 ? ABOARD.none : n === 1 ? ABOARD.one : spoken(ABOARD.many.replace("{n}", String(n)))}`, date: Balloon = { who: "", kind: "tell", text: `${DAY.replace("{day}", String(day))}${brings}`, at: [0, 0], wide: cells[0]![2] / cells[0]![3] > SKY ? 300 : Math.min(420, cells[0]![2] - 60) }, [, , dw, dh] = boxOf(lay(date));
  panels.push({ id: `${id}-0`, box: cells[0]!, picture: { of: `sky-${act}`, ...band(cells[0]!, act) }, sees: `She is on her way, small under a wide sky.`, says: [{ ...date, at: [cx + 11 + dw / 2, cy + 11 + dh / 2] }] });
  const told_ = [...tells, ...(boss === undefined ? [] : [boss])];
  // The boss has the last and largest cell, whatever was told before it.
  told_.forEach((b, i) => {
    const beat: Beat | undefined = BEATS[b.id as keyof typeof BEATS], every = SCENES[b.id as keyof typeof SCENES]?.(b.slots), whole = b === boss ? cells.at(-1)! : cells[i + 1]!;
    // Two pictures want room for two: in a small cell the second has all the words.
    const scenes = every === undefined || every.length === 1 || Math.min(whole[2], whole[3], (Math.max(whole[2], whole[3]) - GAP) / every.length) >= LEAST ? every : [{ ...every.at(-1)!, lines: Infinity }];
    if (beat === undefined || scenes === undefined) return;
    const lines = say(beat.forms[b.form]?.says ?? beat.forms[0]!.says, b.slots), side = whole[2] / whole[3] > 1.15, many = scenes.length; let from = 0;
    const [wx, wy, ww, wh] = whole, high = b === boss && many > 1 && waits !== null ? Math.round(wh * 0.6) : wh, under = high < wh ? foot(whole) : null;
    const cut = under === null && b === boss && waits !== null ? [wait(whole), ...(act === 2 && !lastIsTalok ? [beside(whole)] : [])] : [];
    scenes.forEach((scene, k) => {
      const box: Box = many === 1 ? whole : side ? [wx + Math.round((k * (ww + GAP)) / many), wy, Math.round((ww + GAP) / many) - GAP, high] : [wx, wy + Math.round((k * (wh + GAP)) / many), ww, Math.round((wh + GAP) / many) - GAP];
      off += Math.abs(Math.log(box[2] / box[3] / (scene.wants ?? 1.3)));
      const now = scene.lines === undefined ? lines.slice(from) : lines.slice(from, from + scene.lines); from += now.length;
      panels.push({ id: `${id}-${i + 1}${"abc"[k] ?? ""}`, box, picture: pictureIn(box, scene), sees: k === 0 ? upper(filled(beat.forms[b.form]?.sees ?? beat.sees, b.slots)) : "", says: placed(box, now, scene, cut) });
    });
  });
  if (waits !== null && WAITS[waits.id] !== undefined && WAITING[waits.id] !== undefined) {
    const of = WAITS[waits.id]!, slots: Record<string, string> = Object.fromEntries(Object.entries(waits.slots).map(([k, v]) => [k, tongue.name(v)])), scene = WAITING[waits.id]!({ ...waits.slots, ...(slots["foe"] === undefined ? {} : { foe: slots["foe"] }) }), alone = act !== 2 || lastIsTalok, own = boss?.id === "bossHard" ? foot(cells.at(-1)!) : null, box: Box = own === null ? wait(cells.at(-1)!) : alone ? [cells.at(-1)![0], own[1][1], cells.at(-1)![2], own[1][3]] : own[1], edge = own === null ? { inset: 10 } : {};
    if (act === 2 && !lastIsTalok) { const his = own === null ? beside(cells.at(-1)!) : own[0]; panels.push({ id: `${id}-talok`, box: his, ...edge, picture: { of: "talok-packing" }, sees: NOT_HIS.sees, says: placed(his, [{ who: NAMED.talok, voice: "talok", text: NOT_HIS.says }], { of: "talok-packing", mouths: { talok: [0.7, 0.36] }, keep: [[0.62, 0.2, 0.2, 0.26]], spare: [[0.28, 0.4, 0.6, 0.4]] }) }); }
    panels.push({ id: `${id}-waits`, box, ...edge, picture: pictureIn(box, scene), sees: filled(of.sees, slots), says: of.says === undefined ? [] : placed(box, say([of.says], slots), scene) });
  }
  return { page: { id, comes: "turns", panels }, off };
}
/** The foot of the last cell in two, where that has two pictures of its own and nothing may be cut into them. */
function foot([x, y, w, h]: Box): readonly [Box, Box] { const top = y + Math.round(h * 0.6) + GAP, half = Math.round((w - GAP) / 2); return [[x, top, half, y + h - top], [x + half + GAP, top, half, y + h - top]]; }
/** Where what waits is cut into the last picture. */
function wait([x, y, w, h]: Box): Box { const iw = Math.round(w * 0.34), ih = Math.min(Math.round(h * 0.45), 310); return [x + w - iw - 24, y + h - ih - 24, iw, ih]; }
/** And the small panel that is read before it, at the other end. */
function beside(whole: Box): Box { const [, y, w, h] = wait(whole); return [whole[0] + 24, y, w, h]; }
