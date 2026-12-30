// A city bus by day, from inside: the town goes by, he holds on to the rail, and beside him is whoever this encounter is about
// (content/events.ts). A painting `ride/<encounter>` takes the place of the bus and its things (index.tsx `PAINTED`); whoever is
// drawn by lot stands in both.

import { ALL, G } from "./cities.ts";
import type { Picture } from "./drawn/index.js";
import { person } from "./drawn/index.js";
import { type Pen, lot, sheet } from "./pen.ts";
import { BESIDE, BY_LOT, HE_THERE, PLACES_OF, SEAT_THERE } from "./local.ts";
import type { Today } from "./places.ts";
import { repainted } from "./tone.ts";
import { PLACE } from "./places.ts";

/** What of an encounter its picture shows. `with`: whoever is there; `then`: whoever comes in their place. */
export type Aboard = { readonly holds: string; readonly chosen: string | null; readonly with?: string | undefined; readonly then?: string | undefined };

const W = ALL.x1 - ALL.x0, TALL = 1.5, FOOT = 197, /** So far into sitting down somebody sleeps. */ ASLEEP = 3;
/** The windows: where the first begins, how wide each is with its frame, and how high they are. */
const PANE = { from: -44, step: 92, w: 84, y: 26, h: 92 } as const;

/** The street as it goes by: a second is so many dots. */
function outside(p: Pen, t: number, stands: boolean): void {
  const gone = stands ? 0 : Math.floor(t * 4) * 6;
  p.rect(ALL.x0, PANE.y, W, PANE.h, G.sky);
  for (let i = -1; i < 16; i++) {
    const n = i + Math.floor(gone / 74), x = ALL.x0 + i * 74 - (gone % 74) + 74, high = 34 + Math.round(lot(n, 5) * 34), y = PANE.y + PANE.h - 18 - high;
    p.box(x + 4, y, 62, high + 18, [G.wall, G.stone, G.wall2, G.brick][Math.floor(lot(n, 6) * 4)]!, G.line);
    for (let r = 0; r < Math.floor(high / 16); r++) for (let c = 0; c < 3; c++) p.box(x + 11 + c * 19, y + 6 + r * 16, 10, 9, lot(n * 9 + r, c) > 0.7 ? G.lit : G.glass, G.line);
  }
  p.rect(ALL.x0, PANE.y + PANE.h - 12, W, 12, G.walk);
}
/** The bets on which the light is green, and the bus leaves whoever runs behind. */
const GREEN: ReadonlySet<string> = new Set(["bus", "him-lost"]);
/** Somebody who leans: turned round their feet by so much. */
function tilted(p: Pen, who: Picture, x: number, y: number, turn: number): void {
  p.to.save();
  p.to.translate(p.x + x, p.y + y);
  p.to.rotate(turn);
  p.to.translate(-p.x - x, -p.y - y);
  p.to.imageSmoothingEnabled = false;
  p.put(who, x, y);
  p.to.restore();
}
/** Somebody runs along outside, as fast as the bus, until the light decides it: `foot` is where the road is seen in its window. */
function runs(p: Pen, { with: who = "", chosen }: Aboard, t: number, foot: number, zoom: number): void {
  if (chosen === null) p.put(person(who, { grey: 1, pose: "run", t, yaw: 34, zoom }), 206 + Math.round(Math.sin(t) * 5), foot);
  else if (!GREEN.has(chosen)) p.put(person(who, { grey: 1, pose: "signed", t, zoom }), 214, foot);
}
/** The road out of the painted window, over the heads of those who bet. */
const ROAD = 137;

function bus(p: Pen, t: number, aboard: Aboard): void {
  const { holds, chosen } = aboard;
  p.rect(ALL.x0, -300, W, 900, G.steel);
  outside(p, t, holds === "dayshift");
  if (holds === "race") runs(p, aboard, t, PANE.y + PANE.h + 8, 0.78);
  // The wall round the windows, over what goes by.
  p.rect(ALL.x0, -300, W, 300 + PANE.y, G.wall);
  p.rect(ALL.x0, PANE.y + PANE.h, W, 72, G.wall2);
  for (let x: number = PANE.from - PANE.step * 3; x < ALL.x1; x += PANE.step) (p.rect(x + PANE.w, PANE.y, PANE.step - PANE.w, PANE.h, G.wall), p.rect(x + PANE.w, PANE.y, 1, PANE.h, G.line), p.rect(x + PANE.step - 1, PANE.y, 1, PANE.h, G.line), p.rect(x, PANE.y + 22, PANE.w, 2, G.white2));
  p.rect(ALL.x0, PANE.y - 1, W, 1, G.line), p.rect(ALL.x0, PANE.y + PANE.h, W, 2, G.line);
  // Seats along the wall, a pole between every two, and the rail with its straps.
  for (let x = -330; x < ALL.x1; x += 46) (p.box(x, 126, 40, 34, G.near, G.line), p.rect(x + 3, 129, 34, 4, G.far), p.box(x - 1, 158, 42, 9, G.dark, G.line));
  p.rect(ALL.x0, 178, W, 1, G.line), p.rect(ALL.x0, 179, W, 400, G.floor2);
  for (let y = 186; y < 400; y += 10) p.rect(ALL.x0, y, W, 1, G.floor);
  p.box(ALL.x0, 12, W, 3, G.white2, G.line);
  for (let x = -300; x < ALL.x1; x += 34) ((swing) => (p.line(x, 15, x + swing, 28, G.line), p.box(x + swing - 4, 28, 8, 7, G.white2, G.line), p.rect(x + swing - 2, 30, 4, 3, G.wall)))(holds === "dayshift" ? 0 : Math.round(Math.sin(t * 2 + x)));
  for (const x of [108, 262]) p.box(x, -300, 3, 480, G.white2, G.line);
  if (holds === "gymbag") {
    p.box(196, 132, 52, 26, G.dark, G.line), p.rect(200, 136, 44, 3, G.near), p.line(208, 132, 214, 122, G.line), p.line(236, 132, 230, 122, G.line), p.line(214, 122, 230, 122, G.line);
    if (chosen !== null) p.poly([[204, 132], [240, 132], [228, 122], [216, 122]], G.line);
    if (chosen === "open-lost") for (let i = 0; i < 160; i++) p.rect(120 + lot(i, 1) * 140, 60 + lot(i, 2) * 140, 2, 2, G.snow);
  }
}

