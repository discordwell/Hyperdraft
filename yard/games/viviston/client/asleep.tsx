// The title in ink: she lies at rest. Three of her arms sleep, each over the shut roof of a hold with its hand down her side, and one is at work: it has a container half in an empty hold, and as the page opens it sets that
// down, slowly and once. Then all is still. With less motion asked for it stands there already (asked for so, 2026-12-26). The arms that sleep are a picture of hers (`look/rolls.ts` NAPS); this one is drawn as in a fight.
import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { cargoIn, cubiclesOf } from "../rules/cubicles.ts";
import { picture } from "../look/art.ts";
import { BODY } from "../look/body/comic.ts";
import { FLANK, TONES } from "../look/flank.ts";
import { inkJib } from "../look/ink-jib.ts";
import { boom, KNUCKLES } from "../look/jib.ts";
import { fileOf, THUMBS } from "../look/plain-hands.ts";
import type { Painting } from "../look/softly.ts";
import { LONG } from "../look/stand.ts";
import { calm, her, under } from "./her-layer.tsx";
import { type Body, boxPart, partsOf } from "./her.ts";
import { pace } from "./move/pace.ts";
import { paintOf } from "../look/about.ts";
import { shortened } from "./short.ts";
import { sound } from "./sound/mouth.ts";

/** The cubicles that are seen on the title, in the order in which they are filled: four to a bay, from her bow on, two above and two below. The last container comes into `LAST`. All others lie under a sleeping arm. */
const SEEN = [0, 12, 13, 6, 11, 18, 3, 15, 7, 10, 19, 2, 14] as const, LAST = 1;
/** Two far from one another, by which her size is taken. */
const FROM = 0, TO = 16;
/** How long it waits, and how long it takes, in s; and how far over its place the container begins, for its own height. */
const WAITS = 0.8, TAKES = 3.2, OVER = 0.66;
/** And then it lets go, waits, and goes up over it again, so far for the height of a container and no nearer to the upper edge of the page than so many pixels: there it stays. */
const LETS = 0.35, RISES = 1.5, UP = 1.02, EDGE = 12;
/** In the picture of the hand that holds: its wrist, where the edge of the container goes in, and how wide it is over the knuckles. */
const HAND = { wrist: 50, edge: 214, mid: 270, wide: 236 } as const;
const ease = (u: number): number => { const v = Math.min(1, Math.max(0, u)); return v * v * v * (v * (6 * v - 15) + 10); };

/** Who lies where as she rests: what is seen of her containers, whether the one arm is at work, and with which of them (null: with none, and its picture is not asked for). */
export function atRest(racks: Body["racks"], parts: number, containers: number): { readonly at: Readonly<Record<string, number>>; readonly one: number | null } {
  const is = cubiclesOf(racks, parts), own = cargoIn(racks, parts, containers), room = (n: number): boolean => is[n]?.is === "hers", free = SEEN.filter(room), many = Math.min(containers, own.length), one = many > 0 && room(LAST) ? many - 1 : null;
  // Where each stands: first what one sees, and what is left where it always does, if nothing else came there.
  const at: Record<string, number> = {}, taken = new Set<number>(); if (one !== null) taken.add(LAST);
  for (let n = 0; n < (one ?? many); n++) { const to = free[n] ?? own.find((c) => !taken.has(c) && room(c)) ?? own[n]!; at[boxPart(n)] = to; taken.add(to); }
  return { at, one };
}

