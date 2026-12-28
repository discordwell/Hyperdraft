// The last page of a run. Won: the city, and one small panel by whom she beat. Lost on the way: the pods, each with one
// person in it and a light on, and then the four again, somewhere, with a pencil. The city taken: the shelter from inside.

import { boxOf, lay } from "../../../client/comic/draw.ts";
import type { Balloon, Box, Lay, Page, Panel } from "../../../client/comic/page.ts";
import { handsUp } from "../../../client/comic/saga/whole.ts";

export type Last = {
  readonly how: "won" | "lost" | "taken";
  /** The kind of ship she was lost to, and its name. */
  readonly by?: { readonly kind: string; readonly name: string };
  /** The flagship that was beaten. */
  readonly flagship?: string;
  readonly lights: number;
  /** What is in each of her hands where she arrived (`client/up.ts`), from her stern on. */
  readonly arms?: readonly string[];
  /** What is said over the pods. */
  readonly out?: string;
  /** Who was aboard in the end, by id and name: they are at the windows of the nearest pods (two players looked for them there, 2026-12-26). */
  readonly aboard?: readonly { readonly id: string; readonly name: string }[];
  /** Which of its pictures a lost run has: any number of its own. */
  readonly form?: number;
};
const WON: Readonly<Record<string, Panel>> = {
  talok: { id: "Z2", box: [48, 1066, 1104, 486], picture: { of: "last-pod" }, sees: "A pod, very small, very far away. In it, his arms folded, sits Talok.", says: [{ who: "Talok", text: "I hate humans.", at: [430, 1150], to: [[604, 1254]] }] },
  everythingInItsPlace: { id: "Z2", box: [48, 1066, 1104, 486], picture: { of: "last-provost" }, sees: "The Provost, tall, gray and out of breath, with one bag. Brock Johnson holds out a sandwich to him.", says: [{ who: "The Provost", text: "My people came here. Is there room for one more?", at: [200, 1122], to: [[352, 1104]], wide: 270 }, { who: "Brock Johnson", text: "Have you eaten?", at: [578, 1112], to: [[736, 1194]] }] },
  appeal: { id: "Z2", box: [48, 1066, 1104, 486], picture: { of: "last-appeal" }, sees: "The long white house, its door shut. A sheet of paper drifts down from it.", says: [{ who: "From the house", kind: "court", text: "The Court finds for the ship.", at: [600, 1140], wide: 460 }] },
};
/** The painting of the pods, and the round windows in it, the nearest first: their middle and their radius. */
const SEA = [1394, 1111] as const, WINDOWS = { bald: [1025, 892, 114], bob: [695, 661, 87], gray: [417, 461, 81], broad: [370, 963, 77], reads: [107, 804, 74], knits: [1285, 565, 67], green: [680, 969, 50], scarf: [134, 373, 44], bearded: [247, 605, 40], cap: [890, 472, 38], mustache: [496, 744, 35] } as const satisfies Record<string, readonly [number, number, number]>;
type Window = keyof typeof WINDOWS;
/** This panel of pods with those who were aboard at these windows, and every one of them with their name: under the window, or where there is room beside it, on nobody's face and on no other words (six of eight had one, and the other two were looked for; a player, 2026-12-27). */
function manned(panel: Panel, at: readonly Window[], aboard: NonNullable<Last["aboard"]>, small = 0.66): Panel {
  const [x, y, w, h]: Box = panel.box, [sx, sy, sw, sh] = panel.picture.shows ?? [0, 0, 1, 1], k = Math.max(w / (sw * SEA[0]), h / (sh * SEA[1])), left = x + w / 2 - (sx + sw / 2) * SEA[0] * k, top = y + h / 2 - (sy + sh / 2) * SEA[1] * k;
  const all = aboard.slice(0, at.length).map((who, i) => ({ who, window: WINDOWS[at[i]!] })), lays: Lay[] = all.map(({ who, window: [cx, cy, r] }) => ({ put: `window:${who.id}`, at: [cx / SEA[0], cy / SEA[1]], w: (2 * r) / SEA[0] }));
  const faces = all.map(({ window: [cx, cy, r] }): Box => [left + (cx - r) * k, top + (cy - r) * k, 2 * r * k, 2 * r * k]), taken: Box[] = (panel.says ?? []).map((b) => boxOf(lay(b)));
  const over = (a: Box, b: Box): number => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
  const says = all.flatMap(({ who, window: [cx, cy, r] }): Balloon[] => {
    const [px, py] = [left + cx * k, top + cy * k]; if (px + r * k < x || px - r * k > x + w || py + r * k < y || py - r * k > y + h) return [];
    let best: readonly [Balloon, Box, number] | null = null;
    for (const size of [small, 0.58]) for (const [dx, dy] of [[0, 1.36], [0, 1.7], [0, -1.3], [0.5, 1.5], [-0.5, 1.5], [1, 1.2], [-1, 1.2], [1.2, -1], [-1.2, -1], [0, 2.1]] as const) {
      const first: Balloon = { who: "", kind: "tell", text: who.name, at: [0, 0], wide: 300, size }, [, , bw, bh] = boxOf(lay(first)), mx = Math.max(x + 8 + bw / 2, Math.min(x + w - 8 - bw / 2, px + dx * (dy > -1.2 && dy < 1.4 && dx !== 0 ? r * k + bw / 2 : r * k))), my = Math.max(y + 8 + bh / 2, Math.min(y + h - 8 - bh / 2, py + dy * r * k + (Math.sign(dy) * bh) / 4)), it: Balloon = { ...first, at: [mx, my] }, box = boxOf(lay(it));
      const cost = [...faces, ...taken].reduce((n, b) => n + over(box, b), 0) / (box[2] * box[3]); if (best === null || cost < best[2] - 0.001) best = [it, box, cost]; if (cost === 0) break;
    }
    if (best === null) return []; taken.push(best[1]); return [best[0]];
  });
  return { ...panel, picture: { ...panel.picture, lays: [...lays, ...(panel.picture.lays ?? [])] }, says: [...(panel.says ?? []), ...says] };
}
export function lastPage({ how, by, flagship = "", lights, arms, form = 0, aboard = [], out: said = "Everybody got out." }: Last): Page {
  if (how === "won") {
    const beaten = WON[flagship];
    return { id: "Z", comes: "settles", panels: [
      { id: "Z1", box: [48, 48, 1104, beaten === undefined ? 1504 : 1000], picture: { of: "last-won", lays: [{ put: `quarters:${lights}`, at: [0.5, 0.36], w: 0.92 }, { put: handsUp(arms) }, { put: "last-jennifer" }] }, near: [[70, 690, 720, 350]], sees: `Viviston with ${lights} of its quarters lit. On the outer field she lies with all her hands still up. Jennifer Holdstal stands before her.`, says: [{ who: "Jennifer Holdstal", text: "You can put those down now.", at: [262, 916], to: [[516, 806]], wide: 300 }] },
      ...(beaten === undefined ? [] : [beaten]),
    ] };
  }
  if (how === "taken") return { id: "Z", comes: "settles", panels: [{ id: "Z1", box: [48, 48, 1104, 1504], picture: { of: "last-door" }, near: [[180, 170, 790, 640]], sees: "The red double door of the shelter, from inside, bent and barred. Everybody is in there, wrapped in blankets, and Brock Johnson sits before the door like a cork. Jennifer Holdstal stands with him, her back to us.", says: [{ who: "Jennifer Holdstal", text: "Give us a minute.", at: [440, 246], to: [[486, 640]] }] }] };
  const off = by === undefined ? "" : ` The ${by.name.replace(/^The /, "")} goes off, small already.`, out: Balloon = ((it: Balloon): Balloon => { const [, , w, h] = boxOf(lay(it)); return { ...it, at: [61 + w / 2, 61 + h / 2] }; })({ who: "", kind: "tell", text: said, at: [0, 0], wide: 430 }), going = (at: readonly [number, number], w: number) => (by === undefined ? [] : [{ put: `ship:${by.kind}`, at, w, turn: -8, flip: true as const }]);
  // Whoever loses three runs in an evening sees this picture three times: all of it, a strip of them with two seen close, or a few from nearby.
  const PODS: readonly (readonly Panel[])[] = [
    [{ id: "Z1", box: [48, 48, 1104, 880], picture: { of: "last-pods", lays: going([0.84, 0.2], 0.15) }, near: [[48, 262, 1104, 420], [200, 556, 952, 372]], sees: `Dozens of pods, each with one person in it and a light on.${off}`, says: [out] }],
    [{ id: "Z1", box: [48, 48, 1104, 420], picture: { of: "last-pods", shows: [0, 0.14, 1, 0.477], lays: going([0.5, 0.2], 0.11) }, sees: `Dozens of pods, each with one person in it and a light on.${off}`, says: [out] }, { id: "Z1b", box: [48, 486, 543, 442], picture: { of: "last-pods", shows: [0.555, 0.632, 0.36, 0.368] }, sees: "A bald man with a black mustache looks out of one." }, { id: "Z1c", box: [609, 486, 543, 442], picture: { of: "last-pods", shows: [0.135, 0.69, 0.3, 0.3065] }, sees: "Out of another looks somebody who fills all of it, half asleep." }],
    [{ id: "Z1", box: [48, 48, 1104, 880], picture: { of: "last-pods", shows: [0.02, 0.24, 0.62, 0.62], lays: going([0.52, 0.31], 0.1) }, near: [[48, 60, 1104, 440], [48, 420, 1104, 440]], sees: `Pods from close by, each with one person in it and a light on.${off}`, says: [out] }],
  ];
  // From nearby one sees only a few: with many aboard it is one of the two that show them all.
  const which = aboard.length > 8 ? 0 : form % (aboard.length > 4 ? 2 : PODS.length), pods = which === 0 ? [manned(PODS[0]![0]!, ["bald", "bob", "gray", "broad", "knits", "reads", "green", "scarf", "bearded", "cap", "mustache"], aboard)]
    : which === 1 ? [manned(PODS[1]![0]!, ["gray", "bob", "knits", "scarf", "bearded", "cap"], aboard.slice(2)), manned(PODS[1]![1]!, ["bald"], aboard, 0.8), manned(PODS[1]![2]!, ["broad"], aboard.slice(1), 0.8)].map((p, i) => (i === 0 || aboard[i - 1] === undefined ? p : { ...p, sees: `${aboard[i - 1]!.name} looks out of one.` }))
    : [manned(PODS[2]![0]!, ["bob", "gray", "bearded", "cap"], aboard)];
  return { id: "Z", comes: "settles", panels: [
    ...pods,
    { id: "Z2", box: [48, 946, 1104, 606], picture: { of: "last-blankets" }, sees: "A table before a bare wall, and at it four quite different people in blankets, laughing. Before them lies a drawing of the ship, one of her arms only sketched, and one of the four has the pencil.", says: [{ who: "One of the four", text: "Right. Five arms or six?", at: [768, 1004], to: [[906, 1108]], wide: 280 }] },
  ] };
}