/** Whoever is beside him, by the encounter. In a painting everybody is there already but whoever is drawn by lot, and Tess and the man opposite, who move. */
function beside(p: Pen, t: number, aboard: Aboard, painted: boolean): void {
  const { holds, chosen, with: who, then } = aboard;
  const put = (id: string, pose: string, x = 216, zoom = TALL, grey = 1, yaw = -50): void => p.put(person(id, { grey, pose, t: pose === "stand" ? 1 + (t % 6) : t, yaw, zoom }), x, FOOT);
  if (painted && (holds === "shuttle" || holds === "interns")) return;
  if (painted && holds === "race") return runs(p, aboard, t, ROAD, 0.66);
  switch (holds) {
    case "shuttle": return (put("consultant", "work", 186, 1.2, 1, -20), put("poster", "work", 236, 1.3, 1, -30));
    case "dayshift": return p.put(person("tess", { pose: "stand", t: 1 + (t % 6), yaw: -50, zoom: TALL }), 214, FOOT);
    // He looks at the hoodie and whatever else is on it, and at nothing else.
    case "outfit": return chosen === null ? p.put(person("stand-2", { grey: 1, pose: "stand", t: 1 + (t % 6), yaw: -88, nod: 14, zoom: TALL }), 212, FOOT) : put("stand-2", "signed");
    case "interns": return (put("intern", "stand", 178, 1.15), put("intern", "work", 246, 1.25, 1, -10), put("intern", "wait", 212, 1.4));
    // Whoever is his already has their colours; whoever signs has them from then on.
    case "better": return put(chosen === "you" ? (then ?? "") : (who ?? ""), chosen === "you" ? "signed" : "work", 216, TALL, chosen === "go" ? 1 : 0);
    case "seat": return put(who ?? "", chosen === "come" ? "signed" : "stand", 216, TALL, chosen === "come" ? 0 : 1);
    // Fast asleep, and against him.
    case "shoulder": return chosen === "still" ? put(who ?? "", "signed", 214, TALL, 0, -70) : tilted(p, person(who ?? "", { grey: 1, pose: "sit", t: ASLEEP, yaw: -40, zoom: TALL }), 190, FOOT, -0.16);
  }
}
/** Lying down he is longer than he is wide standing: so far to the right that his head is in the picture. Whoever sleeps on his shoulder sits, and so does he. */
function he(p: Pen, t: number, him: Today, { holds, chosen }: Aboard, painted: boolean): void {
  const [pose, at, x, y] = chosen === "sleep" || chosen === "back" ? (["lie", 1.4, 164, FOOT + 8] as const) : holds === "shoulder" ? (["sit", 1.6, 146, FOOT] as const) : ((own) => own !== undefined && own !== "stand")(HE_THERE[`${holds} ${chosen}`] ?? HE_THERE[holds]) ? ((lies) => [lies ? "lie" : "sit", lies ? 1.4 : 1.6, lies ? 164 : 142, FOOT + (lies ? 2 : -4)] as const)((HE_THERE[`${holds} ${chosen}`] ?? HE_THERE[holds]) === "lie") : (["stand", 1 + (t % 6), 138, FOOT] as const);
  p.put(person("doug", { day: him.far, gear: him.gear, lanyards: him.lanyards, slippers: him.slippers, grey: 1, pose, t: at, sign: false, zoom: TALL, ...(painted && SEAT_THERE.has(holds) ? { chair: false } : {}) }), x, y);
}

const last = new WeakMap<HTMLCanvasElement, string>();
/** All of it, or only who is in it over a painting; anew four times a second. */
export function paintRide(canvas: HTMLCanvasElement, t: number, w: number, h: number, aboard: Aboard, him: Today, painted: boolean): void {
  const slow = Math.floor(t * 4) / 4, now = JSON.stringify([w, h, slow, aboard, him]);
  if (last.get(canvas) === now) return;
  last.set(canvas, now);
  repainted.add(canvas);
  const p = sheet(canvas, w, h, PLACE);
  p.to.clearRect(0, 0, w, h);
  if (!painted) PLACES_OF[aboard.holds] === undefined ? bus(p, slow, aboard) : PLACES_OF[aboard.holds]!(p, slow, aboard);
  beside(p, slow, aboard, painted);
  (painted ? BY_LOT : BESIDE)[aboard.holds]?.(p, slow, aboard);
  he(p, slow, him, aboard, painted);
}