/** `leaves`: something is pressed, and the arm at work is gone before her roofs shut. */
export function Asleep({ body, leaves }: { readonly body: Body; readonly leaves: boolean }): ReactNode {
  const { racks, containers } = body, parts = partsOf(body).filter((p) => p.seat !== undefined).length, sheet = useRef<HTMLCanvasElement | null>(null), back = useRef<HTMLCanvasElement | null>(null), tells = useRef<(() => void) | null>(null);
  useEffect(() => {
    const bays = FLANK.bays; if (bays === undefined) return;
    const { at, one } = atRest(racks, parts, containers), still = calm() || pace() === 0; let down = still || one === null; const says = (): void => { void her()?.tell({ naps: true, stands: { ...at, ...(one !== null ? { [boxPart(one)]: down ? LAST : null } : {}) } }); }; tells.current = says;
    const canvas = document.createElement("canvas"), g = canvas.getContext("2d")!; canvas.className = "hff-arms"; sheet.current = canvas; under().front.append(canvas);
    /* its arm comes out of a turret, so all but the hand is behind her */ const behind = canvas.cloneNode() as HTMLCanvasElement, q = behind.getContext("2d")!; back.current = behind; under().hold.append(behind);
    let frame = 0, t0 = 0, drawn = "", said = false, art: { readonly hand: Painting; readonly open: Painting; readonly thumb: Painting; readonly box: Painting } | null = null;
    if (one !== null) void Promise.all([picture(fileOf("hand-hold")), picture(fileOf("hand-rest")), picture(`grip-${THUMBS["hand-hold"]!}`), picture(paintOf(one, racks))]).then(([hand, open, thumb, box]) => { art = { hand, open, thumb, box }; }, (e: unknown) => console.warn("her hand did not come", e));
    const draw = (now: number): void => {
      frame = requestAnimationFrame(draw); const she = her(), a = she?.place(`cubicle:${FROM}`) ?? null, c = she?.place(`cubicle:${TO}`) ?? null, b = she?.place(`cubicle:${LAST}`) ?? null; if (she === null || she.coming() || a === null || b === null || c === null) return;
      if (!said) { said = true; says(); } if (one === null) return void cancelAnimationFrame(frame); if (art === null) return;
      if (t0 === 0) t0 = now; const t = (now - t0) / 1000 - WAITS, u = still ? 1 : ease(t / TAKES), v = still ? 1 : ease((t - TAKES - LETS) / RISES), B = bays.cubicles[LAST]!, k = (c.x - a.x) / (bays.cubicles[TO]!.x - bays.cubicles[FROM]!.x), d = Math.min(2, Math.max(1, devicePixelRatio)), key = `${innerWidth} ${innerHeight} ${b.x.toFixed(1)} ${b.y.toFixed(1)} ${k.toFixed(4)} ${u.toFixed(4)} ${v.toFixed(4)}`; if (key === drawn) return; drawn = key;
      if (u >= 1 && !down) { down = true; says(); sound.rack({ gain: -15, rate: 0.92 }); }
      const W = Math.round(innerWidth * d), H = Math.round(innerHeight * d); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; behind.width = W; behind.height = H; } for (const c of [g, q]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); }
      const unit = (k * FLANK.w) / LONG, { wide, high } = bays.box, w = wide * k, h = high * k, x = b.x, y = b.y - (1 - u) * OVER * h, top = y - h / 2, s = (KNUCKLES * unit) / HAND.wide, FORE = 38 * unit, holds = top - (HAND.edge - HAND.wrist) * s, wrist = { x, y: holds - v * Math.max(0, Math.min(UP * h, holds - 40 * s - FORE - 12 * unit - EDGE)) }, root = BODY.roots.above[4]!, foot = { x: b.x + (root.x - B.x) * k, y: b.y + (root.y - B.y) * k };
      const hangs = (im: Painting): void => { g.save(); g.setTransform(0, s * d, -s * d, 0, wrist.x * d, wrist.y * d); g.drawImage(im, -HAND.wrist, -HAND.mid); g.restore(); };
      // What stands in her already is hers to draw: before it there are only the fingers.
      g.imageSmoothingQuality = "high"; if (!down) { hangs(art.thumb); g.setTransform(d, 0, 0, d, 0, 0); g.drawImage(shortened(art.box, h / w), x - w / 2, top, w, h); }
      const it = boom(foot, { x: 0, y: -1 }, { x: wrist.x, y: wrist.y - 40 * s }, { x: 0, y: 1 }, FORE, unit); inkJib(q, d, { line: it.line, bend: it.bend, from: 0, unit, her: () => 0, tones: TONES, hand: null, light: 1, spent: 0 }); hangs(v > 0 ? art.open : art.hand);
    };
    frame = requestAnimationFrame(draw); return () => { cancelAnimationFrame(frame); canvas.remove(); behind.remove(); sheet.current = back.current = null; };
  }, [racks, containers, parts]);
  // Her roofs shut as the page goes: what stands where stays so till then.
  useLayoutEffect(() => { if (!leaves) return; tells.current?.(); for (const c of [sheet.current, back.current]) if (c !== null) c.style.cssText += ";transition:opacity .16s;opacity:0"; }, [leaves]);
  useLayoutEffect(() => () => void her()?.tell({ naps: false, stands: {} }), []);
  return null;
}
